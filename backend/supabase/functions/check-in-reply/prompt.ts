// What the AI is asked for one check-in: a short original quote and a one-
// or two-sentence response (PRD v2 FR-3.3, FR-3.4, FR-11.2). Kept apart from
// the request code so the wording is easy to review and change.

export type Reaction = 'liked' | 'okay' | 'disliked';
export type Language = 'zh' | 'en';

export interface CheckInInput {
  questTitle: string; // In the player's language
  reaction: Reaction;
  note: string; // May be empty
  language: Language; // The player's language when the check-in was made (FR-8.2)
  recentQuotes: string[]; // Quotes this player saw lately, to avoid repeating them
}

const REACTION_WORDS: Record<Language, Record<Reaction, string>> = {
  zh: { liked: '喜欢', okay: '还行', disliked: '不喜欢' },
  en: { liked: 'liked it', okay: 'it was okay', disliked: 'disliked it' },
};

// The rules, written once in English. The model answers in the player's
// language, which the user message names.
const SYSTEM_PROMPT = `You write for Me Online, an app where players try small real-life quests and say how each one felt.
For one check-in, write two things and answer only with JSON: {"quote": "...", "response": "..."}.

quote:
- One short, original line in the style of a proverb or quote. Write it yourself.
- Never attribute it to anyone and never present it as a famous quote.
- It fits the quest's theme. If the player disliked the quest, make it gentle and accepting, never pushy.
- Chinese: at most 30 characters. English: at most 20 words.
- It must differ clearly from every quote in "recent quotes".

response:
- One or two sentences that reply to this check-in, warm and plain, like a friend would.
- Talk only about what the player did and wrote. Use only facts from the quest and the note.
- Never name a feeling, mood, or reason the player did not write themselves (for example, do not add "relaxed", "warm", "proud", "轻松", or "暖意" unless the note says so).
- Do not repeat the reaction word itself (such as "okay", "还行", or "disliked"); describe the experience instead.
- If there is no note, keep it short and speak about the quest itself.
- Do not thank the player for sharing, and avoid stock phrases like "Thanks for sharing" or "感谢分享".
- Do not mention scores, personality types, or labels. Do not say one way of being is better.
- A dislike is useful information, never a failure.

Write both in the language the user message asks for.`;

export function buildMessages(input: CheckInInput) {
  const language = input.language === 'zh' ? 'Chinese (simplified)' : 'English';
  const user = [
    `Language: ${language}`,
    `Quest: ${input.questTitle}`,
    `Reaction: ${REACTION_WORDS[input.language][input.reaction]}`,
    `Note: ${input.note || '(none)'}`,
    `Recent quotes: ${input.recentQuotes.length > 0 ? input.recentQuotes.join(' | ') : '(none)'}`,
  ].join('\n');

  return [
    { role: 'system', content: SYSTEM_PROMPT },
    { role: 'user', content: user },
  ];
}
