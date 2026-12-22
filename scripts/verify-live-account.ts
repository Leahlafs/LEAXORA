import { readFileSync } from 'node:fs';
import type { AddressInfo } from 'node:net';
import { randomUUID } from 'node:crypto';
import { createAccountServer } from '../apps/api/app';
import { supabaseBackend } from '../apps/api/backend';
import { emptyState } from '../packages/domain/learning';
import { emptyWorkshops } from '../packages/domain/workshops';

// Opt-in integration check against a temporary, pre-created fixture account.
// The caller must remove that synthetic auth row afterwards. Never use a student's account.
const email = process.env.LEAXORA_FIXTURE_EMAIL;
const password = process.env.LEAXORA_FIXTURE_PASSWORD;
delete process.env.LEAXORA_FIXTURE_EMAIL; delete process.env.LEAXORA_FIXTURE_PASSWORD;
if (process.env.LEAXORA_LIVE_TEST !== '1' || !email?.endsWith('@fixture.invalid') || !password) throw new Error('Se requiere una cuenta fixture temporal y activación explícita.');
const config = JSON.parse(readFileSync('.local/account-server.json', 'utf8')) as { url: string; publishableKey: string };
const server = createAccountServer({ backend: supabaseBackend(config.url, config.publishableKey), origins: ['http://127.0.0.1:5180'], secureCookie: false });
const assert = (condition: boolean, label: string) => { if (!condition) throw new Error(label); };
try {
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const base = `http://127.0.0.1:${(server.address() as AddressInfo).port}/api/v1`;
  let cookie = ''; let accountId = '';
  const call = (path: string, method = 'GET', data?: unknown) => fetch(base + path, { method, headers: { Origin: 'http://127.0.0.1:5180', 'X-Leaxora-Request': '1', 'X-Leaxora-Account': accountId, 'Content-Type': 'application/json', Cookie: cookie }, ...(data === undefined ? {} : { body: JSON.stringify(data) }) });
  const login = await call('/auth/login', 'POST', { email, password });
  assert(login.status === 200, `Real sign-in failed with status ${login.status}`);
  const identity = await login.json() as { user: { id: string } };
  accountId = identity.user.id; cookie = login.headers.get('set-cookie')!.split(';')[0]!;
  assert(login.headers.get('set-cookie')!.includes('HttpOnly'), 'Missing HttpOnly');
  const payload = { revision: 0, requestId: randomUUID(), snapshot: { version: 1, evidenceOrigin: 'local-unverified', learning: emptyState(), workshops: emptyWorkshops() } };
  const saved = await call('/me/snapshot', 'PUT', payload);
  if (saved.status !== 200) { const error = await saved.json() as { code?: string }; throw new Error(`Real snapshot save failed: ${saved.status} ${error.code ?? 'unknown'}`); }
  const repeated = await call('/me/snapshot', 'PUT', payload);
  assert(repeated.status === 200 && (await repeated.json() as { copy: { revision: number } }).copy.revision === 1, 'Real idempotency failed');
  assert((await call('/me/snapshot', 'PUT', { ...payload, requestId: randomUUID() })).status === 409, 'Real conflict rejection failed');
  assert((await call('/me/snapshot')).status === 200, 'Real snapshot read failed');
  const expected = accountId; accountId = randomUUID();
  assert((await call('/me/snapshot')).status === 409, 'Account-change protection failed'); accountId = expected;
  assert((await call('/auth/logout', 'POST', {})).status === 200, 'Real logout failed');
  assert((await call('/me')).status === 401, 'Session remained accessible');
  console.log('PASS: real Auth login, HttpOnly session, snapshot write/read, idempotency, conflict, account-change check, logout.');
} finally {
  server.closeAllConnections(); await new Promise<void>((resolve) => server.close(() => resolve()));
}
