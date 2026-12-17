import { describe, expect, it } from 'vitest';
import { getMessages, resolveLocale } from './index';

describe('Selección segura del idioma', () => {
  it.each(['es', 'es-DO', 'ES-es', 'en', '', null, undefined, {}, '__proto__'])('usa español para %j', (input) => {
    expect(resolveLocale(input)).toBe('es');
    expect(getMessages(input).skip).toBe('Ir al contenido');
  });
});
