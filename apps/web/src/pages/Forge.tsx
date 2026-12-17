import { useState } from 'react';
import { evaluateForge } from '../../../../packages/domain/forge';

export default function Forge() {
  const [source, setSource] = useState('');
  const [results, setResults] = useState<ReturnType<typeof evaluateForge> | null>(null);
  const [hint, setHint] = useState(false);
  return <>
    <p className="eyebrow">FORGE · EVALUADOR ARITMÉTICO LIMITADO</p><h2>Del requisito a una fórmula comprobable</h2>
    <p className="intro">Calcula el peso neto en kilogramos a partir de <code>g</code>, gramos por unidad, y <code>unidades</code>, cantidad de piezas.</p>
    <section className="concept-panel"><h3>Comprende las unidades antes de calcular</h3><p>Multiplicar gramos por unidad por cantidad de unidades produce gramos totales. Para obtener kilogramos hay que convertir la unidad de medida: 1000 gramos equivalen a 1 kilogramo. La misma fórmula debe funcionar para todos los lotes, incluidos aquellos con cero piezas.</p><p>Una solución no se aprueba por contener palabras concretas. El evaluador calcula tu expresión con ocho entradas y compara sus valores con los resultados esperados. Se admite una tolerancia numérica de 10⁻⁹ × máximo(1, |esperado|).</p></section>
    <p className="notice">No es un intérprete de Python ni JavaScript. Solo admite números decimales, g, unidades, paréntesis y los operadores + − * /. No admite asignaciones, funciones, comentarios ni instrucciones.</p>
    <label className="field-label">Expresión de peso neto<textarea rows={4} maxLength={300} value={source} onChange={(event) => { setSource(event.target.value); setResults(null); }} spellCheck={false} /></label>
    <div className="actions"><button className="button" disabled={!source.trim()} onClick={() => setResults(evaluateForge(source))}>Probar con ocho casos</button><button className="button secondary" onClick={() => setHint((value) => !value)}>Mostrar u ocultar pista</button></div>
    {hint && <p className="hint">Primero calcula los gramos de todas las unidades. Después divide ese total entre los gramos que hay en un kilogramo.</p>}
    {results && <section aria-label="Resultados de Forge"><div role="status"><h3>{results.filter((r) => r.passed).length}/8 casos correctos</h3></div><div className="table-scroll"><table><thead><tr><th>g</th><th>Unidades</th><th>Esperado (kg)</th><th>Resultado</th><th>Estado</th></tr></thead><tbody>{results.map((r, i) => <tr key={i}><td>{r.grams}</td><td>{r.units}</td><td>{r.expected}</td><td>{r.error ?? r.actual}</td><td>{r.passed ? 'Correcto' : 'Revisar'}</td></tr>)}</tbody></table></div><p>Este ejercicio no concede XP ni acredita una lección. Revisa las diferencias, cambia la expresión y vuelve a probar.</p></section>}
    <details className="limits"><summary>Debug: diagnostica un error de unidades</summary><p>Si una fórmula entrega 30 para 10 gramos por unidad y 3 unidades, calculó gramos totales y omitió la conversión a kilogramos. El valor esperado es 0.03 kg. Antes de cambiar operadores al azar, escribe las unidades de cada paso.</p></details>
  </>;
}
