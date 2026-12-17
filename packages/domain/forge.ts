export type ForgeCase = { grams: number; units: number; expected: number };
export const forgeCases: ForgeCase[] = [
  { grams: 12, units: 1560, expected: 18.72 }, { grams: 18, units: 900, expected: 16.2 },
  { grams: 43, units: 280, expected: 12.04 }, { grams: 0, units: 100, expected: 0 },
  { grams: 2.5, units: 17, expected: 0.0425 }, { grams: 10, units: 0, expected: 0 },
  { grams: 0.25, units: 20000, expected: 5 }, { grams: 0.1, units: 3, expected: 0.0003 },
];

// Gramática aritmética cerrada. No eval, Function, procesos ni lenguaje general.
export function evaluateExpression(source: string, grams: number, units: number): number {
  if (source.length > 300) throw new Error('La expresión admite hasta 300 caracteres.');
  const tokens = source.match(/(?:\d+(?:\.\d+)?|[a-zA-Z_][a-zA-Z_0-9]*|[()+\-*/]|\S)/g) ?? [];
  if (!tokens.length || tokens.length > 150) throw new Error('Escribe una expresión aritmética válida.');
  let position = 0;
  let depth = 0;
  function atom(): number {
    if (++depth > 30) throw new Error('La expresión tiene demasiados niveles.');
    const token = tokens[position++];
    let value: number;
    if (token === '+' || token === '-') value = (token === '-' ? -1 : 1) * atom();
    else if (token === '(') {
      value = expression();
      if (tokens[position++] !== ')') throw new Error('Falta cerrar un paréntesis.');
    } else if (token === 'g') value = grams;
    else if (token === 'unidades') value = units;
    else if (token && /^\d+(?:\.\d+)?$/.test(token)) value = Number(token);
    else throw new Error('Solo se admiten g, unidades, números, paréntesis y + - * /.');
    depth--;
    return value;
  }
  function product(): number {
    let value = atom();
    while (tokens[position] === '*' || tokens[position] === '/') {
      const operation = tokens[position++];
      const next = atom();
      if (operation === '/' && next === 0) throw new Error('División por cero.');
      value = operation === '*' ? value * next : value / next;
    }
    return value;
  }
  function expression(): number {
    let value = product();
    while (tokens[position] === '+' || tokens[position] === '-') {
      const operation = tokens[position++];
      const next = product();
      value = operation === '+' ? value + next : value - next;
    }
    return value;
  }
  const value = expression();
  if (position !== tokens.length || !Number.isFinite(value)) throw new Error('Expresión incompleta o resultado fuera de rango.');
  return value;
}

export function evaluateForge(source: string) {
  return forgeCases.map((test) => {
    try {
      const actual = evaluateExpression(source, test.grams, test.units);
      return { ...test, actual, passed: Math.abs(actual - test.expected) <= 1e-9 * Math.max(1, Math.abs(test.expected)), error: null };
    } catch (error) { return { ...test, actual: null, passed: false, error: error instanceof Error ? error.message : 'Error de evaluación.' }; }
  });
}
