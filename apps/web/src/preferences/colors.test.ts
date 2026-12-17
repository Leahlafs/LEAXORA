import { expect, it } from 'vitest';
import { contrast, validPalette, readableText } from './colors';
import { parsePreferences } from './model';
it('rechaza colores inválidos y bajo contraste', () => {
  expect(validPalette('#ffffff', '#ffffff')).toBe(false);
  expect(validPalette('url(remote)', '#ffffff')).toBe(false);
  expect(validPalette('#000000', '#ffffff')).toBe(true);
  expect(contrast('#000000', '#ffffff')).toBe(21);
  expect(readableText('#ffffff')).toBe('#000000');
});
it('lee preferencias antiguas y valida preferencias extendidas', () => {
  expect(parsePreferences({ version: 1, theme: 'midnight' })).toEqual({ version: 1, theme: 'midnight' });
  expect(parsePreferences({ version: 1, theme: 'custom' })).toBeNull();
  expect(parsePreferences({ version: 1, theme: 'custom', custom: { background: '#ffffff', primary: '#000000' }, focus: true })).toMatchObject({ focus: true });
});
