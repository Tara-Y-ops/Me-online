// Asks the check-in-reply Edge Function for a check-in's AI quote and
// response (PRD v2 FR-3.3, FR-3.4). The function writes and saves them on
// the server, or returns the saved ones; see docs/ai.md.
// Returns null when offline, not set up, or on any error: the app then shows
// nothing and never an error (FR-11.1).

import { gameDay } from '../game/chinaTime';
import { checkInsMissingReply } from '../game/checkIn';
import { findQuest } from '../game/quests';
import type { CheckIn } from '../game/types';
import { loadCheckIns, saveReply } from '../storage/checkIns';
import { loadLanguage } from '../storage/language';
import { ensureSignedIn, supabase } from './supabase';

export interface Reply {
  quote: string;
  response: string;
}

export async function requestReply(checkIn: CheckIn): Promise<Reply | null> {
  if (!supabase || !(await ensureSignedIn())) {
    return null;
  }
  // Written in the player's language at the time (FR-8.2).
  const language = loadLanguage();
  try {
    const { data, error } = await supabase.functions.invoke('check-in-reply', {
      body: {
        checkInId: checkIn.id,
        questTitle: findQuest(checkIn.questId).title[language],
        reaction: checkIn.reaction,
        note: checkIn.note,
        language,
      },
    });
    if (error || typeof data?.quote !== 'string' || typeof data?.response !== 'string') {
      return null;
    }
    return { quote: data.quote, response: data.response };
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
