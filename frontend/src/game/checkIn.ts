// Cleanup of the player's check-in note and tags. See PRD FR-3.1.
// Check-ins never change scores (FR-1.4). storage/checkIns.ts saves them.

// The player's reaction to a quest at check-in.
export type Reaction = 'liked' | 'okay' | 'disliked';

export const MAX_TAGS = 3;
export const MAX_TAG_LENGTH = 10;
export const MAX_NOTE_LENGTH = 200;

// Trims the note and cuts it to the maximum length.
export function cleanNote(note: string): string {
  return note.trim().slice(0, MAX_NOTE_LENGTH);
}

// Trims tags, drops empty and repeated ones, and keeps at most three.
export function cleanTags(tags: string[]): string[] {
  const cleaned = tags.map((tag) => tag.trim().slice(0, MAX_TAG_LENGTH)).filter(Boolean);
  return [...new Set(cleaned)].slice(0, MAX_TAGS);
}
