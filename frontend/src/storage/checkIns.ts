// Saves check-ins on the device. Saving one check-in updates two things
// together: the check-in list and today's done list. Scores never change
// (FR-1.4). The rules are in game/checkIn.ts.

import { cleanNote, existingCheckIn, withId } from '../game/checkIn';
import { findQuest } from '../game/quests';
import type { TodayState } from '../game/today';
import type { Bilingual, CheckIn, CheckInForm } from '../game/types';
import { createRandomId, loadJson, saveJson } from './localStore';
import { completeTodayQuest } from './todayQuests';

const CHECK_INS_KEY = 'checkIns';

// Oldest first. Sprint 1 check-ins get their fixed id (see withId).
export function loadCheckIns(): CheckIn[] {
  return (loadJson<CheckIn[]>(CHECK_INS_KEY) ?? []).map(withId);
}

// Replaces the whole list, e.g. with an account's check-ins after sign-in.
export function saveCheckIns(checkIns: CheckIn[]): boolean {
  return saveJson(CHECK_INS_KEY, checkIns);
}

// Saves a check-in for one of today's quests and returns the updated data.
// If this quest already has a check-in today, for example from a double tap,
// that one is returned and nothing new is saved (FR-3.2). The saved list is
// read again here, because `today` may be from before the first tap.
export function submitCheckIn(
  today: TodayState,
  questId: string,
  form: CheckInForm,
  now = new Date(),
): { today: TodayState; checkIn: CheckIn } {
  const saved = loadCheckIns();
  const existing = existingCheckIn(saved, questId, today.day);
  if (existing) {
    return { today: completeTodayQuest(today, questId), checkIn: existing };
  }

  const quest = findQuest(questId);
  const daily = today.quests.find((item) => item.questId === questId);
  if (!daily) {
    throw new Error(`Quest ${questId} is not one of today's quests`);
  }

  const checkIn: CheckIn = {
    id: createRandomId(),
    questId,
    kind: daily.kind,
    day: today.day,
    createdAt: now.toISOString(),
    reaction: form.reaction,
    note: cleanNote(form.note),
    attribute: quest.attribute,
  };
  saveJson(CHECK_INS_KEY, [...saved, checkIn]);
  const nextToday = completeTodayQuest(today, questId);

  return { today: nextToday, checkIn };
}

// Saves the AI quote and response on a stored check-in, so they are not
// asked for again. Returns the updated list, oldest first.
export function saveReply(checkInId: string, reply: { quote: Bilingual; response: Bilingual }): CheckIn[] {
  const checkIns = loadCheckIns().map((checkIn) =>
    checkIn.id === checkInId ? { ...checkIn, quote: reply.quote, response: reply.response } : checkIn,
  );
  saveJson(CHECK_INS_KEY, checkIns);
  return checkIns;
}
