import { Field } from '../workshops/Field';
import { findWorkshop } from '../../../../packages/content/workshops';
import { emptyWorkshopEntry } from '../../../../packages/domain/workshops';
import { downloadText } from '../learning/storage';
import { useWorkshops } from '../workshops/WorkshopProvider';
import { WorkshopBackup } from '../workshops/WorkshopBackup';
import { ArenaActivity, AuraActivity, AuthoringActivity, CareerActivity, Diagnostic, GitActivity, ModelActivity, Planner, ReferenceActivity, SandboxActivity, SettingsActivity, useDraft } from '../workshops/Activities';
export default function Workshop({ id }: { id: string }) {
  const w = findWorkshop(id); const { state, act, problem } = useWorkshops(); const { fields, set } = useDraft(id);
  const entry = state.entries[id] ?? emptyWorkshopEntry();
  if (!w) return <p>Módulo no encontrado. <a href="#/modulos">Volver al catálogo</a></p>;
  const completedFields = w.fields.filter((_, i) => fields[`draft-${i}`]?.trim()).length;
  return <article className="workshop"><a href="#/modulos">← Todos los módulos</a><section className="course-intro"><p className="eyebrow">{w.group} · TALLER LOCAL V1</p><h2>{w.objective}</h2><p className="workshop-limit">{w.limit}</p></section><section className="workshop-panel"><h2>Comprender</h2>{w.paragraphs.map((p) => <p key={p}>{p}</p>)}</section>
    {['academy', 'logic', 'algorithms', 'atlas', 'blueprint', 'debug', 'enterprise', 'nexus'].includes(id) && <ModelActivity id={id} />}
    {id === 'workbench' && <GitActivity />}{id === 'assess' && <Diagnostic />}{['atlas', 'radar', 'pulse'].includes(id) && <ReferenceActivity id={id} />}{id === 'sandbox' && <SandboxActivity />}{id === 'arena' && <ArenaActivity />}{id === 'learning' && <Planner />}{id === 'aura' && <AuraActivity />}{id === 'careers' && <CareerActivity />}{id === 'authoring' && <AuthoringActivity />}{id === 'settings' && <SettingsActivity />}
    {id === 'pixel' && <section className="workshop-panel"><h2>Un compañero a tu ritmo</h2><p>Abre el botón PIXEL al pie de esta página y elige «Microreto opcional». Puedes descansar o cerrar el panel cuando quieras. El modo concentración lo oculta; desactívalo en CHROMA para usarlo.</p><a href="#pixel-companion" onClick={(e) => { e.preventDefault(); document.querySelector<HTMLButtonElement>('.pixel-toggle')?.focus(); }}>Ir al control de PIXEL</a></section>}
    <section className="workshop-panel"><h2>Mi cuaderno de trabajo</h2><p>{w.task}</p><p className="muted">{completedFields}/{w.fields.length} campos con texto. Es una comprobación de presencia, no una evaluación de calidad.</p>{w.fields.map((label, i) => <Field label={label} key={label}><textarea value={fields[`draft-${i}`] ?? ''} maxLength={5000} onChange={(e) => set(`draft-${i}`, e.target.value)} /></Field>)}<p role="status">{problem ? 'Cambios disponibles en esta sesión; hay un problema de guardado. Exporta antes de salir.' : 'Guardado automático en este navegador.'}</p><button className="button secondary" onClick={() => downloadText(JSON.stringify({ format: 'leaxora-workshop-deliverable', module: id, version: 1, status: 'personal-draft-unreviewed', fields: Object.fromEntries(w.fields.map((label, i) => [label, fields[`draft-${i}`] ?? ''])) }, null, 2), `leaxora-${id}-entregable.json`)}>Exportar este entregable</button></section>
    <section className="workshop-panel"><h2>Comprobar comprensión</h2><fieldset><legend>{w.question}</legend>{w.options.map((option, selected) => <label className="answer-option" key={option}><input type="radio" name={`workshop-${id}`} checked={entry.selected === selected} onChange={() => act({ type: 'select', id, selected })} />{option}</label>)}</fieldset><button className="button" disabled={entry.selected === null} onClick={() => act({ type: 'check', id })}>Comprobar respuesta</button>{entry.checked && <p role="status">{entry.selected === w.correct ? 'Correcto. ' : 'Revisa el concepto. '}{w.explanation}</p>}<p className="muted">Comprobación de práctica v1; no acredita el módulo ni añade XP.</p></section>
    <WorkshopBackup />
  </article>;
}
