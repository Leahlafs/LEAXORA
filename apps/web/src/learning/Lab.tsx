import { useId, useState } from 'react';
import type { Language, SimulationKind } from '../../../../packages/content/schema';
import { simulate } from '../../../../packages/simulations';
import { learningMessages as m } from './messages';

export function Lab({ kind, variant, language }: { kind: SimulationKind; variant: number; language: Language }) {
  const id = useId();
  const [a, setA] = useState(4);
  const [b, setB] = useState(2);
  const [prediction, setPrediction] = useState('');
  const [observing, setObserving] = useState(false);
  const [step, setStep] = useState(0);
  const model = simulate(kind, variant, a, b, language);
  const current = step > 0 ? model.steps[step - 1] : null;
  function reset() { setObserving(false); setStep(0); }
  return <section className="lab" aria-label={`Laboratorio ${variant + 1}`}>
    <p className="eyebrow">{m.simulation}</p>
    <div className="lab-inputs">
      <label htmlFor={`${id}-a`}>A: {a}<input id={`${id}-a`} type="range" min="0" max="10" value={a} onChange={(event) => { setA(Number(event.target.value)); reset(); }} /></label>
      <label htmlFor={`${id}-b`}>B: {b}<input id={`${id}-b`} type="range" min="1" max="5" value={b} onChange={(event) => { setB(Number(event.target.value)); reset(); }} /></label>
    </div>
    <pre className="code-block"><code>{model.code}</code></pre>
    <label className="field-label" htmlFor={`${id}-prediction`}>{m.predict}<input id={`${id}-prediction`} value={prediction} maxLength={100} onChange={(event) => { setPrediction(event.target.value); reset(); }} autoComplete="off" /></label>
    <div className="actions"><button className="button secondary" disabled={!prediction.trim()} onClick={() => { setObserving(true); setStep(0); }}>{m.observe}</button><button className="button secondary" onClick={reset}>{m.reset}</button></div>
    {observing && <div className="trace">
      <p role="status">{prediction.trim().toLowerCase() === model.result.toLowerCase() ? m.predictionCorrect : m.predictionIncorrect}</p>
      <p>{step}/{model.steps.length} pasos</p>
      <p><strong>{m.state}:</strong> {current?.state ?? 'Todavía no se ha ejecutado ninguna instrucción.'}</p>
      <p><strong>{m.output}:</strong> <samp>{current?.output || 'Sin salida en este paso'}</samp></p>
      <button className="button" onClick={() => setStep((value) => Math.min(value + 1, model.steps.length))} disabled={step === model.steps.length}>{m.step}</button>
      {step === model.steps.length && <p>{model.explanation}</p>}
    </div>}
  </section>;
}
