import { cloneElement, useId } from 'react';
import type { ReactElement, ReactNode } from 'react';
/** Keep the accessible label independent of textarea content and select options. */
export function Field({ label, children }: { label: ReactNode; children: ReactElement<{ 'aria-labelledby'?: string }> }) {
  const id = useId();
  return <label className="field-label"><span id={id}>{label}</span>{cloneElement(children, { 'aria-labelledby': id })}</label>;
}
