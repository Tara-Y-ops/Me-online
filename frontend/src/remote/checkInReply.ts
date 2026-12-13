// Asks the check-in-reply Edge Function for a check-in's AI quote and
// response, in Chinese and English (PRD v2 FR-3.3, FR-3.4, FR-8.2). The function writes and saves them on
// the server, or returns the saved ones; see docs/ai.md.
// Returns null when offline, not set up, or on any error: the app then shows
// nothing and never an error (FR-11.1).

import { gameDay } from '../game/chinaTime';
import { checkInsMissingReply } from '../game/checkIn';
import { findQuest } from '../game/quests';
import type { CheckIn } from '../game/types';
import { loadCheckIns, saveReply } from '../storage/checkIns';
import { loadLanguage } from '../storage/language';
import { replyFromRow, type Reply } from './rows';
import { ensureSignedIn, supabase } from './supabase';

// Requests still on their way, by check-in id. The result card and the
// background sync can ask for the same check-in at once; the second one
// waits for the first, so a reply is never written twice.
const inFlight = new Map<string, Promise<Reply | null>>();

export function requestReply(checkIn: CheckIn): Promise<Reply | null> {
  let request = inFlight.get(checkIn.id);
  if (!request) {
    request = askServer(checkIn).finally(() => inFlight.delete(checkIn.id));
    inFlight.set(checkIn.id, request);
  }
  return request;
}

async function askServer(checkIn: CheckIn): Promise<Reply | null> {
  if (!supabase || !(await ensureSignedIn())) {
    return null;
  }
  // The note is in the player's current language; the reply comes in both.
  const language = loadLanguage();
  try {
    const { data, error } = await supabase.functions.invoke('check-in-reply', {
      body: {
        checkInId: checkIn.id,
        questTitle: findQuest(checkIn.questId).title,
        reaction: checkIn.reaction,
        note: checkIn.note,
        language,
      },
    });
    if (error || !data || (!data.quote_zh && !data.quote_en)) {
      return null;
    }
    return replyFromRow(data);
  } catch {
    return null;
  }
}

// Asks for the reply of every recent check-in that has none yet, one at a
// time, oldest first (FR-3.3, FR-11.1). The server returns a reply it has
// already saved, or writes one. Stops at the first failure, e.g. offline or
// the daily limit, and the next sync tries again.
export async function fillMissingReplies(): Promise<void> {
  for (const checkIn of checkInsMissingReply(loadCheckIns(), gameDay())) {
    const reply = await requestReply(checkIn);
    if (!reply) {
      return;
    }
    saveReply(checkIn.id, reply);
  }
}
