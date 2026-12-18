import { createContext, useContext, useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { changeWorkshop } from '../../../../packages/domain/workshops';
import type { WorkshopAction, WorkshopState } from '../../../../packages/domain/workshops';
import { loadWorkshops, saveWorkshops, workshopsKey } from './storage';
const Context = createContext<{ state: WorkshopState; problem: string; act: (action: WorkshopAction) => void } | null>(null);
export function WorkshopProvider({ children }: { children: ReactNode }) {
  const [initial] = useState(loadWorkshops);
  const [state, setState] = useState(initial.state);
  const current = useRef(state);
  const [problem, setProblem] = useState(initial.problem);
  const blocked = useRef(!!initial.problem);
  useEffect(() => {
    function onStorage(event: StorageEvent) { if (event.key === workshopsKey || event.key === null) { blocked.current = true; setProblem('Los talleres cambiaron en otra pestaña. Exporta esta sesión antes de recargar.'); } }
    window.addEventListener('storage', onStorage); return () => window.removeEventListener('storage', onStorage);
  }, []);
  function act(action: WorkshopAction) {
    const before = current.current; const next = changeWorkshop(before, action);
    if (next === before) return;
    if (!blocked.current) { const issue = saveWorkshops(next, before.revision); if (issue) { setProblem(issue); blocked.current = true; } }
    current.current = next; setState(next);
  }
  return <Context.Provider value={{ state, problem, act }}>{children}</Context.Provider>;
}
export function useWorkshops() { const value = useContext(Context); if (!value) throw new Error('Falta el proveedor de talleres'); return value; }
