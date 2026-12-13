// Saves today's quests on the device, so reloading the page shows the same
// set, and keeps a list of every quest shown with its game day, so quests do
// not repeat within 7 days (PRD v2 FR-2.3).
// The rules themselves are in game/today.ts and game/questPicker.ts.

import { gameDay } from '../game/chinaTime';
import { recentQuestIds, type DailyQuest, type PickContext, type ShownQuest } from '../game/questPicker';
import { markDone, startDay, swapToday, type TodayState } from '../game/today';
import type { Character, PlayerSetup } from '../game/types';
import { loadJson, saveJson } from './localStore';

const TODAY_KEY = 'today';
// Sprint 1 saved "shownQuestIds" without days. That old key is ignored.
const SHOWN_KEY = 'shownQuests';

// Returns today's quests, picking and saving a new set on a new game day.
export function openToday(character: Character, setup: PlayerSetup, now = new Date()): TodayState {
  const saved = loadJson<TodayState>(TODAY_KEY);
  const day = gameDay(now);
  const state = startDay(saved, day, pickContext(character, setup, day));
  // startDay returns the saved object unchanged on the same day.
  if (state !== saved) {
    saveJson(TODAY_KEY, state);
    recordShown(state.quests, day);
  }
  return state;
}

// Today's saved quests, or null before the first set is picked. Unlike
// openToday, this never picks a new set.
export function loadSavedToday(): TodayState | null {
  return loadJson<TodayState>(TODAY_KEY);
}

// Replaces today's quests, e.g. with the account's after sign-in.
export function saveToday(state: TodayState): boolean {
  return saveJson(TODAY_KEY, state);
}

// Replaces the list of quests shown so far, e.g. after sign-in.
export function saveShownQuests(shown: ShownQuest[]): boolean {
  return saveJson(SHOWN_KEY, shown);
}

// Swaps one of today's quests and saves the result.
export function swapTodayQuest(
  state: TodayState,
  index: number,
  character: Character,
  setup: PlayerSetup,
): TodayState {
  const next = swapToday(state, index, pickContext(character, setup, state.day));
  saveJson(TODAY_KEY, next);
  recordShown([next.quests[index]], state.day);
  return next;
}

// Marks one of today's quests as checked in and saves the result.
export function completeTodayQuest(state: TodayState, questId: string): TodayState {
  const next = markDone(state, questId);
  saveJson(TODAY_KEY, next);
  return next;
}

// What the quest picker needs, from the player's saved data. `day` is the
// game day being picked for.
function pickContext(character: Character, setup: PlayerSetup, day: string): PickContext {
  return {
    sides: character.sides,
    questStyle: setup.questStyle,
    focusAttributes: setup.focusAttributes,
    usedQuestIds: recentQuestIds(loadShownQuests(), day),
  };
}

export function loadShownQuests(): ShownQuest[] {
  return loadJson<ShownQuest[]>(SHOWN_KEY) ?? [];
}

// Adds quests to the shown list. The list only grows by about 4 a day, so old
// entries are kept; recentQuestIds looks only at the last 7 days.
function recordShown(quests: DailyQuest[], day: string) {
  const added = quests.map((item) => ({ questId: item.questId, day }));
  saveJson(SHOWN_KEY, [...loadShownQuests(), ...added]);
}
