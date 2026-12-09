// Picks the day's three quests and the replacement when a quest is swapped.
// See PRD FR-2.1 to FR-2.3.
//
// - A stretch quest is on the pole opposite the player's current side.
//   A home quest is on the player's side.
// - Comfort players get 1 stretch quest a day, Explore players get 2.
// - Stretch quests come from the focus attributes first. When those are used
//   up, they come from the other attributes' opposite poles.
// - A neutral attribute has no opposite side: both poles count as home, and
//   if it is a focus attribute, either pole can also be a stretch quest.
// - The three quests cover at least two attributes.
// - Quests shown in the last 7 game days are not repeated (see recentQuestIds).
//   If no stretch quest is left, a home quest is given instead, both in the
//   draw and in a swap (see pickSlot).
// - A swap keeps the kind: stretch replaces stretch, home replaces home.

import type { AttributeId, Side } from './attributes';
import { addDays } from './chinaTime';
import { findQuest, allQuests, type Quest } from './quests';
import type { QuestStyle } from './types';

export const QUESTS_PER_DAY = 3;

const STRETCH_PER_DAY: Record<QuestStyle, number> = { comfort: 1, explore: 2 };

export type QuestKind = 'stretch' | 'home';

// One of the day's quests, as saved for the day.
export interface DailyQuest {
  questId: string;
  kind: QuestKind;
}

// What the picker needs to know about the player.
export interface PickContext {
  sides: Record<AttributeId, Side>;
  questStyle: QuestStyle;
  focusAttributes: AttributeId[];
  usedQuestIds: string[]; // Shown in the last 7 game days, from recentQuestIds
}

// A quest that was shown on the Today board, and the game day it was shown.
// Swapped-out quests count too.
export interface ShownQuest {
  questId: string;
  day: string;
}

// How many game days a shown quest is kept out, counting the day it was shown.
// A quest shown on a Monday can come back the next Monday (PRD v2 FR-2.3).
export const REPEAT_WINDOW_DAYS = 7;

// The quests shown on `day` or the 6 game days before it.
export function recentQuestIds(shown: ShownQuest[], day: string): string[] {
  const firstDay = addDays(day, -(REPEAT_WINDOW_DAYS - 1));
  // Days are "YYYY-MM-DD", so comparing the strings compares the dates.
  return shown.filter((item) => item.day >= firstDay && item.day <= day).map((item) => item.questId);
}

// Returns a random number from 0 (inclusive) to 1 (exclusive), like Math.random.
// Tests pass their own so results are predictable.
type Random = () => number;

// Picks the day's quests: stretch quests first, then home quests.
export function pickDailyQuests(context: PickContext, random: Random = Math.random): DailyQuest[] {
  const daily: DailyQuest[] = [];
  const stretchCount = STRETCH_PER_DAY[context.questStyle];

  while (daily.length < QUESTS_PER_DAY) {
    const kind: QuestKind = daily.length < stretchCount ? 'stretch' : 'home';
    const chosen = daily.map((item) => findQuest(item.questId));
    // On the last slot, make sure the day covers at least two attributes.
    const isLastSlot = daily.length === QUESTS_PER_DAY - 1;
    const avoid = isLastSlot ? sharedAttribute(chosen) : undefined;
    daily.push(pickSlot(kind, chosen, context, avoid, random));
  }
  return daily;
}

// Picks a replacement for the quest at `index`, of the same kind (or home, if
// no stretch quest is left). The day keeps covering at least two attributes.
export function swapQuest(
  daily: DailyQuest[],
  index: number,
  context: PickContext,
  random: Random = Math.random,
): DailyQuest {
  const { kind } = daily[index];
  // Today's quests, including the one being swapped out, are never picked again.
  const today = daily.map((item) => findQuest(item.questId));
  const others = today.filter((_, i) => i !== index);
  return pickSlot(kind, today, context, sharedAttribute(others), random);
}

// Picks one quest of the given kind. If every stretch quest was shown in the
// last 7 days, it picks a home quest instead, so nothing repeats. This only
// happens when two or more attributes are exactly 50, since their quests all
// count as home.
function pickSlot(
  kind: QuestKind,
  today: Quest[],
  context: PickContext,
  avoid: AttributeId | undefined,
  random: Random,
): DailyQuest {
  const quest = chooseQuest(poolsFor(kind, context), today, context, avoid, random);
  if (quest) {
    return { questId: quest.id, kind };
  }
  const home = kind === 'stretch' ? chooseQuest(poolsFor('home', context), today, context, avoid, random) : undefined;
  // Never happens: there are always enough home quests (tested).
  if (!home) {
    throw new Error('No quest available');
  }
  return { questId: home.id, kind: 'home' };
}

// Candidate lists for a kind of quest, in order of preference.
function poolsFor(kind: QuestKind, context: PickContext): Quest[][] {
  const { sides, focusAttributes } = context;
  const isNeutral = (q: Quest) => sides[q.attribute] === 'neutral';
  const isOpposite = (q: Quest) => !isNeutral(q) && q.pole !== sides[q.attribute];
  const isFocus = (q: Quest) => focusAttributes.includes(q.attribute);

  if (kind === 'home') {
    return [allQuests().filter((q) => isNeutral(q) || q.pole === sides[q.attribute])];
  }
  return [
    // Focus attributes: the opposite pole, or either pole if neutral.
    allQuests().filter((q) => isFocus(q) && (isNeutral(q) || isOpposite(q))),
    // Fallback: the opposite pole of the other attributes.
    allQuests().filter((q) => !isFocus(q) && isOpposite(q)),
  ];
}

// Picks one quest at random that is not picked today and not shown in the
// last 7 days, trying in this order:
// 1. Not of the attribute to avoid.
// 2. Any attribute.
// Within each step, earlier pools are preferred. Returns undefined if no
// quest is left.
function chooseQuest(
  pools: Quest[][],
  today: Quest[],
  context: PickContext,
  avoid: AttributeId | undefined,
  random: Random,
): Quest | undefined {
  const todayIds = new Set(today.map((q) => q.id));
  const usedIds = new Set(context.usedQuestIds);
  const isFresh = (q: Quest) => !todayIds.has(q.id) && !usedIds.has(q.id);

  const steps = [(q: Quest) => isFresh(q) && q.attribute !== avoid, isFresh];
  for (const step of steps) {
    for (const pool of pools) {
      const candidates = pool.filter(step);
      if (candidates.length > 0) {
        return candidates[Math.floor(random() * candidates.length)];
      }
    }
  }
  return undefined;
}

// The attribute all given quests share, or undefined if they differ (or none).
function sharedAttribute(quests: Quest[]): AttributeId | undefined {
  const attributes = new Set(quests.map((q) => q.attribute));
  return attributes.size === 1 ? quests[0].attribute : undefined;
}
