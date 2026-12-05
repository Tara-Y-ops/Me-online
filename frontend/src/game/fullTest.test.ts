import { describe, expect, it } from 'vitest';
import { SHORT_FORM_ITEM_IDS } from './bfi2Items';
import { REMAINING_ITEMS } from './fullTest';
import { FULL_FORM_ITEMS, SHORT_FORM_ITEMS } from './quiz';

describe('REMAINING_ITEMS', () => {
  it('is the 45 items not in the short form', () => {
    expect(REMAINING_ITEMS).toHaveLength(45);
    expect(REMAINING_ITEMS.some((item) => SHORT_FORM_ITEM_IDS.includes(item.id))).toBe(false);
    expect(REMAINING_ITEMS.length + SHORT_FORM_ITEMS.length).toBe(FULL_FORM_ITEMS.length);
  });
});
