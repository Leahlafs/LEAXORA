import { beforeEach, afterEach, expect, it, vi } from 'vitest';
import { emptyState } from '../../../../packages/domain/learning';
import { learningKey, loadLearning, saveLearning } from './storage';
beforeEach(() => localStorage.clear());
afterEach(() => vi.restoreAllMocks());
it('conserva datos corruptos y ajenos sin sobrescribir al leer', () => {
  localStorage.setItem(learningKey, '{fixture-invalida');
  localStorage.setItem('leaxora-demo-v1', 'fixture-ajena');
  expect(loadLearning().blocked).toBe(true);
  expect(saveLearning(emptyState(), 0)).not.toBeNull();
  expect(localStorage.getItem(learningKey)).toBe('{fixture-invalida');
  expect(localStorage.getItem('leaxora-demo-v1')).toBe('fixture-ajena');
});
it('no pierde la revisión de otra pestaña', () => {
  const other = { ...emptyState(), revision: 3 };
  localStorage.setItem(learningKey, JSON.stringify(other));
  expect(saveLearning({ ...emptyState(), revision: 1 }, 0)).toContain('otra pestaña');
  expect(loadLearning().state.revision).toBe(3);
});
it('informa cuota agotada sin afirmar guardado', () => {
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('Fixture: cuota'); });
  expect(saveLearning(emptyState(), 0)).toContain('No se pudo guardar');
});
it('guarda y reanuda un estado compatible', () => {
  expect(saveLearning(emptyState(), 0)).toBeNull();
  expect(loadLearning()).toEqual({ state: emptyState(), problem: null, blocked: false });
});
