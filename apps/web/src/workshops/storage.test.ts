import { beforeEach, expect, it, vi } from 'vitest';
import { emptyWorkshops } from '../../../../packages/domain/workshops';
import { loadWorkshops, saveWorkshops, workshopsKey } from './storage';
beforeEach(() => { vi.restoreAllMocks(); localStorage.clear(); });
it('empieza vacío, guarda y detecta revisión concurrente', () => {
  expect(loadWorkshops().problem).toBe('');
  expect(saveWorkshops({ ...emptyWorkshops(), revision: 1 }, 0)).toBe('');
  expect(loadWorkshops().state.revision).toBe(1);
  expect(saveWorkshops(emptyWorkshops(), 0)).toContain('otra pestaña');
  expect(loadWorkshops().state.revision).toBe(1);
});
it('no sobrescribe originales corruptos', () => {
  localStorage.setItem(workshopsKey, '{broken');
  expect(loadWorkshops().problem).toContain('originales');
  expect(saveWorkshops(emptyWorkshops(), 0)).not.toBe('');
  expect(localStorage.getItem(workshopsKey)).toBe('{broken');
});
it('comunica indisponibilidad y cuota', () => {
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('QuotaExceededError'); });
  expect(saveWorkshops(emptyWorkshops(), 0)).toContain('No se pudo guardar');
});
