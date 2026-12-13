// One attribute as a two-way bar (Sprint 2 design in ui-review/):
// - Top: the attribute name with its color dot, and how far the player
//   leans, e.g. "65.0% 内向", or "中立" for exactly 50.
// - Middle: a bar in the attribute's color, filled from the pole the player
//   leans toward, as far as that percentage. Neutral fills nothing and
//   shows a short mark in the middle.
// - Bottom: the low pole on the left and the high pole on the right.
// Used on the initial character screen and the Profile "Me" page.

import { formatPercent, percentToward, type AttributeId, type Side } from '../game/attributes';
import { TEXT } from '../text';
import { ATTRIBUTE_COLORS } from './attributeColors';

// How far the player leans, e.g. "65.0% 内向", or "中立" for a neutral start.
export function leaningLabel(attribute: AttributeId, score: number, side: Side): string {
  if (side === 'neutral') {
    return TEXT.neutral;
  }
  return `${formatPercent(percentToward(score, side))} ${TEXT.attributePoles[attribute][side]}`;
}

interface AttributeBarProps {
  attribute: AttributeId;
  score: number; // 0 to 100
  side: Side;
}

export function AttributeBar({ attribute, score, side }: AttributeBarProps) {
  const poles = TEXT.attributePoles[attribute];
  const label = leaningLabel(attribute, score, side);
  const color = ATTRIBUTE_COLORS[attribute];

  return (
    <div className="attribute-bar">
      <div className="attribute-bar-heading">
        <span className="attribute-name">
          <i style={{ background: color }} aria-hidden="true" />
          {TEXT.attributeNames[attribute]}
        </span>
        <strong>{label}</strong>
      </div>

      <div className="attribute-track" role="img" aria-label={`${TEXT.attributeNames[attribute]} ${label}`}>
        {side === 'neutral' ? (
          <span className="attribute-neutral" style={{ background: color }} />
        ) : (
          <span
            className="attribute-fill"
            style={{
              background: color,
              width: `${percentToward(score, side)}%`,
              // A low lean fills from the left edge, a high lean from the right.
              [side === 'low' ? 'left' : 'right']: 0,
            }}
          />
        )}
      </div>

      <div className="attribute-poles">
        <span>{poles.low}</span>
        <span>{poles.high}</span>
      </div>
    </div>
  );
}
