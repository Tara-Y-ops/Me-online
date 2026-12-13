// Supabase Edge Function: writes one player's AI quests for one week
// (PRD v2 FR-12). See docs/ai.md.
//
// Input: {userId, week}, where week is the Monday the quests are for.
// 1. Only the weekly job may call it: the request must carry the
//    WRITE_QUESTS_SECRET. Players cannot, so nobody can run up the bill.
// 2. If this player already has quests for this week, nothing happens, so a
//    retry never writes or pays twice.
// 3. Qwen gets the player's check-ins from the two weeks before, and every
//    quest title already in their pool, and writes 2 new quests per pole
//    (20 in all), in Chinese and English.
// 4. The answer is checked; if any quest is missing or malformed, nothing
//    is saved and the next run tries again (FR-12.5).

// A copy of data/quests.json: a function can only use files inside the
// functions folder. frontend/src/game/questBankCopy.test.ts keeps the two equal.
import QUEST_BANK from '../_shared/quests.json' with { type: 'json' };
import { askQwen, TEXT_MODEL } from '../_shared/dashscope.ts';
import { insertNew, select } from '../_shared/db.ts';
import { addDays, json, readJobRequest } from '../_shared/http.ts';
import {
  ATTRIBUTES,
  buildMessages,
  CATEGORIES,
  POLES,
  QUESTS_PER_POLE,
  type PastCheckIn,
} from './prompt.ts';

// How far back the player's check-ins are read (by decision: two weeks).
const LOOKBACK_DAYS = 14;

const TEXT_FIELDS = ['title_zh', 'title_en', 'description_zh', 'description_en', 'done_when_zh', 'done_when_en'] as const;

interface QuestRow {
  attribute: string;
  pole: string;
  title_en: string;
}

Deno.serve(async (request) => {
  const job = await readJobRequest(request);
  if (job instanceof Response) {
    return job;
  }
  const { userId, week } = job;

  try {
    if ((await select('ai_quests', `user_id=eq.${userId}&week=eq.${week}&select=id&limit=1`)).length > 0) {
      return json({ skipped: 'already written' });
    }

    // The player's whole pool: hand-written quests plus their earlier AI ones.
    const aiQuests: (QuestRow & { id: string })[] = await select(
      'ai_quests',
      `user_id=eq.${userId}&select=id,attribute,pole,title_en`,
    );
    const pool = new Map<string, QuestRow>();
    for (const quest of QUEST_BANK) {
      pool.set(quest.id, { attribute: quest.attribute, pole: quest.pole, title_en: quest.title.en });
    }
    for (const quest of aiQuests) {
      pool.set(quest.id, quest);
    }

    const since = addDays(week, -LOOKBACK_DAYS);
    const checkIns: { quest_id: string; reaction: PastCheckIn['reaction']; note: string }[] = await select(
      'check_ins',
      `user_id=eq.${userId}&day=gte.${since}&day=lt.${week}&select=quest_id,reaction,note&order=created_at`,
    );
    if (checkIns.length === 0) {
      return json({ skipped: 'no check-ins in the last two weeks' });
    }
    const pastCheckIns: PastCheckIn[] = checkIns.flatMap((c) => {
      const quest = pool.get(c.quest_id);
      return quest ? [{ questTitle: quest.title_en, attribute: quest.attribute, pole: quest.pole, reaction: c.reaction, note: c.note }] : [];
    });

    const existingTitles: Record<string, string[]> = {};
    for (const quest of pool.values()) {
      (existingTitles[`${quest.attribute}/${quest.pole}`] ??= []).push(quest.title_en);
    }

    const written = await writeQuests(pastCheckIns, existingTitles);
    if ('error' in written) {
      return json(written, 502);
    }

    // Ids follow the pole, so they are unique per player and week.
    const counts = new Map<string, number>();
    const rows = written.map((quest) => {
      const key = `${quest.attribute}-${quest.pole}`;
      const n = (counts.get(key) ?? 0) + 1;
      counts.set(key, n);
      return { ...quest, user_id: userId, id: `ai-${week}-${key}-${n}`, week, model: TEXT_MODEL };
    });
    await insertNew('ai_quests', 'user_id,id', rows);
    return json({ written: rows.length });
  } catch (error) {
    return json({ error: String(error) }, 500);
  }
});

// Asks Qwen for the quests and checks every one. Returns them only if there
// are exactly QUESTS_PER_POLE well-formed quests for each of the 10 poles.
async function writeQuests(pastCheckIns: PastCheckIn[], existingTitles: Record<string, string[]>) {
  const reply = await askQwen(buildMessages(pastCheckIns, existingTitles), { temperature: 0.9, max_tokens: 8000 });
  if ('error' in reply) {
    return reply;
  }
  const quests = reply.content.quests;
  if (!Array.isArray(quests)) {
    return { error: 'Model gave no quest list' };
  }

  const valid = quests.filter(
    (q) =>
      ATTRIBUTES.includes(q.attribute) &&
      POLES.includes(q.pole) &&
      CATEGORIES.includes(q.category) &&
      Number.isInteger(q.minutes) &&
      q.minutes >= 5 &&
      q.minutes <= 60 &&
      TEXT_FIELDS.every((field) => typeof q[field] === 'string' && q[field].trim()),
  );
  for (const attribute of ATTRIBUTES) {
    for (const pole of POLES) {
      const count = valid.filter((q) => q.attribute === attribute && q.pole === pole).length;
      if (count !== QUESTS_PER_POLE) {
        return { error: `Expected ${QUESTS_PER_POLE} quests for ${attribute}/${pole}, got ${count}` };
      }
    }
  }
  return valid.map((q) => ({
    attribute: q.attribute,
    pole: q.pole,
    category: q.category,
    minutes: q.minutes,
    ...Object.fromEntries(TEXT_FIELDS.map((field) => [field, q[field].trim()])),
  }));
}
