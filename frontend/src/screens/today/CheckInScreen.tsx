// Check-in: the player picks how the quest felt and can add a short note
// (PRD FR-3.1). A reaction is required to save; the note is optional.
// Tags were removed in Sprint 2.

import { useState } from 'react';
import { PageHeader } from '../../components/PageHeader';
import { REACTION_ICONS, REACTIONS } from '../../components/reactionIcons';
import { MAX_NOTE_LENGTH, type Reaction } from '../../game/checkIn';
import type { QuestKind } from '../../game/questPicker';
import type { Quest } from '../../game/quests';
import type { CheckInForm } from '../../game/types';
import { localize, TEXT } from '../../text';

interface CheckInScreenProps {
  quest: Quest;
  kind: QuestKind;
  onBack: () => void;
  onSave: (form: CheckInForm) => void;
}

export function CheckInScreen({ quest, kind, onBack, onSave }: CheckInScreenProps) {
  const [reaction, setReaction] = useState<Reaction | null>(null);
  const [note, setNote] = useState('');
  // Turns off the save button after the first tap (FR-3.2).
  const [saving, setSaving] = useState(false);

  return (
    <div className="page">
      <PageHeader title={TEXT.checkIn.title} onBack={onBack} />

      <div className="page-body">
        <div className="check-in-quest">
          <span className={kind === 'stretch' ? 'tag tag-stretch' : 'tag'}>{TEXT.questKind[kind]}</span>
          <p className="quest-card-title">{localize(quest.title)}</p>
        </div>

        <h2 className="form-heading">{TEXT.checkIn.feeling}</h2>
        <div className="reaction-row" role="radiogroup">
          {REACTIONS.map((value) => {
            const Icon = REACTION_ICONS[value];
            return (
              <button
                key={value}
                type="button"
                role="radio"
                aria-checked={reaction === value}
                className={reaction === value ? 'reaction reaction-selected' : 'reaction'}
                onClick={() => setReaction(value)}
              >
                <Icon size={32} strokeWidth={1.5} aria-hidden="true" />
                {TEXT.checkIn.reactions[value]}
              </button>
            );
          })}
        </div>

        <h2 className="form-heading">{TEXT.checkIn.note}</h2>
        <textarea
          className="note-input"
          value={note}
          maxLength={MAX_NOTE_LENGTH}
          placeholder={TEXT.checkIn.notePlaceholder}
          aria-label={TEXT.checkIn.note}
          onChange={(event) => setNote(event.target.value)}
        />
        <p className="hint note-count">{`${note.length} / ${MAX_NOTE_LENGTH}`}</p>
        <p className="hint">{TEXT.checkIn.noteUse}</p>
      </div>

      <div className="page-footer">
        <button
          type="button"
          className="button-primary"
          disabled={!reaction || saving}
          onClick={() => {
            if (reaction) {
              setSaving(true);
              onSave({ reaction, note });
            }
          }}
        >
          {TEXT.checkIn.save}
        </button>
      </div>
    </div>
  );
}
