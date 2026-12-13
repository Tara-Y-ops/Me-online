import { describe, expect, it } from 'vitest';
import { gameDay } from './chinaTime';
import type { CheckIn } from './types';
import { checkInsInWeek, checkInsToUnlock, finishedWeeks, weekOf } from './week';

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

describe('finishedWeeks', () => {
  const THIS_WEEK = '2026-12-14';

  it('lists finished weeks with check-ins, newest first, with their status', () => {
    const checkIns = [
      checkIn('2026-11-30'), // Week of Nov 30: 1 check-in
      checkIn('2026-12-07'), // Week of Dec 7: 3 check-ins, all on one day
      checkIn('2026-12-07'),
      checkIn('2026-12-07'),
      checkIn('2026-12-14'), // This week: left out
    ];
    expect(finishedWeeks(checkIns, THIS_WEEK)).toEqual([
      { week: '2026-12-07', count: 3, status: 'unlocked' },
      { week: '2026-11-30', count: 1, status: 'locked' },
    ]);
  });

  it('leaves out weeks with no check-ins, and is empty with none', () => {
    expect(finishedWeeks([checkIn('2026-11-16')], THIS_WEEK).map((w) => w.week)).toEqual(['2026-11-16']);
    expect(finishedWeeks([], THIS_WEEK)).toEqual([]);
  });

  it('counts a Monday 3:59 a.m. check-in for the week before', () => {
    const lateSunday = checkIn(gameDay(chinaTime('2026-12-14 03:59')));
    expect(finishedWeeks([lateSunday], THIS_WEEK)).toEqual([{ week: '2026-12-07', count: 1, status: 'locked' }]);
  });
});
