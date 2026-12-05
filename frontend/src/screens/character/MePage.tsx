// The "Me" page of the Profile tab (PRD v2 FR-1.3): the current quiz result
// (form, date, and the five attribute bars). "重新测验" next to the result
// opens the retake page (FR-1.2).

import { ChevronRight } from 'lucide-react';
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
      <div className="quiz-result-row">
        {result && <span className="hint">{resultLabel(result.form, result.completedAt!)}</span>}
        <button type="button" className="text-link" onClick={onRetake}>
          {TEXT.characterTab.retake}
          <ChevronRight size={16} aria-hidden="true" />
        </button>
      </div>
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
    </>
  );
}

// e.g. "15 题简版 · 11月2日". The date is the game day the round was finished.
export function resultLabel(form: QuizForm, completedAt: string): string {
  const [, month, day] = gameDay(new Date(completedAt)).split('-').map(Number);
  return TEXT.characterTab.quizResult(TEXT.quizForms[form], TEXT.history.date(month, day));
}
