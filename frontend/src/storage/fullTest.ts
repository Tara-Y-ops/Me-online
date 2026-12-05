// Sprint 1's full-test progress. No longer written: quiz rounds replace the
// full test (storage/quizRounds.ts). Still read to turn Sprint 1 data into
// rounds, and to upload and restore the old answers until the quiz rounds
// table is added.

import { loadJson, saveJson } from './localStore';
import { loadQuizProgress, type QuizProgress } from './quizProgress';

const FULL_TEST_PROGRESS_KEY = 'fullTestProgress';

// index is the position in REMAINING_ITEMS. A new test starts with the 15
// quiz answers, so they are not asked again.
export function loadFullTestProgress(): QuizProgress {
  return loadJson<QuizProgress>(FULL_TEST_PROGRESS_KEY) ?? { answers: loadQuizProgress().answers, index: 0 };
}

export function saveFullTestProgress(progress: QuizProgress): boolean {
  return saveJson(FULL_TEST_PROGRESS_KEY, progress);
}
