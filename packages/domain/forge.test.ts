import { expect, it } from 'vitest';
import { evaluateExpression, evaluateForge } from './forge';
it.each(['g * unidades / 1000', '(unidades / 1000) * g', 'g / (1000 / (unidades + 1)) - g / 1000'])('comprueba resultados equivalentes: %s', (source) => {
  expect(evaluateForge(source).every((r) => r.passed)).toBe(true);
});
it.each(['g * unidades', '18.72', 'g * unidades / 0', 'g * unidades / 1000 // comentario', 'Math.random()', 'globalThis', 'g; unidades', 'g = 1', '(()=>1)()', 'g ** 2', '()'])('rechaza fórmulas incorrectas o sintaxis no admitida: %s', (source) => {
  expect(evaluateForge(source).every((r) => r.passed)).toBe(false);
});
it('respeta precedencia, signos y límites de profundidad', () => {
  expect(evaluateExpression('-(2 + 3) * 4', 0, 1)).toBe(-20);
  expect(() => evaluateExpression('('.repeat(40) + '1' + ')'.repeat(40), 0, 1)).toThrow();
});
