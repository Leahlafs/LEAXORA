import { getMessages } from '../i18n';
import { catalog } from '../../../../packages/content/catalog';
import { metrics, recommend } from '../../../../packages/domain/learning';
import { useLearning } from '../learning/LearningProvider';
import { learningMessages as l } from '../learning/messages';
export default function Home() {
  const m = getMessages();
  const { state } = useLearning();
  const language = state.last?.language ?? 'python';
  const recommendation = recommend(state, catalog, language);
  const totals = metrics(state, catalog);
  return <>
    <section className="recommendation"><p className="eyebrow">EXPLORA LEAXORA</p><h2>Tu siguiente proyecto empieza aquí</h2><p>Encuentra talleres de lógica, algoritmos, depuración, proyectos y preparación profesional. Cada área ofrece una actividad local y explica sus límites.</p><a className="button secondary" href="#/modulos">Explorar todos los módulos</a></section>
    <section className="hero"><div className="hero-copy"><p className="eyebrow">{m.heroEyebrow}</p><h2>{m.title}</h2><p className="intro">{m.introduction}</p><a className="button" href="#/syntax">{m.exploreSyntax}<span aria-hidden="true"> ↗</span></a><p className="caption">{m.courseNotice}</p></div>
      <div className="hero-art" aria-hidden="true"><div className="orbit orbit-one" /><div className="orbit orbit-two" /><div className="code-mark">{'{ }'}</div><span className="art-dot dot-one" /><span className="art-dot dot-two" /></div>
    </section>
    <section className="recommendation"><p className="eyebrow">{l.axon}</p><h2>{recommendation.lesson.title}</h2><p>{recommendation.reason}</p><p>{totals.approved}/9 lecciones aprobadas · {totals.xp} XP · lenguaje: {language}</p><a className="button" href={`#/leccion/${recommendation.lesson.id}/${language}`}>{recommendation.completed ? l.review : l.resume}</a></section>
    <section className="section-block" aria-labelledby="path-title"><div className="section-heading"><h2 id="path-title">{m.pathTitle}</h2><span className="tag">{m.planned}</span></div>
      <div className="card-grid">{[['01', m.understand, m.understandDescription], ['02', m.practice, m.practiceDescription], ['03', m.demonstrate, m.demonstrateDescription]].map(([number, title, description]) => <article className="card" key={number}><span className="step-number">{number}</span><h3>{title}</h3><p>{description}</p></article>)}</div>
    </section>
    <div className="notice"><span aria-hidden="true">◈</span><div><h2>{m.availableTitle}</h2><p>{m.available}</p></div></div>
    <details className="limits"><summary>{m.details}</summary><p>{m.foundation}</p><p>{m.limits}</p></details>
  </>;
}
