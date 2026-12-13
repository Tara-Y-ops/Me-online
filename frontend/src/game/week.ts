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
