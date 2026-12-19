import { z } from 'zod';
import { diagnosticIds, findWorkshop } from '../content/workshops';
import { arenaSchema, arenaTransition } from './arena';
import type { ArenaAction } from './arena';

const fieldsSchema = z.record(z.string().regex(/^[a-z0-9-]{1,50}$/), z.string().max(100000)).refine((v) => Object.keys(v).length <= 60);
const entrySchema = z.object({ fields: fieldsSchema, selected: z.number().int().nonnegative().nullable(), checked: z.boolean() });
const attemptSchema = z.object({ answers: z.array(z.number().int().min(0).max(2).nullable()).length(4), submitted: z.boolean() });
export const workshopStateSchema = z.object({ version: z.literal(1), revision: z.number().int().nonnegative(), entries: z.record(z.string(), entrySchema), attempts: z.array(attemptSchema).max(100), arena: arenaSchema.optional() });
export type WorkshopState = z.infer<typeof workshopStateSchema>;
export type WorkshopEntry = z.infer<typeof entrySchema>;
export const emptyWorkshops = (): WorkshopState => ({ version: 1, revision: 0, entries: {}, attempts: [] });
export const emptyWorkshopEntry = (): WorkshopEntry => ({ fields: {}, selected: null, checked: false });
export function parseWorkshops(value: unknown): WorkshopState | null {
  const parsed = workshopStateSchema.safeParse(value);
  if (!parsed.success) return null;
  const state = parsed.data;
  for (const [id, entry] of Object.entries(state.entries)) {
    const workshop = findWorkshop(id);
    if (!workshop || (entry.selected !== null && entry.selected >= workshop.options.length) || (entry.checked && entry.selected === null)) return null;
  }
  if (state.attempts.some((a, i) => (a.submitted && a.answers.includes(null)) || (!a.submitted && i !== state.attempts.length - 1))) return null;
  return state;
}
export type WorkshopAction = { type: 'arena'; action: ArenaAction } | { type: 'field'; id: string; key: string; value: string } | { type: 'select'; id: string; selected: number } | { type: 'check'; id: string } | { type: 'start' } | { type: 'answer'; index: number; selected: number } | { type: 'submit' };
export function changeWorkshop(state: WorkshopState, action: WorkshopAction): WorkshopState {
  if (action.type === 'arena') {
    const before = state.arena ?? [];
    const arena = arenaTransition(before, action.action);
    return arena === before ? state : { ...state, revision: state.revision + 1, arena };
  }
  if (action.type === 'field' && !/^[a-z0-9-]{1,50}$/.test(action.key)) return state;
  const next = structuredClone(state);
  if ('id' in action) {
    const workshop = findWorkshop(action.id);
    if (!workshop) return state;
    const entry = next.entries[action.id] ??= emptyWorkshopEntry();
    if (action.type === 'field') entry.fields[action.key] = action.value;
    if (action.type === 'select') { entry.selected = action.selected; entry.checked = false; }
    if (action.type === 'check') { if (entry.selected === null) return state; entry.checked = true; }
  } else {
    const attempt = next.attempts.at(-1);
    if (action.type === 'start') {
      if ((attempt && !attempt.submitted) || next.attempts.length >= 100) return state;
      next.attempts.push({ answers: [null, null, null, null], submitted: false });
    } else {
      if (!attempt || attempt.submitted) return state;
      if (action.type === 'answer') { if (!Number.isInteger(action.index) || action.index < 0 || action.index > 3) return state; attempt.answers[action.index] = action.selected; }
      if (action.type === 'submit') { if (attempt.answers.includes(null)) return state; attempt.submitted = true; }
    }
  }
  next.revision++;
  return parseWorkshops(next) ?? state;
}
export const diagnosticScore = (answers: (number | null)[]) => diagnosticIds.filter((id, i) => findWorkshop(id)?.correct === answers[i]).length;
export function parseNumbers(source: string): number[] {
  if (!source.trim()) return [];
  const parts = source.split(',').map((v) => v.trim());
  if (parts.length > 16 || parts.some((v) => !/^-?\d+$/.test(v) || Math.abs(Number(v)) > 99)) throw new Error('Usa hasta 16 enteros entre -99 y 99, separados por comas.');
  return parts.map(Number);
}
export function runAlgorithm(mode: string, source: string, target: number) {
  const values = parseNumbers(source);
  if (!Number.isInteger(target) || Math.abs(target) > 99) throw new Error('El objetivo debe ser un entero entre -99 y 99.');
  const steps: string[] = [];
  let result = '-1';
  if (mode === 'linear') {
    for (const [i, value] of values.entries()) { steps.push(`Índice ${i}: comparar ${value} con ${target}`); if (value === target) { result = String(i); break; } }
  } else if (mode === 'binary') {
    if (values.some((v, i) => i > 0 && v < values[i - 1]!)) throw new Error('La búsqueda binaria requiere una lista ordenada de menor a mayor.');
    let left = 0; let right = values.length - 1;
    while (left <= right) {
      const mid = Math.floor((left + right) / 2); const value = values[mid]!;
      steps.push(`Intervalo [${left}, ${right}]; índice medio ${mid}: ${value}`);
      if (value === target) { result = String(mid); break; }
      if (value < target) left = mid + 1; else right = mid - 1;
    }
  } else if (mode === 'insertion') {
    for (let i = 1; i < values.length; i++) {
      const item = values[i]!; let j = i - 1;
      while (j >= 0 && values[j]! > item) { values[j + 1] = values[j]!; j--; }
      values[j + 1] = item; steps.push(`Insertar ${item}: [${values.join(', ')}]`);
    }
    result = values.join(', ');
  } else if (mode === 'stack' || mode === 'queue') {
    const removed = mode === 'stack' ? values.pop() : values.shift();
    result = removed === undefined ? 'vacía' : String(removed); steps.push(`Retirar ${result}; quedan [${values.join(', ')}]`);
  } else throw new Error('Modelo desconocido.');
  return { result, steps: steps.length ? steps : ['No hay elementos que procesar.'] };
}
export function withdraw(stock: number, amount: number) {
  if (![stock, amount].every((v) => Number.isInteger(v) && v >= 0 && v <= 1000)) throw new Error('Saldo y cantidad deben ser enteros entre 0 y 1000.');
  const accepted = amount > 0 && amount <= stock;
  return { accepted, balance: accepted ? stock - amount : stock, reason: accepted ? 'Cantidad positiva y saldo suficiente: se aplica la retirada.' : 'Retirada rechazada: el saldo se conserva.' };
}
export function debugSum(source: string, fixed: boolean) {
  const values = parseNumbers(source);
  const processed = fixed ? values : values.slice(0, -1);
  return { actual: processed.reduce((a, b) => a + b, 0), expected: values.reduce((a, b) => a + b, 0), steps: processed.map((v, i) => `Índice ${i}: sumar ${v}`) };
}
