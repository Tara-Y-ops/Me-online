// What the AI is asked when it writes a player's quests for a new week
// (PRD v2 FR-12). Kept apart from the request code so the wording is easy
// to review and change.

export const ATTRIBUTES = ['curiosity', 'discipline', 'socialEnergy', 'warmth', 'calm'] as const;
export const POLES = ['low', 'high'] as const;
export const CATEGORIES = ['body', 'campus', 'creative', 'food', 'learning', 'social', 'solo'] as const;
export const QUESTS_PER_POLE = 2;

// Each pole as the app names it, so the AI writes quests that fit it.
const POLE_NAMES: Record<(typeof ATTRIBUTES)[number], Record<(typeof POLES)[number], string>> = {
  curiosity: { low: 'Conventional (保守): familiar, proven things', high: 'Open (开放): new ideas and experiences' },
  discipline: { low: 'Easygoing (随性): flexible, spontaneous', high: 'Conscientious (尽责): planning, finishing tasks' },
  socialEnergy: { low: 'Introverted (内向): recharging alone', high: 'Extraverted (外向): recharging with people' },
  warmth: { low: 'Independent (独立): own needs and views', high: 'Agreeable (宜人): caring for and helping others' },
  calm: { low: 'Sensitive (敏感): noticing and feeling emotions', high: 'Stable (稳定): staying calm and steady' },
};

export interface PastCheckIn {
  questTitle: string; // In English
  attribute: string;
  pole: string;
  reaction: 'liked' | 'okay' | 'disliked';
  note: string; // May be empty
}

const SYSTEM_PROMPT = `You write small real-life quests for Me Online, an app for university students in mainland China who try one small activity at a time and say how it felt. Quests help them find out what they actually enjoy.

Write ${QUESTS_PER_POLE} new quests for each of the 10 poles listed in the user message, ${QUESTS_PER_POLE * 10} in total. Answer only with JSON: {"quests": [...]}, where each quest is:
{"attribute": "...", "pole": "low" | "high", "category": "...", "minutes": 5-60,
 "title_zh": "...", "title_en": "...",
 "description_zh": "...", "description_en": "...",
 "done_when_zh": "...", "done_when_en": "..."}

Rules for every quest:
- A concrete activity a student can do today, on or near campus, in 5 to 60 minutes.
- Safe, legal, free or very cheap, with no risk to health, money, or other people's privacy.
- Considerate of others: never take up shared space or seats, inconvenience people, record them, or do things to them in secret.
- An ordinary, natural activity a student would actually want to try. No odd rituals, arbitrary counting rules, or step-by-step choreography.
- The finish line depends only on the player, never on how someone else reacts.
- Do not rely on remembering a specific past day or meal.
- It fits its pole. Neither pole is better than the other.
- It is a new activity: never a rewording of any title in "existing quests".
- Use what the player's recent check-ins show: lean toward kinds of things they liked, and try other angles where they disliked something. Never mention the player, their reactions, or their notes in the quest itself.
- title: short (Chinese at most 12 characters; English at most 6 words). description: one sentence on how to do it. done_when: a short, checkable finish line.
- Chinese and English say the same thing, each written naturally.
- category is one of: ${CATEGORIES.join(', ')}.`;

export function buildMessages(pastCheckIns: PastCheckIn[], existingTitles: Record<string, string[]>) {
  const poles = ATTRIBUTES.flatMap((attribute) =>
    POLES.map((pole) => {
      const key = `${attribute}/${pole}`;
      return `- ${key}: ${POLE_NAMES[attribute][pole]}\n  existing quests: ${(existingTitles[key] ?? []).join(' | ') || '(none)'}`;
    }),
  ).join('\n');

  const checkIns =
    pastCheckIns
      .map((c) => `- ${c.questTitle} [${c.attribute}/${c.pole}] ${c.reaction}${c.note ? `: "${c.note}"` : ''}`)
      .join('\n') || '(none)';

  return [
    { role: 'system', content: SYSTEM_PROMPT },
    { role: 'user', content: `Poles:\n${poles}\n\nThe player's check-ins of the last two weeks:\n${checkIns}` },
  ];
}
