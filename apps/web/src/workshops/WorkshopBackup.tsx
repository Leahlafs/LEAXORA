import { Field } from './Field';
import { useState } from 'react';
import { parseWorkshops } from '../../../../packages/domain/workshops';
import type { WorkshopState } from '../../../../packages/domain/workshops';
import { downloadText } from '../learning/storage';
import { useWorkshops } from './WorkshopProvider';
import { maxWorkshopBytes, workshopsKey } from './storage';
export function exportWorkshops(state: WorkshopState) { downloadText(JSON.stringify({ format: 'leaxora-workshops-backup', version: 2, evidenceOrigin: 'local-unverified', workshops: state }), 'leaxora-talleres.json'); }
export function WorkshopBackup() {
  const { state } = useWorkshops();
  const [candidate, setCandidate] = useState<WorkshopState | null>(null);
  const [confirmed, setConfirmed] = useState(false);
  const [message, setMessage] = useState('');
  async function inspect(file: File | undefined) {
    setCandidate(null); setConfirmed(false); setMessage(''); if (!file) return;
    if (file.size > maxWorkshopBytes) { setMessage('El archivo supera 2 MB.'); return; }
    try {
      const data: unknown = JSON.parse(await file.text());
      if (!data || typeof data !== 'object' || !('format' in data) || data.format !== 'leaxora-workshops-backup' || !('version' in data) || (data.version !== 1 && data.version !== 2) || !('workshops' in data)) throw new Error();
      const parsed = parseWorkshops(data.workshops); if (!parsed) throw new Error(); setCandidate(parsed);
    } catch { setMessage('Respaldo de talleres incompatible. No se modificaron los datos.'); }
  }
  function restore() {
    if (!candidate || !confirmed) return;
    try {
      localStorage.setItem('leaxora.workshops.previous.v1', JSON.stringify(state));
      const original = localStorage.getItem(workshopsKey);
      if (original !== null) localStorage.setItem('leaxora.workshops.original-before-import.v1', original);
      localStorage.setItem(workshopsKey, JSON.stringify({ ...candidate, revision: Math.max(candidate.revision, state.revision) + 1 }));
      window.location.reload();
    } catch { setMessage('No se pudo restaurar. Exporta tu sesión para conservarla.'); }
  }
  function exportOriginal() { try { const raw = localStorage.getItem(workshopsKey); if (raw === null) setMessage('No hay un original guardado.'); else downloadText(raw, 'leaxora-talleres-original.json'); } catch { setMessage('No se pudo leer el almacenamiento.'); } }
  return <details className="workshop-panel"><summary>Respaldo y recuperación de talleres</summary><p>Estos archivos incluyen cuadernos, diagnóstico e historial de Arena, pero no el curso ni las preferencias. La importación conserva una copia de la sesión y de los datos originales antes de reemplazar.</p><div className="actions"><button className="button secondary" onClick={() => exportWorkshops(state)}>Exportar todos los talleres</button><button className="button secondary" onClick={exportOriginal}>Descargar original guardado</button></div><Field label={<>Respaldo JSON de talleres</>}><input type="file" accept=".json,application/json" onChange={(e) => { void inspect(e.target.files?.[0]); }} /></Field>{candidate && <><p>Actual: {Object.keys(state.entries).length} cuadernos, {state.attempts.length} diagnósticos, {state.arena?.length ?? 0} intentos de Arena. Respaldo: {Object.keys(candidate.entries).length} cuadernos, {candidate.attempts.length} diagnósticos, {candidate.arena?.length ?? 0} intentos de Arena.</p><label className="answer-option"><input type="checkbox" checked={confirmed} onChange={(e) => setConfirmed(e.target.checked)} />Confirmo reemplazar mis talleres con este respaldo.</label><button className="button" disabled={!confirmed} onClick={restore}>Restaurar talleres y recargar</button></>}<p role="status">{message}</p></details>;
}
