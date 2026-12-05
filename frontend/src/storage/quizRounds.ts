// Saves the player's quiz rounds on the device, oldest first (PRD v2 FR-1.2,
// FR-1.3). The rules are in game/quizRounds.ts.

import type { QuizAnswers } from '../game/quiz';
import {
  finishLastRound,
  roundsFromSprint1,
  startRound,
  unfinishedRound,
  updateLastRound,
  type QuizForm,
  type QuizRound,
} from '../game/quizRounds';
import type { Character } from '../game/types';
import { createCharacter, loadCharacter, saveCharacter } from './character';
import { loadFullTestProgress } from './fullTest';
import { loadJson, saveJson } from './localStore';
import { loadQuizProgress, type QuizProgress } from './quizProgress';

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

// The answers and position of the unfinished round, for the quiz screen to
// resume. If there is none, a new round of `form` is started and saved first.
export function resumeOrStartRound(form: QuizForm, now = new Date()): QuizProgress {
  let rounds = loadQuizRounds();
  let round = unfinishedRound(rounds);
  if (!round) {
    rounds = startRound(rounds, form, now);
    saveQuizRounds(rounds);
    round = unfinishedRound(rounds)!;
  }
  return { answers: round.answers, index: round.index };
}

// Starts and saves a new round, leaving any unfinished one behind.
export function startNewRound(form: QuizForm, now = new Date()): boolean {
  return saveQuizRounds(startRound(loadQuizRounds(), form, now));
}

// Saves the quiz screen's progress after every tap.
export function saveRoundProgress(progress: QuizProgress): boolean {
  return saveQuizRounds(updateLastRound(loadQuizRounds(), progress.answers, progress.index));
}

// Scores the unfinished round and saves it as the current result. The
// character's scores and sides are set from it (FR-1.3).
export function finishRound(answers: QuizAnswers, now = new Date()): Character {
  const rounds = loadQuizRounds();
  // The quiz screen saves every tap already; saving the answers once more
  // makes sure the last one is in. The position no longer matters.
  const position = unfinishedRound(rounds)?.index ?? 0;
  const finished = finishLastRound(updateLastRound(rounds, answers, position), now);
  saveQuizRounds(finished);
  const character = createCharacter(finished[finished.length - 1].scores!);
  saveCharacter(character);
  return character;
}
