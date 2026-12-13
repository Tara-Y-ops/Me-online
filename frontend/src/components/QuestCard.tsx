// One quest on the Today board (Sprint 2 design in ui-review/): the
// attribute with its color dot, the estimated time, the title, a short
// description, the kind (挑战 or 舒适区), and "我做到了".
// Tapping the top of the card opens the quest detail page, which is also
// where the daily swap is.

import { Check } from 'lucide-react';
import type { QuestKind } from '../game/questPicker';
import type { Quest } from '../game/quests';
import { localize, TEXT } from '../text';
import { ATTRIBUTE_COLORS } from './attributeColors';

interface QuestCardProps {
  quest: Quest;
  kind: QuestKind;
  done: boolean;
  onOpen: () => void; // Opens the quest detail page
  onCheckIn: () => void;
}

export function QuestCard({ quest, kind, done, onOpen, onCheckIn }: QuestCardProps) {
  return (
    <div className={done ? 'quest-card quest-card-done' : 'quest-card'}>
      {/* The top of the card is one big button that opens the detail page. */}
      <button type="button" className="quest-card-open" onClick={onOpen}>
        <span className="quest-card-meta">
          <span className="attribute-name">
            <i style={{ background: ATTRIBUTE_COLORS[quest.attribute] }} aria-hidden="true" />
            {TEXT.attributeNames[quest.attribute]}
          </span>
          <span className="quest-card-time">{TEXT.todayTab.minutes(quest.minutes)}</span>
        </span>
        <span className="quest-card-title">{localize(quest.title)}</span>
        <span className="quest-card-description">{localize(quest.description)}</span>
      </button>

      <div className="quest-card-actions">
        {done ? (
          <span className="quest-done-mark">
            <Check size={16} aria-hidden="true" />
            {TEXT.todayTab.done}
          </span>
        ) : (
          <>
            <span className={kind === 'stretch' ? 'tag tag-stretch' : 'tag'}>{TEXT.questKind[kind]}</span>
            <button type="button" className="button-small" onClick={onCheckIn}>
              {TEXT.todayTab.checkIn}
              <Check size={16} aria-hidden="true" />
            </button>
          </>
        )}
      </div>
    </div>
  );
}
