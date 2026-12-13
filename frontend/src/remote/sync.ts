// Uploads the device's data to Supabase: the players row, every quiz round,
// and any check-ins not uploaded yet (PRD FR-9.2). Then fills in the AI
// quote and response for recent check-ins that have none (FR-11.1), and
// downloads this player's AI-written quests (FR-12) and chapters (FR-10). Runs when the app opens, after each save
// (including today's quests and the language changing), and when the phone
// comes back online. If anything fails, the data stays on the device and the
// next run tries again (NFR-3). Nothing is shown to the player either way.

import { loadCharacter } from '../storage/character';
import { loadCheckIns } from '../storage/checkIns';
import { loadLanguage } from '../storage/language';
import { hasSavedLook, loadLook } from '../storage/look';
import { loadShowcase } from '../storage/showcase';
import { getAnonymousId, loadJson, saveJson } from '../storage/localStore';
import { loadPlayerSetup } from '../storage/playerSetup';
import { loadProfile } from '../storage/profile';
import { loadQuizRounds } from '../storage/quizRounds';
import { loadSavedToday } from '../storage/todayQuests';
import { downloadAiQuests } from './aiQuests';
import { downloadChapters } from './chapters';
import { fillMissingReplies } from './checkInReply';
import { checkInRow, pendingCheckIns, playerRow, quizRoundRow, type SyncState } from './rows';
import { ensureSignedIn, supabase } from './supabase';

const SYNC_STATE_KEY = 'syncState';

// Sent on window after a sync has downloaded chapters and AI quests, so open
// pages can read them again instead of waiting for a tab change.
export const SYNCED_EVENT = 'me-online:synced';

// One upload at a time. A request during an upload runs once it finishes,
// so data saved meanwhile is not missed.
let running: Promise<void> | null = null;
let again = false;

// Starts an upload in the background. Safe to call often.
export function syncToServer(): void {
  if (running) {
    again = true;
    return;
  }
  running = uploadAll().finally(() => {
    running = null;
    if (again) {
      again = false;
      syncToServer();
    }
  });
}

// Records that the device's first `count` check-ins are already on the
// server for this user, e.g. right after downloading them at sign-in.
export function markUploaded(userId: string, count: number): void {
  saveJson(SYNC_STATE_KEY, { userId, checkInsUploaded: count } satisfies SyncState);
}

async function uploadAll(): Promise<void> {
  // Nothing to upload before the player has a name and has consented.
  const profile = loadProfile();
  if (!supabase || !profile) {
    return;
  }
  const userId = await ensureSignedIn();
  if (!userId) {
    return;
  }

  const now = new Date();
  const player = playerRow(
    {
      userId,
      anonymousId: getAnonymousId(),
      profile,
      look: hasSavedLook() ? loadLook() : null,
      showcase: loadShowcase(),
      character: loadCharacter(),
      setup: loadPlayerSetup(),
      today: loadSavedToday(),
      language: loadLanguage(),
    },
    now,
  );
  const { error: playerError } = await supabase.from('players').upsert(player);
  if (playerError) {
    return;
  }

  // Every round, every time: there are only a few, and an unfinished round's
  // row is updated as the player answers.
  const rounds = loadQuizRounds();
  if (rounds.length > 0) {
    const { error } = await supabase
      .from('quiz_rounds')
      .upsert(
        rounds.map((round) => quizRoundRow(userId, round, now)),
        { onConflict: 'user_id,started_at' },
      );
    if (error) {
      return;
    }
  }

  const checkIns = loadCheckIns();
  const state = loadJson<SyncState>(SYNC_STATE_KEY);
  const pending = pendingCheckIns(checkIns, state, userId);
  if (pending.length > 0) {
    // One check-in per quest per game day (FR-3.2). A copy that is already
    // on the server, e.g. from a run that failed halfway, is skipped instead
    // of causing an error.
    const { error } = await supabase
      .from('check_ins')
      .upsert(
        pending.map((checkIn) => checkInRow(userId, checkIn)),
        { onConflict: 'user_id,day,quest_id', ignoreDuplicates: true },
      );
    if (error) {
      return;
    }
  }
  markUploaded(userId, checkIns.length);

  await downloadAiQuests();
  await downloadChapters();
  window.dispatchEvent(new Event(SYNCED_EVENT));
  await fillMissingReplies();
}
