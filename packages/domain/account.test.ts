import { expect, it } from 'vitest';
import { parseAccountCopy, parseSnapshot } from './account';
import { emptyState } from './learning';
import { emptyWorkshops } from './workshops';
const fixture = () => ({ version: 1, evidenceOrigin: 'local-unverified', learning: emptyState(), workshops: emptyWorkshops() });
it('acepta instantáneas completas y no acredita evidencias importadas', () => {
  expect(parseSnapshot(fixture())).toEqual(fixture());
  expect(parseSnapshot({ ...fixture(), evidenceOrigin: 'server-verified' })).toBeNull();
  expect(parseSnapshot({ ...fixture(), learning: { ...emptyState(), entries: { unknown: {} } } })).toBeNull();
  expect(parseSnapshot({ ...fixture(), workshops: {} })).toBeNull();
  const oversized = emptyWorkshops();
  oversized.entries.academy = { selected: null, checked: false, fields: Object.fromEntries(Array.from({ length: 20 }, (_, i) => [`field-${i}`, 'x'.repeat(100000)])) };
  expect(parseSnapshot({ ...fixture(), workshops: oversized })).toBeNull();
});
it('valida la revisión y la fecha de copias recibidas', () => {
  const copy = { revision: 1, updatedAt: '2026-01-01T00:00:00Z', snapshot: fixture() };
  expect(parseAccountCopy(copy)).toEqual(copy);
  expect(parseAccountCopy({ ...copy, updatedAt: '2026-01-01T00:00:00.123456+00:00' })).not.toBeNull();
  expect(parseAccountCopy({ ...copy, revision: -1 })).toBeNull();
  expect(parseAccountCopy({ ...copy, updatedAt: 'ayer' })).toBeNull();
});
