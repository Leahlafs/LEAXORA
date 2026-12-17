import { describe, expect, it } from 'vitest';
import { parsePreferences } from './model';
describe('Validación de preferencias', () => {
  it.each([null, [], {}, 'sakura', { version: 2, theme: 'sakura' }, { version: 1, theme: '__proto__' }])('rechaza datos no admitidos %j', (input) => {
    expect(parsePreferences(input)).toBeNull();
  });
  it('acepta únicamente campos conocidos', () => {
    expect(parsePreferences({ version: 1, theme: 'sakura', extra: 'fixture' })).toEqual({ version: 1, theme: 'sakura' });
  });
});
