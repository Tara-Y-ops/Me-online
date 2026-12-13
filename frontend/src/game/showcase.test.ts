import { describe, expect, it } from 'vitest';
import { EMPTY_SHOWCASE, moveSlot, placeBadge, removeBadge } from './showcase';

describe('showcase', () => {
  it('puts a badge in an empty slot or replaces one', () => {
    const one = placeBadge(EMPTY_SHOWCASE, '2026-12-07', 0);
    expect(one).toEqual(['2026-12-07', null, null]);
    expect(placeBadge(one, '2026-11-30', 0)).toEqual(['2026-11-30', null, null]);
  });

  it('keeps a badge in only one slot', () => {
    const one = placeBadge(EMPTY_SHOWCASE, '2026-12-07', 0);
    expect(placeBadge(one, '2026-12-07', 2)).toEqual([null, null, '2026-12-07']);
  });

  it('removes a badge without touching the others', () => {
    const two = ['2026-12-07', '2026-11-30', null];
    expect(removeBadge(two, '2026-12-07')).toEqual([null, '2026-11-30', null]);
  });

  it('moves a slot left or right, and not past the ends', () => {
    const two = ['a', 'b', null];
    expect(moveSlot(two, 1, -1)).toEqual(['b', 'a', null]);
    expect(moveSlot(two, 0, -1)).toEqual(two);
  });
});
