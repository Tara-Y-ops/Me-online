// Email accounts (PRD FR-9.1). Signing up upgrades this device's anonymous
// Supabase user to an email account, so the user ID and everything already
// uploaded stay the same. Signing in replaces the device's data with the
// account's. Signing out clears the device.

import { gameDay } from '../game/chinaTime';
import { saveCharacter } from '../storage/character';
import { saveCheckIns } from '../storage/checkIns';
import { saveFullTestProgress } from '../storage/fullTest';
import { loadLanguage, saveLanguage } from '../storage/language';
import { clearAppData, getAnonymousId } from '../storage/localStore';
import { saveLook } from '../storage/look';
import { saveShowcase } from '../storage/showcase';
import { savePlayerSetup } from '../storage/playerSetup';
import { saveProfile } from '../storage/profile';
import { saveQuizProgress } from '../storage/quizProgress';
import { saveQuizRounds } from '../storage/quizRounds';
import { saveShownQuests, saveToday } from '../storage/todayQuests';
import {
  restoredData,
  type CheckInReplyRow,
  type CheckInRow,
  type QuizRoundRow,
  type RestoredData,
  type SavedPlayerRow,
} from './rows';
import { markUploaded, syncToServer } from './sync';
import { createTemporaryClient, ensureSignedIn, supabase } from './supabase';

// The signed-in email, or null for an anonymous player or when Supabase is
// not set up. Reads the saved session, so it works offline.
export async function getAccountEmail(): Promise<string | null> {
  if (!supabase) {
    return null;
  }
  const { data } = await supabase.auth.getSession();
  const user = data.session?.user;
  return user && !user.is_anonymous ? (user.email ?? null) : null;
}

// Adds an email and password to the anonymous user. Returns null on success,
// or the Supabase error code ('' if Supabase could not be reached). Email
// confirmation is off in this project, so the account works right away.
export async function signUp(email: string, password: string): Promise<string | null> {
  if (!supabase || !(await ensureSignedIn())) {
    return '';
  }
  try {
    const { error } = await supabase.auth.updateUser({ email: email.trim(), password });
    if (error) {
      return error.code ?? 'unknown';
    }
  } catch {
    return '';
  }
  // Uploads anything still waiting, now under the account.
  syncToServer();
  return null;
}

// What signing in did: an error code ('' if Supabase could not be reached),
// or whether the account's data replaced the device's.
export type SignInResult = { error: string } | { restored: boolean };

// Signs in and, if the account has data, replaces the device's data with it
// and reloads the app. An account with no data yet (signed up but never got
// past Name) keeps the device's data, which is then uploaded to it.
export async function signIn(email: string, password: string): Promise<SignInResult> {
  const client = createTemporaryClient();
  if (!supabase || !client) {
    return { error: '' };
  }
  try {
    const { data, error } = await client.auth.signInWithPassword({ email: email.trim(), password });
    if (error || !data.session) {
      return { error: error?.code ?? '' };
    }
    const userId = data.session.user.id;
    const [player, checkIns, quizRounds, replies] = await Promise.all([
      client.from('players').select('*').eq('user_id', userId).maybeSingle<SavedPlayerRow>(),
      client.from('check_ins').select('*').eq('user_id', userId).returns<CheckInRow[]>(),
      client.from('quiz_rounds').select('*').eq('user_id', userId).returns<QuizRoundRow[]>(),
      client
        .from('check_in_replies')
        .select('check_in_id, quote_zh, quote_en, response_zh, response_en')
        .eq('user_id', userId)
        .returns<CheckInReplyRow[]>(),
    ]);
    if (player.error || checkIns.error || quizRounds.error || replies.error) {
      return { error: '' };
    }

    if (player.data) {
      writeDeviceData(
        restoredData(player.data, checkIns.data ?? [], quizRounds.data ?? [], gameDay(), replies.data ?? []),
        userId,
      );
    }
    // Switches the app to the account. The old anonymous user is left behind.
    const { error: sessionError } = await supabase.auth.setSession(data.session);
    if (sessionError) {
      return { error: sessionError.code ?? '' };
    }
    if (player.data) {
      window.location.reload();
      return { restored: true };
    }
    syncToServer();
    return { restored: false };
  } catch {
    return { error: '' };
  }
}

// Replaces everything this app saved on the device with the account's data.
// The language stays, since it belongs to the device, not the account.
function writeDeviceData(data: RestoredData, userId: string): void {
  const language = loadLanguage();
  clearAppData();
  saveLanguage(language);
  getAnonymousId();
  saveProfile(data.profile);
  if (data.look) {
    saveLook(data.look);
  }
  if (data.showcase) {
    saveShowcase(data.showcase);
  }
  // A Sprint 1 account has no rounds yet; they are made from the old answers
  // the first time the app reads them, then uploaded.
  if (data.quizRounds.length > 0) {
    saveQuizRounds(data.quizRounds);
  }
  saveQuizProgress(data.quizProgress);
  if (data.fullTestProgress) {
    saveFullTestProgress(data.fullTestProgress);
  }
  if (data.character) {
    saveCharacter(data.character);
  }
  if (data.setup) {
    savePlayerSetup(data.setup);
  }
  saveCheckIns(data.checkIns);
  if (data.today) {
    saveToday(data.today);
  }
  saveShownQuests(data.shownQuests);
  // The check-ins just came from the server, so they are not uploaded again.
  markUploaded(userId, data.checkIns.length);
}

// Signs out and clears every saved value on the device except the language,
// then reloads so the app starts again at the welcome screen. The data stays
// in the account.
export async function signOut(): Promise<void> {
  const language = loadLanguage();
  try {
    await supabase?.auth.signOut({ scope: 'local' });
  } finally {
    localStorage.clear();
    saveLanguage(language);
    window.location.reload();
  }
}
