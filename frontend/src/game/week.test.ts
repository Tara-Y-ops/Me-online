import { describe, expect, it } from 'vitest';
import { gameDay } from './chinaTime';
import type { CheckIn } from './types';
import { checkInsInWeek, checkInsToUnlock, weekOf } from './week';

// Builds a moment from a China-time wall clock reading, e.g. '2026-12-14 04:00'.
function chinaTime(text: string): Date {
  return new Date(text.replace(' ', 'T') + ':00+08:00');
}

function checkIn(day: string): CheckIn {
  return {
    id: day,
    questId: 'soc-01',
    kind: 'stretch',
    day,
    createdAt: `${day}T02:00:00.000Z`,
    reaction: 'disliked',
    note: '',
    attribute: 'socialEnergy',
  };
}

// Calendar used below: 2026-12-14 is a Monday, 2026-12-20 a Sunday.
describe('weekOf', () => {
  it('maps every day from Monday to Sunday to that Monday', () => {
    for (const day of ['2026-12-14', '2026-12-16', '2026-12-20']) {
      expect(weekOf(day)).toBe('2026-12-14');
    }
    expect(weekOf('2026-12-21')).toBe('2026-12-21');
  });

  it('starts the week at 4:00 a.m. on Monday, China time', () => {
    expect(weekOf(gameDay(chinaTime('2026-12-20 23:30')))).toBe('2026-12-14'); // Sunday night
    expect(weekOf(gameDay(chinaTime('2026-12-21 03:59')))).toBe('2026-12-14');
    expect(weekOf(gameDay(chinaTime('2026-12-21 04:00')))).toBe('2026-12-21');
  });

  it('works across months and years', () => {
    expect(weekOf('2027-01-01')).toBe('2026-12-28');
  });
});

describe('checkInsInWeek', () => {
  it('counts check-ins of any reaction on any day of the week', () => {
    const checkIns = [checkIn('2026-12-14'), checkIn('2026-12-14'), checkIn('2026-12-20'), checkIn('2026-12-21')];
    expect(checkInsInWeek(checkIns, '2026-12-14')).toBe(3);
    expect(checkInsInWeek(checkIns, '2026-12-21')).toBe(1);
    expect(checkInsInWeek(checkIns, '2026-12-07')).toBe(0);
  });
});

describe('checkInsToUnlock', () => {
  it('counts down to 3 and stays at 0 after', () => {
    expect([0, 1, 2, 3, 5].map(checkInsToUnlock)).toEqual([3, 2, 1, 0, 0]);
  });
});
