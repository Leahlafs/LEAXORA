import { validPalette } from './colors';
export const themeIds = ['midnight', 'ocean', 'sakura', 'custom'] as const;
export type ThemeId = typeof themeIds[number];
export type Preferences = { version: 1; theme: ThemeId; custom?: { background: string; primary: string }; focus?: boolean; reduceMotion?: boolean };
export const defaultPreferences: Preferences = { version: 1, theme: 'midnight' };
export function isThemeId(value: unknown): value is ThemeId {
  return typeof value === 'string' && themeIds.some((id) => id === value);
}
export function parsePreferences(value: unknown): Preferences | null {
  if (!value || typeof value !== 'object' || !('version' in value) || !('theme' in value)) return null;
  if (value.version !== 1 || !isThemeId(value.theme)) return null;
  const result: Preferences = { version: 1, theme: value.theme };
  if ('custom' in value) {
    const custom = value.custom;
    if (!custom || typeof custom !== 'object' || !('background' in custom) || !('primary' in custom) || !validPalette(custom.background, custom.primary)) return null;
    result.custom = { background: custom.background as string, primary: custom.primary as string };
  }
  if (result.theme === 'custom' && !result.custom) return null;
  if ('focus' in value) { if (typeof value.focus !== 'boolean') return null; result.focus = value.focus; }
  if ('reduceMotion' in value) { if (typeof value.reduceMotion !== 'boolean') return null; result.reduceMotion = value.reduceMotion; }
  return result;
}
