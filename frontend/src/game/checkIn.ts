// Cleanup of the player's check-in note. See PRD FR-3.1.
// Check-ins never change scores (FR-1.4). storage/checkIns.ts saves them.

// The player's reaction to a quest at check-in.
export type Reaction = 'liked' | 'okay' | 'disliked';

export const MAX_NOTE_LENGTH = 200;

// Trims the note and cuts it to the maximum length.
export function cleanNote(note: string): string {
  return note.trim().slice(0, MAX_NOTE_LENGTH);
}
