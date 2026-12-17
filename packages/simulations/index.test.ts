import { expect, it } from 'vitest';
import { catalog } from '../content/catalog';
import { simulate } from './index';
for (const lesson of catalog) {
  it(`${lesson.id}: modelos deterministas, código sincronizado y salida final`, () => {
    for (const language of ['python', 'javascript'] as const) for (let variant = 0; variant < 4; variant++) for (const a of [0, 4, 10]) for (const b of [1, 3, 5]) {
      const model = simulate(lesson.kind, variant, a, b, language);
      expect(model.code.length).toBeGreaterThan(0);
      expect(model.steps.at(-1)?.output).toBe(model.result);
      expect(model).toEqual(simulate(lesson.kind, variant, a, b, language));
      expect(model.steps.length).toBeLessThanOrEqual(13);
    }
  });
}
it('valida resultados de frontera y diferencias de representación entre lenguajes', () => {
  expect(simulate('instruction', 3, 4, 2, 'python').result).toBe('6');
  expect(simulate('variables', 2, 4, 2, 'javascript').result).toBe('4');
  expect(simulate('operators', 0, 4, 2, 'python').result).toBe('8');
  expect(simulate('operators', 1, 4, 2, 'python').result).toBe('12');
  expect(simulate('control', 0, 4, 4, 'python').result).toBe('no cumple');
  expect(simulate('control', 1, 4, 4, 'python').result).toBe('cumple');
  expect(simulate('functions', 3, 0, 1, 'python').result).toBe('0.0');
  expect(simulate('collections', 2, 10, 5, 'python').result).toBe('3');
  expect(simulate('modules', 0, 4, 2, 'python').result).toBe('4.0');
  expect(simulate('modules', 0, 4, 2, 'javascript').result).toBe('4');
  expect(simulate('professional', 0, 0, 2, 'javascript').result).toBe('0');
  expect(simulate('loops', 0, 3, 1, 'python').result).toBe('6');
  expect(simulate('loops', 3, 0, 2, 'python').result).toBe('1');
  expect(() => simulate('loops', 0, 1000, 2, 'python')).toThrow();
});
