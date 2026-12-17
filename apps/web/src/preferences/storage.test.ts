import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { preferencesKey, readPreferences } from './storage';
beforeEach(() => window.localStorage.clear());
afterEach(() => vi.restoreAllMocks());
describe('Lectura de preferencias', () => {
  it('no escribe por abrir la aplicación por primera vez', () => {
    expect(readPreferences()).toEqual({ preferences: { version: 1, theme: 'midnight' }, issue: null });
    expect(window.localStorage.getItem(preferencesKey)).toBeNull();
  });
  it.each(['{incompleto', '{"version":9,"theme":"sakura"}'])('conserva datos inválidos o futuros: %s', (raw) => {
    window.localStorage.setItem(preferencesKey, raw);
    expect(readPreferences().issue).toBe('invalid');
    expect(window.localStorage.getItem(preferencesKey)).toBe(raw);
  });
  it('tolera storage bloqueado', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => { throw new Error('Fixture: bloqueado'); });
    expect(readPreferences().issue).toBe('unavailable');
  });
});
