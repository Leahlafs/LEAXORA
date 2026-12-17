import { describe, expect, it } from 'vitest';
import { catalog } from '../content/catalog';
import type { Language, Lesson } from '../content/schema';
import { emptyState, getEntry, isApproved, isEligible, metrics, parseLearning, questionsForStage, recommend, stages, transition } from './learning';
import type { LearningState } from './learning';

const date = '2026-12-17T12:00:00.000Z'; // Fixture determinista, sin alumnos reales.
function prepare(state: LearningState, lesson: Lesson, language: Language) {
  for (const stage of stages.slice(0, 4)) {
    state = transition(state, lesson, language, { type: 'visit', stage });
    for (const q of questionsForStage(lesson, stage)) {
      state = transition(state, lesson, language, { type: 'select', questionId: q.id, selected: q.correct });
      state = transition(state, lesson, language, { type: 'check', questionId: q.id });
    }
  }
  return transition(state, lesson, language, { type: 'visit', stage: 'assessment' });
}
function evaluate(state: LearningState, lesson: Lesson, language: Language, pass: boolean) {
  state = transition(state, lesson, language, { type: 'startAttempt' });
  for (const q of lesson.assessment) state = transition(state, lesson, language, { type: 'answerExam', questionId: q.id, selected: pass ? q.correct : (q.correct + 1) % q.options.length });
  return transition(state, lesson, language, { type: 'submit', at: date });
}

describe('Progresión educativa local', () => {
  it('recorre las nueve lecciones en ambos lenguajes sin duplicar XP', () => {
    let state = emptyState();
    for (const language of ['python', 'javascript'] as const) {
      for (const lesson of catalog) {
        expect(isEligible(state, lesson, language)).toBe(true);
        state = evaluate(prepare(state, lesson, language), lesson, language, true);
        expect(isApproved(getEntry(state, lesson.id, language))).toBe(true);
        expect(parseLearning(JSON.parse(JSON.stringify(state)), catalog)).toEqual(state);
      }
    }
    expect(metrics(state, catalog)).toEqual({ approved: 9, syntaxApproved: 8, total: 9, xp: 420, attempts: 18 });
    expect(recommend(state, catalog, 'python').completed).toBe(true);
  });

  it('permite teoría bloqueada pero rechaza práctica, aprobaciones y saltos', () => {
    const state = emptyState();
    expect(() => transition(state, catalog[0]!, 'python', { type: 'visit', stage: 'assessment' })).toThrow();
    const read = transition(state, catalog[1]!, 'python', { type: 'visit', stage: 'theory' });
    expect(parseLearning(read, catalog)).toEqual(read);
    expect(() => transition(read, catalog[1]!, 'python', { type: 'select', questionId: catalog[1]!.sections[0]!.checkpoint.id, selected: 0 })).toThrow();
  });

  it('no desbloquea con una respuesta incorrecta y conserva selección y feedback al reanudar', () => {
    const lesson = catalog[0]!;
    const q = lesson.sections[0]!.checkpoint;
    let state = transition(emptyState(), lesson, 'python', { type: 'select', questionId: q.id, selected: (q.correct + 1) % 3 });
    state = transition(state, lesson, 'python', { type: 'check', questionId: q.id });
    const restored = parseLearning(JSON.parse(JSON.stringify(state)), catalog)!;
    expect(getEntry(restored, lesson.id, 'python').responses[q.id]).toMatchObject({ checked: true, passed: false, attempts: 1 });
    expect(getEntry(restored, lesson.id, 'python').maxUnlocked).toBe(0);
  });

  it('falla, reintenta, aprueba y repasa sin perder aprobación ni duplicar XP', () => {
    const lesson = catalog[0]!;
    let state = evaluate(prepare(emptyState(), lesson, 'python'), lesson, 'python', false);
    expect(metrics(state, catalog).xp).toBe(0);
    expect(recommend(state, catalog, 'python').reason).toContain('3/3');
    state = evaluate(state, lesson, 'python', true);
    state = evaluate(state, lesson, 'python', false);
    const beforeDuplicate = state;
    state = transition(state, lesson, 'python', { type: 'submit', at: date });
    expect(state).toBe(beforeDuplicate);
    state = transition(state, lesson, 'python', { type: 'visit', stage: 'theory' });
    expect(getEntry(state, lesson.id, 'python').maxUnlocked).toBe(4);
    expect(isApproved(getEntry(state, lesson.id, 'python'))).toBe(true);
    expect(metrics(state, catalog).xp).toBe(40);
    expect(isEligible(state, catalog[1]!, 'javascript')).toBe(false);
    expect(isEligible(state, catalog[1]!, 'python')).toBe(true);
  });

  it('reanuda evaluación parcial y no permite enviar respuestas incompletas', () => {
    const lesson = catalog[0]!;
    let state = transition(prepare(emptyState(), lesson, 'python'), lesson, 'python', { type: 'startAttempt' });
    state = transition(state, lesson, 'python', { type: 'answerExam', questionId: lesson.assessment[0]!.id, selected: 0 });
    expect(parseLearning(JSON.parse(JSON.stringify(state)), catalog)).toEqual(state);
    expect(() => transition(state, lesson, 'python', { type: 'submit', at: date })).toThrow('tres preguntas');
    expect(() => transition(state, lesson, 'python', { type: 'hint', questionId: lesson.assessment[0]!.id })).toThrow();
  });

  it('rechaza puntuaciones fabricadas, datos desconocidos y evidencia inconsistente', () => {
    const lesson = catalog[0]!;
    const state = evaluate(prepare(emptyState(), lesson, 'python'), lesson, 'python', false);
    state.entries['syntax-1:python']!.attempts[0]!.score = 3;
    expect(parseLearning(state, catalog)).toBeNull();
    expect(parseLearning({ ...emptyState(), schemaVersion: 2 }, catalog)).toBeNull();
    const jumped = prepare(emptyState(), lesson, 'python');
    jumped.entries['syntax-1:python']!.responses = {};
    expect(parseLearning(jumped, catalog)).toBeNull();
  });
});
