// The quest bank. The content lives in data/quests.json at the repo root,
// so quests can be edited without touching code (PRD "Scope").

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
// is backed by the checks in quests.test.ts.
export const QUESTS = questData as Quest[];

const QUESTS_BY_ID = new Map(QUESTS.map((quest) => [quest.id, quest]));

// Looks up a quest by its ID, e.g. one saved in today's quest list.
export function findQuest(id: string): Quest {
  const quest = PERSONAL.get(id) ?? QUESTS_BY_ID.get(id);
  if (!quest) {
    throw new Error(`Quest ${id} is not in the quest bank`);
  }
  return quest;
}

const PERSONAL = new Map<string, Quest>();
export function registerPersonalQuests(quests: Quest[]) {
  PERSONAL.clear();
  quests.forEach(q => { if (!QUESTS_BY_ID.has(q.id)) PERSONAL.set(q.id, q); });
}
export function allQuests(): Quest[] { return [...QUESTS, ...PERSONAL.values()]; }
