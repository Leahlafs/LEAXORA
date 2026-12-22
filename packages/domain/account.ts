import { z } from 'zod';
import { catalog } from '../content/catalog';
import { parseLearning } from './learning';
import type { LearningState } from './learning';
import { parseWorkshops } from './workshops';
import type { WorkshopState } from './workshops';

export type AccountSnapshot = { version: 1; evidenceOrigin: 'local-unverified'; learning: LearningState; workshops: WorkshopState };
export const maxSnapshotBytes = 7_000_000;
export function parseSnapshot(value: unknown): AccountSnapshot | null {
  const shape = z.object({ version: z.literal(1), evidenceOrigin: z.literal('local-unverified'), learning: z.unknown(), workshops: z.unknown() }).safeParse(value);
  if (!shape.success) return null;
  const learning = parseLearning(shape.data.learning, catalog); const workshops = parseWorkshops(shape.data.workshops);
  if (!learning || !workshops) return null;
  const bytes = (part: unknown) => new TextEncoder().encode(JSON.stringify(part)).byteLength;
  if (bytes(learning) > 4_999_000 || bytes(workshops) > 1_998_976) return null;
  const snapshot: AccountSnapshot = { version: 1, evidenceOrigin: 'local-unverified', learning, workshops };
  if (new TextEncoder().encode(JSON.stringify(snapshot)).byteLength > maxSnapshotBytes) return null;
  return snapshot;
}
export type AccountCopy = { revision: number; updatedAt: string; snapshot: AccountSnapshot };
export function parseAccountCopy(value: unknown): AccountCopy | null {
  const result = z.object({ revision: z.number().int().min(1).max(Number.MAX_SAFE_INTEGER), updatedAt: z.iso.datetime({ offset: true }), snapshot: z.unknown() }).safeParse(value);
  if (!result.success) return null;
  const snapshot = parseSnapshot(result.data.snapshot);
  return snapshot ? { revision: result.data.revision, updatedAt: result.data.updatedAt, snapshot } : null;
}
