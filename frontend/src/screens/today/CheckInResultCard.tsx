// Check-in result: shown right after saving a check-in. Confirms the save and
// names the quest's pole. Check-ins never change scores (PRD FR-1.4).

import { Check } from 'lucide-react';
import { findQuest } from '../../game/quests';
import type { CheckIn } from '../../game/types';
import { TEXT } from '../../text';

interface CheckInResultCardProps {
  checkIn: CheckIn;
  onDone: () => void;
}

export function CheckInResultCard({ checkIn, onDone }: CheckInResultCardProps) {
  const quest = findQuest(checkIn.questId);
  const pole = TEXT.attributePoles[quest.attribute][quest.pole];

  return (
    <div className="result-backdrop">
      <div className="result-card">
        <span className="result-check">
          <Check size={28} aria-hidden="true" />
        </span>
        <h1 className="result-title">{TEXT.checkInResult.title}</h1>
        <p className="hint">{TEXT.checkInResult.saved(pole)}</p>
        <button type="button" className="button-primary" onClick={onDone}>
          {TEXT.checkInResult.done}
        </button>
      </div>
    </div>
  );
}
