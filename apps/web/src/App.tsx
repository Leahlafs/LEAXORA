import { getMessages } from './i18n';

export function App() {
  const messages = getMessages();

  return (
    <>
      <a className="skip-link" href="#main">{messages.skip}</a>
      <header className="site-header">
        <span className="brand">{messages.brand}</span>
        <span>{messages.academy}</span>
      </header>
      <main id="main" tabIndex={-1}>
        <p className="status">{messages.status}</p>
        <h1>{messages.title}</h1>
        <p className="intro">{messages.introduction}</p>
        <section aria-labelledby="available-title">
          <h2 id="available-title">{messages.availableTitle}</h2>
          <p>{messages.available}</p>
        </section>
        <section aria-labelledby="next-title">
          <h2 id="next-title">{messages.nextTitle}</h2>
          <p>{messages.next}</p>
        </section>
        <details>
          <summary>{messages.details}</summary>
          <p>{messages.foundation}</p>
          <p>{messages.limits}</p>
        </details>
      </main>
      <footer>{messages.footer}</footer>
    </>
  );
}
