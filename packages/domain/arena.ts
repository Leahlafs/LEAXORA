import { z } from 'zod';
import { evaluateForge } from './forge';

const timestamp = z.number().int().min(0).max(8_640_000_000_000_000);
export const arenaAttemptSchema = z.object({
  id: z.number().int().positive(), version: z.literal(1),
  expression: z.string().max(300), startedAt: timestamp, updatedAt: timestamp,
  duration: z.union([z.literal(0), z.literal(300), z.literal(600)]),
  status: z.enum(['active', 'submitted', 'expired', 'abandoned']), finishedAt: timestamp.nullable(),
}).refine((a) => {
  if (a.updatedAt < a.startedAt) return false;
  const deadline = a.startedAt + a.duration * 1000;
  if (!timestamp.safeParse(deadline).success) return false;
  if (a.status === 'active') return a.finishedAt === null && (!a.duration || a.updatedAt < deadline);
  if (a.finishedAt === null || a.finishedAt !== a.updatedAt) return false;
  if (a.status === 'expired') return a.duration > 0 && a.finishedAt === deadline;
  return (!a.duration || a.finishedAt < deadline) && (a.status !== 'submitted' || a.expression.trim().length > 0);
});
export const arenaSchema = z.array(arenaAttemptSchema).max(100).refine((items) => items.every((a, i) => a.id === i + 1 && (a.status !== 'active' || i === items.length - 1) && (i === 0 || a.startedAt >= items[i - 1]!.updatedAt)));
export type ArenaAttempt = z.infer<typeof arenaAttemptSchema>;
export type ArenaAction = { type: 'start'; duration: 0 | 300 | 600; expression: string; now: number }
  | { type: 'edit'; expression: string; now: number }
  | { type: 'submit' | 'expire' | 'abandon'; now: number };
export function remainingSeconds(attempt: ArenaAttempt, now: number) {
  return attempt.duration ? Math.max(0, Math.ceil((attempt.startedAt + attempt.duration * 1000 - now) / 1000)) : null;
}
export function arenaTransition(attempts: ArenaAttempt[], action: ArenaAction): ArenaAttempt[] {
  if (!timestamp.safeParse(action.now).success) return attempts;
  const current = attempts.at(-1);
  if (current && action.now < current.updatedAt) return attempts;
  if (action.type === 'start') {
    if (current?.status === 'active' || attempts.length >= 100) return attempts;
    const next = [...attempts, { id: attempts.length + 1, version: 1 as const, expression: action.expression, duration: action.duration, startedAt: action.now, updatedAt: action.now, finishedAt: null, status: 'active' as const }];
    return arenaSchema.safeParse(next).success ? next : attempts;
  }
  if (!current || current.status !== 'active') return attempts;
  const next = structuredClone(attempts); const active = next.at(-1)!;
  if (active.duration && remainingSeconds(active, action.now) === 0) {
    active.status = 'expired'; active.finishedAt = active.startedAt + active.duration * 1000; active.updatedAt = active.finishedAt;
  } else if (action.type === 'expire') return attempts;
  else if (action.type === 'edit') { active.expression = action.expression; active.updatedAt = action.now; }
  else {
    if (action.type === 'submit' && !active.expression.trim()) return attempts;
    active.status = action.type === 'submit' ? 'submitted' : 'abandoned'; active.finishedAt = action.now; active.updatedAt = action.now;
  }
  return arenaSchema.safeParse(next).success ? next : attempts;
}
// Version 1 retains the eight-case conversion rubric. Never trust an imported score.
export const arenaResults = (attempt: ArenaAttempt) => attempt.status === 'submitted' ? evaluateForge(attempt.expression) : null;
