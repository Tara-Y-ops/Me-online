// Rules for check-ins: cleaning up the note (PRD FR-3.1) and making sure
// one quest gets at most one check-in a day (FR-3.2). Check-ins never change
// scores (FR-1.4). storage/checkIns.ts saves them.

import type { CheckIn } from './types';

// The player's reaction to a quest at check-in.
export type Reaction = 'liked' | 'okay' | 'disliked';

export const MAX_NOTE_LENGTH = 200;

// Trims the note and cuts it to the maximum length.
export function cleanNote(note: string): string {
  return note.trim().slice(0, MAX_NOTE_LENGTH);
}

// The check-in already saved for this quest on this game day, if any. Saving
// again returns it instead of making a second one, so a double tap, a retry,
// or a page that was not refreshed never creates a duplicate.
export function existingCheckIn(checkIns: CheckIn[], questId: string, day: string): CheckIn | undefined {
  return checkIns.find((checkIn) => checkIn.questId === questId && checkIn.day === day);
}

// Sprint 1 check-ins have no id. They get one made from their quest and
// time, which never changes, so the same check-in always has the same id.
export function withId(checkIn: Omit<CheckIn, 'id'> & { id?: string }): CheckIn {
  return { ...checkIn, id: checkIn.id ?? `sprint1-${checkIn.questId}-${checkIn.createdAt}` };
}
