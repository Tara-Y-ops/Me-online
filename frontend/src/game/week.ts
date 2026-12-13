// Game weeks and the weekly chapter count (PRD v2 "Time and Count Rules").
// A week runs from Monday 4:00 a.m. to the next Monday 4:00 a.m., China
// time. A check-in belongs to the week of its game day, whatever its
// reaction. A week with at least 3 check-ins unlocks its chapter (FR-10).

import { addDays } from './chinaTime';
import type { CheckIn } from './types';

export const CHAPTER_UNLOCK_CHECK_INS = 3;

// The Monday that starts the week a game day belongs to, e.g. "2026-12-14"
// for any day from Monday Dec 14 to Sunday Dec 20. Game days already start
// at 4:00 a.m., so a check-in at 3:59 a.m. on Monday has Sunday's game day
// and counts for the week before.
export function weekOf(day: string): string {
  // getUTCDay: 0 is Sunday, 1 is Monday, ..., 6 is Saturday.
  const daysSinceMonday = (new Date(day).getUTCDay() + 6) % 7;
  return addDays(day, -daysSinceMonday);
}

// How many check-ins fall in the week that starts on `week`.
export function checkInsInWeek(checkIns: CheckIn[], week: string): number {
  return checkIns.filter((checkIn) => weekOf(checkIn.day) === week).length;
}

// How many more check-ins unlock the week's chapter, or 0 once it is unlocked.
export function checkInsToUnlock(count: number): number {
  return Math.max(0, CHAPTER_UNLOCK_CHECK_INS - count);
}

// One finished week in the Book's contents (FR-10.1, FR-10.2):
// - locked: 1 or 2 check-ins, so no chapter
// - unlocked: 3 or more; its chapter is made from the next Monday
export interface BookWeek {
  week: string; // The Monday it starts on
  count: number; // Check-ins in the week
  status: 'locked' | 'unlocked';
}

// Every finished week with at least one check-in, newest first. The current
// week is left out; the Book shows its progress separately.
export function finishedWeeks(checkIns: CheckIn[], currentWeek: string): BookWeek[] {
  const counts = new Map<string, number>();
  for (const checkIn of checkIns) {
    const week = weekOf(checkIn.day);
    if (week < currentWeek) {
      counts.set(week, (counts.get(week) ?? 0) + 1);
    }
  }
  return [...counts.entries()]
    .sort(([a], [b]) => (a < b ? 1 : -1))
    .map(([week, count]) => ({
      week,
      count,
      status: count >= CHAPTER_UNLOCK_CHECK_INS ? 'unlocked' : 'locked',
    }));
}
