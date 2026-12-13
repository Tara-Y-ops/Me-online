// Downloads this player's AI-written quests (PRD v2 FR-12). They are written
// on the server every Monday (write-quests); the app adds them to its quest
// bank. Errors are ignored: the next sync tries again.

import type { AttributeId, Pole } from '../game/attributes';
import type { Quest } from '../game/quests';
import { saveAiQuests } from '../storage/aiQuests';
import { supabase } from './supabase';

interface AiQuestRow {
  id: string;
  attribute: AttributeId;
  pole: Pole;
  category: string;
  minutes: number;
  title_zh: string;
  title_en: string;
  description_zh: string;
  description_en: string;
  done_when_zh: string;
  done_when_en: string;
}

// Turns a table row into the same shape as a hand-written quest.
export function questFromRow(row: AiQuestRow): Quest {
  return {
    id: row.id,
    attribute: row.attribute,
    pole: row.pole,
    category: row.category,
    minutes: row.minutes,
    title: { zh: row.title_zh, en: row.title_en },
    description: { zh: row.description_zh, en: row.description_en },
    doneWhen: { zh: row.done_when_zh, en: row.done_when_en },
  };
}

// Call only once signed in; row-level security returns this player's rows.
export async function downloadAiQuests(): Promise<void> {
  if (!supabase) {
    return;
  }
  const { data, error } = await supabase.from('ai_quests').select('*').returns<AiQuestRow[]>();
  if (!error && data) {
    saveAiQuests(data.map(questFromRow));
  }
}
