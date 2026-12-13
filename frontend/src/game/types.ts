// The player's data, shared by the game rules, device storage, Supabase
// uploads, and screens. Defined here so the rules do not depend on how the
// data is saved. Saving and loading live in storage/.

import type { AttributeId, Side } from './attributes';
import type { Reaction } from './checkIn';
import type { QuestKind } from './questPicker';

// The interface language, Chinese by default.
export type Language = 'zh' | 'en';

// The display name and consent, saved after Name (FR-1.1, NFR-1).
export interface Profile {
  name: string; // Display name picked before the quiz
  consentedAt: string; // When the player agreed to join the test, ISO time
}

// The five attribute scores and which side each leans. Set only by the quiz;
// check-ins never change them (FR-1.4).
export interface Character {
  scores: Record<AttributeId, number>; // 0 to 100
  sides: Record<AttributeId, Side>;
  createdAt: string; // When the quiz was finished, ISO time
  fullTestAt?: string; // When the full 60-item test was finished, ISO time (FR-1.6)
}

// "Does this sound like you?" Saved only as feedback; scores do not change.
export type SelfCheck = 'yes' | 'partly' | 'no';

// Comfort: one stretch quest a day. Explore: two (FR-2.1).
export type QuestStyle = 'comfort' | 'explore';

// The answers after meeting the character (FR-1.7, FR-1.8). Saving this
// marks the end of onboarding.
export interface PlayerSetup {
  selfCheck: Record<AttributeId, SelfCheck>;
  questStyle: QuestStyle;
  focusAttributes: AttributeId[]; // One or two; stretch quests come from these
  completedAt: string; // ISO time
}

// One saved check-in. Used by the result card and History.
export interface CheckIn {
  id: string; // Made on the phone when saved; later AI content links to it (FR-3.2)
  questId: string;
  kind: QuestKind;
  day: string; // Game day of the check-in
  createdAt: string; // ISO time
  reaction: Reaction;
  note: string; // May be empty
  attribute: AttributeId; // The quest's attribute
  // The AI quote and response (FR-3.3, FR-3.4), saved here once they arrive,
  // in both languages so the current one can show (FR-8.2). Missing while
  // offline or until the AI has written them.
  quote?: Bilingual;
  response?: Bilingual;
}

// AI text in Chinese and English. Replies written before both languages
// were made have only one.
export interface Bilingual {
  zh?: string;
  en?: string;
}

// What the player fills in on the check-in screen.
export interface CheckInForm {
  reaction: Reaction;
  note: string;
}

// A weekly chapter and its badge (PRD v2 FR-10, FR-6.1), written on the
// server every Monday. All AI text is in Chinese and English (FR-8.2).
export interface Chapter {
  week: string; // The Monday its week started on
  checkInCount: number;
  title: Bilingual;
  moment: Bilingual; // A moment worth keeping
  momentCheckInIds: string[]; // The check-ins it mentions (CheckIn.id)
  link: Bilingual; // Link to earlier weeks
  linkCheckInIds: string[];
  ideas: Bilingual; // Ideas for next week
  // The check-ins it was written from; null for chapters written before this
  // was recorded. Check-ins of its week not in here synced later (FR-9.3).
  checkInIds: string[] | null;
  // The quiz result current when the week ended (FR-10.6), or null.
  quizSnapshot: { form: 'short' | 'full'; completedAt: string; scores: Record<AttributeId, number> } | null;
  badge: { name: Bilingual; description: Bilingual; imagePath: string | null };
  readAt: string | null; // null shows the unread dot (FR-10.3)
}
