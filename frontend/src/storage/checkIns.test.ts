import { beforeEach, afterEach, expect, it, vi } from 'vitest';
import { loadCheckIns, submitCheckIn } from './checkIns';
import type { TodayState } from '../game/today';
import { loadJson } from './localStore';
const today: TodayState = { day: '2026-12-08', quests: [{ questId: 'cur-01', kind: 'home' }], doneQuestIds: [], swapUsed: false };
beforeEach(() => {
  const data = new Map<string,string>();
  vi.stubGlobal('localStorage', { getItem: (k: string) => data.get(k) ?? null, setItem: (k: string,v: string) => data.set(k,v), removeItem: (k: string) => data.delete(k) });
});
afterEach(() => vi.unstubAllGlobals());
it('is idempotent even if a double click holds the old today object', () => {
  const form = { reaction: 'liked' as const, note: 'A moment' };
  const a = submitCheckIn(today,'cur-01',form,new Date('2026-12-08T10:00:00Z'));
  const b = submitCheckIn(today,'cur-01',form,new Date('2026-12-08T10:00:01Z'));
  expect(a.checkIn).toEqual(b.checkIn); expect(loadCheckIns()).toHaveLength(1);
});
it('rejects a stale task at the 04:00 boundary', () => {
  expect(() => submitCheckIn(today,'cur-01',{ reaction: 'okay', note: '' },new Date('2026-12-08T20:00:00Z'))).toThrow('expired');
  expect(loadCheckIns()).toHaveLength(0);
});
it('does not mark done when local persistence fails', () => {
  vi.stubGlobal('localStorage', { getItem: () => null, setItem: () => { throw new Error('Full'); } });
  expect(() => submitCheckIn(today,'cur-01',{ reaction: 'okay', note: '' },new Date('2026-12-08T10:00:00Z'))).toThrow('save');
  expect(loadJson('today')).toBeNull();
});
