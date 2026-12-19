import { useEffect, useState } from 'react';
import { arenaResults, remainingSeconds } from '../../../../packages/domain/arena';
import { Field } from './Field';
import { useWorkshops } from './WorkshopProvider';

const labels = { active: 'En curso', submitted: 'Entregado', expired: 'Tiempo agotado', abandoned: 'Cerrado sin entregar' };
export function ArenaActivity() {
  const { state, act } = useWorkshops();
  const attempts = state.arena ?? [];
  const current = attempts.at(-1);
  const [duration, setDuration] = useState<0 | 300 | 600>(0);
  const [now, setNow] = useState(Date.now);
  const [confirmClose, setConfirmClose] = useState(false);
  const [reviewId, setReviewId] = useState<number | null>(null);
  const active = current?.status === 'active';
  const remaining = active ? remainingSeconds(current, now) : null;
  const reviewing = attempts.find((a) => a.id === reviewId) ?? current;
  const results = reviewing ? arenaResults(reviewing) : null;
  useEffect(() => {
    if (!active) return;
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [active]);
  useEffect(() => {
    if (active && remaining === 0) act({ type: 'arena', action: { type: 'expire', now: Date.now() } });
  }, [active, remaining, act]);
  function start() {
    const time = Date.now(); setNow(time); setReviewId(null); setConfirmClose(false);
    act({ type: 'arena', action: { type: 'start', duration, expression: current?.expression ?? state.entries.arena?.fields.expression ?? '', now: time } });
  }
  return <section className="workshop-panel"><h2>Reto: convertir un lote a kilogramos</h2>
    <p>Variables: g (gramos por unidad) y unidades. Usa números, paréntesis y + − * /. Gramática limitada; no se ejecuta código general.</p>
    <p>Ocho casos · contenido y rúbrica v1 · sin XP ni clasificación. El tiempo es opcional y depende del reloj de este dispositivo; no acredita rendimiento profesional. Si cierras la página, el plazo sigue transcurriendo.</p>
    {!active && <><Field label="Tiempo del reto"><select value={duration} onChange={(e) => setDuration(Number(e.target.value) as 0 | 300 | 600)}><option value="0">Sin límite de tiempo</option><option value="300">5 minutos</option><option value="600">10 minutos</option></select></Field><button className="button" disabled={attempts.length >= 100} onClick={start}>{current ? 'Iniciar otro intento de Arena' : 'Iniciar reto de Arena'}</button>{attempts.length >= 100 && <p>Límite de 100 intentos alcanzado. El historial permanece exportable.</p>}</>}
    {current && <><p>Intento {current.id}: {labels[current.status]}</p>{active && <>
      <p>{remaining === null ? 'Modalidad sin límite de tiempo.' : `Tiempo restante: ${Math.floor(remaining / 60)}:${String(remaining % 60).padStart(2, '0')}`}</p>
      {now < current.updatedAt && <p role="alert">El reloj retrocedió. Los cambios no se guardarán hasta que alcance la hora del último cambio. Conserva el respaldo del intento.</p>}
      <Field label="Expresión del reto"><input value={current.expression} maxLength={300} onChange={(e) => act({ type: 'arena', action: { type: 'edit', expression: e.target.value, now: Date.now() } })} /></Field>
      <div className="actions"><button className="button" disabled={!current.expression.trim() || remaining === 0} onClick={() => { setReviewId(null); act({ type: 'arena', action: { type: 'submit', now: Date.now() } }); }}>Evaluar ocho casos</button><button className="button secondary" onClick={() => setConfirmClose(true)}>Cerrar intento sin entregar</button></div>
      {confirmClose && <div><p>Se conservará la expresión en el historial, sin calificación. ¿Cerrar este intento?</p><button className="button secondary" onClick={() => { act({ type: 'arena', action: { type: 'abandon', now: Date.now() } }); setConfirmClose(false); }}>Confirmar cierre del intento</button><button className="text-button" onClick={() => setConfirmClose(false)}>Seguir practicando</button></div>}
    </>}{current.status === 'expired' && <p role="status">El tiempo terminó. La expresión se conservó sin calificar; puedes iniciar otro intento sin límite.</p>}</>}
    {results && reviewing && <div><h3>Resultado del intento {reviewing.id}</h3><pre className="code-block"><code>{reviewing.expression}</code></pre><p role="status">Casos superados: {results.filter((r) => r.passed).length}/8</p><p>Tiempo registrado: {Math.floor((reviewing.finishedAt! - reviewing.startedAt) / 1000)} segundos. Evidencia local no supervisada.</p><div className="table-scroll arena-results" tabIndex={0} role="region" aria-label="Resultados de Arena: tabla desplazable"><table><thead><tr><th>g</th><th>Unidades</th><th>Esperado</th><th>Obtenido</th><th>Resultado</th></tr></thead><tbody>{results.map((r, i) => <tr key={i}><td>{r.grams}</td><td>{r.units}</td><td>{r.expected}</td><td>{r.error ?? r.actual}</td><td>{r.passed ? 'Correcto' : 'Revisar'}</td></tr>)}</tbody></table></div></div>}
    <details><summary>Historial de Arena ({attempts.length})</summary>{!attempts.length && <p>Todavía no hay intentos.</p>}<ol>{attempts.map((a) => { const rows = arenaResults(a); return <li key={a.id}><strong>Intento {a.id}: {labels[a.status]}</strong> · {a.duration ? `${a.duration / 60} minutos` : 'sin límite'}{rows && <> · {rows.filter((r) => r.passed).length}/8 <button className="text-button" onClick={() => setReviewId(a.id)}>Ver resultado {a.id}</button></>}<pre>{a.expression || '(sin expresión)'}</pre></li>; })}</ol></details>
    <p>El intento se guarda automáticamente. Exporta los talleres para respaldar también el historial de Arena.</p>
  </section>;
}
