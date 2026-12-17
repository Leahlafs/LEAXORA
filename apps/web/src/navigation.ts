export type Route = 'home' | 'syntax' | 'progress' | 'lesson' | 'forge' | 'notFound';
export function resolveRoute(hash: string): Route {
  if (hash.startsWith('#/leccion/')) return 'lesson';
  switch (hash) {
    case '': case '#/': case '#/inicio': return 'home';
    case '#/syntax': return 'syntax';
    case '#/progreso': return 'progress';
    case '#/forge': return 'forge';
    default: return 'notFound';
  }
}
export function subscribeToNavigation(listener: () => void) {
  window.addEventListener('hashchange', listener);
  return () => window.removeEventListener('hashchange', listener);
}
export const getRoute = () => resolveRoute(window.location.hash);
export const getHash = () => window.location.hash;
