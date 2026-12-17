import { useEffect, useState } from 'react';
import { getMessages } from '../i18n';
import { isThemeId } from '../preferences/model';
import type { Preferences } from '../preferences/model';
import { readableText, validPalette } from '../preferences/colors';
import { readPreferences, savePreferences } from '../preferences/storage';
export function ThemePicker() {
  const m = getMessages();
  const [initial] = useState(readPreferences);
  const [preferences, setPreferences] = useState(initial.preferences);
  const [background, setBackground] = useState(initial.preferences.custom?.background ?? '#0b0d17');
  const [primary, setPrimary] = useState(initial.preferences.custom?.primary ?? '#f279b8');
  const [notice, setNotice] = useState(initial.issue === 'invalid' ? m.themeInvalid : initial.issue ? m.themeUnavailable : '');
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = preferences.theme;
    root.dataset.focus = String(preferences.focus ?? false);
    root.dataset.reduceMotion = String(preferences.reduceMotion ?? false);
    const names = ['background', 'surface', 'surfaceRaised', 'codeBackground', 'selected', 'text', 'textMuted', 'border', 'primary', 'secondary', 'focusRing', 'onPrimary'];
    for (const name of names) root.style.removeProperty(`--${name}`);
    root.style.removeProperty('color-scheme');
    if (preferences.theme === 'custom' && preferences.custom) {
      const palette = preferences.custom;
      const text = readableText(palette.background);
      for (const name of ['background', 'surface', 'surfaceRaised', 'codeBackground', 'selected']) root.style.setProperty(`--${name}`, palette.background);
      for (const name of ['text', 'textMuted', 'border']) root.style.setProperty(`--${name}`, text);
      for (const name of ['primary', 'secondary', 'focusRing']) root.style.setProperty(`--${name}`, palette.primary);
      root.style.setProperty('--onPrimary', readableText(palette.primary));
      root.style.setProperty('color-scheme', text === '#ffffff' ? 'dark' : 'light');
    }
  }, [preferences]);
  function update(next: Preferences) { setPreferences(next); setNotice(savePreferences(next) ? m.themeSaved : m.themeUnavailable); }
  return <div className="theme-picker">
    <label htmlFor="theme">{m.appearance}</label>
    <select id="theme" value={preferences.theme} onChange={(event) => {
      const next = event.target.value;
      if (!isThemeId(next)) return;
      if (next === 'custom' && !preferences.custom) return;
      update({ ...preferences, theme: next });
    }}>
      <option value="midnight">Midnight Rose</option><option value="ocean">Ocean Blue</option><option value="sakura">Sakura</option>
      {preferences.custom && <option value="custom">Personalizado</option>}
    </select>
    <p className="preference-notice" role="status">{notice}</p>
    <details className="appearance-details"><summary>Personalizar y concentrarme</summary><label className="field-label">Color de fondo<input type="color" value={background} onChange={(event) => setBackground(event.target.value)} /></label><label className="field-label">Color de acento<input type="color" value={primary} onChange={(event) => setPrimary(event.target.value)} /></label><button className="button secondary" disabled={!validPalette(background, primary)} onClick={() => update({ ...preferences, theme: 'custom', custom: { background, primary } })}>Aplicar paleta</button>{!validPalette(background, primary) && <p role="status">El acento necesita un contraste mínimo de 4.5:1 con el fondo.</p>}<label className="answer-option"><input type="checkbox" checked={preferences.focus ?? false} onChange={(event) => update({ ...preferences, focus: event.target.checked })} />Modo concentración</label><label className="answer-option"><input type="checkbox" checked={preferences.reduceMotion ?? false} onChange={(event) => update({ ...preferences, reduceMotion: event.target.checked })} />Reducir movimiento</label><p>El modo concentración oculta adornos y PIXEL. Puedes desactivarlo aquí; la navegación permanece disponible.</p></details>
  </div>;
}
