import { findWorkshop } from '../../../packages/content/workshops';
export type Route = 'home' | 'syntax' | 'progress' | 'lesson' | 'forge' | 'modules' | 'module' | 'account' | 'notFound';
export function resolveRoute(hash: string): Route {
  if (hash.startsWith('#/modulo/') && findWorkshop(hash.slice('#/modulo/'.length))) return 'module';
  if (hash.startsWith('#/leccion/')) return 'lesson';
  switch (hash) {
    case '': case '#/': case '#/inicio': return 'home';
    case '#/syntax': return 'syntax';
    case '#/progreso': return 'progress';
    case '#/forge': return 'forge';
    case '#/modulos': return 'modules';
    case '#/cuenta': return 'account';
    default: return 'notFound';
  }
}
export function subscribeToNavigation(listener: () => void) {
  window.addEventListener('hashchange', listener);
  return () => window.removeEventListener('hashchange', listener);
}
export const getRoute = () => resolveRoute(window.location.hash);
export const getHash = () => window.location.hash;
