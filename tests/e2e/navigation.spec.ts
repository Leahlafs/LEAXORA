import { expect, test } from '@playwright/test';

test('navegación, historial, enlace directo, preferencias y teclado', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Ir al contenido' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('main')).toBeFocused();
  await page.getByRole('link', { name: 'Explorar Syntax' }).click();
  await expect(page.getByRole('heading', { name: 'Ruta de aprendizaje' })).toBeVisible();
  await page.getByRole('link', { name: 'Mi progreso', exact: true }).click();
  await expect(page.getByText('Tu recorrido empieza aquí')).toBeVisible();
  await page.goBack();
  await expect(page.getByRole('link', { name: 'Syntax', exact: true })).toHaveAttribute('aria-current', 'page');
  await page.getByLabel('Apariencia · CHROMA').selectOption('sakura');
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Ruta de aprendizaje' })).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'sakura');
  await page.goto('/#/no-existe');
  await page.getByRole('link', { name: 'Volver a Inicio' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Inicio' })).toBeVisible();
});

for (const width of [360, 768, 1280, 1920]) {
  test(`reflujo y temas a ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    for (const theme of ['midnight', 'ocean', 'sakura']) {
      await page.getByLabel('Apariencia · CHROMA').selectOption(theme);
      for (const route of ['inicio', 'syntax', 'progreso', 'leccion/syntax-1/python', 'forge']) {
        await page.goto(`/#/${route}`);
        await expect(page.getByRole('main')).toBeVisible();
        await expect(page.getByText('Cargando vista…')).toHaveCount(0);
        if (route.startsWith('leccion/')) {
          await expect(page.getByRole('heading', { name: 'Leer una instrucción', exact: true })).toBeVisible();
          if ((width === 360 || width === 1280) && theme !== 'ocean') await page.screenshot({ path: `test-results/lesson-${width}-${theme}.png`, fullPage: true });
        }
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
      }
      await page.goto('/#/inicio');
      await page.screenshot({ path: `test-results/home-${width}-${theme}.png`, fullPage: true });
    }
  });
}

test('texto al 200% conserva contenido y controles sin desbordamiento', async ({ page }) => {
  await page.setViewportSize({ width: 768, height: 900 });
  await page.goto('/#/syntax');
  await page.addStyleTag({ content: 'html { font-size: 200%; }' });
  await expect(page.getByRole('heading', { name: 'Ruta de aprendizaje' })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});
