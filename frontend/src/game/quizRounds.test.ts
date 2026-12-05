import { describe, expect, it } from 'vitest';
import type { QuizItem } from './bfi2Items';
import { FULL_FORM_ITEMS, scoreQuiz, SHORT_FORM_ITEMS, type Answer, type QuizAnswers } from './quiz';
import {
  currentResult,
  finishLastRound,
  itemsFor,
  roundsFromSprint1,
  startRound,
  unfinishedRound,
  updateLastRound,
  type QuizRound,
} from './quizRounds';

const MONDAY = new Date('2026-11-02T02:00:00Z');
const TUESDAY = new Date('2026-11-03T02:00:00Z');

// Answers every given item with the value `pick` returns for it.
function answerAll(items: QuizItem[], pick: (item: QuizItem) => Answer): QuizAnswers {
  const answers: QuizAnswers = {};
  for (const item of items) {
    answers[item.id] = pick(item);
  }
  return answers;
}

// Varied answers so short and full forms give different scores.
const MIXED = answerAll(FULL_FORM_ITEMS, (item) => ((item.id % 5) + 1) as Answer);

// A list with one finished short round, started and finished on Monday.
function oneFinishedShort(): QuizRound[] {
  const started = startRound([], 'short', MONDAY);
  return finishLastRound(updateLastRound(started, MIXED, 14), MONDAY);
}

describe('itemsFor', () => {
  it('asks 15 items in the short form and 60 in the full form', () => {
    expect(itemsFor('short')).toHaveLength(15);
    expect(itemsFor('full')).toHaveLength(60);
  });
});

describe('startRound', () => {
  it('adds an empty round that can be resumed', () => {
    const rounds = startRound([], 'full', MONDAY);
    expect(rounds).toEqual([{ form: 'full', answers: {}, index: 0, startedAt: MONDAY.toISOString() }]);
    expect(unfinishedRound(rounds)).toBe(rounds[0]);
  });

  it('never reuses answers from an earlier round', () => {
    const rounds = startRound(oneFinishedShort(), 'full', TUESDAY);
    expect(rounds[1].answers).toEqual({});
  });

  it('leaves an older unfinished round behind, keeping its answers', () => {
    const first = updateLastRound(startRound([], 'full', MONDAY), { 1: 4 }, 1);
    const rounds = startRound(first, 'short', TUESDAY);
    expect(unfinishedRound(rounds)?.startedAt).toBe(TUESDAY.toISOString());
    expect(rounds[0].answers).toEqual({ 1: 4 });
  });
});

describe('updateLastRound', () => {
  it('saves answers and position into the last round', () => {
    const rounds = updateLastRound(startRound([], 'short', MONDAY), { 16: 3 }, 1);
    expect(rounds[0]).toMatchObject({ answers: { 16: 3 }, index: 1 });
  });

  it('throws when there is no unfinished round', () => {
    expect(() => updateLastRound(oneFinishedShort(), {}, 0)).toThrow();
  });
});

describe('finishLastRound', () => {
  it('scores the round with its own items and marks it finished', () => {
    const rounds = oneFinishedShort();
    expect(rounds[0].completedAt).toBe(MONDAY.toISOString());
    expect(rounds[0].scores).toEqual(scoreQuiz(SHORT_FORM_ITEMS, MIXED));
    expect(unfinishedRound(rounds)).toBeNull();
  });

  it('throws if an item is unanswered', () => {
    const rounds = updateLastRound(startRound([], 'full', MONDAY), { 1: 4 }, 1);
    expect(() => finishLastRound(rounds, MONDAY)).toThrow();
  });
});

describe('currentResult', () => {
  it('is null before the first round is finished', () => {
    expect(currentResult([])).toBeNull();
    expect(currentResult(startRound([], 'short', MONDAY))).toBeNull();
  });

  it('is the latest finished round, even while a newer one is unfinished', () => {
    const rounds = startRound(oneFinishedShort(), 'full', TUESDAY);
    expect(currentResult(rounds)?.form).toBe('short');

    const finished = finishLastRound(updateLastRound(rounds, MIXED, 59), TUESDAY);
    expect(currentResult(finished)).toMatchObject({ form: 'full', completedAt: TUESDAY.toISOString() });
  });
});

describe('roundsFromSprint1', () => {
  const quizAnswers = answerAll(SHORT_FORM_ITEMS, (item) => MIXED[item.id]);

  it('turns a finished quiz into one finished short round', () => {
    const rounds = roundsFromSprint1({ quizAnswers, quizDoneAt: MONDAY.toISOString(), fullAnswers: quizAnswers });
    expect(rounds).toEqual([
      {
        form: 'short',
        answers: quizAnswers,
        index: 14,
        startedAt: MONDAY.toISOString(),
        completedAt: MONDAY.toISOString(),
        scores: scoreQuiz(SHORT_FORM_ITEMS, quizAnswers),
      },
    ]);
  });

  it('adds a finished full round when the full test was taken, which becomes the current result', () => {
    const rounds = roundsFromSprint1({
      quizAnswers,
      quizDoneAt: MONDAY.toISOString(),
      fullAnswers: MIXED,
      fullTestAt: TUESDAY.toISOString(),
    });
    expect(rounds.map((round) => round.form)).toEqual(['short', 'full']);
    expect(currentResult(rounds)).toMatchObject({
      completedAt: TUESDAY.toISOString(),
      scores: scoreQuiz(FULL_FORM_ITEMS, MIXED),
    });
  });
});
