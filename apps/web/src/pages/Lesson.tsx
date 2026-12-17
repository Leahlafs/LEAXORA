import { useEffect, useRef, useState } from 'react';
import { catalog } from '../../../../packages/content/catalog';
import type { Language, Lesson as LessonType, Question } from '../../../../packages/content/schema';
import { getEntry, isEligible, stages } from '../../../../packages/domain/learning';
import { simulate } from '../../../../packages/simulations';
import { useLearning } from '../learning/LearningProvider';
import { Lab } from '../learning/Lab';
import { QuestionCard } from '../learning/QuestionCard';
import { Assessment } from '../learning/Assessment';
import { CodeAnatomy } from '../learning/CodeAnatomy';
import { learningMessages as m, stageLabels } from '../learning/messages';
import { exportLearning } from '../learning/storage';

export default function LessonPage({ hash }: { hash: string }) {
  const match = /^#\/leccion\/(syntax-[1-9])\/(python|javascript)$/.exec(hash);
  const lesson = catalog.find((l) => l.id === match?.[1]);
  if (!lesson || !match) return <section><h2>Lección no encontrada</h2><a href="#/syntax">{m.backCourse}</a></section>;
  return <LessonView key={`${lesson.id}:${match[2]}`} lesson={lesson} language={match[2] as Language} />;
}

function LessonView({ lesson, language }: { lesson: LessonType; language: Language }) {
  const { state, act, saved } = useLearning();
  const entry = getEntry(state, lesson.id, language);
  const eligible = isEligible(state, lesson, language);
  const [note, setNote] = useState(entry.note);
  const [selectedTerm, setSelectedTerm] = useState(0);
  const heading = useRef<HTMLHeadingElement>(null);
  const visited = useRef(false);
  useEffect(() => {
    if (!visited.current) { visited.current = true; act(lesson, language, { type: 'visit', stage: entry.stage }); }
  }, [act, entry.stage, language, lesson]);
  const previousStage = useRef(entry.stage);
  useEffect(() => {
    if (previousStage.current !== entry.stage) { heading.current?.focus(); previousStage.current = entry.stage; }
  }, [entry.stage]);
  const checkpoint = (question: Question) => <QuestionCard key={question.id} question={question} {...(entry.responses[question.id] ? { response: entry.responses[question.id] } : {})} disabled={!eligible} onSelect={(selected) => act(lesson, language, { type: 'select', questionId: question.id, selected })} onCheck={() => act(lesson, language, { type: 'check', questionId: question.id })} onHint={() => act(lesson, language, { type: 'hint', questionId: question.id })} />;
  const index = stages.indexOf(entry.stage);
  return <>
    <div className="lesson-topline"><a className="text-link" href="#/syntax">← {m.backCourse}</a><label>{m.language}<select value={language} onChange={(event) => { window.location.hash = `/leccion/${lesson.id}/${event.target.value}`; }}><option value="python">Python</option><option value="javascript">JavaScript</option></select></label></div>
    <p className="eyebrow">Syntax · contenido v{lesson.version} · {language === 'python' ? 'Python' : 'JavaScript'}</p>
    <h2 className="lesson-title">{lesson.title}</h2><p className="intro">{lesson.objective}</p>
    {!eligible && <p className="notice">{m.prerequisite}</p>}
    <nav className="stage-nav" aria-label="Etapas de la lección">{stages.map((stage, stageIndex) => <button key={stage} aria-current={entry.stage === stage ? 'step' : undefined} disabled={stageIndex > entry.maxUnlocked || (stageIndex > 0 && !eligible)} onClick={() => act(lesson, language, { type: 'visit', stage })}>{stageIndex + 1}. {stageLabels[stage]}{stageIndex > entry.maxUnlocked ? ' · Pendiente' : ''}</button>)}</nav>
    <h3 ref={heading} tabIndex={-1} className="stage-heading">{stageLabels[entry.stage]}</h3>
    {entry.stage === 'theory' && <><p className="notice">{lesson.languageNote}</p>{lesson.sections.map((section) => <article className="concept-panel" key={section.id}><div className="concept-row"><div className="concept-copy"><h3>{section.title}</h3>{section.paragraphs.map((text) => <p key={text}>{text}</p>)}<p className="term-definition"><strong>{section.term}:</strong> {section.definition}</p></div><Lab kind={lesson.kind} variant={section.variant} language={language} /></div>{checkpoint(section.checkpoint)}</article>)}</>}
    {entry.stage === 'anatomy' && <><CodeAnatomy code={simulate(lesson.kind, 3, 4, 2, language).code} /><div className="actions">{lesson.sections.map((section, i) => <button className="button secondary" aria-pressed={selectedTerm === i} key={section.id} onClick={() => setSelectedTerm(i)}>{section.term}</button>)}</div><p className="notice" role="status">{lesson.sections[selectedTerm]!.definition}</p>{checkpoint(lesson.anatomy)}</>}
    {entry.stage === 'execution' && <><p>Escribe tu predicción, avanza por la traza y explica qué cambia en cada paso. El modelo es una simulación preparada, no un intérprete.</p><Lab kind={lesson.kind} variant={3} language={language} />{checkpoint(lesson.execution)}</>}
    {entry.stage === 'practice' && <><p className="notice"><strong>Transferencia:</strong> {lesson.transfer}</p>{lesson.practice.map(checkpoint)}</>}
    {entry.stage === 'assessment' && <Assessment lesson={lesson} language={language} />}
    {index < 4 && <div className="stage-next"><p>{entry.maxUnlocked > index ? 'La siguiente etapa está habilitada. Puedes volver a esta cuando lo necesites.' : m.completeStage}</p><button className="button" disabled={entry.maxUnlocked <= index || !eligible} onClick={() => act(lesson, language, { type: 'visit', stage: stages[index + 1]! })}>{m.next}: {stageLabels[stages[index + 1]!]}</button></div>}
    <details className="notes-panel"><summary>{m.notes}</summary><p>{m.notesHelp}</p><label className="field-label">{m.notes}<textarea maxLength={5000} rows={5} value={note} onChange={(event) => setNote(event.target.value)} /></label><button className="button secondary" onClick={() => act(lesson, language, { type: 'note', text: note })}>{m.saveNote}</button><p role="status">{note !== entry.note ? 'Nota editada sin guardar' : saved ? 'Nota sincronizada con el estado local' : 'Nota disponible solo en esta sesión'}</p></details>
    <div className="save-bar"><span>{saved ? m.saved : m.unsaved}</span><button className="text-button" onClick={() => exportLearning(state)}>{m.export}</button></div>
  </>;
}
