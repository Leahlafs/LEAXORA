import { expect, it } from 'vitest';
import { arenaResults, arenaSchema, arenaTransition, remainingSeconds } from './arena';
import { changeWorkshop, emptyWorkshops, parseWorkshops } from './workshops';
const start = (duration: 0 | 300 | 600 = 300) => arenaTransition([], { type: 'start', duration, expression: 'g * unidades / 1000', now: 1000 });
it('guarda resultado derivado, bloquea ediciones tras entregar y conserva reintentos', () => {
  let state = start();
  state = arenaTransition(state, { type: 'submit', now: 2000 });
  expect(arenaResults(state[0]!)?.filter((r) => r.passed)).toHaveLength(8);
  expect(arenaTransition(state, { type: 'edit', expression: '0', now: 3000 })).toBe(state);
  state = arenaTransition(state, { type: 'start', duration: 0, expression: 'g * unidades', now: 3000 });
  state = arenaTransition(state, { type: 'submit', now: 4000 });
  expect(state).toHaveLength(2);
  expect(arenaResults(state[1]!)?.filter((r) => r.passed).length).toBeLessThan(8);
  expect(arenaResults(state[0]!)?.filter((r) => r.passed)).toHaveLength(8);
});
it('vence en la frontera exacta antes de aceptar una edición o entrega tardía', () => {
  for (const type of ['expire', 'submit', 'edit'] as const) {
    const expired = arenaTransition(start(), { type, now: 301000, expression: '0' });
    expect(expired[0]).toMatchObject({ status: 'expired', expression: 'g * unidades / 1000', finishedAt: 301000 });
    expect(arenaResults(expired[0]!)).toBeNull();
  }
  expect(arenaTransition(start(), { type: 'submit', now: 300999 })[0]?.status).toBe('submitted');
  expect(arenaTransition(start(), { type: 'expire', now: 900000 })[0]?.finishedAt).toBe(301000);
});
it('sin límite no vence y el reloj retrocedido no modifica el intento', () => {
  const state = start(0);
  expect(remainingSeconds(state[0]!, 800000)).toBeNull();
  expect(arenaTransition(state, { type: 'expire', now: 800000 })).toBe(state);
  expect(arenaTransition(state, { type: 'submit', now: 999 })).toBe(state);
  expect(arenaTransition(state, { type: 'submit', now: NaN })).toBe(state);
});
it('exige expresión al entregar, admite abandono y limita a cien intentos', () => {
  const state = arenaTransition([], { type: 'start', duration: 0, expression: '', now: 1000 });
  expect(arenaTransition(state, { type: 'submit', now: 2000 })).toBe(state);
  expect(arenaTransition(state, { type: 'start', duration: 0, expression: '', now: 2000 })).toBe(state);
  let attempts = arenaTransition(state, { type: 'abandon', now: 2000 });
  expect(attempts[0]?.status).toBe('abandoned');
  for (let i = 1; i < 100; i++) {
    attempts = arenaTransition(attempts, { type: 'start', duration: 0, expression: '', now: 2000 + i });
    attempts = arenaTransition(attempts, { type: 'abandon', now: 2000 + i });
  }
  expect(attempts).toHaveLength(100);
  expect(arenaTransition(attempts, { type: 'start', duration: 0, expression: '', now: 999999 })).toBe(attempts);
});
it('valida fechas, identidades y estados importados; conserva el formato anterior', () => {
  const old = emptyWorkshops();
  expect(parseWorkshops(old)).toEqual(old);
  expect(parseWorkshops(old)).not.toHaveProperty('arena');
  const next = changeWorkshop(old, { type: 'arena', action: { type: 'start', duration: 300, expression: '0', now: 1000 } });
  expect(parseWorkshops(JSON.parse(JSON.stringify(next)))).toEqual(next);
  expect(next.entries).toEqual(old.entries);
  expect(arenaSchema.safeParse([{ ...start()[0], status: 'submitted', finishedAt: null }]).success).toBe(false);
  expect(arenaSchema.safeParse([{ ...start()[0], id: 2 }]).success).toBe(false);
  expect(arenaSchema.safeParse([...start(), ...start()]).success).toBe(false);
  expect(arenaTransition(start(), { type: 'edit', expression: 'x'.repeat(301), now: 2000 })).toEqual(start());
});
