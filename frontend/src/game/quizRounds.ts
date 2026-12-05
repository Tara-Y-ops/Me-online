// Quiz rounds: each time the player takes the quiz is one round (PRD v2
// FR-1.2, FR-1.3). These functions only compute; storage/quizRounds.ts saves.
//
// - A round is the 15-item short form or the 60-item full form, and asks all
//   of its items. Answers from earlier rounds are never reused.
// - Only the last round can be resumed, and only if it is unfinished.
//   Starting a new round leaves an older unfinished one behind for good; its
//   answers stay in the list for the research.
// - The latest finished round is the current result.

import type { AttributeId } from './attributes';
import type { QuizItem } from './bfi2Items';
import { FULL_FORM_ITEMS, scoreQuiz, SHORT_FORM_ITEMS, type QuizAnswers } from './quiz';

export type QuizForm = 'short' | 'full';

export interface QuizRound {
  form: QuizForm;
  answers: QuizAnswers; // Keyed by BFI-2 item number
  index: number; // Position of the item on screen, 0-based, for resuming
  startedAt: string; // ISO time; also identifies the round
  completedAt?: string; // ISO time, set when the last item is answered
  scores?: Record<AttributeId, number>; // 0 to 100, set with completedAt
}

// The items a round asks, in order.
export function itemsFor(form: QuizForm): QuizItem[] {
  return form === 'short' ? SHORT_FORM_ITEMS : FULL_FORM_ITEMS;
}

// Adds a new, empty round at the end of the list.
export function startRound(rounds: QuizRound[], form: QuizForm, now: Date): QuizRound[] {
  return [...rounds, { form, answers: {}, index: 0, startedAt: now.toISOString() }];
}

// The round that can be resumed: the last one, if it is unfinished.
export function unfinishedRound(rounds: QuizRound[]): QuizRound | null {
  const last = rounds[rounds.length - 1];
  return last && !last.completedAt ? last : null;
}

// The current result: the latest finished round, or null before the first.
export function currentResult(rounds: QuizRound[]): QuizRound | null {
  const finished = rounds.filter((round) => round.completedAt);
  return finished[finished.length - 1] ?? null;
}

// Saves answers and position into the last round, which must be unfinished.
export function updateLastRound(rounds: QuizRound[], answers: QuizAnswers, index: number): QuizRound[] {
  if (!unfinishedRound(rounds)) {
    throw new Error('There is no unfinished round');
  }
  return rounds.map((round, i) => (i === rounds.length - 1 ? { ...round, answers, index } : round));
}

// Scores the last round and marks it finished. Throws if an item is
// unanswered (see scoreQuiz).
export function finishLastRound(rounds: QuizRound[], now: Date): QuizRound[] {
  const round = unfinishedRound(rounds);
  if (!round) {
    throw new Error('There is no unfinished round');
  }
  const finished: QuizRound = {
    ...round,
    completedAt: now.toISOString(),
    scores: scoreQuiz(itemsFor(round.form), round.answers),
  };
  return [...rounds.slice(0, -1), finished];
}

// Sprint 1 saved the quiz without rounds. This turns that data into finished
// rounds, so a returning player keeps their result type and date:
// - the 15-item quiz, finished when the character was created;
// - the full test, if taken, finished at fullTestAt. Sprint 1 reused the 15
//   quiz answers in the full test, so its answers include them.
// Scores are worked out again from the answers.
export function roundsFromSprint1(sprint1: {
  quizAnswers: QuizAnswers; // The 15 quiz answers
  quizDoneAt: string; // When the character was created
  fullAnswers: QuizAnswers; // All 60 answers, if the full test was finished
  fullTestAt?: string;
}): QuizRound[] {
  const finished = (form: QuizForm, answers: QuizAnswers, at: string): QuizRound => ({
    form,
    answers,
    index: itemsFor(form).length - 1,
    startedAt: at, // The start time was not saved in Sprint 1
    completedAt: at,
    scores: scoreQuiz(itemsFor(form), answers),
  });

  const rounds = [finished('short', sprint1.quizAnswers, sprint1.quizDoneAt)];
  if (sprint1.fullTestAt) {
    rounds.push(finished('full', sprint1.fullAnswers, sprint1.fullTestAt));
  }
  return rounds;
}
