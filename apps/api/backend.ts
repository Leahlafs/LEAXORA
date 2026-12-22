import { createClient } from '@supabase/supabase-js';
import type { SupabaseClient } from '@supabase/supabase-js';
import { parseAccountCopy } from '../../packages/domain/account';
import type { AccountCopy, AccountSnapshot } from '../../packages/domain/account';

export class ApiError extends Error {
  constructor(public status: number, public code: string, message: string) { super(message); }
}
export type AccountUser = { id: string; email: string };
export interface AccountSession {
  user(): Promise<AccountUser>;
  read(): Promise<AccountCopy | null>;
  save(snapshot: AccountSnapshot, revision: number, requestId: string): Promise<AccountCopy>;
  signOut(): Promise<void>;
}
export interface AccountBackend {
  signIn(email: string, password: string): Promise<AccountSession>;
  signUp(email: string, password: string): Promise<void>;
}
function requireCopy(value: unknown): AccountCopy {
  const parsed = parseAccountCopy(value);
  if (!parsed) throw new ApiError(502, 'INVALID_REMOTE', 'La copia remota no es compatible. No se ha reemplazado el progreso.');
  return parsed;
}
function toCopy(row: Record<string, unknown>) { return requireCopy({ revision: row.revision, updatedAt: row.updated_at, snapshot: row.payload }); }
export function supabaseBackend(url: string, publishableKey: string): AccountBackend {
  const client = () => createClient(url, publishableKey, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: { fetch: (input, init) => fetch(input, { ...init, signal: AbortSignal.timeout(15000) }) },
  });
  function session(db: SupabaseClient): AccountSession {
    return {
      async user() {
        const { data, error } = await db.auth.getUser();
        if (error || !data.user?.email || data.user.is_anonymous) throw new ApiError(401, 'SESSION_EXPIRED', 'La sesión terminó. Inicia sesión de nuevo; tus datos locales se conservan.');
        return { id: data.user.id, email: data.user.email };
      },
      async read() {
        const { data, error } = await db.from('account_snapshots').select('revision,updated_at,payload').maybeSingle();
        if (error) throw new ApiError(503, 'REMOTE_UNAVAILABLE', 'No se pudo consultar la copia remota. Inténtalo de nuevo.');
        return data ? toCopy(data as Record<string, unknown>) : null;
      },
      async save(snapshot, revision, requestId) {
        const { data, error } = await db.rpc('save_account_snapshot', { p_payload: snapshot, p_expected: revision, p_request_id: requestId });
        if (error?.code === '40001') throw new ApiError(409, 'REVISION_CONFLICT', 'La copia cambió desde otro dispositivo. Consulta la versión nueva antes de decidir qué conservar.');
        if (error || !Array.isArray(data) || !data[0]) throw new ApiError(503, 'SAVE_FAILED', 'No se confirmó el guardado remoto. Consulta la copia antes de volver a intentar.');
        return toCopy(data[0] as Record<string, unknown>);
      },
      async signOut() { await db.auth.signOut({ scope: 'local' }); },
    };
  }
  return {
    async signIn(email, password) {
      const db = client(); const { data, error } = await db.auth.signInWithPassword({ email, password });
      if (error || !data.session) throw new ApiError(401, 'SIGNIN_FAILED', 'No se pudo iniciar sesión. Revisa el correo, la contraseña y la confirmación de tu cuenta.');
      return session(db);
    },
    async signUp(email, password) {
      const db = client(); const { error } = await db.auth.signUp({ email, password });
      if (error) throw new ApiError(503, 'SIGNUP_UNAVAILABLE', 'No se pudo completar el registro. El proveedor puede limitar el envío de correos; inténtalo más tarde.');
      await db.auth.signOut({ scope: 'local' });
    },
  };
}
