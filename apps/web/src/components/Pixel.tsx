import { useState } from 'react';
import { catalog } from '../../../../packages/content/catalog';
import { metrics, recommend } from '../../../../packages/domain/learning';
import { useLearning } from '../learning/LearningProvider';

export function Pixel({ duringAssessment = false }: { duringAssessment?: boolean }) {
  const { state } = useLearning();
  const [open, setOpen] = useState(false);
  const [showChallenge, setShowChallenge] = useState(false);
  const [answer, setAnswer] = useState<number | null>(null);
  const [feedback, setFeedback] = useState(false);
  const [resting, setResting] = useState(false);
  const language = state.last?.language ?? 'python';
  const recommendation = recommend(state, catalog, language);
  const question = recommendation.lesson.sections[0]!.checkpoint;
  const totals = metrics(state, catalog);
  if (duringAssessment) return <p className="pixel-widget muted">PIXEL descansa durante la evaluación. Las pistas estarán disponibles al repasar.</p>;
  return <section className="pixel-widget" aria-label="Compañero PIXEL">
    <button className="pixel-toggle" aria-expanded={open} aria-controls="pixel-panel" onClick={() => setOpen((value) => !value)}><span aria-hidden="true">▰</span> PIXEL {open ? '−' : '+'}</button>
    {open && <div id="pixel-panel" className="pixel-panel"><div className="pixel-face" aria-hidden="true">{resting ? '− ‿ −' : '• ▿ •'}</div><h2>Un compañero a tu ritmo</h2><p>{resting ? 'Modo descanso. Tu aprendizaje sigue disponible.' : totals.approved > 0 ? `Has aprobado ${totals.approved} lecciones. Puedes repasar sin perder tu avance.` : 'Puedes empezar con una lección y avanzar paso a paso. No necesitas una racha para aprender.'}</p><p className="muted">Mensajes y retos locales predefinidos. PIXEL no es una IA.</p><div className="actions"><button className="button secondary" onClick={() => setResting((value) => !value)}>{resting ? 'Despertar' : 'Descansar'}</button><button className="button secondary" onClick={() => { setShowChallenge((value) => !value); setFeedback(false); setAnswer(null); }}>Microreto opcional</button></div>
      {showChallenge && <div key={question.id}><fieldset><legend>{question.prompt}</legend>{question.options.map((option, i) => <label className="answer-option" key={option}><input type="radio" name="pixel-answer" checked={answer === i} onChange={() => { setAnswer(i); setFeedback(false); }} />{option}</label>)}</fieldset><button className="button" disabled={answer === null} onClick={() => setFeedback(true)}>Comprobar microreto</button>{feedback && <p role="status">{answer === question.correct ? '¡Correcto! ' : 'Revisemos: '}{question.explanation}</p>}<p className="muted">Este repaso no concede XP ni modifica aprobaciones.</p></div>}
      <button className="text-button" onClick={() => setOpen(false)}>Cerrar PIXEL</button>
    </div>}
  </section>;
}
