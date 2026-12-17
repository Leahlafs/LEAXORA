import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { catalog } from '../../packages/content/catalog';
import type { Lesson } from '../../packages/content/schema';
import { questionsForStage, stages } from '../../packages/domain/learning';

async function completeStages(page: Page, lesson: Lesson, language = 'python') {
  await page.goto(`/#/leccion/${lesson.id}/${language}`);
  for (const stage of stages.slice(0, 4)) {
    for (const q of questionsForStage(lesson, stage)) {
      const card = page.getByRole('region', { name: q.prompt, exact: true });
      await card.getByRole('radio', { name: q.options[q.correct]!, exact: true }).check();
      await card.getByRole('button', { name: 'Comprobar respuesta', exact: true }).click();
      await expect(card.getByText('Respuesta correcta.', { exact: true })).toBeVisible();
    }
    await page.getByRole('button', { name: /^Siguiente etapa:/ }).click();
  }
}
async function submitExam(page: Page, lesson: Lesson, pass: boolean) {
  for (const [index, q] of lesson.assessment.entries()) {
    const field = page.getByRole('group', { name: `${index + 1}. ${q.prompt}`, exact: true });
    await field.getByRole('radio', { name: q.options[pass ? q.correct : (q.correct + 1) % 3]!, exact: true }).check();
  }
  await page.getByRole('button', { name: 'Enviar evaluación', exact: true }).click();
}

test('lección completa: laboratorio, fallo, reanudación, aprobación, repaso y respaldo', async ({ page }) => {
  test.setTimeout(120000);
  const lesson = catalog[0]!;
  await page.goto('/#/leccion/syntax-1/python');
  const lab = page.getByRole('region', { name: 'Laboratorio 1', exact: true });
  await lab.getByLabel('Tu predicción de la salida').fill('4');
  await lab.getByRole('button', { name: 'Comparar y observar' }).click();
  await lab.getByRole('button', { name: 'Avanzar un paso' }).click();
  await expect(lab.getByText('Tu predicción coincide con la salida.')).toBeVisible();
  await completeStages(page, lesson);
  await expect(page.getByRole('button', { name: 'Microreto opcional' })).toHaveCount(0);
  await page.getByRole('button', { name: 'Iniciar evaluación', exact: true }).click();
  await submitExam(page, lesson, false);
  await expect(page.getByRole('heading', { name: /0\/3/ })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('heading', { name: /0\/3/ })).toBeVisible();
  await page.getByRole('button', { name: 'Crear otro intento' }).click();
  const first = lesson.assessment[0]!;
  await page.getByRole('group', { name: `1. ${first.prompt}`, exact: true }).getByRole('radio', { name: first.options[first.correct]!, exact: true }).check();
  await page.reload();
  await expect(page.getByRole('group', { name: `1. ${first.prompt}`, exact: true }).getByRole('radio', { name: first.options[first.correct]!, exact: true })).toBeChecked();
  await submitExam(page, lesson, true);
  await expect(page.getByRole('heading', { name: /3\/3 · Lección aprobada/ })).toBeVisible();
  await page.getByRole('button', { name: '1. Teoría', exact: true }).click();
  await expect(page.getByRole('button', { name: '5. Evaluación', exact: true })).toBeEnabled();
  await page.getByText('Mis notas de esta lección', { exact: true }).first().click();
  await page.getByRole('textbox', { name: 'Mis notas de esta lección' }).fill('Fixture: mostrar no equivale a asignar.');
  await page.getByRole('button', { name: 'Guardar nota' }).click();
  await page.reload();
  await page.getByText('Mis notas de esta lección', { exact: true }).first().click();
  await expect(page.getByRole('textbox', { name: 'Mis notas de esta lección' })).toHaveValue('Fixture: mostrar no equivale a asignar.');
  await page.goto('/#/progreso');
  await expect(page.getByText('1/9', { exact: true })).toBeVisible();
  await expect(page.getByText('40', { exact: true })).toBeVisible();
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Descargar respaldo', exact: true }).click();
  expect((await download).suggestedFilename()).toBe('leaxora-progreso.json');
  await page.goto('/#/leccion/syntax-2/javascript');
  await expect(page.getByText(/Primero aprueba la lección anterior/)).toBeVisible();
});

test('curso completo de nueve lecciones por interfaz y XP único', async ({ page }) => {
  test.setTimeout(240000);
  for (const lesson of catalog) {
    await completeStages(page, lesson);
    await page.getByRole('button', { name: 'Iniciar evaluación', exact: true }).click();
    await submitExam(page, lesson, true);
    await expect(page.getByRole('heading', { name: /3\/3 · Lección aprobada/ })).toBeVisible();
  }
  await page.reload();
  await page.goto('/#/progreso');
  await expect(page.getByText('9/9', { exact: true })).toBeVisible();
  await expect(page.getByText('8/8', { exact: true })).toBeVisible();
  await expect(page.getByText('420', { exact: true })).toBeVisible();
});

test('Forge acepta una fórmula equivalente y rechaza comentarios y unidades equivocadas', async ({ page }) => {
  await page.goto('/#/forge');
  await page.getByLabel('Expresión de peso neto').fill('(unidades / 1000) * g');
  await page.getByRole('button', { name: 'Probar con ocho casos' }).click();
  await expect(page.getByRole('heading', { name: '8/8 casos correctos' })).toBeVisible();
  await page.getByLabel('Expresión de peso neto').fill('g * unidades / 1000 // comentario');
  await page.getByRole('button', { name: 'Probar con ocho casos' }).click();
  await expect(page.getByRole('heading', { name: '0/8 casos correctos' })).toBeVisible();
});

test('datos corruptos se conservan, permiten trabajar en sesión y restaurar con confirmación', async ({ page }) => {
  await page.addInitScript(() => { if (!sessionStorage.getItem('fixture-seeded')) { localStorage.setItem('leaxora.learning.v1', '{fixture-invalida'); sessionStorage.setItem('fixture-seeded', 'yes'); } });
  await page.goto('/#/progreso');
  await expect(page.getByRole('alert')).toContainText('No se pudo leer el progreso local');
  expect(await page.evaluate(() => localStorage.getItem('leaxora.learning.v1'))).toBe('{fixture-invalida');
  await page.getByText('Restaurar un respaldo local', { exact: true }).click();
  const backup = { format: 'leaxora-local-backup', schemaVersion: 1, learning: { schemaVersion: 1, revision: 0, entries: {}, last: null } };
  await page.getByLabel('Archivo JSON').setInputFiles({ name: 'fixture-respaldo.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(backup)) });
  await expect(page.getByRole('button', { name: 'Restaurar y recargar' })).toBeDisabled();
  await page.getByRole('checkbox', { name: 'Confirmo reemplazar el progreso con este respaldo.' }).check();
  await page.getByRole('button', { name: 'Restaurar y recargar' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Mi progreso' })).toBeVisible();
  await expect(page.getByRole('alert')).toHaveCount(0);
  expect(await page.evaluate(() => localStorage.getItem('leaxora.learning.original-before-import.v1'))).toBe('{fixture-invalida');
});

test('personalización bloquea bajo contraste y conserva concentración al recargar', async ({ page }) => {
  await page.goto('/');
  await page.getByText('Personalizar y concentrarme', { exact: true }).click();
  await page.getByLabel('Color de fondo').fill('#ffffff');
  await page.getByLabel('Color de acento').fill('#ffffff');
  await expect(page.getByRole('button', { name: 'Aplicar paleta' })).toBeDisabled();
  await page.getByLabel('Color de acento').fill('#000000');
  await page.getByRole('button', { name: 'Aplicar paleta' }).click();
  await page.getByRole('checkbox', { name: 'Modo concentración' }).check();
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'custom');
  await expect(page.locator('html')).toHaveAttribute('data-focus', 'true');
  await page.getByText('Personalizar y concentrarme', { exact: true }).click();
  await page.getByRole('checkbox', { name: 'Modo concentración' }).uncheck();
  await expect(page.getByRole('button', { name: /PIXEL/ })).toBeVisible();
});
