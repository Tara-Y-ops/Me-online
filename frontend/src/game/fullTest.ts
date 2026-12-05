// The full 60-item BFI-2 test, taken after the 15-item quiz (PRD FR-1.6).
// The player answers only the 45 items they have not seen, and the
// attributes are rescored from all 60. These functions only compute;
// storage/fullTest.ts saves.

import { ATTRIBUTE_IDS, sideOf, type AttributeId, type Side } from './attributes';
import { SHORT_FORM_ITEM_IDS } from './bfi2Items';
import { FULL_FORM_ITEMS, scoreQuiz, type QuizAnswers } from './quiz';
import type { Character } from './types';

// The 45 items not in the short form, in BFI-2 order.
export const REMAINING_ITEMS = FULL_FORM_ITEMS.filter(
  (item) => !SHORT_FORM_ITEM_IDS.includes(item.id),
);

// Rescores the character from all 60 answers. The new scores replace the
// quiz scores (FR-1.4), and each side is set from its new score, so exactly
// 50 is neutral.
export function applyFullTest(
  character: Character,
  answers: QuizAnswers,
  now: Date = new Date(),
): Character {
  const scores = scoreQuiz(FULL_FORM_ITEMS, answers);

  const sides = {} as Record<AttributeId, Side>;
  for (const attribute of ATTRIBUTE_IDS) {
    sides[attribute] = sideOf(scores[attribute]);
  }

  return { ...character, scores, sides, fullTestAt: now.toISOString() };
}
