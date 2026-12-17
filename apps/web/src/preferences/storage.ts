import { defaultPreferences, parsePreferences } from './model';
import type { Preferences } from './model';
export const preferencesKey = 'leaxora.preferences.v1';
export type PreferenceResult = { preferences: Preferences; issue: 'invalid' | 'unavailable' | null };
export function readPreferences(): PreferenceResult {
  try {
    const raw = window.localStorage.getItem(preferencesKey);
    if (raw === null) return { preferences: defaultPreferences, issue: null };
    const preferences = parsePreferences(JSON.parse(raw) as unknown);
    return { preferences: preferences ?? defaultPreferences, issue: preferences ? null : 'invalid' };
  } catch (error) {
    return { preferences: defaultPreferences, issue: error instanceof SyntaxError ? 'invalid' : 'unavailable' };
  }
}
export function savePreferences(preferences: Preferences): boolean {
  try {
    window.localStorage.setItem(preferencesKey, JSON.stringify(preferences));
    return true;
  } catch { return false; }
}
