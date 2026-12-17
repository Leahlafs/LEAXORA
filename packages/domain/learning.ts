import { z } from 'zod';
import { languageSchema, stageSchema } from '../content/schema';
import type { Language, Lesson, Question, Stage } from '../content/schema';

export const stages: Stage[] = ['theory', 'anatomy', 'execution', 'practice', 'assessment'];
const responseSchema = z.object({ selected: z.number().int().nonnegative().nullable(), checked: z.boolean(), passed: z.boolean(), attempts: z.number().int().nonnegative(), hint: z.boolean() });
const attemptSchema = z.object({ id: z.number().int().positive(), answers: z.record(z.string(), z.number().int().nonnegative()), submitted: z.boolean(), score: z.number().int().min(0).max(3).nullable(), submittedAt: z.string().datetime().nullable() });
const entrySchema = z.object({ version: z.literal(1), stage: stageSchema, maxUnlocked: z.number().int().min(0).max(4), responses: z.record(z.string(), responseSchema), attempts: z.array(attemptSchema).max(500), note: z.string().max(5000) });
export const learningSchema = z.object({ schemaVersion: z.literal(1), revision: z.number().int().nonnegative(), entries: z.record(z.string(), entrySchema), last: z.object({ lessonId: z.string(), language: languageSchema }).nullable() });
export type LearningState = z.infer<typeof learningSchema>;
export type LessonProgress = z.infer<typeof entrySchema>;
export type CheckpointResponse = z.infer<typeof responseSchema>;
export const emptyState = (): LearningState => ({ schemaVersion: 1, revision: 0, entries: {}, last: null });
export const entryKey = (lessonId: string, language: Language) => `${lessonId}:${language}`;
export const freshEntry = (): LessonProgress => ({ version: 1, stage: 'theory', maxUnlocked: 0, responses: {}, attempts: [], note: '' });
export const getEntry = (state: LearningState, id: string, language: Language): LessonProgress => state.entries[entryKey(id, language)] ?? freshEntry();
export const isApproved = (entry: LessonProgress): boolean => entry.attempts.some((a) => a.submitted && a.score === 3);
export const isEligible = (state: LearningState, lesson: Lesson, language: Language): boolean => !lesson.prerequisite || isApproved(getEntry(state, lesson.prerequisite, language));
export const questionsForStage = (lesson: Lesson, stage: Stage): Question[] => stage === 'theory' ? lesson.sections.map((s) => s.checkpoint) : stage === 'anatomy' ? [lesson.anatomy] : stage === 'execution' ? [lesson.execution] : stage === 'practice' ? lesson.practice : lesson.assessment;
const blankResponse = (): CheckpointResponse => ({ selected: null, checked: false, passed: false, attempts: 0, hint: false });

export type LearningAction =
  | { type: 'visit'; stage: Stage }
  | { type: 'select'; questionId: string; selected: number }
  | { type: 'check'; questionId: string }
  | { type: 'hint'; questionId: string }
  | { type: 'startAttempt' }
  | { type: 'answerExam'; questionId: string; selected: number }
  | { type: 'submit'; at: string }
  | { type: 'note'; text: string };

export function transition(state: LearningState, lesson: Lesson, language: Language, action: LearningAction): LearningState {
  const previous = getEntry(state, lesson.id, language);
  const entry = structuredClone(previous);
  const eligible = isEligible(state, lesson, language);
  if (action.type === 'visit') {
    const index = stages.indexOf(action.stage);
    if (index < 0 || index > entry.maxUnlocked || (index > 0 && !eligible)) throw new Error('La etapa requiere completar sus prerrequisitos.');
    entry.stage = action.stage;
  } else if (action.type === 'note') {
    if (action.text.length > 5000) throw new Error('Las notas admiten hasta 5000 caracteres.');
    entry.note = action.text;
  } else {
    if (!eligible) throw new Error('Aprueba primero la lección anterior en este lenguaje. La teoría sigue disponible.');
    if (action.type === 'select' || action.type === 'check' || action.type === 'hint') {
      if (entry.stage === 'assessment') throw new Error('La evaluación no ofrece comprobaciones ni pistas antes del envío.');
      const question = questionsForStage(lesson, entry.stage).find((q) => q.id === action.questionId);
      if (!question) throw new Error('Pregunta no disponible en esta etapa.');
      const response = entry.responses[question.id] ?? blankResponse();
      if (action.type === 'select') {
        if (!Number.isInteger(action.selected) || !question.options[action.selected]) throw new Error('Opción no válida.');
        if (response.passed) return state;
        response.selected = action.selected;
        response.checked = false;
      }
      if (action.type === 'hint') response.hint = true;
      if (action.type === 'check') {
        if (response.selected === null) throw new Error('Selecciona una respuesta antes de comprobar.');
        if (response.checked) return state;
        response.checked = true;
        response.attempts++;
        response.passed = response.selected === question.correct;
      }
      entry.responses[question.id] = response;
      if (questionsForStage(lesson, entry.stage).every((q) => entry.responses[q.id]?.passed)) entry.maxUnlocked = Math.max(entry.maxUnlocked, Math.min(4, stages.indexOf(entry.stage) + 1));
    } else {
      if (entry.maxUnlocked < 4 || entry.stage !== 'assessment') throw new Error('Completa las etapas previas antes de evaluar.');
      const current = entry.attempts.at(-1);
      if (action.type === 'startAttempt') {
        if (current && !current.submitted) return state;
        if (entry.attempts.length >= 500) throw new Error('Se alcanzó el límite local de 500 intentos. Exporta tu respaldo; no se borrará el historial.');
        entry.attempts.push({ id: entry.attempts.length + 1, answers: {}, submitted: false, score: null, submittedAt: null });
      } else {
        if (!current) throw new Error('Inicia un intento antes de responder.');
        if (current.submitted) return state;
        if (action.type === 'answerExam') {
          const question = lesson.assessment.find((q) => q.id === action.questionId);
          if (!question || !Number.isInteger(action.selected) || !question.options[action.selected]) throw new Error('Respuesta de evaluación no válida.');
          current.answers[action.questionId] = action.selected;
        }
        if (action.type === 'submit') {
          if (lesson.assessment.some((q) => current.answers[q.id] === undefined)) throw new Error('Responde las tres preguntas antes de enviar.');
          if (!z.string().datetime().safeParse(action.at).success) throw new Error('Fecha no válida.');
          current.submitted = true;
          current.score = lesson.assessment.filter((q) => current.answers[q.id] === q.correct).length;
          current.submittedAt = action.at;
        }
      }
    }
  }
  return { ...state, revision: state.revision + 1, last: { lessonId: lesson.id, language }, entries: { ...state.entries, [entryKey(lesson.id, language)]: entry } };
}

export function parseLearning(value: unknown, catalog: Lesson[]): LearningState | null {
  const parsed = learningSchema.safeParse(value);
  if (!parsed.success) return null;
  const state = parsed.data;
  if (Object.keys(state.entries).length > catalog.length * 2) return null;
  for (const [key, entry] of Object.entries(state.entries)) {
    const lesson = catalog.find((l) => key === entryKey(l.id, 'python') || key === entryKey(l.id, 'javascript'));
    if (!lesson || entry.version !== lesson.version || stages.indexOf(entry.stage) > entry.maxUnlocked) return null;
    const questions = stages.slice(0, 4).flatMap((stage) => questionsForStage(lesson, stage));
    for (const [id, response] of Object.entries(entry.responses)) {
      const question = questions.find((q) => q.id === id);
      if (!question || (response.selected !== null && !question.options[response.selected])) return null;
      if (response.passed && (!response.checked || response.selected !== question.correct || response.attempts < 1)) return null;
    }
    for (let i = 0; i < entry.maxUnlocked; i++) if (!questionsForStage(lesson, stages[i]!).every((q) => entry.responses[q.id]?.passed)) return null;
    for (const [index, attempt] of entry.attempts.entries()) {
      if (attempt.id !== index + 1 || (index < entry.attempts.length - 1 && !attempt.submitted)) return null;
      if (Object.entries(attempt.answers).some(([id, selected]) => !lesson.assessment.find((q) => q.id === id)?.options[selected])) return null;
      if (attempt.submitted) {
        if (!attempt.submittedAt || lesson.assessment.some((q) => attempt.answers[q.id] === undefined)) return null;
        if (attempt.score !== lesson.assessment.filter((q) => attempt.answers[q.id] === q.correct).length) return null;
      } else if (attempt.score !== null || attempt.submittedAt !== null) return null;
    }
    if (entry.attempts.length && entry.maxUnlocked < 4) return null;
    const language = key.endsWith(':python') ? 'python' : 'javascript';
    if ((entry.maxUnlocked > 0 || Object.keys(entry.responses).length > 0) && !isEligible(state, lesson, language)) return null;
  }
  if (state.last && (!catalog.some((l) => l.id === state.last!.lessonId) || !state.entries[entryKey(state.last.lessonId, state.last.language)])) return null;
  return state;
}

export function metrics(state: LearningState, catalog: Lesson[]) {
  const approved = catalog.filter((l) => ['python', 'javascript'].some((lang) => isApproved(getEntry(state, l.id, lang as Language))));
  return { approved: approved.length, syntaxApproved: approved.filter((l) => l.kind !== 'loops').length, total: catalog.length, xp: approved.reduce((sum, l) => sum + l.xp, 0), attempts: Object.values(state.entries).flatMap((entry) => entry.attempts).filter((a) => a.submitted).length };
}

export function recommend(state: LearningState, catalog: Lesson[], language: Language) {
  const lesson = catalog.find((l) => !isApproved(getEntry(state, l.id, language)) && isEligible(state, l, language));
  if (!lesson) return { lesson: catalog[0]!, stage: 'theory' as Stage, reason: 'Ruta aprobada en este lenguaje. Puedes repasar y probar la transferencia al otro lenguaje.', completed: true };
  const entry = getEntry(state, lesson.id, language);
  const lastAttempt = entry.attempts.at(-1);
  return { lesson, stage: entry.stage, reason: lastAttempt?.submitted && lastAttempt.score !== 3 ? 'El último intento no alcanzó 3/3. Revisa sus explicaciones y vuelve a intentarlo.' : 'Es la primera lección pendiente cuyos prerrequisitos ya están aprobados en este lenguaje.', completed: false };
}
