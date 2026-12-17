import { useId } from 'react';
import type { Question } from '../../../../packages/content/schema';
import type { CheckpointResponse } from '../../../../packages/domain/learning';
import { learningMessages as m } from './messages';

export function QuestionCard({ question, response, disabled = false, onSelect, onCheck, onHint }: {
  question: Question; response?: CheckpointResponse; disabled?: boolean;
  onSelect: (selected: number) => void; onCheck: () => void; onHint: () => void;
}) {
  const name = useId();
  return <section className="question-card" aria-label={question.prompt}>
    <fieldset disabled={disabled || response?.passed}>
      <legend>{question.prompt}</legend>
      {question.options.map((option, index) => <label className="answer-option" key={option}>
        <input type="radio" name={name} value={index} checked={response?.selected === index} onChange={() => onSelect(index)} />{option}
      </label>)}
    </fieldset>
    <div className="actions"><button className="button" disabled={disabled || response?.selected === null || response?.selected === undefined || response.checked} onClick={onCheck}>{m.check}</button><button className="button secondary" disabled={disabled} onClick={onHint}>{m.hint}</button></div>
    {response?.hint && <p className="hint">{question.hint}</p>}
    {response?.checked && <div className={response.passed ? 'feedback success' : 'feedback warning'} role="status"><strong>{response.passed ? m.correct : m.incorrect}</strong><p>{question.explanation}</p></div>}
  </section>;
}
