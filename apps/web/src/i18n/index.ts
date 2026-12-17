import { es } from './es';

export const defaultLocale = 'es';
export type Locale = typeof defaultLocale;
export type MessageKey = keyof typeof es;
type Messages = Record<MessageKey, string>;
const catalogs: Record<Locale, Messages> = { es };

// Todo locale externo se valida y vuelve al español si no está soportado.
export function resolveLocale(value: unknown): Locale {
  if (typeof value === 'string' && value.toLowerCase().split('-')[0] === 'es') {
    return 'es';
  }
  return defaultLocale;
}

export function getMessages(locale: unknown = defaultLocale): Messages {
  return catalogs[resolveLocale(locale)];
}
