import { useState } from 'react';
import { catalog } from '../../../../packages/content/catalog';
import { metrics, parseLearning } from '../../../../packages/domain/learning';
import type { LearningState } from '../../../../packages/domain/learning';
import { exportLearning, learningKey } from './storage';
import { useLearning } from './LearningProvider';

export function BackupImport() {
  const { state } = useLearning();
  const [candidate, setCandidate] = useState<LearningState | null>(null);
  const [confirmed, setConfirmed] = useState(false);
  const [message, setMessage] = useState('');
  async function inspect(file: File | undefined) {
    setCandidate(null); setConfirmed(false); setMessage('');
    if (!file) return;
    if (file.size > 5_000_000) { setMessage('El archivo supera el límite de 5 MB.'); return; }
    try {
      const data: unknown = JSON.parse(await file.text());
      if (!data || typeof data !== 'object' || !('format' in data) || data.format !== 'leaxora-local-backup' || !('schemaVersion' in data) || data.schemaVersion !== 1 || !('learning' in data)) throw new Error();
      const parsed = parseLearning(data.learning, catalog);
      if (!parsed) throw new Error();
      setCandidate(parsed);
    } catch { setMessage('El archivo no es un respaldo compatible y válido. No se modificó ningún dato.'); }
  }
  function restore() {
    if (!candidate || !confirmed) return;
    try {
      // Primero preservar la sesión visible, incluso si no pudo guardarse antes.
      localStorage.setItem('leaxora.learning.previous.v1', JSON.stringify(state));
      const original = localStorage.getItem(learningKey);
      if (original !== null) localStorage.setItem('leaxora.learning.original-before-import.v1', original);
      localStorage.setItem(learningKey, JSON.stringify({ ...candidate, revision: Math.max(candidate.revision, state.revision) + 1 }));
      window.location.reload();
    } catch { setMessage('No se pudo completar la restauración. No se borraron los respaldos anteriores. Descarga tu sesión para conservarla.'); }
  }
  const before = metrics(state, catalog);
  const after = candidate ? metrics(candidate, catalog) : null;
  return <details className="backup-import"><summary>Restaurar un respaldo local</summary><p>Selecciona un respaldo exportado por LEAXORA. Primero verás sus totales; no se importará hasta confirmar. La restauración reemplaza el progreso de este navegador, incluidas notas e intentos. No combina cuentas ni verifica evidencias en un servidor.</p><button className="button secondary" onClick={() => exportLearning(state)}>Descargar mi sesión antes de restaurar</button><label className="field-label">Archivo JSON<input type="file" accept="application/json,.json" onChange={(event) => { void inspect(event.target.files?.[0]); }} /></label>
    {after && <div className="notice"><div><p>Actual: {before.approved}/9 aprobadas · {before.attempts} intentos.</p><p>Respaldo: {after.approved}/9 aprobadas · {after.attempts} intentos.</p><label className="answer-option"><input type="checkbox" checked={confirmed} onChange={(event) => setConfirmed(event.target.checked)} />Confirmo reemplazar el progreso con este respaldo.</label><button className="button" disabled={!confirmed} onClick={restore}>Restaurar y recargar</button></div></div>}
    <p role="status">{message}</p>
  </details>;
}
