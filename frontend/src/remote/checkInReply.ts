// Asks the check-in-reply Edge Function for a check-in's AI quote and
// response (PRD v2 FR-3.3, FR-3.4). The function writes and saves them on
// the server, or returns the saved ones; see docs/ai.md.
// Returns null when offline, not set up, or on any error: the app then shows
// nothing and never an error (FR-11.1).

import { findQuest } from '../game/quests';
import type { CheckIn } from '../game/types';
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
