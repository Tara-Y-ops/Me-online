// Rules for check-ins: cleaning up the note (PRD FR-3.1) and making sure
// one quest gets at most one check-in a day (FR-3.2). Check-ins never change
// scores (FR-1.4). storage/checkIns.ts saves them.

import { addDays } from './chinaTime';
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
// A quote or response saved as plain text, from before replies were written
// in both languages, is kept and shown in either language.
export function withId(
  checkIn: Omit<CheckIn, 'id' | 'quote' | 'response'> & {
    id?: string;
    quote?: CheckIn['quote'] | string;
    response?: CheckIn['response'] | string;
  },
): CheckIn {
  const bilingual = (text: CheckIn['quote'] | string | undefined) =>
    typeof text === 'string' ? { zh: text, en: text } : text;
  return {
    ...checkIn,
    id: checkIn.id ?? `sprint1-${checkIn.questId}-${checkIn.createdAt}`,
    quote: bilingual(checkIn.quote),
    response: bilingual(checkIn.response),
  };
}

// How many game days back the app fills in a missing AI quote and response,
// counting today. Older check-ins, such as Sprint 1's from before the AI,
// are left as they are.
export const REPLY_FILL_DAYS = 7;

// Check-ins from the last REPLY_FILL_DAYS game days that have no AI reply
// yet, oldest first: saved offline, a failed try, or a phone that closed
// before the reply arrived (FR-3.3, FR-11.1).
export function checkInsMissingReply(checkIns: CheckIn[], today: string): CheckIn[] {
  const firstDay = addDays(today, -(REPLY_FILL_DAYS - 1));
  return checkIns.filter((checkIn) => !checkIn.quote && checkIn.day >= firstDay && checkIn.day <= today);
}
