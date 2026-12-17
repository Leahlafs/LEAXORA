export const isHexColor = (value: unknown): value is string => typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value);
function luminance(hex: string) {
  const values = [1, 3, 5].map((start) => {
    const channel = Number.parseInt(hex.slice(start, start + 2), 16) / 255;
    return channel <= .04045 ? channel / 12.92 : ((channel + .055) / 1.055) ** 2.4;
  });
  return values[0]! * .2126 + values[1]! * .7152 + values[2]! * .0722;
}
export function contrast(a: string, b: string) {
  const x = luminance(a), y = luminance(b);
  return (Math.max(x, y) + .05) / (Math.min(x, y) + .05);
}
export function readableText(background: string) { return contrast('#ffffff', background) >= contrast('#000000', background) ? '#ffffff' : '#000000'; }
export function validPalette(background: unknown, primary: unknown): boolean { return isHexColor(background) && isHexColor(primary) && contrast(background, primary) >= 4.5; }
