// Saves the player's quiz rounds on the device, oldest first (PRD v2 FR-1.2,
// FR-1.3). The rules are in game/quizRounds.ts.

import { roundsFromSprint1, type QuizRound } from '../game/quizRounds';
import { loadCharacter } from './character';
import { loadFullTestProgress } from './fullTest';
import { loadJson, saveJson } from './localStore';
import { loadQuizProgress } from './quizProgress';

const QUIZ_ROUNDS_KEY = 'quizRounds';

// Returns the saved rounds. The first time a Sprint 1 player opens the
// updated app, their finished quiz (and full test, if taken) is turned into
// rounds and saved. A Sprint 1 player who had not finished the quiz starts
// with no rounds.
export function loadQuizRounds(): QuizRound[] {
  const saved = loadJson<QuizRound[]>(QUIZ_ROUNDS_KEY);
  if (saved) {
    return saved;
  }
  const character = loadCharacter();
  if (!character) {
    return [];
  }
  try {
    const rounds = roundsFromSprint1({
      quizAnswers: loadQuizProgress().answers,
      quizDoneAt: character.createdAt,
      fullAnswers: loadFullTestProgress().answers,
      fullTestAt: character.fullTestAt,
    });
    saveQuizRounds(rounds);
    return rounds;
  } catch {
    // An answer is missing from the old data, so it cannot be scored. Start
    // with no rounds rather than crash; the player can retake the quiz.
    return [];
  }
}

export function saveQuizRounds(rounds: QuizRound[]): boolean {
  return saveJson(QUIZ_ROUNDS_KEY, rounds);
}
