import { useState } from 'react';
const meanings: Record<string, string> = {
  print: 'Función incorporada de Python que envía sus argumentos a la salida.',
  console: 'Objeto de JavaScript que ofrece herramientas de salida como log.',
  log: 'Método de console que muestra valores.',
  let: 'Declaración de una variable reasignable en JavaScript.',
  return: 'Devuelve un valor al llamador y termina esta ejecución de la función.',
  def: 'Comienza una definición de función en Python.',
  function: 'Declara una función en este ejemplo de JavaScript.',
  if: 'Elige un bloque según una condición.', else: 'Bloque alternativo cuando la condición de if es falsa.',
  for: 'Comienza una repetición controlada.', in: 'En este ciclo de Python, toma valores de una secuencia.',
  range: 'Construye un rango de enteros; excluye el límite superior.',
  import: 'Hace disponible un módulo de Python.', math: 'Módulo matemático de la biblioteca estándar de Python.',
  Math: 'Objeto matemático global de JavaScript.',
  abs: 'Obtiene la magnitud sin signo de un número.', sqrt: 'Calcula una raíz cuadrada.',
  floor: 'Redondea hacia el entero inferior.', ceil: 'Redondea hacia el entero superior.',
  len: 'Obtiene la cantidad de elementos de una colección en Python.', length: 'Propiedad que indica la longitud de este array.',
  filter: 'Selecciona elementos cuyo predicado es verdadero.', map: 'Transforma cada elemento.',
  reduce: 'Combina elementos con un acumulador y un valor inicial.', some: 'Comprueba si al menos un elemento cumple el predicado.',
  any: 'Comprueba si existe un valor verdadero en el iterable.', sum: 'Suma los valores de un iterable.',
  '=': 'Asigna el resultado de la derecha al destino de la izquierda; no es una comparación.',
  '+': 'Suma en estos ejemplos numéricos.', '-': 'Resta o cambio de signo, según el contexto.', '*': 'Multiplicación.', '/': 'División.',
  '>': 'Comparación estricta: mayor que.', '<': 'Comparación estricta: menor que.',
};
export function CodeAnatomy({ code }: { code: string }) {
  const [selected, setSelected] = useState<string | null>(null);
  const tokens = code.split(/(\b[a-zA-Z_][a-zA-Z_0-9]*\b|\d+(?:\.\d+)?|[=+*/<>-])/g);
  function explain(token: string) {
    return meanings[token] ?? (/^\d/.test(token) ? 'Literal numérico: un valor escrito directamente en el código.' : 'Identificador. Revisa dónde se define y qué valor recibe antes de utilizarlo.');
  }
  return <><p>Selecciona un nombre, literal o símbolo del código. Este explorador es léxico y didáctico; no es un analizador completo del lenguaje. En operadores compuestos, revisa el contexto de los símbolos juntos.</p><pre className="code-block anatomy-code"><code>{tokens.map((token, i) => /^[a-zA-Z_0-9=+*/<>-]/.test(token) ? <button key={i} onClick={() => setSelected(token)} aria-pressed={selected === token}>{token}</button> : <span key={i}>{token}</span>)}</code></pre><p className="notice" role="status">{selected ? `${selected}: ${explain(selected)}` : 'Selecciona una parte del código para ver su explicación.'}</p></>;
}
