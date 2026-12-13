// The player's AI-written quests, saved on the device (PRD v2 FR-12.2), so
// they are in the quest bank as soon as the app opens, even offline.

import { addQuests, type Quest } from '../game/quests';
import { loadJson, saveJson } from './localStore';

const AI_QUESTS_KEY = 'aiQuests';

export function loadAiQuests(): Quest[] {
  return loadJson<Quest[]>(AI_QUESTS_KEY) ?? [];
}

// Saves the downloaded list and adds any new ones to the quest bank. They
// can be drawn from the next draw on.
export function saveAiQuests(quests: Quest[]): boolean {
  addQuests(quests);
  return saveJson(AI_QUESTS_KEY, quests);
}
