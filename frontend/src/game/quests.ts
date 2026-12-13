// The quest bank: the hand-written quests in data/quests.json (so quests can
// be edited without touching code), plus this player's AI-written quests
// once they are added (PRD v2 FR-12.2). The draw and swap use them all.

import questData from '../../../data/quests.json';
import type { AttributeId, Pole } from './attributes';

// Each quest has Chinese and English text; screens show the current language.
export interface LocalizedText {
  zh: string;
  en: string;
}

export interface Quest {
  id: string; // e.g. "cur-01"
  attribute: AttributeId;
  pole: Pole; // The side of the attribute this quest belongs to
  category: string; // e.g. "food", "social"
  minutes: number; // Estimated time, shown on the quest card
  title: LocalizedText;
  description: LocalizedText;
  doneWhen: LocalizedText; // How the player knows the quest is finished
}

// JSON imports are typed loosely (attribute is just a string), so the cast
// is backed by the checks in quests.test.ts. AI quests are pushed onto this
// same list by addQuests.
export const QUESTS = [...(questData as Quest[])];

const QUESTS_BY_ID = new Map(QUESTS.map((quest) => [quest.id, quest]));

// Adds the player's AI-written quests to the bank. Quests already in it are
// skipped, so it is safe to call again with an updated list.
export function addQuests(quests: Quest[]): void {
  for (const quest of quests) {
    if (!QUESTS_BY_ID.has(quest.id)) {
      QUESTS.push(quest);
      QUESTS_BY_ID.set(quest.id, quest);
    }
  }
}

// Looks up a quest by its ID, e.g. one saved in today's quest list.
export function findQuest(id: string): Quest {
  const quest = QUESTS_BY_ID.get(id);
  if (!quest) {
    throw new Error(`Quest ${id} is not in the quest bank`);
  }
  return quest;
}
