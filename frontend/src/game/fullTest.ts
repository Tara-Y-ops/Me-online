// The 45 BFI-2 items that are not in the 15-item short form. Sprint 1's full
// test asked only these after the quiz. Still used to read Sprint 1 data when
// restoring a player; quiz rounds (quizRounds.ts) replace the full test.

import { SHORT_FORM_ITEM_IDS } from './bfi2Items';
import { FULL_FORM_ITEMS } from './quiz';

// The 45 items not in the short form, in BFI-2 order.
export const REMAINING_ITEMS = FULL_FORM_ITEMS.filter(
  (item) => !SHORT_FORM_ITEM_IDS.includes(item.id),
);
