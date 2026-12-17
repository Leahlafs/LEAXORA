import { expect, it } from 'vitest';
import { catalog } from './catalog';
import { validateCatalog } from './schema';
it('publica nueve lecciones, 36 secciones y evaluaciones independientes versionadas', () => {
  expect(catalog).toHaveLength(9);
  expect(catalog.flatMap((l) => l.sections)).toHaveLength(36);
  expect(new Set(catalog.flatMap((l) => l.assessment.map((q) => q.id))).size).toBe(27);
});
it('rechaza preguntas sin solución válida, duplicados y ciclos de prerrequisitos', () => {
  const duplicate = structuredClone(catalog);
  duplicate[0]!.assessment[0]!.correct = 99;
  expect(() => validateCatalog(duplicate)).toThrow();
  expect(() => validateCatalog([catalog[0], catalog[0]])).toThrow();
  const cycle = structuredClone(catalog);
  cycle[0]!.prerequisite = 'syntax-9';
  expect(() => validateCatalog(cycle)).toThrow();
});
