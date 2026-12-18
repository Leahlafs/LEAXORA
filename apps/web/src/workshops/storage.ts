import { emptyWorkshops, parseWorkshops } from '../../../../packages/domain/workshops';
import type { WorkshopState } from '../../../../packages/domain/workshops';
export const workshopsKey = 'leaxora.workshops.v1';
export const maxWorkshopBytes = 2_000_000;
export function loadWorkshops() {
  try {
    const raw = localStorage.getItem(workshopsKey);
    if (raw === null) return { state: emptyWorkshops(), problem: '' };
    const state = new TextEncoder().encode(raw).byteLength <= maxWorkshopBytes ? parseWorkshops(JSON.parse(raw) as unknown) : null;
    if (!state) throw new Error();
    return { state, problem: '' };
  } catch { return { state: emptyWorkshops(), problem: 'No se pudieron leer los talleres guardados. Se conservan los originales; exporta la sesión antes de cerrar.' }; }
}
export function saveWorkshops(state: WorkshopState, expected: number) {
  try {
    const disk = loadWorkshops();
    if (disk.problem || disk.state.revision !== expected) return 'Los talleres cambiaron en otra pestaña o no son compatibles. Exporta esta sesión y recarga antes de continuar.';
    const raw = JSON.stringify(state);
    if (new TextEncoder().encode(raw).byteLength > maxWorkshopBytes - 1024) return 'El cuaderno supera el límite de 2 MB. Exporta la sesión; el último cambio no se guardó.';
    localStorage.setItem(workshopsKey, raw); return '';
  } catch { return 'No se pudo guardar. Exporta esta sesión antes de cerrar para conservar los cambios.'; }
}
