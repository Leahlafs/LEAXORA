// @vitest-environment node
import { afterEach, beforeEach, expect, it } from 'vitest';
import type { AddressInfo } from 'node:net';
import { randomUUID } from 'node:crypto';
import { createAccountServer } from './app';
import { ApiError } from './backend';
import type { AccountBackend } from './backend';
import type { AccountCopy, AccountSnapshot } from '../../packages/domain/account';
import { emptyState } from '../../packages/domain/learning';
import { emptyWorkshops } from '../../packages/domain/workshops';

// Deterministic fake provider. No real account, email, password or external request.
const fixture = (): AccountSnapshot => ({ version: 1, evidenceOrigin: 'local-unverified', learning: emptyState(), workshops: emptyWorkshops() });
let server: ReturnType<typeof createAccountServer>; let base: string;
let time = 1000;
const copies = new Map<string, AccountCopy>();
const identities = new Map<string, string>();
const backend: AccountBackend = {
  async signUp() { /* Fixture only, no delivery. */ },
  async signIn(email, password) {
    if (password !== 'fixture-only-password') throw new ApiError(401, 'SIGNIN_FAILED', 'Fixture rejected');
    return {
      async user() { return { id: email.startsWith('a') ? '11111111-1111-4111-8111-111111111111' : '22222222-2222-4222-8222-222222222222', email }; },
      async read() { return copies.get(email) ?? null; },
      async save(snapshot, revision) {
        if ((copies.get(email)?.revision ?? 0) !== revision) throw new ApiError(409, 'REVISION_CONFLICT', 'Fixture conflict');
        const copy = { revision: revision + 1, updatedAt: '2026-01-01T00:00:00Z', snapshot }; copies.set(email, copy); return copy;
      },
      async signOut() { /* Fixture only. */ },
    };
  },
};
beforeEach(async () => {
  copies.clear(); identities.clear(); time = 1000;
  server = createAccountServer({ backend, origins: ['http://127.0.0.1:5180'], secureCookie: false, now: () => time });
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});
afterEach(async () => { server.closeAllConnections(); await new Promise<void>((resolve) => server.close(() => resolve())); });
const request = (path: string, method = 'GET', cookie = '', data?: unknown, origin = 'http://127.0.0.1:5180') => fetch(base + '/api/v1' + path, { method, headers: { Origin: origin, 'X-Leaxora-Request': '1', 'Content-Type': 'application/json', Cookie: cookie, 'X-Leaxora-Account': identities.get(cookie) ?? '' }, ...(data === undefined ? {} : { body: JSON.stringify(data) }) });
async function login(email = 'a@fixture.invalid') {
  const response = await request('/auth/login', 'POST', '', { email, password: 'fixture-only-password' });
  expect(response.status).toBe(200);
  const cookie = response.headers.get('set-cookie')!.split(';')[0]!;
  const data = await response.json() as { user: { id: string } }; identities.set(cookie, data.user.id); return cookie;
}
it('protege rutas, cookie HttpOnly, cierre de sesión y expiración', async () => {
  expect((await request('/me')).status).toBe(401);
  const response = await request('/auth/login', 'POST', '', { email: 'a@fixture.invalid', password: 'fixture-only-password' });
  expect(response.headers.get('set-cookie')).toContain('HttpOnly; SameSite=Strict');
  const data = await response.json() as Record<string, unknown>; expect(Object.keys(data)).toEqual(['user']);
  const cookie = response.headers.get('set-cookie')!.split(';')[0]!;
  expect((await request('/me', 'GET', cookie)).status).toBe(200);
  expect((await request('/auth/logout', 'POST', cookie, {})).status).toBe(200);
  expect((await request('/me', 'GET', cookie)).status).toBe(401);
  const second = await login(); time += 3600_001;
  expect((await request('/me', 'GET', second)).status).toBe(401);
});
it('aísla usuarios, valida payload y rechaza revisión vieja', async () => {
  const a = await login(); const b = await login('b@fixture.invalid');
  const payload = { revision: 0, requestId: randomUUID(), snapshot: fixture() };
  expect((await request('/me/snapshot', 'PUT', a, payload)).status).toBe(200);
  expect(await (await request('/me/snapshot', 'GET', b)).json()).toEqual({ copy: null });
  expect((await request('/me/snapshot', 'PUT', a, { ...payload, requestId: randomUUID() })).status).toBe(409);
  expect((await request('/me/snapshot', 'PUT', a, { ...payload, snapshot: { ...fixture(), evidenceOrigin: 'verified' } })).status).toBe(400);
  expect((await request('/me/snapshot', 'PUT', a, { ...payload, userId: 'other' })).status).toBe(400);
  identities.set(a, '22222222-2222-4222-8222-222222222222');
  expect((await request('/me/snapshot', 'PUT', a, payload)).status).toBe(409);
});
it('rechaza CSRF, exceso de tamaño, credenciales inválidas y limita intentos', async () => {
  expect((await request('/auth/login', 'POST', '', {}, 'https://evil.invalid')).status).toBe(403);
  expect((await request('/auth/register', 'POST', '', { email: 'a@fixture.invalid', password: 'x'.repeat(3000) })).status).toBe(413);
  expect((await request('/auth/login', 'POST', '', { email: 'invalid', password: 'short' })).status).toBe(400);
  for (let i = 0; i < 10; i++) await request('/auth/login', 'POST', '', {});
  expect((await request('/auth/login', 'POST', '', {})).status).toBe(429);
});
