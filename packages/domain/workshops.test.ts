import { describe, expect, it } from 'vitest';
import { changeWorkshop, debugSum, diagnosticScore, emptyWorkshops, parseNumbers, parseWorkshops, runAlgorithm, withdraw } from './workshops';
import { diagnosticIds, findWorkshop, workshops } from '../content/workshops';
describe('talleres locales, sin acreditación implícita', () => {
  it('valida los 20 talleres y conserva respuestas y borradores sin XP', () => {
    let state = emptyWorkshops();
    expect(workshops).toHaveLength(20);
    for (const w of workshops) {
      state = changeWorkshop(state, { type: 'field', id: w.id, key: 'draft-0', value: 'Ejemplo de prueba etiquetado' });
      state = changeWorkshop(state, { type: 'select', id: w.id, selected: w.correct });
      state = changeWorkshop(state, { type: 'check', id: w.id });
      expect(state.entries[w.id]?.checked).toBe(true);
    }
    expect(parseWorkshops(JSON.parse(JSON.stringify(state)))).toEqual(state);
    expect(state).not.toHaveProperty('xp');
  });
  it('rechaza datos incompatibles, opciones fuera de rango y claves inseguras', () => {
    const state = emptyWorkshops();
    expect(changeWorkshop(state, { type: 'select', id: 'academy', selected: 10 })).toBe(state);
    expect(changeWorkshop(state, { type: 'field', id: 'academy', key: '__proto__', value: 'no' })).toBe(state);
    expect(changeWorkshop(state, { type: 'check', id: 'academy' })).toBe(state);
    expect(parseWorkshops({ ...state, version: 2 })).toBeNull();
    expect(parseWorkshops({ ...state, entries: { unknown: { fields: {}, selected: null, checked: false } } })).toBeNull();
  });
  it('reanuda diagnóstico y preserva intentos al repetir, sin entregar respuestas incompletas', () => {
    let state = changeWorkshop(emptyWorkshops(), { type: 'start' });
    expect(changeWorkshop(state, { type: 'start' })).toBe(state);
    expect(changeWorkshop(state, { type: 'submit' })).toBe(state);
    diagnosticIds.forEach((id, index) => { state = changeWorkshop(state, { type: 'answer', index, selected: findWorkshop(id)!.correct }); });
    state = changeWorkshop(state, { type: 'submit' });
    expect(diagnosticScore(state.attempts[0]!.answers)).toBe(4);
    expect(changeWorkshop(state, { type: 'answer', index: 0, selected: 0 })).toBe(state);
    state = changeWorkshop(state, { type: 'start' });
    expect(state.attempts).toHaveLength(2);
    expect(state.attempts[0]!.submitted).toBe(true);
    expect(parseWorkshops(state)).toEqual(state);
    expect(parseWorkshops({ ...state, attempts: [{ answers: [null, 0, 0, 0], submitted: true }] })).toBeNull();
    expect(parseWorkshops({ ...state, attempts: [{ answers: [null, null, null, null], submitted: false }, ...state.attempts] })).toBeNull();
  });
});
describe('modelos cerrados', () => {
  it('rechaza listas excesivas, fracciones, código y entradas ambiguas', () => {
    expect(parseNumbers('')).toEqual([]);
    for (const value of ['1,', '1.2', 'alert(1)', '100', Array(17).fill('1').join(',')]) expect(() => parseNumbers(value)).toThrow();
  });
  it('busca presentes, ausentes, vacíos y duplicados', () => {
    expect(runAlgorithm('linear', '2,4,7', 7).result).toBe('2');
    expect(runAlgorithm('linear', '2,4,7', 8).result).toBe('-1');
    expect(runAlgorithm('binary', '2,4,7', 7).result).toBe('2');
    expect(runAlgorithm('binary', '', 7).result).toBe('-1');
    expect(runAlgorithm('binary', '2,4,7', 6).result).toBe('-1');
    expect(runAlgorithm('binary', '4,4,4', 4).result).toBe('1');
    expect(() => runAlgorithm('binary', '7,2', 2)).toThrow('ordenada');
    expect(() => runAlgorithm('linear', '1', NaN)).toThrow();
  });
  it('ordena negativos y duplicados; distingue LIFO/FIFO y vacío', () => {
    expect(runAlgorithm('insertion', '7,-1,4,4', 0).result).toBe('-1, 4, 4, 7');
    expect(runAlgorithm('stack', '2,4,7', 0).result).toBe('7');
    expect(runAlgorithm('queue', '2,4,7', 0).result).toBe('2');
    expect(runAlgorithm('queue', '', 0).result).toBe('vacía');
    expect(() => runAlgorithm('shell', '1', 0)).toThrow();
  });
  it('protege el saldo ante rechazo y admite la frontera exacta', () => {
    expect(withdraw(4, 5)).toMatchObject({ accepted: false, balance: 4 });
    expect(withdraw(4, 0)).toMatchObject({ accepted: false, balance: 4 });
    expect(withdraw(4, 4)).toMatchObject({ accepted: true, balance: 0 });
    expect(() => withdraw(4, -1)).toThrow();
    expect(() => withdraw(4.5, 1)).toThrow();
  });
  it('reproduce y corrige la omisión para cero, uno y varios elementos', () => {
    expect(debugSum('7', false)).toMatchObject({ actual: 0, expected: 7 });
    for (const input of ['', '7', '2,4,7', '-2,2']) { const value = debugSum(input, true); expect(value.actual).toBe(value.expected); }
  });
});
