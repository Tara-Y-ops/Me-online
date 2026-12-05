// History: past check-ins, newest first, with the date, quest, reaction, and
// note (PRD v2 FR-7.1). Opened from the Book tab. Shows an empty state before
// the first check-in. Tapping a card opens the History detail page.

import { History } from 'lucide-react';
import { PageHeader } from '../../components/PageHeader';
import { REACTION_ICONS } from '../../components/reactionIcons';
import { findQuest } from '../../game/quests';
import type { CheckIn } from '../../game/types';
import { localize, TEXT } from '../../text';

interface HistoryScreenProps {
  checkIns: CheckIn[]; // Oldest first, as saved
  onOpen: (index: number) => void; // Position in checkIns
  onBack: () => void;
  onGoToday: () => void;
}

export function HistoryScreen({ checkIns, onOpen, onBack, onGoToday }: HistoryScreenProps) {
  return (
    <div className="page">
      <PageHeader title={TEXT.history.title} onBack={onBack} />

      <div className="page-body">
        {checkIns.length === 0 ? (
          <div className="all-done">
            <History size={64} strokeWidth={1.5} aria-hidden="true" />
            <h2 className="section-heading">{TEXT.history.emptyTitle}</h2>
            <p className="hint">{TEXT.history.emptyNote}</p>
            <button type="button" className="button-outline" onClick={onGoToday}>
              {TEXT.history.goToday}
            </button>
          </div>
        ) : (
          <div className="quest-list">
            {checkIns
              .map((checkIn, index) => (
                <button
                  key={`${checkIn.createdAt}-${checkIn.questId}`}
                  type="button"
                  className="quest-card history-card"
                  onClick={() => onOpen(index)}
                >
                  <CheckInMeta checkIn={checkIn} />
                  <span className="quest-card-title">{localize(findQuest(checkIn.questId).title)}</span>
                  <CheckInFeedback checkIn={checkIn} />
                </button>
              ))
              .reverse()}
          </div>
        )}
      </div>
    </div>
  );
}

// The date and the reaction, on one row.
export function CheckInMeta({ checkIn }: { checkIn: CheckIn }) {
  const Icon = REACTION_ICONS[checkIn.reaction];
  // The game day, so a check-in before 4:00 a.m. shows the previous day,
  // matching the Today tab.
  const [, month, day] = checkIn.day.split('-').map(Number);

  return (
    <span className="history-meta">
      <span className="hint">{TEXT.history.date(month, day)}</span>
      <span className="history-reaction">
        <Icon size={20} aria-hidden="true" />
        {TEXT.checkIn.reactions[checkIn.reaction]}
      </span>
    </span>
  );
}

// The player's note in quotes, left out when empty.
export function CheckInFeedback({ checkIn }: { checkIn: CheckIn }) {
  return checkIn.note ? <span className="history-note">{TEXT.history.note(checkIn.note)}</span> : null;
}
