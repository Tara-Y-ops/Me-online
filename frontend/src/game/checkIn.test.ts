import { describe, expect, it } from 'vitest';
import { checkInsMissingReply, cleanNote, existingCheckIn, withId } from './checkIn';
import type { CheckIn } from './types';

describe('cleanNote', () => {
  it('trims spaces and cuts long notes', () => {
    expect(cleanNote('  聊得很开心  ')).toBe('聊得很开心');
    expect(cleanNote('好'.repeat(250))).toHaveLength(200);
  });
});

const saved: CheckIn = {
  id: 'abc',
  questId: 'soc-01',
  kind: 'stretch',
  day: '2026-12-14',
  createdAt: '2026-12-14T02:00:00.000Z',
  reaction: 'liked',
  note: '',
  attribute: 'socialEnergy',
};

describe('existingCheckIn', () => {
  it('finds the check-in for the same quest on the same day', () => {
    expect(existingCheckIn([saved], 'soc-01', '2026-12-14')).toBe(saved);
  });

  it('ignores other quests and other days', () => {
    expect(existingCheckIn([saved], 'soc-02', '2026-12-14')).toBeUndefined();
    expect(existingCheckIn([saved], 'soc-01', '2026-12-15')).toBeUndefined();
  });
});

describe('withId', () => {
  it('keeps an existing id', () => {
    expect(withId(saved).id).toBe('abc');
  });

  it('gives a Sprint 1 check-in a fixed id from its quest and time', () => {
    const { id: _ignored, ...sprint1 } = saved;
    expect(withId(sprint1).id).toBe('sprint1-soc-01-2026-12-14T02:00:00.000Z');
    expect(withId(sprint1).id).toBe(withId(sprint1).id);
  });
});

describe('withId, replies saved as plain text', () => {
  it('keeps a plain-text quote and response for both languages', () => {
    const old = withId({ ...saved, quote: '开口即是光。', response: '你点了新菜。' });
    expect(old.quote).toEqual({ zh: '开口即是光。', en: '开口即是光。' });
    expect(old.response).toEqual({ zh: '你点了新菜。', en: '你点了新菜。' });
  });
});

describe('checkInsMissingReply', () => {
  const on = (id: string, day: string, quote?: string): CheckIn => ({
    ...saved,
    id,
    day,
    ...(quote && { quote: { zh: quote } }),
  });
  const TODAY = '2026-12-14';

  it('lists check-ins of the last 7 game days that have no quote yet', () => {
    const checkIns = [
      on('old', '2026-12-07'), // 8 days ago: left alone
      on('first', '2026-12-08'), // 7th day back, counting today
      on('done', '2026-12-10', '已经有了'),
      on('today', '2026-12-14'),
    ];
    expect(checkInsMissingReply(checkIns, TODAY).map((c) => c.id)).toEqual(['first', 'today']);
  });

  it('is empty when every recent check-in has a reply', () => {
    expect(checkInsMissingReply([on('done', TODAY, '有')], TODAY)).toEqual([]);
  });
});
