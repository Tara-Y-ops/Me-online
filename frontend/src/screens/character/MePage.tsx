// The "Me" page of the Profile tab (PRD v2 FR-1.3): when the current quiz
// result was finished, its five attribute bars, a note, and a button to the
// retake page (FR-1.2). The quiz form is shown on the retake page.

import { ArrowRight } from 'lucide-react';
import { AttributeBar } from '../../components/AttributeBar';
import { ATTRIBUTE_IDS } from '../../game/attributes';
import { gameDay } from '../../game/chinaTime';
import { currentResult, type QuizForm } from '../../game/quizRounds';
import type { Character } from '../../game/types';
import { loadQuizRounds } from '../../storage/quizRounds';
import { TEXT } from '../../text';

export interface MePageProps {
  character: Character;
  onRetake: () => void;
}

export function MePage({ character, onRetake }: MePageProps) {
  // The latest finished quiz round. The character's scores come from it.
  const result = currentResult(loadQuizRounds());

  return (
    <>
      {result && <p className="hint">{TEXT.characterTab.completedOn(resultDate(result.completedAt!))}</p>}
      <div className="attribute-list">
        {ATTRIBUTE_IDS.map((attribute) => (
          <AttributeBar
            key={attribute}
            attribute={attribute}
            score={character.scores[attribute]}
            side={character.sides[attribute]}
          />
        ))}
      </div>
      <p className="hint">{TEXT.characterTab.percentNote}</p>
      <button type="button" className="button-quiet" onClick={onRetake}>
        {TEXT.characterTab.retake}
        <ArrowRight size={16} aria-hidden="true" />
      </button>
    </>
  );
}

// e.g. "11月2日": the game day the round was finished.
function resultDate(completedAt: string): string {
  const [, month, day] = gameDay(new Date(completedAt)).split('-').map(Number);
  return TEXT.history.date(month, day);
}

// e.g. "15 题简版 · 11月2日", for the retake page.
export function resultLabel(form: QuizForm, completedAt: string): string {
  return TEXT.characterTab.quizResult(TEXT.quizForms[form], resultDate(completedAt));
}
