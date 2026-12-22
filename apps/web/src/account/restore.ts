import { parseSnapshot } from '../../../../packages/domain/account';
import type { AccountSnapshot } from '../../../../packages/domain/account';
import { learningKey } from '../learning/storage';
import { workshopsKey } from '../workshops/storage';
export function localRaw() { return { learning: localStorage.getItem(learningKey), workshops: localStorage.getItem(workshopsKey) }; }
export function restoreAccountSnapshot(snapshot: AccountSnapshot, expected: ReturnType<typeof localRaw>, session: AccountSnapshot): string | null {
  if (!parseSnapshot(snapshot)) return 'La copia remota no es compatible.';
  let writing = false;
  try {
    const current = localRaw();
    if (current.learning !== expected.learning || current.workshops !== expected.workshops) return 'El progreso local cambió. Revisa otra vez la copia antes de reemplazarlo.';
    // Preserve both the raw disk state and the valid visible session before any replacement.
    localStorage.setItem('leaxora.account.previous.v1', JSON.stringify({ raw: current, session }));
    writing = true;
    localStorage.setItem(learningKey, JSON.stringify({ ...snapshot.learning, revision: Math.max(snapshot.learning.revision, session.learning.revision) + 1 }));
    localStorage.setItem(workshopsKey, JSON.stringify({ ...snapshot.workshops, revision: Math.max(snapshot.workshops.revision, session.workshops.revision) + 1 }));
    return null;
  } catch {
    if (writing) {
      try {
        for (const [key, value] of [[learningKey, expected.learning], [workshopsKey, expected.workshops]] as const) { if (value === null) localStorage.removeItem(key); else localStorage.setItem(key, value); }
      } catch { return 'La restauración y su reversión fallaron. Conserva la sesión mediante exportación; la copia anterior está en leaxora.account.previous.v1.'; }
    }
    return 'No se pudo restaurar la copia. Los datos anteriores se conservaron; descarga un respaldo antes de continuar.';
  }
}
