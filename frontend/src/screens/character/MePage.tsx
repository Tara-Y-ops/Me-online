// The "Me" page of the Profile tab (PRD v2 FR-1.3): the current quiz result
// (form, date, and the five attribute bars). "重新测验" next to the result
// opens the retake page (FR-1.2).
// For now the quest style card, the sign-in link or email, and sign-out sit
// at the bottom. They move to the settings page later (FR-9.1).

import { ChevronRight, CircleCheck, User } from 'lucide-react';
import { AttributeBar } from '../../components/AttributeBar';
import { ATTRIBUTE_IDS } from '../../game/attributes';
import { gameDay } from '../../game/chinaTime';
import { currentResult, type QuizForm } from '../../game/quizRounds';
import type { Character, PlayerSetup } from '../../game/types';
import { loadQuizRounds } from '../../storage/quizRounds';
import { TEXT } from '../../text';

export interface MePageProps {
  character: Character;
  setup: PlayerSetup;
  accountEmail: string | null; // null for an anonymous player
  onRetake: () => void;
  onEditStyle: () => void;
  onSignIn: () => void;
  onSignOut: () => void;
}

export function MePage(props: MePageProps) {
  const { character, setup, accountEmail, onRetake, onEditStyle, onSignIn, onSignOut } = props;
  const styleTitle = TEXT.questStyle.options[setup.questStyle].title;
  const focusNames = setup.focusAttributes.map((attribute) => TEXT.attributeNames[attribute]);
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

      <button type="button" className="info-card character-style-card" onClick={onEditStyle}>
        <span>
          <span className="option-title">{TEXT.characterTab.questStyle(styleTitle)}</span>
          <span className="hint">{TEXT.characterTab.focus(focusNames)}</span>
        </span>
        <span className="style-edit">
          {TEXT.characterTab.edit}
          <ChevronRight size={20} aria-hidden="true" />
        </span>
      </button>

      {accountEmail ? (
        <p className="account-link me-account">
          <CircleCheck size={18} aria-hidden="true" />
          <span className="account-email">{accountEmail}</span>
        </p>
      ) : (
        <button type="button" className="account-link me-account" onClick={onSignIn}>
          <User size={18} aria-hidden="true" />
          {TEXT.characterTab.signIn}
        </button>
      )}

      {/* Signing out clears the device and returns to the welcome screen. */}
      {accountEmail && (
        <button type="button" className="text-button" onClick={onSignOut}>
          {TEXT.characterTab.signOut}
        </button>
      )}
    </>
  );
}

// e.g. "15 题简版 · 11月2日". The date is the game day the round was finished.
export function resultLabel(form: QuizForm, completedAt: string): string {
  const [, month, day] = gameDay(new Date(completedAt)).split('-').map(Number);
  return TEXT.characterTab.quizResult(TEXT.quizForms[form], TEXT.history.date(month, day));
}
