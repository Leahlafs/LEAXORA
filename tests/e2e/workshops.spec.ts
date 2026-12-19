import { expect, test } from '@playwright/test';
import { diagnosticIds, findWorkshop, workshops } from '../../packages/content/workshops';

test('los veinte talleres permiten practicar, guardar y reanudar en móvil', async ({ page }) => {
  test.setTimeout(90000);
  await page.setViewportSize({ width: 360, height: 900 });
  for (const workshop of workshops) {
    await page.goto(`/#/modulo/${workshop.id}`);
    await expect(page.getByRole('heading', { level: 1, name: workshop.title })).toBeVisible();
    await page.getByLabel(workshop.fields[0]!, { exact: true }).fill(`Fixture de prueba: ${workshop.id}`);
    const quiz = page.getByRole('group', { name: workshop.question, exact: true });
    await quiz.getByRole('radio').nth(workshop.correct).check();
    await page.getByRole('button', { name: 'Comprobar respuesta', exact: true }).click();
    await expect(page.getByText(`Correcto. ${workshop.explanation}`, { exact: true })).toBeVisible();
    await page.reload();
    await expect(page.getByLabel(workshop.fields[0]!, { exact: true })).toHaveValue(`Fixture de prueba: ${workshop.id}`);
    await expect(page.getByText(`Correcto. ${workshop.explanation}`, { exact: true })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  }
  await page.goto('/#/modulos');
  await page.getByLabel('Buscar módulos').fill('algorithms');
  await expect(page.locator('.module-card')).toHaveCount(1);
  await page.getByLabel('Buscar módulos').fill('sin coincidencias');
  await expect(page.getByText('No hay módulos para este filtro.', { exact: false })).toBeVisible();
});

test('algoritmos, inventario y depuración comprueban entradas y resultados', async ({ page }) => {
  await page.goto('/#/modulo/algorithms');
  await page.getByLabel('Modelo', { exact: true }).selectOption('binary');
  await page.getByLabel('Lista de enteros').fill('7,2');
  await page.getByLabel('Mi predicción', { exact: true }).fill('0');
  await page.getByRole('button', { name: 'Comprobar predicción' }).click();
  await expect(page.getByRole('alert')).toContainText('ordenada');
  await page.getByLabel('Lista de enteros').fill('2,4,7');
  await page.getByLabel('Mi predicción', { exact: true }).fill('2');
  await page.getByRole('button', { name: 'Comprobar predicción' }).click();
  await expect(page.getByText('La predicción coincide.', { exact: true })).toBeVisible();
  await page.goto('/#/modulo/logic');
  await page.getByLabel('Saldo inicial').fill('4');
  await page.getByLabel('Cantidad a retirar').fill('5');
  await page.getByLabel('Mi predicción', { exact: true }).fill('4');
  await page.getByRole('button', { name: 'Comprobar predicción' }).click();
  await expect(page.getByText('Retirada rechazada: el saldo se conserva.', { exact: true })).toBeVisible();
  await page.goto('/#/modulo/debug');
  await page.getByLabel('Lista de enteros').fill('7');
  await page.getByLabel('Mi predicción', { exact: true }).fill('0');
  await page.getByRole('button', { name: 'Comprobar predicción' }).click();
  await expect(page.getByText('Esperado: 7. El defecto se reproduce.')).toBeVisible();
  await page.getByLabel('Aplicar corrección:', { exact: false }).check();
  await page.getByLabel('Mi predicción', { exact: true }).fill('7');
  await page.getByRole('button', { name: 'Comprobar predicción' }).click();
  await expect(page.getByText('Esperado: 7. Coincide para esta entrada.')).toBeVisible();
});

test('Workbench conserva índice independiente del archivo de trabajo', async ({ page }) => {
  await page.goto('/#/modulo/workbench');
  await page.getByLabel('Archivo de trabajo').fill('versión A');
  await page.getByRole('button', { name: 'Preparar instantánea' }).click();
  await page.getByLabel('Archivo de trabajo').fill('versión B');
  await page.getByLabel('Mi predicción del commit').fill('versión A');
  await page.getByRole('button', { name: 'Crear commit simulado' }).click();
  await expect(page.getByText('Tu predicción coincide con el commit.')).toBeVisible();
  await page.reload();
  await expect(page.getByLabel('Archivo de trabajo')).toHaveValue('versión B');
  await expect(page.locator('pre').last()).toHaveText('versión A');
});

test('Assess reanuda, entrega y conserva intentos; AURA respeta evaluación pendiente', async ({ page }) => {
  await page.goto('/#/modulo/assess');
  await page.getByRole('button', { name: 'Iniciar diagnóstico' }).click();
  await expect(page.getByRole('button', { name: 'Entregar diagnóstico' })).toBeDisabled();
  const first = findWorkshop(diagnosticIds[0]!)!;
  await page.getByRole('group', { name: `1. ${first.question}`, exact: true }).getByRole('radio').nth(first.correct).check();
  await page.goto('/#/modulo/aura');
  await expect(page.getByText('Hay una evaluación pendiente.', { exact: false })).toBeVisible();
  await page.goto('/#/modulo/assess');
  await expect(page.getByRole('group', { name: `1. ${first.question}`, exact: true }).getByRole('radio').nth(first.correct)).toBeChecked();
  for (const [i, id] of diagnosticIds.entries()) {
    const w = findWorkshop(id)!;
    await page.getByRole('group', { name: `${i + 1}. ${w.question}`, exact: true }).getByRole('radio').nth(w.correct).check();
  }
  await page.getByRole('button', { name: 'Entregar diagnóstico' }).click();
  await expect(page.getByText('Resultado del diagnóstico: 4/4.', { exact: false })).toBeVisible();
  await page.reload();
  await expect(page.getByText('Resultado del diagnóstico: 4/4.', { exact: false })).toBeVisible();
  await page.getByRole('button', { name: 'Nuevo intento de diagnóstico' }).click();
  await page.getByText('Historial de diagnóstico (1)', { exact: true }).click();
  await expect(page.getByText('Intento 1: 4/4', { exact: true })).toBeVisible();
});

test('referencias, borradores y reto tienen acciones verificables', async ({ page }) => {
  await page.goto('/#/modulo/radar');
  await page.getByLabel('Guardar lectura: Git', { exact: true }).check();
  await page.getByLabel('Decisión personal: Git', { exact: true }).selectOption('explore');
  await page.reload();
  await page.getByLabel('Solo guardadas').check();
  await expect(page.getByRole('heading', { name: 'git add: preparar una instantánea' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Array.map: transformación de colecciones' })).toHaveCount(0);
  await page.goto('/#/modulo/authoring');
  await page.getByRole('button', { name: 'Cargar plantilla original de Syntax 1' }).click();
  await page.getByRole('button', { name: 'Validar estructura' }).click();
  await expect(page.getByText('Estructura válida: 1 lecciones.', { exact: false })).toBeVisible();
  await page.getByLabel('Catálogo JSON en borrador').fill('{}');
  await page.getByRole('button', { name: 'Validar estructura' }).click();
  await expect(page.getByText('Formato inválido:', { exact: false })).toBeVisible();
  await page.goto('/#/modulo/arena');
  await page.getByRole('button', { name: 'Iniciar reto de Arena', exact: true }).click();
  await page.getByLabel('Expresión del reto').fill('g * unidades / 1000');
  await page.getByRole('button', { name: 'Evaluar ocho casos' }).click();
  await expect(page.getByText('Casos superados: 8/8')).toBeVisible();
});

test('respaldo validado exige confirmación y conserva el original', async ({ page }) => {
  await page.goto('/#/modulo/academy');
  await page.getByLabel('Regla de acceso', { exact: true }).fill('Fixture original');
  await page.getByText('Respaldo y recuperación de talleres', { exact: true }).click();
  await page.getByLabel('Respaldo JSON de talleres').setInputFiles({ name: 'invalid.json', mimeType: 'application/json', buffer: Buffer.from('{}') });
  await expect(page.getByText('Respaldo de talleres incompatible.', { exact: false })).toBeVisible();
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('leaxora.workshops.v1')!) as { entries: { academy: { fields: Record<string, string> } } });
  saved.entries.academy.fields['draft-0'] = 'Fixture restaurada';
  await page.getByLabel('Respaldo JSON de talleres').setInputFiles({ name: 'valid.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify({ format: 'leaxora-workshops-backup', version: 1, workshops: saved })) });
  await expect(page.getByRole('button', { name: 'Restaurar talleres y recargar' })).toBeDisabled();
  await page.getByLabel('Confirmo reemplazar mis talleres con este respaldo.').check();
  await page.getByRole('button', { name: 'Restaurar talleres y recargar' }).click();
  await expect(page.getByLabel('Regla de acceso', { exact: true })).toHaveValue('Fixture restaurada');
  expect(await page.evaluate(() => localStorage.getItem('leaxora.workshops.original-before-import.v1'))).toContain('Fixture original');
});

test('datos corruptos no se sobrescriben y el trabajo sigue exportable', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => localStorage.setItem('leaxora.workshops.v1', '{broken'));
  await page.goto('/#/modulo/nexus'); await page.reload();
  await expect(page.getByRole('alert')).toContainText('Se conservan los originales');
  await page.getByLabel('Comentario de revisión', { exact: true }).fill('Fixture de sesión recuperable');
  expect(await page.evaluate(() => localStorage.getItem('leaxora.workshops.v1'))).toBe('{broken');
  const downloading = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Exportar talleres de esta sesión' }).click();
  expect((await downloading).suggestedFilename()).toBe('leaxora-talleres.json');
});

test('catálogo y taller conservan reflujo de escritorio y texto ampliado', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 1000 });
  await page.goto('/#/modulos');
  await expect(page.locator('.module-card')).toHaveCount(20);
  await page.screenshot({ path: 'test-results/modules-1280.png', fullPage: true });
  await page.goto('/#/modulo/algorithms');
  await page.getByLabel('Mi predicción', { exact: true }).fill('2');
  await page.getByRole('button', { name: 'Comprobar predicción' }).click();
  await page.screenshot({ path: 'test-results/algorithms-1280.png', fullPage: true });
  await page.setViewportSize({ width: 360, height: 900 });
  await page.screenshot({ path: 'test-results/algorithms-360.png', fullPage: true });
  await page.addStyleTag({ content: 'html { font-size: 200%; }' });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});

test('conflicto entre pestañas conserva el disco y permite exportar la sesión', async ({ page, context }) => {
  await page.goto('/#/modulo/blueprint');
  const other = await context.newPage();
  await other.goto('/#/modulo/blueprint');
  await page.getByLabel('Modelo de datos y restricciones', { exact: true }).fill('Fixture guardada por primera pestaña');
  await expect(other.getByRole('alert')).toContainText('otra pestaña');
  await other.getByLabel('Modelo de datos y restricciones', { exact: true }).fill('Fixture privada de segunda sesión');
  expect(await other.evaluate(() => localStorage.getItem('leaxora.workshops.v1'))).toContain('Fixture guardada por primera pestaña');
  expect(await other.evaluate(() => localStorage.getItem('leaxora.workshops.v1'))).not.toContain('Fixture privada de segunda sesión');
  await other.close();
});
