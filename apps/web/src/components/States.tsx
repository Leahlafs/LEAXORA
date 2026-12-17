import { Component } from 'react';
import type { ReactNode } from 'react';
import { getMessages } from '../i18n';
export function EmptyState({ title, description, children }: { title: string; description: string; children?: ReactNode }) {
  return <section className="empty-state"><span className="empty-symbol" aria-hidden="true">◇</span><h2>{title}</h2><p>{description}</p>{children}</section>;
}
export function LoadingState() {
  return <div className="loading-state" role="status"><span className="loading-dot" aria-hidden="true" />{getMessages().loading}</div>;
}
export class PageBoundary extends Component<{ children: ReactNode; onRetry: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() {
    const m = getMessages();
    if (this.state.failed) return <section className="error-state" role="alert"><h2>{m.loadError}</h2><p>{m.loadErrorDescription}</p><button className="button" onClick={this.props.onRetry}>{m.reload}</button></section>;
    return this.props.children;
  }
}
