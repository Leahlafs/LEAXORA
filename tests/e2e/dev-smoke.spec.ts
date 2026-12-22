import { expect, test } from '@playwright/test';
test('desarrollo real: CSS, módulos, curso y tema sin overlay de Vite', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('response', (response) => { if (response.status() >= 400) errors.push(`${response.status()} ${response.url()}`); });
  await page.goto('/');
  await expect(page.getByRole('heading', { name: /Aprender a comprender/ })).toBeVisible();
  await page.getByLabel('Apariencia · CHROMA').selectOption('sakura');
  await page.getByRole('link', { name: 'Continuar aprendizaje' }).click();
  await expect(page.getByRole('heading', { name: 'Leer una instrucción', exact: true })).toBeVisible();
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--primary').trim())).toBe('#a71561');
  await expect(page.locator('vite-error-overlay')).toHaveCount(0);
  await page.getByRole('link', { name: 'Módulos', exact: true }).click();
  await expect(page.locator('.module-card')).toHaveCount(20);
  await page.getByRole('link', { name: 'Abrir Academy', exact: true }).click();
  await page.getByLabel('Condición A', { exact: true }).selectOption('true');
  await page.getByLabel('Mi predicción', { exact: true }).fill('false');
  await page.getByRole('button', { name: 'Comprobar predicción' }).click();
  await expect(page.getByText('La predicción coincide.', { exact: true })).toBeVisible();
  expect(errors).toEqual([]);
});

test('cuentas y configuración local protegida en desarrollo', async ({ page, request }) => {
  await page.goto('/#/cuenta');
  await expect(page.getByRole('heading', { name: 'Conserva una copia entre dispositivos' })).toBeVisible();
  await expect(page.getByRole('heading', { name: /Iniciar sesión|Cuentas sin configurar/ })).toBeVisible();
  await expect(page.locator('vite-error-overlay')).toHaveCount(0);
  const configPath = `${process.cwd().replaceAll('\\', '/')}/.local/account-server.json`;
  const response = await request.get(`/@fs/${configPath}`);
  expect([403, 404]).toContain(response.status());
});
