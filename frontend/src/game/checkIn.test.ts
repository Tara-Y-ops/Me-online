import { describe, expect, it } from 'vitest';
import { cleanNote, existingCheckIn, withId } from './checkIn';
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
