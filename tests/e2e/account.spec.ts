import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { emptyState } from '../../packages/domain/learning';
import { emptyWorkshops } from '../../packages/domain/workshops';
import type { AccountCopy } from '../../packages/domain/account';

// Browser fixtures intercept every account endpoint. No real signup or mail delivery.
async function accountFixture(page: Page, configured = true) {
  let signedIn = false; let conflict = false; let unavailable = false; let uploads = 0;
  let copy: AccountCopy | null = null;
  await page.route('**/api/v1/**', async (route) => {
    const request = route.request(); const path = new URL(request.url()).pathname;
    const reply = (status: number, data: unknown) => route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(data) });
    if (path.endsWith('/status')) return reply(200, { configured });
    if (unavailable) return reply(503, { code: 'FIXTURE_UNAVAILABLE', message: 'Servicio temporalmente no disponible (fixture).' });
    if (path.endsWith('/auth/register')) return reply(200, { message: 'Fixture de registro, sin correo enviado.' });
    if (path.endsWith('/auth/login')) { signedIn = true; return reply(200, { user: { id: '11111111-1111-4111-8111-111111111111', email: 'student@fixture.invalid' } }); }
    if (path.endsWith('/auth/logout')) { signedIn = false; return reply(200, { ok: true }); }
    if (!signedIn) return reply(401, { code: 'SIGNIN_REQUIRED', message: 'Inicia sesión.' });
    if (path.endsWith('/me')) return reply(200, { user: { id: '11111111-1111-4111-8111-111111111111', email: 'student@fixture.invalid' } });
    if (request.method() === 'PUT') {
      if (conflict) return reply(409, { code: 'REVISION_CONFLICT', message: 'La copia cambió desde otro dispositivo.' });
      const data = request.postDataJSON() as { snapshot: AccountCopy['snapshot'] };
      uploads++; copy = { revision: (copy?.revision ?? 0) + 1, updatedAt: '2026-01-01T00:00:00+00:00', snapshot: data.snapshot };
    }
    return reply(200, { copy });
  });
  return { uploads: () => uploads, conflict: () => { conflict = true; }, unavailable: () => { unavailable = true; }, setCopy: (next: AccountCopy) => { copy = next; } };
}
async function signIn(page: Page) {
  await page.goto('/#/cuenta');
  await page.getByLabel('Correo electrónico', { exact: true }).fill('student@fixture.invalid');
  await page.getByLabel('Contraseña', { exact: true }).fill('fixture-only-password');
  await page.getByRole('button', { name: 'Iniciar sesión', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Sesión de student@fixture.invalid' })).toBeVisible();
}
test('cuenta exige confirmación para subir; conserva copia tras recargar y datos locales al salir', async ({ page }) => {
  const fixture = await accountFixture(page);
  await page.goto('/#/modulo/academy');
  await page.getByLabel('Regla de acceso', { exact: true }).fill('Nota de fixture local');
  await signIn(page);
  expect(fixture.uploads()).toBe(0);
  await page.getByRole('button', { name: 'Consultar copia de mi cuenta' }).click();
  await expect(page.getByText('Todavía no hay una copia.', { exact: false })).toBeVisible();
  await page.getByRole('button', { name: 'Preparar envío a mi cuenta' }).click();
  await expect(page.getByRole('button', { name: 'Enviar copia confirmada' })).toBeDisabled();
  await page.getByLabel('Confirmo enviar mis notas y progreso y reemplazar la copia de mi cuenta.').check();
  await page.getByRole('button', { name: 'Enviar copia confirmada' }).click();
  await expect(page.getByText('Copia guardada en tu cuenta.', { exact: false })).toBeVisible();
  expect(fixture.uploads()).toBe(1);
  await page.reload();
  await page.getByRole('button', { name: 'Consultar copia de mi cuenta' }).click();
  await expect(page.getByText('versión 1,', { exact: false })).toBeVisible();
  await page.getByRole('button', { name: 'Cerrar sesión', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Iniciar sesión', exact: true })).toBeVisible();
  await page.goto('/#/modulo/academy');
  await expect(page.getByLabel('Regla de acceso', { exact: true })).toHaveValue('Nota de fixture local');
});
test('restaurar copia previsualizada conserva el original y conflictos no sobrescriben', async ({ page }) => {
  const fixture = await accountFixture(page);
  const workshops = emptyWorkshops(); workshops.entries.academy = { fields: { 'draft-0': 'Nota de fixture remota' }, selected: null, checked: false };
  fixture.setCopy({ revision: 1, updatedAt: '2026-01-01T00:00:00Z', snapshot: { version: 1, evidenceOrigin: 'local-unverified', learning: emptyState(), workshops } });
  await page.goto('/#/modulo/academy'); await page.getByLabel('Regla de acceso', { exact: true }).fill('Nota original antes de restaurar');
  await signIn(page);
  await page.getByRole('button', { name: 'Consultar copia de mi cuenta' }).click();
  await page.getByRole('button', { name: 'Preparar restauración en este navegador' }).click();
  await expect(page.getByRole('button', { name: 'Restaurar copia confirmada' })).toBeDisabled();
  await page.getByLabel('Confirmo reemplazar el progreso de este navegador con la copia de mi cuenta.').check();
  await page.getByRole('button', { name: 'Restaurar copia confirmada' }).click();
  await expect(page.getByRole('button', { name: 'Consultar copia de mi cuenta' })).toBeVisible();
  await page.goto('/#/modulo/academy');
  await expect(page.getByLabel('Regla de acceso', { exact: true })).toHaveValue('Nota de fixture remota');
  expect(await page.evaluate(() => localStorage.getItem('leaxora.account.previous.v1'))).toContain('Nota original antes de restaurar');
  await page.goto('/#/cuenta'); await page.getByRole('button', { name: 'Consultar copia de mi cuenta' }).click();
  await page.getByRole('button', { name: 'Preparar envío a mi cuenta' }).click();
  await page.getByLabel('Confirmo enviar mis notas y progreso y reemplazar la copia de mi cuenta.').check();
  fixture.conflict();
  await page.getByRole('button', { name: 'Enviar copia confirmada' }).click();
  await expect(page.getByText('La copia cambió desde otro dispositivo.', { exact: true })).toBeVisible();
  expect(fixture.uploads()).toBe(0);
});
test('errores de red y servicio sin configurar son visibles; registro no finge sesión', async ({ page }) => {
  const fixture = await accountFixture(page);
  await page.goto('/#/cuenta');
  await page.getByLabel('Correo electrónico', { exact: true }).fill('student@fixture.invalid');
  await page.getByLabel('Contraseña', { exact: true }).fill('fixture-only-password');
  await page.getByRole('button', { name: 'Crear cuenta', exact: true }).click();
  await expect(page.getByText('Si el registro es válido,', { exact: false })).toBeVisible();
  await expect(page.getByLabel('Contraseña', { exact: true })).toHaveValue('');
  fixture.unavailable();
  await page.getByLabel('Contraseña', { exact: true }).fill('fixture-only-password');
  await page.getByRole('button', { name: 'Iniciar sesión', exact: true }).click();
  await expect(page.getByText('Servicio temporalmente no disponible (fixture).', { exact: true })).toBeVisible();
  await page.unrouteAll(); await accountFixture(page, false); await page.reload();
  await expect(page.getByRole('heading', { name: 'Cuentas sin configurar' })).toBeVisible();
});
test('cuenta se adapta a móvil y limpia la vista ante cambio de sesión en otra pestaña', async ({ page }) => {
  await accountFixture(page); await page.setViewportSize({ width: 360, height: 900 }); await signIn(page);
  await page.getByRole('button', { name: 'Consultar copia de mi cuenta' }).click();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.screenshot({ path: 'test-results/account-360.png', fullPage: true });
  await page.evaluate(() => window.dispatchEvent(new StorageEvent('storage', { key: 'leaxora.account.session-change', newValue: 'fixture-notification' })));
  await expect(page.getByRole('heading', { name: 'Sesión de student@fixture.invalid' })).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Volver a conectar' })).toBeVisible();
});
