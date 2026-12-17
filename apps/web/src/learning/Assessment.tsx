import type { Language, Lesson } from '../../../../packages/content/schema';
import { getEntry, isApproved } from '../../../../packages/domain/learning';
import { useLearning } from './LearningProvider';
import { learningMessages as m } from './messages';

export function Assessment({ lesson, language }: { lesson: Lesson; language: Language }) {
  const { state, act } = useLearning();
  const entry = getEntry(state, lesson.id, language);
  const current = entry.attempts.at(-1);
  return <section aria-labelledby="exam-title">
    <h3 id="exam-title">{m.exam}</h3><p>{m.examPolicy}</p><p className="muted">{m.noHintExam}</p>
    {!current && <button className="button" onClick={() => act(lesson, language, { type: 'startAttempt' })}>{m.startAttempt}</button>}
    {current && <>
      <p>Intento {current.id} · {current.submitted ? 'Enviado' : 'En curso, respuestas guardadas'}</p>
      {lesson.assessment.map((question, index) => <section className="question-card" key={question.id}>
        <fieldset disabled={current.submitted}><legend>{index + 1}. {question.prompt}</legend>
          {question.options.map((option, selected) => <label className="answer-option" key={option}><input type="radio" name={question.id} checked={current.answers[question.id] === selected} onChange={() => act(lesson, language, { type: 'answerExam', questionId: question.id, selected })} />{option}</label>)}
        </fieldset>
        {current.submitted && <div className="feedback"><strong>{current.answers[question.id] === question.correct ? 'Correcta' : 'Por revisar'}</strong><p>{question.explanation}</p></div>}
      </section>)}
      {!current.submitted ? <button className="button" disabled={lesson.assessment.some((q) => current.answers[q.id] === undefined)} onClick={() => act(lesson, language, { type: 'submit', at: new Date().toISOString() })}>{m.submit}</button> : <div className="result-panel" role="status">
        <h3>{current.score}/3 · {current.score === 3 ? 'Lección aprobada en este lenguaje' : 'Aún no alcanzaste el criterio de este intento'}</h3>
        {isApproved(entry) && current.score !== 3 && <p>Tu aprobación anterior se conserva.</p>}
        <p>{m.localEvidence}</p><button className="button secondary" onClick={() => act(lesson, language, { type: 'startAttempt' })}>{m.retry}</button>
      </div>}
    </>}
  </section>;
}
