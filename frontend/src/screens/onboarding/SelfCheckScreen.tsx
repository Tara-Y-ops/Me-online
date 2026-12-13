// Does this sound like you? (Sprint 2 design in ui-review/.) Each attribute
// has a three-step slider: 非常符合 → 基本符合 → 并不符合, starting at the
// middle. The player can drag it, tap the track or a label, or use the arrow
// keys, and can continue without moving any (PRD v2 FR-1.1).
// Saved as before: 非常符合 = yes, 基本符合 = partly, 并不符合 = no.

import { useState } from 'react';
import { leaningLabel } from '../../components/AttributeBar';
import { PageHeader } from '../../components/PageHeader';
import { ATTRIBUTE_IDS, type AttributeId } from '../../game/attributes';
import type { Character, SelfCheck } from '../../game/types';
import { TEXT } from '../../text';

// Slider steps from left to right.
const OPTIONS: SelfCheck[] = ['yes', 'partly', 'no'];

// Every slider starts at 基本符合.
const START = Object.fromEntries(ATTRIBUTE_IDS.map((attribute) => [attribute, 'partly'])) as Record<
  AttributeId,
  SelfCheck
>;

interface SelfCheckScreenProps {
  character: Character;
  onBack: () => void;
  onNext: (selfCheck: Record<AttributeId, SelfCheck>) => void;
}

export function SelfCheckScreen({ character, onBack, onNext }: SelfCheckScreenProps) {
  const [answers, setAnswers] = useState<Record<AttributeId, SelfCheck>>(START);

  function choose(attribute: AttributeId, option: SelfCheck) {
    setAnswers((prev) => ({ ...prev, [attribute]: option }));
  }

  return (
    <div className="page">
      <PageHeader title={TEXT.selfCheck.title} onBack={onBack} />

      <div className="page-body">
        <p className="body-text">{TEXT.selfCheck.intro}</p>

        {ATTRIBUTE_IDS.map((attribute) => (
          <div key={attribute} className="self-check-row">
            <p className="self-check-heading">
              <strong>{TEXT.attributeNames[attribute]}</strong>
              <span className="hint">
                {leaningLabel(attribute, character.scores[attribute], character.sides[attribute])}
              </span>
            </p>
            <input
              type="range"
              className="self-check-slider"
              min={0}
              max={OPTIONS.length - 1}
              step={1}
              value={OPTIONS.indexOf(answers[attribute])}
              aria-label={TEXT.attributeNames[attribute]}
              aria-valuetext={TEXT.selfCheck.options[answers[attribute]]}
              onChange={(event) => choose(attribute, OPTIONS[Number(event.target.value)])}
            />
            <div className="slider-labels">
              {OPTIONS.map((option) => (
                <button
                  key={option}
                  type="button"
                  className={answers[attribute] === option ? 'slider-label slider-label-selected' : 'slider-label'}
                  tabIndex={-1} // The slider itself takes keyboard focus
                  onClick={() => choose(attribute, option)}
                >
                  {TEXT.selfCheck.options[option]}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="page-footer">
        <button type="button" className="button-primary" onClick={() => onNext(answers)}>
          {TEXT.selfCheck.next}
        </button>
      </div>
    </div>
  );
}
