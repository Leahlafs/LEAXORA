import { createContext, useContext, useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import type { Language, Lesson } from '../../../../packages/content/schema';
import { transition } from '../../../../packages/domain/learning';
import type { LearningAction, LearningState } from '../../../../packages/domain/learning';
import { learningKey, loadLearning, saveLearning } from './storage';

type LearningContextValue = { state: LearningState; problem: string | null; saved: boolean; act: (lesson: Lesson, language: Language, action: LearningAction) => void };
const LearningContext = createContext<LearningContextValue | null>(null);

export function LearningProvider({ children }: { children: ReactNode }) {
  const [initial] = useState(loadLearning);
  const [state, setState] = useState(initial.state);
  const current = useRef(state);
  const diskRevision = useRef(state.revision);
  const [problem, setProblem] = useState(initial.problem);
  const [saved, setSaved] = useState(!initial.problem);
  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key === learningKey || event.key === null) {
        setProblem('Otra pestaña modificó el progreso. Descarga esta sesión antes de recargar para evitar perder cambios.');
        setSaved(false);
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  function act(lesson: Lesson, language: Language, action: LearningAction) {
    try {
      const next = transition(current.current, lesson, language, action);
      if (next === current.current) return;
      current.current = next;
      setState(next);
      const error = initial.blocked ? initial.problem : saveLearning(next, diskRevision.current);
      if (!error) diskRevision.current = next.revision;
      setProblem(error);
      setSaved(!error);
    } catch (error) { setProblem(error instanceof Error ? error.message : 'No se pudo realizar la acción.'); }
  }
  return <LearningContext.Provider value={{ state, problem, saved, act }}>{children}</LearningContext.Provider>;
}

export function useLearning() {
  const value = useContext(LearningContext);
  if (!value) throw new Error('Falta el proveedor de aprendizaje.');
  return value;
}
