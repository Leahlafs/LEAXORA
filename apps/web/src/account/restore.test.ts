import { beforeEach, expect, it, vi } from 'vitest';
import { emptyState } from '../../../../packages/domain/learning';
import { emptyWorkshops } from '../../../../packages/domain/workshops';
import type { AccountSnapshot } from '../../../../packages/domain/account';
import { localRaw, restoreAccountSnapshot } from './restore';
import { learningKey } from '../learning/storage';
import { workshopsKey } from '../workshops/storage';
const fixture = (): AccountSnapshot => ({ version: 1, evidenceOrigin: 'local-unverified', learning: emptyState(), workshops: emptyWorkshops() });
beforeEach(() => { vi.restoreAllMocks(); localStorage.clear(); });
it('conserva originales y aumenta revisiones al restaurar', () => {
  localStorage.setItem(learningKey, JSON.stringify(emptyState()));
  const before = localRaw();
  expect(restoreAccountSnapshot(fixture(), before, fixture())).toBeNull();
  expect(JSON.parse(localStorage.getItem(learningKey)!).revision).toBe(1);
  expect(JSON.parse(localStorage.getItem(workshopsKey)!).revision).toBe(1);
  expect(JSON.parse(localStorage.getItem('leaxora.account.previous.v1')!).raw).toEqual(before);
});
it('rechaza un cambio de otra pestaña sin sobrescribir', () => {
  const before = localRaw(); localStorage.setItem(learningKey, 'changed');
  expect(restoreAccountSnapshot(fixture(), before, fixture())).toContain('cambió');
  expect(localStorage.getItem(learningKey)).toBe('changed');
});
it('revierte la primera escritura si falla la segunda', () => {
  const before = localRaw(); const original = Storage.prototype.setItem; let failed = false;
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(function (this: Storage, key, value) {
    if (key === workshopsKey && !failed) { failed = true; throw new Error('quota fixture'); }
    return original.call(this, key, value);
  });
  expect(restoreAccountSnapshot(fixture(), before, fixture())).toContain('No se pudo restaurar');
  expect(localRaw()).toEqual(before);
  expect(localStorage.getItem('leaxora.account.previous.v1')).not.toBeNull();
});
