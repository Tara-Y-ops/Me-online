// Check-in result: shown right after saving a check-in. Confirms the save,
// names the quest's pole, and shows this week's progress toward the weekly
// chapter (PRD v2 FR-3.5). Check-ins never change scores (FR-1.4).

import { Check } from 'lucide-react';
import { WeekProgress } from '../../components/WeekProgress';
import { findQuest } from '../../game/quests';
import type { CheckIn } from '../../game/types';
import { TEXT } from '../../text';

interface CheckInResultCardProps {
  checkIn: CheckIn;
  weekCount: number; // Check-ins in this check-in's week, including it
  onDone: () => void;
}

export function CheckInResultCard({ checkIn, weekCount, onDone }: CheckInResultCardProps) {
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
        <WeekProgress count={weekCount} />
        <button type="button" className="button-primary" onClick={onDone}>
          {TEXT.checkInResult.done}
        </button>
      </div>
    </div>
  );
}
