// Each attribute's color, from the approved design in ui-review/. Used for
// the dot next to an attribute name and for the personality bars. The
// colors are CSS variables defined in styles/base.css.

import type { AttributeId } from '../game/attributes';

export const ATTRIBUTE_COLORS: Record<AttributeId, string> = {
  curiosity: 'var(--color-curiosity)',
  discipline: 'var(--color-discipline)',
  socialEnergy: 'var(--color-social-energy)',
  warmth: 'var(--color-warmth)',
  calm: 'var(--color-calm)',
};
