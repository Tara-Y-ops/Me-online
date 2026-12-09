import { describe, expect, it } from 'vitest';
import { checkInKey, emptyCollection, inWeek, mergeRewards, placeBadge, weekEntries } from './rewards';
import type { CheckIn } from './types';
import { currentWeek, keyOf, validateQuest, weekEnd } from '../../../backend/supabase/functions/_shared/rules';

const entry = (day: string, questId = 'cur-01'): CheckIn => ({ day, questId, createdAt: `${day}T12:00:00Z`, reaction: 'liked', note: '', attribute: 'curiosity', kind: 'home' });
describe('V2 collections and weekly boundaries', () => {
  it('uses the same Monday 04:00 boundary on server and client', () => {
    expect(currentWeek(new Date('2026-12-06T19:59:59Z'))).toBe('2026-11-30');
    expect(currentWeek(new Date('2026-12-06T20:00:00Z'))).toBe('2026-12-07');
    expect(weekEnd('2026-11-30')).toBe('2026-12-06T20:00:00.000Z');
  });
  it('three same-day check-ins unlock a week without counting next Monday', () => {
    const entries = [entry('2026-12-06'), entry('2026-12-06','cur-02'), entry('2026-12-06','cur-03'), entry('2026-12-07')];
    expect(inWeek(entries, '2026-11-30')).toHaveLength(3);
    expect(weekEntries(entries, [], new Date('2026-12-08T12:00:00Z')).find(w => w.week === '2026-11-30')?.count).toBe(3);
  });
  it('normalizes server and browser evidence identities', () => {
    const c = entry('2026-12-06');
    expect(checkInKey(c)).toBe(keyOf({ created_at: c.createdAt.replace('Z','+00:00'), quest_id: c.questId }));
  });
  it('replaces a pending keepsake in place, never duplicates it', () => {
    const c = entry('2026-12-06'); const collection = emptyCollection();
    const initial = mergeRewards([c],collection,'zh'); expect(initial).toHaveLength(1);
    collection.rewards = [{ ...initial[0], id: 'server-id', status: 'ready', name: 'A walk' }];
    expect(mergeRewards([c],collection,'zh')).toEqual(collection.rewards);
  });
  it('moves a showcased badge instead of using two slots', () => {
    expect(placeBadge(['a','b',null], 'a', 2)).toEqual([null,'b','a']);
    expect(placeBadge(['a','b',null], null, 0)).toEqual([null,'b',null]);
    expect(() => placeBadge([], 'a', 3)).toThrow();
  });
});
describe('generated quest admission', () => {
  const quest = { title: { zh: 'New task', en: 'A new walk' }, description: { zh: 'Go outside', en: 'Go outside' }, doneWhen: { zh: 'Arrive', en: 'Arrive' }, minutes: 10 };
  it('requires both languages, a valid duration and a known pole', () => {
    expect(() => validateQuest({ ...quest, title: { en: 'Missing Chinese' } }, 'curiosity','high',new Set())).toThrow();
    expect(() => validateQuest({ ...quest, minutes: 0 }, 'curiosity','high',new Set())).toThrow();
    expect(() => validateQuest(quest, 'unknown','high',new Set())).toThrow();
  });
  it('rejects duplicates across both titles in the same batch', () => {
    const titles = new Set<string>(); validateQuest(quest,'curiosity','high',titles);
    expect(() => validateQuest(quest,'curiosity','high',titles)).toThrow('Duplicate');
  });
});
