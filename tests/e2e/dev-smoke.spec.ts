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
  expect(errors).toEqual([]);
});
