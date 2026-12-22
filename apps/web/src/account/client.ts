export class AccountRequestError extends Error {
  constructor(public status: number, message: string, public code = '') { super(message); }
}
export async function accountRequest(path: string, method = 'GET', data?: unknown, accountId?: string): Promise<unknown> {
  let response: Response;
  try { response = await fetch(`/api/v1${path}`, { method, credentials: 'same-origin', cache: 'no-store', headers: { 'Content-Type': 'application/json', 'X-Leaxora-Request': '1', ...(accountId ? { 'X-Leaxora-Account': accountId } : {}) }, ...(data === undefined ? {} : { body: JSON.stringify(data) }), signal: AbortSignal.timeout(20000) }); }
  catch { throw new AccountRequestError(0, 'No se pudo conectar con el servicio. Comprueba la conexión; tus datos locales se conservan.'); }
  let value: unknown;
  try { value = await response.json(); } catch { throw new AccountRequestError(response.status, 'El servicio no devolvió una respuesta compatible.'); }
  if (!response.ok) throw new AccountRequestError(response.status, value && typeof value === 'object' && 'message' in value && typeof value.message === 'string' ? value.message : 'No se pudo completar la solicitud.', value && typeof value === 'object' && 'code' in value && typeof value.code === 'string' ? value.code : '');
  return value;
}
