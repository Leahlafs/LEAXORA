import { Field } from './Field';
import { useState } from 'react';
import { catalog } from '../../../../packages/content/catalog';
import { diagnosticIds, findWorkshop, references, referenceDate } from '../../../../packages/content/workshops';
import { validateCatalog } from '../../../../packages/content/schema';
import { debugSum, diagnosticScore, parseNumbers, runAlgorithm, withdraw } from '../../../../packages/domain/workshops';
import { getEntry, recommend } from '../../../../packages/domain/learning';
import { evaluateForge } from '../../../../packages/domain/forge';
import { useLearning } from '../learning/LearningProvider';
import { Lab } from '../learning/Lab';
import { downloadText, exportLearning } from '../learning/storage';
import { BackupImport } from '../learning/BackupImport';
import { useWorkshops } from './WorkshopProvider';

export function useDraft(id: string) {
  const { state, act } = useWorkshops();
  const fields = state.entries[id]?.fields ?? {};
  return { fields, set: (key: string, value: string) => act({ type: 'field', id, key, value }) };
}
function Output({ result, steps }: { result: string; steps: string[] }) {
  return <div className="trace" role="status"><p><strong>Resultado:</strong> <samp>{result || '(lista vacía)'}</samp></p><ol>{steps.map((step, i) => <li key={i}>{step}</li>)}</ol></div>;
}
export function ModelActivity({ id }: { id: string }) {
  const { fields: f, set } = useDraft(id);
  const [output, setOutput] = useState<{ result: string; steps: string[] } | null>(null);
  const [error, setError] = useState('');
  const [matched, setMatched] = useState(false);
  function change(key: string, value: string) { set(key, value); setOutput(null); setError(''); }
  function run() {
    setError(''); setOutput(null);
    try {
      let result: { result: string; steps: string[] };
      if (id === 'academy') {
        const a = f.a === 'true'; const b = f.b === 'true'; const operation = f.operation ?? 'and';
        const value = operation === 'and' ? a && b : a || b;
        result = { result: String(value), steps: [`A = ${a}; B = ${b}`, operation === 'and' ? 'Y exige ambas condiciones verdaderas.' : 'O exige al menos una condición verdadera.'] };
      } else if (id === 'logic' || id === 'enterprise' || id === 'blueprint') {
        if ((f.stock ?? '8').trim() === '' || (f.amount ?? '3').trim() === '') throw new Error('Completa saldo y cantidad.');
        const model = withdraw(Number(f.stock ?? '8'), Number(f.amount ?? '3'));
        result = { result: String(model.balance), steps: [`Saldo inicial: ${f.stock ?? '8'}`, model.reason, `Saldo final: ${model.balance}`] };
      } else if (id === 'debug' || id === 'nexus') {
        const model = debugSum(f.list ?? '2, 4, 7', f.fixed === 'true');
        result = { result: String(model.actual), steps: [...model.steps, `Esperado: ${model.expected}. ${model.actual === model.expected ? 'Coincide para esta entrada.' : 'El defecto se reproduce.'}`] };
      } else if (id === 'atlas') {
        const values = parseNumbers(f.list ?? '2, 4, 7');
        const factor = Number(f.factor ?? '2');
        if (!Number.isInteger(factor) || Math.abs(factor) > 10) throw new Error('Usa un factor entero entre -10 y 10.');
        result = { result: values.map((v) => v * factor).join(', '), steps: [`Original: [${values.join(', ')}]`, `Transformación: valor => valor * ${factor}`, 'Se devuelve otro arreglo.'] };
      } else result = runAlgorithm(f.mode ?? 'linear', f.list ?? '2, 4, 7', Number(f.target ?? '7'));
      setMatched((f.prediction ?? '').replace(/\s/g, '').toLowerCase() === result.result.replace(/\s/g, '').toLowerCase()); setOutput(result);
    } catch (issue) { setError(issue instanceof Error ? issue.message : 'No se pudo comprobar.'); }
  }
  return <section className="workshop-panel"><h2>Predice y observa</h2><p className="muted">Modelo local acotado. Cambia una entrada y comprueba una nueva predicción.</p>
    {id === 'academy' ? <><Field label={<>Condición A</>}><select value={f.a ?? 'false'} onChange={(e) => change('a', e.target.value)}><option value="false">Falso</option><option value="true">Verdadero</option></select></Field><Field label={<>Condición B</>}><select value={f.b ?? 'false'} onChange={(e) => change('b', e.target.value)}><option value="false">Falso</option><option value="true">Verdadero</option></select></Field><Field label={<>Operación</>}><select value={f.operation ?? 'and'} onChange={(e) => change('operation', e.target.value)}><option value="and">Y · conjunción</option><option value="or">O · disyunción</option></select></Field><p>Predice true o false.</p></> : ['logic', 'enterprise', 'blueprint'].includes(id) ? <><Field label={<>Saldo inicial</>}><input type="number" min="0" max="1000" value={f.stock ?? '8'} onChange={(e) => change('stock', e.target.value)} /></Field><Field label={<>Cantidad a retirar</>}><input type="number" min="0" max="1000" value={f.amount ?? '3'} onChange={(e) => change('amount', e.target.value)} /></Field><p>Predice el saldo final. Un rechazo conserva el saldo inicial.</p></> : <>
      {id === 'algorithms' && <Field label={<>Modelo</>}><select value={f.mode ?? 'linear'} onChange={(e) => change('mode', e.target.value)}><option value="linear">Búsqueda lineal · inicial</option><option value="binary">Búsqueda binaria · intermedio</option><option value="insertion">Ordenación por inserción · intermedio</option><option value="stack">Pila · retirar último</option><option value="queue">Cola · retirar primero</option></select></Field>}
      <Field label={<>Lista de enteros</>}><input value={f.list ?? '2, 4, 7'} maxLength={100} onChange={(e) => change('list', e.target.value)} /></Field>
      {id === 'algorithms' && <><Field label={<>Valor buscado</>}><input type="number" min="-99" max="99" value={f.target ?? '7'} onChange={(e) => change('target', e.target.value)} /></Field><p>Predice un índice desde 0 (−1 si no se encuentra), la lista ordenada o el elemento retirado. Una estructura vacía devuelve «vacía».</p></>}
      {['debug', 'nexus'].includes(id) && <><pre className="code-block"><code>{f.fixed === 'true' ? 'total = 0\nfor i in range(len(datos)):\n    total += datos[i]' : 'total = 0\nfor i in range(len(datos) - 1):\n    total += datos[i]'}</code></pre><label className="answer-option"><input type="checkbox" checked={f.fixed === 'true'} onChange={(e) => change('fixed', String(e.target.checked))} />Aplicar corrección: incluir el último elemento</label><p>Predice el total. Modelo de suma; el código mostrado no se ejecuta.</p></>}
      {id === 'atlas' && <><Field label={<>Factor</>}><input type="number" min="-10" max="10" value={f.factor ?? '2'} onChange={(e) => change('factor', e.target.value)} /></Field><p>Predice la lista devuelta, con valores separados por comas.</p></>}
    </>}
    <Field label={<>Mi predicción</>}><input value={f.prediction ?? ''} maxLength={100} onChange={(e) => change('prediction', e.target.value)} /></Field><button className="button" disabled={!f.prediction?.trim()} onClick={run}>Comprobar predicción</button>
    {error && <p role="alert">{error}</p>}{output && <><p>{matched ? 'La predicción coincide.' : 'La predicción no coincide; compara la traza.'}</p><Output {...output} /></>}
  </section>;
}
export function GitActivity() {
  const { fields: f, set } = useDraft('workbench');
  return <section className="workshop-panel"><h2>Laboratorio de instantáneas</h2><p>Simulación local de un archivo. Predice qué contenido tendrá el commit antes de crearlo.</p><Field label={<>Archivo de trabajo</>}><textarea value={f.working ?? ''} maxLength={4000} onChange={(e) => set('working', e.target.value)} /></Field><Field label={<>Mi predicción del commit</>}><input value={f.prediction ?? ''} maxLength={4000} onChange={(e) => set('prediction', e.target.value)} /></Field><div className="actions"><button className="button secondary" onClick={() => set('staged', f.working ?? '')}>Preparar instantánea</button><button className="button" disabled={f.staged === undefined || f.staged === f.head} onClick={() => set('head', f.staged ?? '')}>Crear commit simulado</button></div><div className="workshop-grid"><div><h3>Índice</h3><pre>{f.staged ?? 'Aún no preparado'}</pre></div><div><h3>Último commit simulado</h3><pre>{f.head ?? 'Sin commits'}</pre></div></div>{f.head !== undefined && <p role="status">{f.head === f.prediction ? 'Tu predicción coincide con el commit.' : 'Compara el commit con tu predicción y con el archivo de trabajo.'}</p>}</section>;
}
export function Diagnostic() {
  const { state, act } = useWorkshops();
  const attempt = state.attempts.at(-1);
  return <section className="workshop-panel"><h2>Diagnóstico de cuatro conceptos</h2><p>Versión 1 · rúbrica 1 · sin XP. Las explicaciones aparecen al entregar.</p>{(!attempt || attempt.submitted) && <button className="button" disabled={state.attempts.length >= 100} onClick={() => act({ type: 'start' })}>{attempt ? 'Nuevo intento de diagnóstico' : 'Iniciar diagnóstico'}</button>}
    {state.attempts.length >= 100 && <p>Límite local: 100 intentos. Puedes exportar todo el historial.</p>}
    {attempt && <><p>Intento {state.attempts.length} · {attempt.submitted ? 'Entregado' : 'En curso, guardado automáticamente'}</p>{diagnosticIds.map((id, index) => { const w = findWorkshop(id)!; return <fieldset key={id} disabled={attempt.submitted}><legend>{index + 1}. {w.question}</legend>{w.options.map((option, selected) => <label className="answer-option" key={option}><input type="radio" name={`diagnostic-${id}`} checked={attempt.answers[index] === selected} onChange={() => act({ type: 'answer', index, selected })} />{option}</label>)}{attempt.submitted && <p>{attempt.answers[index] === w.correct ? 'Correcto. ' : 'Para repasar: '}{w.explanation} <a href={`#/modulo/${id}`}>Repasar {w.title}</a></p>}</fieldset>; })}{!attempt.submitted && <button className="button" disabled={attempt.answers.includes(null)} onClick={() => act({ type: 'submit' })}>Entregar diagnóstico</button>}{attempt.submitted && <p role="status">Resultado del diagnóstico: {diagnosticScore(attempt.answers)}/4. No acredita dominio profesional.</p>}</>}
    <details><summary>Historial de diagnóstico ({state.attempts.filter((a) => a.submitted).length})</summary><ol>{state.attempts.map((a, i) => a.submitted ? <li key={i}>Intento {i + 1}: {diagnosticScore(a.answers)}/4</li> : null)}</ol></details>
  </section>;
}
export function ReferenceActivity({ id }: { id: string }) {
  const { fields: f, set } = useDraft(id);
  const [filter, setFilter] = useState('');
  const [onlySaved, setOnlySaved] = useState(false);
  const visible = references.filter((r) => `${r.title} ${r.category}`.toLowerCase().includes(filter.toLowerCase()) && (!onlySaved || f[`saved-${r.id}`] === 'true'));
  return <section className="workshop-panel"><h2>{id === 'pulse' ? 'Boletín de lecturas' : 'Referencias y decisiones'}</h2><p>Resúmenes editoriales originales. Consulta: {referenceDate}. Fecha de publicación no verificada. No es un feed de noticias.</p><Field label={<>Filtrar referencias</>}><input type="search" value={filter} onChange={(e) => setFilter(e.target.value)} /></Field><label className="answer-option"><input type="checkbox" checked={onlySaved} onChange={(e) => setOnlySaved(e.target.checked)} />Solo guardadas</label>{visible.length === 0 && <p role="status">No hay referencias para este filtro.</p>}
    {visible.map((r) => <article className="reference-card" key={r.id}><span className="tag">{r.category}</span><h3>{r.title}</h3><p>{r.summary}</p><p className="muted">{r.version}</p><a href={r.url} target="_blank" rel="noreferrer">Consultar fuente: {r.category} ↗</a><label className="answer-option"><input type="checkbox" checked={f[`saved-${r.id}`] === 'true'} onChange={(e) => set(`saved-${r.id}`, String(e.target.checked))} />Guardar lectura: {r.category}</label>{id === 'radar' && <Field label={<>Decisión personal: {r.category}</>}><select value={f[`decision-${r.id}`] ?? ''} onChange={(e) => set(`decision-${r.id}`, e.target.value)}><option value="">Sin decisión</option><option value="explore">Explorar con una prueba</option><option value="adopt">Adoptar en mi proyecto</option><option value="defer">Posponer</option></select></Field>}<Field label={<>Notas sobre {r.category}</>}><textarea value={f[`note-${r.id}`] ?? ''} maxLength={4000} onChange={(e) => set(`note-${r.id}`, e.target.value)} /></Field></article>)}
  </section>;
}
export function SandboxActivity() {
  const { fields: f, set } = useDraft('sandbox');
  const lesson = catalog.find((l) => l.id === f.lesson) ?? catalog[0]!;
  const language = f.language === 'javascript' ? 'javascript' : 'python';
  const variant = Math.trunc(Math.max(0, Math.min(3, Number(f.variant) || 0)));
  return <section className="workshop-panel"><h2>Explorador de modelos</h2><Field label={<>Familia</>}><select value={lesson.id} onChange={(e) => set('lesson', e.target.value)}>{catalog.map((l) => <option key={l.id} value={l.id}>{l.title}</option>)}</select></Field><Field label={<>Variante</>}><select value={variant} onChange={(e) => set('variant', e.target.value)}>{lesson.sections.map((s, i) => <option key={s.id} value={i}>{s.title}</option>)}</select></Field><Field label={<>Lenguaje del ejemplo</>}><select value={language} onChange={(e) => set('language', e.target.value)}><option value="python">Python</option><option value="javascript">JavaScript</option></select></Field><Lab key={`${lesson.id}-${variant}-${language}`} kind={lesson.kind} variant={variant} language={language} /><p className="muted">Se conserva la selección del modelo. Los pasos y valores del laboratorio se reinician al salir; guarda tus observaciones en el cuaderno.</p></section>;
}
export function ArenaActivity() {
  const { fields: f, set } = useDraft('arena');
  const [results, setResults] = useState<ReturnType<typeof evaluateForge> | null>(null);
  return <section className="workshop-panel"><h2>Reto: convertir un lote a kilogramos</h2><p>Variables: g (gramos por unidad) y unidades. Gramática limitada: números, paréntesis y + − * /. No se ejecuta código general.</p><Field label={<>Expresión del reto</>}><input value={f.expression ?? ''} maxLength={300} onChange={(e) => { set('expression', e.target.value); setResults(null); }} /></Field><button className="button" disabled={!f.expression?.trim()} onClick={() => setResults(evaluateForge(f.expression ?? ''))}>Evaluar ocho casos</button>{results && <><p role="status">Casos superados: {results.filter((r) => r.passed).length}/8</p><div className="table-scroll"><table><thead><tr><th>g</th><th>Unidades</th><th>Esperado</th><th>Obtenido</th><th>Resultado</th></tr></thead><tbody>{results.map((r, i) => <tr key={i}><td>{r.grams}</td><td>{r.units}</td><td>{r.expected}</td><td>{r.error ?? r.actual}</td><td>{r.passed ? 'Correcto' : 'Revisar'}</td></tr>)}</tbody></table></div><p>La expresión se guarda; los resultados se recalculan al evaluar. Registra tus conclusiones en el cuaderno.</p></>}</section>;
}
export function Planner() {
  const { state } = useLearning();
  const language = state.last?.language ?? 'python'; const next = recommend(state, catalog, language);
  return <section className="workshop-panel"><h2>Siguiente paso según tu progreso</h2><p>{next.reason}</p><a className="button" href={`#/leccion/${next.lesson.id}/${language}`}>{next.completed ? 'Repasar' : 'Continuar'}: {next.lesson.title}</a><p>Lenguaje actual: {language}. Puedes cambiarlo en Syntax.</p><a href="#/progreso">Consultar evidencias de DNA</a></section>;
}
export function AuraActivity() {
  const { state } = useLearning(); const { state: workshopState } = useWorkshops(); const { fields: f, set } = useDraft('aura');
  const lesson = catalog.find((l) => l.id === f.lesson) ?? catalog[0]!;
  const examPending = Object.values(state.entries).some((e) => e.attempts.some((a) => !a.submitted)) || workshopState.attempts.some((a) => !a.submitted);
  return <section className="workshop-panel"><h2>Pistas de repaso</h2>{examPending ? <p role="status">Hay una evaluación pendiente. Termina el intento en Syntax o Assess para consultar pistas.</p> : <><Field label={<>Concepto</>}><select value={lesson.id} onChange={(e) => set('lesson', e.target.value)}>{catalog.map((l) => <option key={l.id} value={l.id}>{l.title}</option>)}</select></Field><p><strong>Objetivo:</strong> {lesson.objective}</p><details key={lesson.id}><summary>Ver orientación predefinida</summary><p>{lesson.sections[0]!.checkpoint.hint}</p><p>Prueba un caso pequeño. {lesson.transfer}</p><a href={`#/leccion/${lesson.id}/python`}>Abrir teoría para repasar</a></details></>}</section>;
}
export function CareerActivity() {
  const { fields: f, set } = useDraft('careers'); const { state } = useLearning();
  const skills = [{ id: 'syntax-2', name: 'Variables' }, { id: 'syntax-5', name: 'Funciones' }, { id: 'syntax-6', name: 'Colecciones' }];
  return <section className="workshop-panel"><h2>Mapa de evidencias introductorias</h2><p>Selecciona conceptos pedidos por la oferta que tú registres. Esta comparación no cubre experiencia, nivel profesional ni todos los requisitos del puesto.</p>{skills.map((skill) => { const approved = ['python', 'javascript'].some((language) => getEntry(state, skill.id, language === 'python' ? 'python' : 'javascript').attempts.some((a) => a.submitted && a.score === 3)); return <div className="reference-card" key={skill.id}><label className="answer-option"><input type="checkbox" checked={f[`skill-${skill.id}`] === 'true'} onChange={(e) => set(`skill-${skill.id}`, String(e.target.checked))} />La oferta solicita: {skill.name}</label>{f[`skill-${skill.id}`] === 'true' && <p>{approved ? 'Hay una aprobación introductoria local. Añade un proyecto que demuestre aplicación.' : 'Sin aprobación introductoria registrada. Puedes comenzar por la ruta del curso.'} <a href={`#/leccion/${skill.id}/python`}>Estudiar {skill.name}</a></p>}</div>; })}</section>;
}
export function AuthoringActivity() {
  const { fields: f, set } = useDraft('authoring'); const [message, setMessage] = useState(''); const [valid, setValid] = useState(false);
  function validate() { try { const draft = validateCatalog(JSON.parse(f.json ?? '') as unknown); setMessage(`Estructura válida: ${draft.length} lecciones. Borrador sin publicar. Revisión pedagógica pendiente.`); setValid(true); } catch { setMessage('Formato inválido: usa un arreglo de lecciones con cuatro secciones, preguntas válidas e identificadores y prerrequisitos consistentes.'); setValid(false); } }
  return <section className="workshop-panel"><h2>Editor de borrador</h2><button className="button secondary" disabled={!!f.json?.trim()} onClick={() => { set('json', JSON.stringify([catalog[0]], null, 2)); setValid(false); }}>Cargar plantilla original de Syntax 1</button><p>La plantilla se carga solo si el editor está vacío, para conservar tu borrador.</p><Field label={<>Catálogo JSON en borrador</>}><textarea className="json-editor" value={f.json ?? ''} maxLength={100000} spellCheck={false} onChange={(e) => { set('json', e.target.value); setValid(false); setMessage(''); }} /></Field><div className="actions"><button className="button" disabled={!f.json?.trim()} onClick={validate}>Validar estructura</button><button className="button secondary" disabled={!valid} onClick={() => downloadText(f.json ?? '', 'leaxora-catalogo-borrador.json')}>Exportar borrador validado</button></div><p role="status">{message}</p></section>;
}
export function SettingsActivity() {
  const { state } = useLearning();
  return <section className="workshop-panel"><h2>Curso y preferencias</h2><p>CHROMA está en la barra lateral. El curso y los talleres tienen respaldos independientes. La importación exige revisar y confirmar antes de reemplazar datos.</p><button className="button" onClick={() => exportLearning(state)}>Exportar progreso del curso</button><BackupImport /><a href="#/progreso">Ver notas, intentos y aprobaciones</a></section>;
}
