// What the AI is asked for one check-in: a short original quote and a one-
// or two-sentence response, each in Chinese and English (PRD v2 FR-3.3,
// FR-3.4, FR-8.2, FR-11.2). Kept apart from the request code so the wording
// is easy to review and change.

export type Reaction = 'liked' | 'okay' | 'disliked';
export type Language = 'zh' | 'en';

export interface CheckInInput {
  questTitle: { zh: string; en: string };
  reaction: Reaction;
  note: string; // May be empty; written in the player's language
  language: Language; // The player's language when checking in, i.e. the note's
  recentQuotes: string[]; // Quotes this player saw lately (either language), to avoid repeating them
}

const REACTION_WORDS: Record<Language, Record<Reaction, string>> = {
  zh: { liked: '喜欢', okay: '还行', disliked: '不喜欢' },
  en: { liked: 'liked it', okay: 'it was okay', disliked: 'disliked it' },
};

// The rules, written once in English. The model answers in both languages.
const SYSTEM_PROMPT = `You write for Me Online, an app where players try small real-life quests and say how each one felt.
For one check-in, write a quote and a response, each in simplified Chinese and in English, and answer only with JSON:
{"quote_zh": "...", "quote_en": "...", "response_zh": "...", "response_en": "..."}
The Chinese and English versions say the same thing, each written naturally in its own language rather than translated word for word.

quote:
- One short, original line in the style of a proverb or quote. Write it yourself.
- Never attribute it to anyone and never present it as a famous quote.
- It fits the quest's theme. If the player disliked the quest, make it gentle and accepting, never pushy.
- Chinese: at most 30 characters. English: at most 20 words.
- It must differ clearly from every quote in "recent quotes", in either language.

response:
- One or two sentences that reply to this check-in, warm and plain, like a friend would.
- Talk only about what the player did and wrote. Use only facts from the quest and the note.
- Never name a feeling, mood, or reason the player did not write themselves (for example, do not add "relaxed", "warm", "proud", "轻松", or "暖意" unless the note says so).
- Do not repeat the reaction word itself (such as "okay", "还行", or "disliked"); describe the experience instead.
- If there is no note, keep it short and speak about the quest itself.
- Do not thank the player for sharing, and avoid stock phrases like "Thanks for sharing" or "感谢分享".
- Do not mention scores, personality types, or labels. Do not say one way of being is better.
- A dislike is useful information, never a failure.`;

export function buildMessages(input: CheckInInput) {
  const user = [
    `Quest: ${input.questTitle.zh} / ${input.questTitle.en}`,
    `Reaction: ${REACTION_WORDS.en[input.reaction]} (${REACTION_WORDS.zh[input.reaction]})`,
    `Note (written in ${input.language === 'zh' ? 'Chinese' : 'English'}): ${input.note || '(none)'}`,
    `Recent quotes: ${input.recentQuotes.length > 0 ? input.recentQuotes.join(' | ') : '(none)'}`,
  ].join('\n');

  return [
    { role: 'system', content: SYSTEM_PROMPT },
    { role: 'user', content: user },
  ];
}
