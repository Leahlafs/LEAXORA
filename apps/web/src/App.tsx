import { lazy, Suspense, useEffect, useRef, useSyncExternalStore } from 'react';
import { getMessages } from './i18n';
import { getHash, resolveRoute, subscribeToNavigation } from './navigation';
import { LearningProvider, useLearning } from './learning/LearningProvider';
import { exportLearning } from './learning/storage';
import { Pixel } from './components/Pixel';
import { findWorkshop } from '../../../packages/content/workshops';
import { WorkshopProvider, useWorkshops } from './workshops/WorkshopProvider';
import { exportWorkshops } from './workshops/WorkshopBackup';
import { getEntry } from '../../../packages/domain/learning';
import { ThemePicker } from './components/ThemePicker';
import { EmptyState, LoadingState, PageBoundary } from './components/States';

const Modules = lazy(() => import('./pages/Modules'));
const Account = lazy(() => import('./pages/Account'));
const Workshop = lazy(() => import('./pages/Workshop'));
const Home = lazy(() => import('./pages/Home'));
const Syntax = lazy(() => import('./pages/Syntax'));
const Progress = lazy(() => import('./pages/Progress'));
const Lesson = lazy(() => import('./pages/Lesson'));
const Forge = lazy(() => import('./pages/Forge'));

export function App() {
  return <LearningProvider><WorkshopProvider><AppShell /></WorkshopProvider></LearningProvider>;
}

function AppShell() {
  const m = getMessages();
  const hash = useSyncExternalStore(subscribeToNavigation, getHash);
  const route = resolveRoute(hash);
  const moduleId = hash.slice('#/modulo/'.length);
  const workshops = useWorkshops();
  const { problem, state } = useLearning();
  const main = useRef<HTMLElement>(null);
  const previousRoute = useRef(hash);
  const title = { home: m.home, syntax: m.syntax, progress: m.progress, lesson: 'Lección de Syntax', forge: 'Forge', modules: 'Todos los módulos', account: 'Mi cuenta', module: findWorkshop(moduleId)?.title ?? 'Módulo', notFound: m.notFound }[route];
  useEffect(() => {
    document.title = `${title} · LEAXORA`;
    if (previousRoute.current !== hash) {
      main.current?.focus();
      previousRoute.current = hash;
    }
  }, [hash, title]);
  return <div className="app-shell">
    <a className="skip-link" href="#main" onClick={(event) => { event.preventDefault(); main.current?.focus(); }}>{m.skip}</a>
    <aside className="sidebar">
      <a className="brand" href="#/inicio" aria-label={m.brandHome}><span className="brand-mark" aria-hidden="true">L<span>⌁</span></span><span>{m.brand}<small>{m.academyShort}</small></span></a>
      <p className="nav-label">{m.workspace}</p>
      <nav aria-label={m.mainNavigation}>
        {([['home', '#/inicio', m.home, '⌂'], ['syntax', '#/syntax', m.syntax, '{ }'], ['forge', '#/forge', 'Forge', '⌘'], ['progress', '#/progreso', m.progress, '▥'], ['modules', '#/modulos', 'Módulos', '◈'], ['account', '#/cuenta', 'Mi cuenta', '○']] as const).map(([id, href, label, icon]) => <a key={id} href={href} aria-current={route === id || (id === 'syntax' && route === 'lesson') || (id === 'modules' && route === 'module') ? 'page' : undefined}><span className="nav-icon" aria-hidden="true">{icon}</span>{label}</a>)}
      </nav>
      <div className="sidebar-bottom"><ThemePicker /><p className="local-note"><span aria-hidden="true">●</span> {m.localMode}</p></div>
    </aside>
    <div className="workspace">
      <header className="page-header"><div><p className="eyebrow">{m.academy}</p><h1>{title}</h1></div><span className="tag preview-badge">{m.preview}</span></header>
      <main id="main" ref={main} tabIndex={-1} aria-label={title}>
        {problem && <div className="error-state" role="alert"><p>{problem}</p><button className="button secondary" onClick={() => exportLearning(state)}>Descargar respaldo de esta sesión</button></div>}
        {workshops.problem && <div className="error-state" role="alert"><p>{workshops.problem}</p><button className="button secondary" onClick={() => exportWorkshops(workshops.state)}>Exportar talleres de esta sesión</button></div>}
        <PageBoundary key={hash} onRetry={() => window.location.reload()}><Suspense fallback={<LoadingState />}>
          {route === 'account' ? <Account /> : route === 'modules' ? <Modules /> : route === 'module' ? <Workshop key={moduleId} id={moduleId} /> : route === 'home' ? <Home /> : route === 'syntax' ? <Syntax /> : route === 'progress' ? <Progress /> : route === 'lesson' ? <Lesson hash={hash} /> : route === 'forge' ? <Forge /> : <EmptyState title={m.notFound} description={m.notFoundDescription}><a className="button" href="#/inicio">{m.backHome}</a></EmptyState>}
        </Suspense></PageBoundary>
      </main>
      <Pixel duringAssessment={route === 'module' && moduleId === 'assess' || route === 'lesson' && !!state.last && getEntry(state, state.last.lessonId, state.last.language).stage === 'assessment'} /><footer><span>{m.footer}</span><span>{m.brand} · {m.localMode}</span></footer>
    </div>
  </div>;
}
