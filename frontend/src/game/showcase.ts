// The Profile showcase: three slots, each holding one badge or nothing
// (PRD v2 FR-5.2). A badge is named by its chapter's week, since each
// chapter has one badge. These functions only compute; storage saves.

export const SHOWCASE_SLOTS = 3;

// One entry per slot: a chapter's week, or null for an empty slot.
export type Showcase = (string | null)[];

export const EMPTY_SHOWCASE: Showcase = Array(SHOWCASE_SLOTS).fill(null);

// Puts a badge in a slot, replacing what was there. A badge fills only one
// slot, so it leaves any slot it was in before.
export function placeBadge(showcase: Showcase, week: string, slot: number): Showcase {
  return showcase.map((current, i) => (i === slot ? week : current === week ? null : current));
}

// Takes a badge out of the showcase. The badge itself is not deleted.
export function removeBadge(showcase: Showcase, week: string): Showcase {
  return showcase.map((current) => (current === week ? null : current));
}

// Moves a slot one place left (-1) or right (+1), swapping with its
// neighbour, so slots can be reordered.
export function moveSlot(showcase: Showcase, slot: number, step: -1 | 1): Showcase {
  const target = slot + step;
  if (target < 0 || target >= showcase.length) {
    return showcase;
  }
  const next = [...showcase];
  [next[slot], next[target]] = [next[target], next[slot]];
  return next;
}
