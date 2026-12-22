import { useEffect, useRef, useState } from 'react';
import { z } from 'zod';
import { catalog } from '../../../../packages/content/catalog';
import { metrics } from '../../../../packages/domain/learning';
import { parseAccountCopy, parseSnapshot } from '../../../../packages/domain/account';
import type { AccountCopy, AccountSnapshot } from '../../../../packages/domain/account';
import { useLearning } from '../learning/LearningProvider';
import { useWorkshops } from '../workshops/WorkshopProvider';
import { downloadText, exportLearning } from '../learning/storage';
import { exportWorkshops } from '../workshops/WorkshopBackup';
import { Field } from '../workshops/Field';
import { accountRequest, AccountRequestError } from '../account/client';
import { localRaw, restoreAccountSnapshot } from '../account/restore';

const userResponse = z.object({ user: z.object({ id: z.uuid(), email: z.email() }) });
type User = z.infer<typeof userResponse>['user'];
function readCopy(value: unknown): AccountCopy | null {
  if (!value || typeof value !== 'object' || !('copy' in value)) throw new Error('Respuesta remota incompatible.');
  if (value.copy === null) return null;
  const copy = parseAccountCopy(value.copy); if (!copy) throw new Error('El progreso remoto no es compatible; no se reemplazó ningún dato.'); return copy;
}
function summary(snapshot: AccountSnapshot) {
  const course = metrics(snapshot.learning, catalog);
  return `${course.approved}/9 lecciones aprobadas, ${course.attempts} intentos del curso, ${Object.keys(snapshot.workshops.entries).length} cuadernos y ${snapshot.workshops.arena?.length ?? 0} intentos de Arena`;
}
export default function Account() {
  const learning = useLearning(); const workshops = useWorkshops();
  const [configured, setConfigured] = useState<boolean | null>(null);
  const [registrationReady, setRegistrationReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [remote, setRemote] = useState<AccountCopy | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [email, setEmail] = useState(''); const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(true); const [message, setMessage] = useState('');
  const [operation, setOperation] = useState<'upload' | 'restore' | null>(null); const [confirmed, setConfirmed] = useState(false);
  const [preview, setPreview] = useState<AccountSnapshot | null>(null);
  const [expectedLocal, setExpectedLocal] = useState<ReturnType<typeof localRaw> | null>(null);
  const upload = useRef<{ revision: number; requestId: string; snapshot: AccountSnapshot } | null>(null);
  const alive = useRef(true);
  useEffect(() => {
    alive.current = true;
    void (async () => {
      try {
        const status = z.object({ configured: z.boolean(), registration: z.enum(['public', 'team-only']).optional() }).parse(await accountRequest('/status'));
        if (!alive.current) return; setConfigured(status.configured); setRegistrationReady(status.registration === 'public');
        if (status.configured) {
          try { const result = userResponse.parse(await accountRequest('/me')); if (alive.current) setUser(result.user); }
          catch (error) { if (!(error instanceof AccountRequestError && error.status === 401)) throw error; }
        }
      } catch (error) { if (alive.current) setMessage(error instanceof Error ? error.message : 'No se pudo consultar el servicio.'); }
      finally { if (alive.current) setBusy(false); }
    })(); return () => { alive.current = false; };
  }, []);
  useEffect(() => {
    function changed(event: StorageEvent) {
      if (event.key !== 'leaxora.account.session-change') return;
      setUser(null); setRemote(null); setLoaded(false); setOperation(null); setPreview(null); setConfigured(null); upload.current = null;
      setMessage('La sesión cambió en otra pestaña. Actualiza la conexión para consultar la cuenta actual.');
    }
    window.addEventListener('storage', changed); return () => window.removeEventListener('storage', changed);
  }, []);
  function notifySessionChange() { try { localStorage.setItem('leaxora.account.session-change', crypto.randomUUID()); } catch { /* API checks expected identity even if storage is unavailable. */ } }
  const local: AccountSnapshot = { version: 1, evidenceOrigin: 'local-unverified', learning: learning.state, workshops: workshops.state };
  function failure(error: unknown) {
    setMessage(error instanceof Error ? error.message : 'No se pudo completar la operación.');
    if (error instanceof AccountRequestError && (error.status === 401 || error.code === 'ACCOUNT_CHANGED')) { setUser(null); setRemote(null); setLoaded(false); setOperation(null); setPreview(null); upload.current = null; if (error.code === 'ACCOUNT_CHANGED') setConfigured(null); }
    if (error instanceof AccountRequestError && error.status === 409) { setLoaded(false); setOperation(null); setConfirmed(false); upload.current = null; }
  }
  async function authenticate(mode: 'login' | 'register') {
    setBusy(true); setMessage('');
    try {
      const value = await accountRequest(`/auth/${mode}`, 'POST', { email, password });
      if (mode === 'login') { setUser(userResponse.parse(value).user); setLoaded(false); setRemote(null); notifySessionChange(); setMessage('Sesión iniciada. No se transfirió ningún progreso.'); }
      else setMessage('Si el registro es válido, recibirás un correo de confirmación. Confirma y vuelve aquí para iniciar sesión. Si el correo no llega, revisa spam; el proveedor puede restringir envíos.');
    } catch (error) { failure(error); } finally { setPassword(''); setBusy(false); }
  }
  async function refresh() {
    setBusy(true); setOperation(null); setConfirmed(false); setMessage(''); upload.current = null;
    try { setRemote(readCopy(await accountRequest('/me/snapshot', 'GET', undefined, user?.id))); setLoaded(true); }
    catch (error) { setLoaded(false); failure(error); } finally { setBusy(false); }
  }
  function prepare(mode: 'upload' | 'restore') {
    setMessage(''); setConfirmed(false);
    try {
      const snapshot = parseSnapshot(local); if (!snapshot) throw new Error('La sesión local no es compatible con la transferencia.');
      setPreview(snapshot); setExpectedLocal(localRaw()); setOperation(mode);
      upload.current = mode === 'upload' ? { revision: remote?.revision ?? 0, requestId: crypto.randomUUID(), snapshot } : null;
    } catch (error) { failure(error); }
  }
  async function execute() {
    if (!confirmed || !preview) return;
    if (operation === 'restore' && remote && expectedLocal) {
      setBusy(true);
      try {
        const currentCopy = readCopy(await accountRequest('/me/snapshot', 'GET', undefined, user?.id));
        if (currentCopy?.revision !== remote.revision) { setLoaded(false); setOperation(null); setConfirmed(false); throw new Error('La copia remota cambió. Consúltala de nuevo antes de restaurar.'); }
        const issue = restoreAccountSnapshot(remote.snapshot, expectedLocal, local);
        if (issue) setMessage(issue); else window.location.reload();
      } catch (error) { failure(error); } finally { setBusy(false); }
      return;
    }
    if (operation === 'upload' && upload.current) {
      setBusy(true); setMessage('');
      try { setRemote(readCopy(await accountRequest('/me/snapshot', 'PUT', upload.current, user?.id))); setOperation(null); setConfirmed(false); setLoaded(true); upload.current = null; setMessage('Copia guardada en tu cuenta. Los datos locales permanecen disponibles.'); }
      catch (error) { failure(error); } finally { setBusy(false); }
    }
  }
  async function logout() {
    setBusy(true);
    try { await accountRequest('/auth/logout', 'POST', {}, user?.id); setUser(null); setRemote(null); setLoaded(false); setOperation(null); setPreview(null); upload.current = null; notifySessionChange(); setMessage('Sesión cerrada. El progreso local de este navegador permanece guardado.'); }
    catch (error) { failure(error); } finally { setBusy(false); }
  }
  return <article className="workshop"><section className="course-intro"><p className="eyebrow">CUENTA PERSONAL</p><h2>Conserva una copia entre dispositivos</h2><p>Registro e inicio de sesión con Supabase. La transferencia se realiza cuando la confirmas. Las aprobaciones importadas siguen identificadas como evidencias locales no verificadas.</p></section>
    <p className="workshop-limit">El progreso de este navegador es un espacio local compartido: iniciar o cerrar sesión no lo borra ni cambia de perfil. En un equipo compartido, otras personas con acceso al navegador pueden verlo. La copia remota solo está disponible para su cuenta.</p>
    {busy && <p role="status">Conectando con el servicio…</p>}{message && <p role="status">{message}</p>}
    {configured === false && <section className="workshop-panel"><h2>Cuentas sin configurar</h2><p>El curso funciona en modo local. El propietario debe configurar la API antes de habilitar registro y transferencias.</p></section>}
    {configured && !registrationReady && <p className="workshop-limit">Registro público pendiente de activar: el correo predeterminado de Supabase solo permite direcciones del equipo del proyecto. Para otras personas hace falta configurar un proveedor SMTP. Las cuentas ya confirmadas pueden iniciar sesión.</p>}
    {configured === null && !busy && <button className="button secondary" onClick={() => window.location.reload()}>Volver a conectar</button>}
    {configured && !user && <form className="workshop-panel" onSubmit={(e) => { e.preventDefault(); void authenticate('login'); }}><h2>Iniciar sesión</h2><Field label="Correo electrónico"><input type="email" autoComplete="email" required maxLength={254} value={email} onChange={(e) => setEmail(e.target.value)} /></Field><Field label="Contraseña"><input type="password" autoComplete="current-password" required minLength={12} maxLength={128} value={password} onChange={(e) => setPassword(e.target.value)} /></Field><p>Entre 12 y 128 caracteres. Al registrarte, Supabase recibirá el correo y la contraseña para gestionar la identidad. Tus notas solo se envían si confirmas una transferencia.</p><div className="actions"><button className="button" disabled={busy} type="submit">Iniciar sesión</button><button className="button secondary" disabled={busy || !z.email().safeParse(email).success || password.length < 12} type="button" onClick={() => { void authenticate('register'); }}>Crear cuenta</button></div><p>La sesión dura hasta una hora y se cierra si reinicia la API. Recuperación de contraseña y administración de cuentas aún no están disponibles en esta interfaz.</p></form>}
    {user && <section className="workshop-panel"><h2>Sesión de {user.email}</h2><div className="actions"><button className="button" disabled={busy} onClick={() => { void refresh(); }}>Consultar copia de mi cuenta</button><button className="button secondary" disabled={busy} onClick={() => { void logout(); }}>Cerrar sesión</button></div><p><strong>En este navegador:</strong> {summary(local)}.</p>{loaded && <><p><strong>En tu cuenta:</strong> {remote ? `versión ${remote.revision}, ${summary(remote.snapshot)}. Guardada: ${new Date(remote.updatedAt).toLocaleString('es')}.` : 'Todavía no hay una copia.'}</p><div className="actions"><button className="button" disabled={busy || !!learning.problem || !!workshops.problem} onClick={() => prepare('upload')}>Preparar envío a mi cuenta</button>{remote && <><button className="button secondary" disabled={busy || !!learning.problem || !!workshops.problem} onClick={() => prepare('restore')}>Preparar restauración en este navegador</button><button className="button secondary" onClick={() => downloadText(JSON.stringify(remote, null, 2), 'leaxora-copia-cuenta.json')}>Descargar copia remota</button><button className="button secondary" onClick={() => exportLearning(remote.snapshot.learning)}>Descargar curso remoto restaurable</button><button className="button secondary" onClick={() => exportWorkshops(remote.snapshot.workshops)}>Descargar talleres remotos restaurables</button></>}</div></>}
      {(learning.problem || workshops.problem) && <p>Resuelve el error de guardado local o exporta tu sesión antes de transferir datos.</p>}
      {operation && preview && <section className="notice"><div><h3>{operation === 'upload' ? 'Revisar envío' : 'Revisar restauración'}</h3><p>{operation === 'upload' ? `Se enviará esta instantánea: ${summary(preview)}. Reemplazará la copia de tu cuenta, incluidas las notas. No se combinarán los registros.` : `Se reemplazará el progreso local por la copia de tu cuenta: ${summary(remote!.snapshot)}. Antes se guardará una copia local de recuperación.`}</p><button className="button secondary" onClick={() => downloadText(JSON.stringify(preview, null, 2), 'leaxora-sesion-antes-de-transferir.json')}>Descargar sesión antes de transferir</button><div className="actions"><button className="button secondary" onClick={() => exportLearning(preview.learning)}>Respaldar curso antes de transferir</button><button className="button secondary" onClick={() => exportWorkshops(preview.workshops)}>Respaldar talleres antes de transferir</button></div><label className="answer-option"><input type="checkbox" checked={confirmed} onChange={(e) => setConfirmed(e.target.checked)} />Confirmo {operation === 'upload' ? 'enviar mis notas y progreso y reemplazar la copia de mi cuenta.' : 'reemplazar el progreso de este navegador con la copia de mi cuenta.'}</label><div className="actions"><button className="button" disabled={busy || !confirmed} onClick={() => { void execute(); }}>{operation === 'upload' ? 'Enviar copia confirmada' : 'Restaurar copia confirmada'}</button><button className="button secondary" disabled={busy} onClick={() => { setOperation(null); setConfirmed(false); upload.current = null; }}>Cancelar transferencia</button></div></div></section>}
    </section>}
  </article>;
}
