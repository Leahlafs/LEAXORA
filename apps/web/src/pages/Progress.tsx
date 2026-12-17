import { catalog } from '../../../../packages/content/catalog';
import { getEntry, isApproved, metrics } from '../../../../packages/domain/learning';
import { useLearning } from '../learning/LearningProvider';
import { exportLearning, exportOriginal } from '../learning/storage';
import { learningMessages as m } from '../learning/messages';
import { EmptyState } from '../components/States';
import { BackupImport } from '../learning/BackupImport';
export default function Progress() {
  const { state, saved } = useLearning();
  const totals = metrics(state, catalog);
  const attempts = catalog.flatMap((lesson) => (['python', 'javascript'] as const).flatMap((language) => getEntry(state, lesson.id, language).attempts.filter((a) => a.submitted).map((attempt) => ({ lesson, language, attempt }))));
  return <>
    <p className="intro">DNA · Tu avance se calcula a partir de respuestas e intentos registrados en este navegador.</p>
    <div className="metric-grid"><article className="card"><h2>{m.syntaxApproved}</h2><strong>{totals.syntaxApproved}/8</strong></article><article className="card"><h2>{m.totalApproved}</h2><strong>{totals.approved}/9</strong></article><article className="card"><h2>{m.xp}</h2><strong>{totals.xp}</strong></article><article className="card"><h2>{m.attempts}</h2><strong>{totals.attempts}</strong></article></div>
    <p className="notice">{m.progressPolicy}</p>
    {Object.keys(state.entries).length === 0 && <EmptyState title={m.noProgress} description={m.noProgressDescription}><a className="button" href="#/leccion/syntax-1/python">Empezar la primera lección</a></EmptyState>}
    <h2>Aprobaciones por lenguaje</h2><div className="table-scroll"><table><thead><tr><th>Lección</th><th>Python</th><th>JavaScript</th></tr></thead><tbody>{catalog.map((lesson) => <tr key={lesson.id}><th scope="row">{lesson.title}</th>{(['python', 'javascript'] as const).map((language) => <td key={language}>{isApproved(getEntry(state, lesson.id, language)) ? 'Aprobada' : 'Sin aprobación'}</td>)}</tr>)}</tbody></table></div>
    <h2>{m.history}</h2>{attempts.length === 0 ? <p>{m.noHistory}</p> : <ol className="attempt-list">{attempts.map(({ lesson, language, attempt }) => <li key={`${lesson.id}:${language}:${attempt.id}`}><a href={`#/leccion/${lesson.id}/${language}`}>{lesson.title}</a> · {language} · intento {attempt.id}: <strong>{attempt.score}/3</strong> · {attempt.score === 3 ? 'Aprobado' : 'Para repasar'}<time dateTime={attempt.submittedAt ?? undefined}>{attempt.submittedAt ? new Date(attempt.submittedAt).toLocaleString('es') : ''}</time></li>)}</ol>}
    <h2>Respaldo local</h2><p>{saved ? m.saved : m.unsaved}. Descargar el respaldo no elimina tus datos. El archivo puede contener tus notas: guárdalo en un lugar privado.</p><div className="actions"><button className="button" onClick={() => exportLearning(state)}>{m.export}</button><button className="button secondary" onClick={() => { if (!exportOriginal()) window.alert('No hay datos guardados accesibles para descargar.'); }}>{m.exportOriginal}</button></div><BackupImport /><p className="muted">{m.localEvidence}</p>
  </>;
}
