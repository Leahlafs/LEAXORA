import { catalog } from '../../../../packages/content/catalog';
import { emptyState, parseLearning } from '../../../../packages/domain/learning';
import type { LearningState } from '../../../../packages/domain/learning';

export const learningKey = 'leaxora.learning.v1';
const maxBytes = 5_000_000;
export type LoadResult = { state: LearningState; problem: string | null; blocked: boolean };
export function loadLearning(): LoadResult {
  try {
    const raw = localStorage.getItem(learningKey);
    if (!raw) return { state: emptyState(), problem: null, blocked: false };
    const state = raw.length <= maxBytes ? parseLearning(JSON.parse(raw) as unknown, catalog) : null;
    if (!state) return { state: emptyState(), problem: 'El progreso guardado no tiene un formato compatible. Se conserva sin modificar; puedes descargarlo para recuperarlo.', blocked: true };
    return { state, problem: null, blocked: false };
  } catch {
    return { state: emptyState(), problem: 'No se pudo leer el progreso local. Tus datos anteriores no se sobrescribirán.', blocked: true };
  }
}

export function saveLearning(state: LearningState, expectedRevision: number): string | null {
  try {
    const raw = localStorage.getItem(learningKey);
    const disk = raw ? (raw.length <= maxBytes ? parseLearning(JSON.parse(raw) as unknown, catalog) : null) : emptyState();
    if (!disk || disk.revision !== expectedRevision) return 'El progreso cambió en otra pestaña o no es compatible. Exporta esta sesión antes de recargar; no se sobrescribieron los datos guardados.';
    const serialized = JSON.stringify(state);
    if (serialized.length > maxBytes) return 'El respaldo excede el límite local. Exporta tu sesión; no se ha guardado este cambio.';
    localStorage.setItem(learningKey, serialized);
    return null;
  } catch { return 'No se pudo guardar el progreso. Continúa en esta sesión y descarga un respaldo antes de cerrar.'; }
}

export function downloadText(text: string, filename: string) {
  const url = URL.createObjectURL(new Blob([text], { type: 'application/json;charset=utf-8' }));
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function exportLearning(state: LearningState) {
  downloadText(JSON.stringify({ format: 'leaxora-local-backup', schemaVersion: 1, exportedAt: new Date().toISOString(), evidenceOrigin: 'local-unverified', learning: state }, null, 2), 'leaxora-progreso.json');
}

export function exportOriginal(): boolean {
  try {
    const raw = localStorage.getItem(learningKey);
    if (raw === null) return false;
    downloadText(raw, 'leaxora-datos-originales.json');
    return true;
  } catch { return false; }
}
