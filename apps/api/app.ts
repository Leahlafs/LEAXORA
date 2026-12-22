import { createServer } from 'node:http';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { randomBytes, randomUUID } from 'node:crypto';
import { z } from 'zod';
import { maxSnapshotBytes, parseSnapshot } from '../../packages/domain/account';
import { ApiError } from './backend';
import type { AccountBackend, AccountSession } from './backend';

const credentials = z.object({ email: z.email().max(254), password: z.string().min(12).max(128) }).strict();
const saveRequest = z.object({ revision: z.number().int().min(0).max(Number.MAX_SAFE_INTEGER - 1), requestId: z.uuid(), snapshot: z.unknown() }).strict();
type SessionRecord = { account: AccountSession; expires: number };
export function createAccountServer(options: { backend: AccountBackend | null; origins: string[]; secureCookie: boolean; registrationReady?: boolean; now?: () => number }) {
  const now = options.now ?? Date.now;
  const sessions = new Map<string, SessionRecord>();
  const attempts = new Map<string, { count: number; expires: number }>();
  const cookieName = options.secureCookie ? '__Host-leaxora-session' : 'leaxora-session';
  const cookie = (id: string, age: number) => `${cookieName}=${id}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${age}${options.secureCookie ? '; Secure' : ''}`;
  function cleanup() {
    for (const [key, session] of sessions) if (session.expires <= now()) sessions.delete(key);
    for (const [key, limit] of attempts) if (limit.expires <= now()) attempts.delete(key);
  }
  function rateLimit(key: string, max: number) {
    const entry = attempts.get(key) ?? { count: 0, expires: now() + 60_000 }; entry.count++;
    if (attempts.size >= 10000 && !attempts.has(key)) throw new ApiError(503, 'BUSY', 'Servicio ocupado. Inténtalo más tarde.');
    attempts.set(key, entry); if (entry.count > max) throw new ApiError(429, 'RATE_LIMIT', 'Demasiadas solicitudes. Espera un minuto antes de volver a intentar.');
  }
  async function body(req: IncomingMessage, limit: number) {
    if (!req.headers['content-type']?.startsWith('application/json')) throw new ApiError(415, 'CONTENT_TYPE', 'Se requiere JSON.');
    let size = 0; const chunks: Buffer[] = [];
    for await (const chunk of req) { const bytes = Buffer.from(chunk as Uint8Array); size += bytes.length; if (size > limit) throw new ApiError(413, 'TOO_LARGE', 'La solicitud excede el tamaño permitido.'); chunks.push(bytes); }
    try { return JSON.parse(Buffer.concat(chunks).toString('utf8')) as unknown; } catch { throw new ApiError(400, 'INVALID_JSON', 'La solicitud no tiene un formato válido.'); }
  }
  function reply(res: ServerResponse, status: number, value: unknown) { res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' }); res.end(JSON.stringify(value)); }
  const server = createServer((req, res) => { void (async () => {
    cleanup();
    const correlationId = randomUUID();
    try {
      const path = req.url?.split('?')[0];
      if (req.method === 'GET' && path === '/api/v1/status') { reply(res, 200, { configured: options.backend !== null, registration: options.registrationReady ? 'public' : 'team-only' }); return; }
      if (!options.backend) throw new ApiError(503, 'NOT_CONFIGURED', 'El servicio de cuentas no está configurado. El modo local sigue disponible.');
      const origin = req.headers.origin;
      if ((req.method !== 'GET' && (!origin || !options.origins.includes(origin) || req.headers['x-leaxora-request'] !== '1')) || req.headers['sec-fetch-site'] === 'cross-site') throw new ApiError(403, 'ORIGIN_DENIED', 'Solicitud de origen no permitido.');
      rateLimit(`all:${req.socket.remoteAddress ?? 'unknown'}`, 120);
      const token = req.headers.cookie?.split(';').map((c) => c.trim()).find((c) => c.startsWith(`${cookieName}=`))?.slice(cookieName.length + 1);
      const current = token ? sessions.get(token) : undefined;
      if (req.method === 'POST' && path === '/api/v1/auth/logout') {
        if (current && req.headers['x-leaxora-account'] && (await current.account.user()).id !== req.headers['x-leaxora-account']) throw new ApiError(409, 'ACCOUNT_CHANGED', 'La cuenta cambió en otra pestaña. Recarga para consultar la sesión actual.');
        if (token) sessions.delete(token); res.setHeader('Set-Cookie', cookie('', 0));
        if (current) await current.account.signOut().catch(() => undefined);
        reply(res, 200, { ok: true }); return;
      }
      if (req.method === 'POST' && (path === '/api/v1/auth/login' || path === '/api/v1/auth/register')) {
        rateLimit(`auth:${req.socket.remoteAddress ?? 'unknown'}`, 10);
        const parsed = credentials.safeParse(await body(req, 2048));
        if (!parsed.success) throw new ApiError(400, 'INVALID_CREDENTIALS', 'Usa un correo válido y una contraseña de entre 12 y 128 caracteres.');
        if (path.endsWith('/register')) { await options.backend.signUp(parsed.data.email, parsed.data.password); reply(res, 200, { message: 'Si el registro es válido, recibirás un correo para confirmar la cuenta. Después vuelve aquí para iniciar sesión.' }); return; }
        if (sessions.size >= 500) throw new ApiError(503, 'BUSY', 'Servicio ocupado. Inténtalo más tarde.');
        const account = await options.backend.signIn(parsed.data.email, parsed.data.password); const user = await account.user();
        if (token) { sessions.delete(token); if (current) await current.account.signOut().catch(() => undefined); }
        const id = randomBytes(32).toString('base64url'); sessions.set(id, { account, expires: now() + 3600_000 });
        res.setHeader('Set-Cookie', cookie(id, 3600)); reply(res, 200, { user }); return;
      }
      if (!current) throw new ApiError(401, 'SIGNIN_REQUIRED', 'Inicia sesión para acceder a tu copia privada.');
      const user = await current.account.user();
      if (path === '/api/v1/me/snapshot' && req.headers['x-leaxora-account'] !== user.id) throw new ApiError(409, 'ACCOUNT_CHANGED', 'La cuenta cambió en otra pestaña. Recarga para consultar la sesión actual.');
      if (req.method === 'GET' && path === '/api/v1/me') { reply(res, 200, { user }); return; }
      if (req.method === 'GET' && path === '/api/v1/me/snapshot') { reply(res, 200, { copy: await current.account.read() }); return; }
      if (req.method === 'PUT' && path === '/api/v1/me/snapshot') {
        const parsed = saveRequest.safeParse(await body(req, maxSnapshotBytes + 4096));
        if (!parsed.success) throw new ApiError(400, 'INVALID_SNAPSHOT', 'La copia no tiene un formato compatible.');
        const snapshot = parseSnapshot(parsed.data.snapshot);
        if (!snapshot) throw new ApiError(400, 'INVALID_SNAPSHOT', 'El progreso contiene datos incompatibles. No se ha enviado a la base de datos.');
        reply(res, 200, { copy: await current.account.save(snapshot, parsed.data.revision, parsed.data.requestId) }); return;
      }
      throw new ApiError(404, 'NOT_FOUND', 'Ruta no disponible.');
    } catch (error) {
      if (res.destroyed || res.writableEnded) return;
      const failure = error instanceof ApiError ? error : new ApiError(503, 'SERVICE_UNAVAILABLE', 'El servicio no respondió. Tus datos locales se conservan.');
      reply(res, failure.status, { code: failure.code, message: failure.message, correlationId });
    }
  })(); });
  server.requestTimeout = 30_000; server.headersTimeout = 10_000;
  return server;
}
