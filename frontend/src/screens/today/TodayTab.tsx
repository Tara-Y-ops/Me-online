// Today tab (Sprint 2 design in ui-review/): a one-line greeting and the
// day's three quests, sized to fit one phone screen; or an "all done"
// message once every quest is checked in (PRD v2 FR-2, FR-3).
// Tapping a card opens its detail page, where the daily swap is. The data
// lives in Main.

import { CircleCheck, History } from 'lucide-react';
import { QuestCard } from '../../components/QuestCard';
import { findQuest } from '../../game/quests';
import type { TodayState } from '../../game/today';
import { TEXT } from '../../text';

interface TodayTabProps {
  today: TodayState;
  onOpen: (index: number) => void;
  onCheckIn: (index: number) => void;
  onViewHistory: () => void;
}

export function TodayTab({ today, onOpen, onCheckIn, onViewHistory }: TodayTabProps) {
  const allDone = today.doneQuestIds.length === today.quests.length;

  return (
    <div className="today-home">
      <h1 className="today-greeting">{TEXT.todayTab.greeting}</h1>

      {allDone ? (
        <div className="all-done">
          <CircleCheck size={64} strokeWidth={1.5} aria-hidden="true" />
          <h2 className="section-heading">{TEXT.todayTab.allDoneTitle}</h2>
          <p className="hint">{TEXT.todayTab.allDoneNote}</p>
          <button type="button" className="button-outline" onClick={onViewHistory}>
            <History size={18} aria-hidden="true" />
            {TEXT.todayTab.viewHistory}
          </button>
        </div>
      ) : (
        <div className="today-quests">
          {today.quests.map((item, index) => (
            <QuestCard
              key={item.questId}
              quest={findQuest(item.questId)}
              kind={item.kind}
              done={today.doneQuestIds.includes(item.questId)}
              onOpen={() => onOpen(index)}
              onCheckIn={() => onCheckIn(index)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
