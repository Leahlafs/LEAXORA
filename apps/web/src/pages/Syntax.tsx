import { useState } from 'react';
import { catalog } from '../../../../packages/content/catalog';
import type { Language } from '../../../../packages/content/schema';
import { getEntry, isApproved, isEligible } from '../../../../packages/domain/learning';
import { useLearning } from '../learning/LearningProvider';
import { learningMessages as m } from '../learning/messages';
export default function Syntax() {
  const { state } = useLearning();
  const [language, setLanguage] = useState<Language>(state.last?.language ?? 'python');
  return <>
    <section className="course-intro"><p className="eyebrow">FUNDAMENTOS · PYTHON Y JAVASCRIPT</p><h2>Aprende a leer, explicar y comprobar código.</h2><p className="intro">Ocho unidades y una lección complementaria de ciclos. Cada lección reúne teoría, simulaciones, práctica y una evaluación de tres preguntas.</p></section>
    <label className="field-label language-selector">{m.language}<select value={language} onChange={(event) => setLanguage(event.target.value as Language)}><option value="python">Python</option><option value="javascript">JavaScript</option></select></label>
    <p className="notice">{m.progressPolicy}</p>
    <section className="section-block" aria-labelledby="syllabus-title"><div className="section-heading"><h2 id="syllabus-title">Ruta de aprendizaje</h2><span>Contenido original · versión 1</span></div>
      <ol className="syllabus">{catalog.map((lesson, index) => {
        const entry = getEntry(state, lesson.id, language);
        const approved = isApproved(entry);
        const available = isEligible(state, lesson, language);
        const started = Object.keys(entry.responses).length > 0;
        return <li key={lesson.id}><span className="unit-number" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span><div><h3>{lesson.title}</h3><p className="unit-objective">{lesson.objective}</p><a className="text-link" href={`#/leccion/${lesson.id}/${language}`}>{approved ? m.review : available ? m.open : m.theoryOnly}</a></div><span className="unit-status">{approved ? m.approved : available ? started ? m.inProgress : m.available : m.locked}</span></li>;
      })}</ol>
    </section><p className="muted">{m.localEvidence}</p>
  </>;
}
