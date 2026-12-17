import { expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
const css = readFileSync(resolve(process.cwd(), 'apps/web/src/themes.css'), 'utf8');
function luminance(hex: string): number {
  const channels = [1, 3, 5].map((start) => {
    const value = Number.parseInt(hex.slice(start, start + 2), 16) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return channels[0]! * 0.2126 + channels[1]! * 0.7152 + channels[2]! * 0.0722;
}
function ratio(a: string, b: string): number {
  const values = [luminance(a), luminance(b)];
  return (Math.max(...values) + 0.05) / (Math.min(...values) + 0.05);
}

for (const theme of ['midnight', 'ocean', 'sakura']) {
  it(`${theme}: contraste de texto, botones y foco`, () => {
    const body = css.match(new RegExp(`:root\\[data-theme='${theme}'\\]\\s*\\{([^}]+)\\}`))?.[1];
    expect(body).toBeDefined();
    const tokens = Object.fromEntries([...body!.matchAll(/--(\w+):\s*(#[\da-f]{6})/gi)].map((match) => [match[1], match[2]])) as Record<string, string>;
    for (const background of ['background', 'surface', 'surfaceRaised', 'selected']) {
      for (const foreground of ['text', 'textMuted', 'primary', 'secondary']) {
        expect(ratio(tokens[foreground]!, tokens[background]!), `${foreground}/${background}`).toBeGreaterThanOrEqual(4.5);
      }
      expect(ratio(tokens.focusRing!, tokens[background]!), `foco/${background}`).toBeGreaterThanOrEqual(3);
    }
    expect(ratio(tokens.onPrimary!, tokens.primary!), 'texto del botón').toBeGreaterThanOrEqual(4.5);
    expect(ratio(tokens.border!, tokens.surfaceRaised!), 'borde del selector').toBeGreaterThanOrEqual(3);
  });
}
