// Check-in result: shown right after saving a check-in (PRD v2 FR-3.3 to
// FR-3.5). Confirms the save, then shows the AI quote with the response
// typed out below it, then this week's progress toward the weekly chapter.
//
// The quote and response are asked for when the card opens, unless the
// check-in already has them. Until they arrive, a quiet "正在写…" shows.
// Offline or on any error, that space is left out with no error (FR-11.1).
// "完成" works at any time; the server keeps the reply for later.

import { Check } from 'lucide-react';
import { useEffect, useState } from 'react';
import { QuoteSheet } from '../../components/QuoteSheet';
import { WeekProgress } from '../../components/WeekProgress';
import { findQuest } from '../../game/quests';
import type { CheckIn } from '../../game/types';
import { requestReply } from '../../remote/checkInReply';
import type { Reply } from '../../remote/rows';
import { saveReply } from '../../storage/checkIns';
import { localizeAi, TEXT } from '../../text';

interface CheckInResultCardProps {
  checkIn: CheckIn;
  weekCount: number; // Check-ins in this check-in's week, including it
  onReplySaved: () => void; // The check-ins on the device now include the reply
  onDone: () => void;
}

export function CheckInResultCard({ checkIn, weekCount, onReplySaved, onDone }: CheckInResultCardProps) {
  const quest = findQuest(checkIn.questId);
  const pole = TEXT.attributePoles[quest.attribute][quest.pole];
  const savedReply: Reply | null =
    checkIn.quote && checkIn.response ? { quote: checkIn.quote, response: checkIn.response } : null;
  const [reply, setReply] = useState<Reply | null>(savedReply);
  const [waiting, setWaiting] = useState(!savedReply);

  useEffect(() => {
    if (savedReply) {
      return;
    }
    let open = true; // Ignore a reply that arrives after the card closed
    requestReply(checkIn).then((answer) => {
      if (answer) {
        saveReply(checkIn.id, answer);
        onReplySaved();
      }
      if (open) {
        setReply(answer);
        setWaiting(false);
      }
    });
    return () => {
      open = false;
    };
  }, [checkIn.id]); // Asked once for this check-in

  return (
    <div className="result-backdrop">
      <div className="result-card">
        <span className="result-check">
          <Check size={28} aria-hidden="true" />
        </span>
        <h1 className="result-title">{TEXT.checkInResult.title}</h1>
        <p className="hint">{TEXT.checkInResult.saved(pole)}</p>
        {waiting && <p className="hint quote-writing">{TEXT.checkInResult.writing}</p>}
        {/* Shown in the current language; switching language switches it. */}
        {reply && (
          <QuoteSheet
            quote={localizeAi(reply.quote)}
            response={localizeAi(reply.response)}
            typeResponse={!savedReply}
          />
        )}
        <WeekProgress count={weekCount} />
        <button type="button" className="button-primary" onClick={onDone}>
          {TEXT.checkInResult.done}
        </button>
      </div>
    </div>
  );
}
