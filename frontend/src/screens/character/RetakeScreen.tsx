// Retake the quiz, opened from Profile (PRD v2 FR-1.2). Shows the current
// result, a card to resume an unfinished round, and a choice of the 15-item
// or 60-item form for a new round. The quiz itself is the usual QuizScreen,
// opened by Main.

import { ChevronRight } from 'lucide-react';
import { useState } from 'react';
import { PageHeader } from '../../components/PageHeader';
import { currentResult, itemsFor, unfinishedRound, type QuizForm } from '../../game/quizRounds';
import { loadQuizRounds } from '../../storage/quizRounds';
import { TEXT } from '../../text';
import { resultLabel } from './CharacterTab';

const FORMS: QuizForm[] = ['short', 'full'];

interface RetakeScreenProps {
  onBack: () => void;
  onResume: (form: QuizForm) => void; // Continue the unfinished round
  onStart: (form: QuizForm) => void; // Start a new round of this form
}

export function RetakeScreen({ onBack, onResume, onStart }: RetakeScreenProps) {
  const rounds = loadQuizRounds();
  const result = currentResult(rounds);
  const unfinished = unfinishedRound(rounds);
  // The wireframe has the full form picked first.
  const [form, setForm] = useState<QuizForm>('full');

  return (
    <div className="page">
      <PageHeader title={TEXT.retake.title} onBack={onBack} />

      <div className="page-body">
        {result && <p className="hint">{TEXT.retake.current(resultLabel(result.form, result.completedAt!))}</p>}

        {unfinished && (
          <button type="button" className="retake-unfinished" onClick={() => onResume(unfinished.form)}>
            <span>
              <span className="option-title">{TEXT.retake.unfinishedTitle}</span>
              <span className="hint">
                {TEXT.retake.unfinishedProgress(
                  TEXT.quizForms[unfinished.form],
                  Object.keys(unfinished.answers).length,
                  itemsFor(unfinished.form).length,
                )}
              </span>
            </span>
            <span className="retake-resume">
              {TEXT.retake.resume}
              <ChevronRight size={18} aria-hidden="true" />
            </span>
          </button>
        )}

        <h2 className="section-heading">{TEXT.retake.startHeading}</h2>
        <div className="options" role="radiogroup">
          {FORMS.map((value) => (
            <label key={value} className={value === form ? 'option option-selected' : 'option'}>
              <input type="radio" name="quiz-form" checked={value === form} onChange={() => setForm(value)} />
              <span>
                <span className="option-title">{TEXT.quizForms[value]}</span>
                <span className="hint">{TEXT.retake.minutes[value]}</span>
              </span>
            </label>
          ))}
        </div>

        <p className="hint">{TEXT.retake.note}</p>
        {/* Starting a new round leaves the unfinished one behind for good. */}
        {unfinished && <p className="hint">{TEXT.retake.replaceNote}</p>}
      </div>

      <div className="page-footer">
        <button type="button" className="button-primary" onClick={() => onStart(form)}>
          {TEXT.retake.start}
        </button>
      </div>
    </div>
  );
}
