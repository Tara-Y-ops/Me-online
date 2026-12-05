import { describe, expect, it } from 'vitest';
import { ATTRIBUTE_IDS, type AttributeId, type Side } from './attributes';
import { addDays } from './chinaTime';
import {
  pickDailyQuests,
  recentQuestIds,
  swapQuest,
  type DailyQuest,
  type PickContext,
  type ShownQuest,
} from './questPicker';
import { findQuest, QUESTS } from './quests';

// A player who leans low on everything except Curiosity.
const SIDES: Record<AttributeId, Side> = {
  curiosity: 'high',
  discipline: 'low',
  socialEnergy: 'low',
  warmth: 'low',
  calm: 'low',
};

const explorer: PickContext = {
  sides: SIDES,
  questStyle: 'explore',
  focusAttributes: ['socialEnergy'],
  usedQuestIds: [],
};

// Small seeded random number generator (mulberry32), so each test run
// sees the same "random" picks.
function seeded(seed: number): () => number {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Checks every rule that must hold for one day's quests.
function expectValidDay(daily: DailyQuest[], context: PickContext) {
  const quests = daily.map((item) => findQuest(item.questId));
  expect(new Set(daily.map((item) => item.questId)).size, 'no duplicates').toBe(3);
  expect(new Set(quests.map((q) => q.attribute)).size, 'two attributes').toBeGreaterThanOrEqual(2);
  for (const [i, item] of daily.entries()) {
    const quest = quests[i];
    const side = context.sides[quest.attribute];
    if (item.kind === 'home') {
      expect(side === 'neutral' || quest.pole === side, `${quest.id} is home`).toBe(true);
    } else if (side === 'neutral') {
      expect(context.focusAttributes, `${quest.id} neutral stretch`).toContain(quest.attribute);
    } else {
      expect(quest.pole, `${quest.id} is stretch`).not.toBe(side);
    }
  }
}

describe('pickDailyQuests', () => {
  it('gives Explore players 2 stretch quests and Comfort players 1', () => {
    const kinds = (context: PickContext) =>
      pickDailyQuests(context, seeded(1)).map((item) => item.kind);
    expect(kinds(explorer)).toEqual(['stretch', 'stretch', 'home']);
    expect(kinds({ ...explorer, questStyle: 'comfort' })).toEqual(['stretch', 'home', 'home']);
  });

  it('takes stretch quests from the focus attribute first', () => {
    const daily = pickDailyQuests(explorer, seeded(2));
    for (const item of daily.filter((i) => i.kind === 'stretch')) {
      const quest = findQuest(item.questId);
      expect(quest.attribute).toBe('socialEnergy');
      expect(quest.pole).toBe('high'); // The player leans low
    }
  });

  it('falls back to other attributes when the focus quests are used up', () => {
    const focusStretch = QUESTS.filter((q) => q.attribute === 'socialEnergy' && q.pole === 'high');
    const context = { ...explorer, usedQuestIds: focusStretch.map((q) => q.id) };
    const daily = pickDailyQuests(context, seeded(3));
    expectValidDay(daily, context);
    for (const item of daily.filter((i) => i.kind === 'stretch')) {
      expect(findQuest(item.questId).attribute).not.toBe('socialEnergy');
    }
  });

  it('treats both poles of a neutral attribute as home quests', () => {
    const context: PickContext = {
      sides: { curiosity: 'neutral', discipline: 'neutral', socialEnergy: 'neutral', warmth: 'neutral', calm: 'neutral' },
      questStyle: 'comfort',
      focusAttributes: ['warmth'],
      usedQuestIds: [],
    };
    for (let seed = 0; seed < 50; seed++) {
      const daily = pickDailyQuests(context, seeded(seed));
      expectValidDay(daily, context);
      // With every attribute neutral, stretch quests can only be from the focus attribute.
      expect(findQuest(daily[0].questId).attribute).toBe('warmth');
    }
  });

  it('follows every rule across many random days', () => {
    for (let seed = 0; seed < 200; seed++) {
      for (const questStyle of ['comfort', 'explore'] as const) {
        const context = { ...explorer, questStyle };
        expectValidDay(pickDailyQuests(context, seeded(seed)), context);
      }
    }
  });

  it('repeats no quest over a full test week, including one swap a day', () => {
    const random = seeded(7);
    const used: string[] = [];
    for (let day = 0; day < 7; day++) {
      const context = { ...explorer, usedQuestIds: [...used] };
      const daily = pickDailyQuests(context, random);
      const swapped = swapQuest(daily, 0, context, random);
      const shown = [...daily.map((item) => item.questId), swapped.questId];
      expect(shown.filter((id) => used.includes(id)), `day ${day + 1}`).toEqual([]);
      used.push(...shown);
    }
    expect(new Set(used).size).toBe(28);
  });

  it('gives home quests when every stretch quest was shown recently', () => {
    // Every quest on the side the player does not lean toward.
    const stretchIds = QUESTS.filter((q) => q.pole !== SIDES[q.attribute]).map((q) => q.id);
    const context = { ...explorer, usedQuestIds: stretchIds };
    const daily = pickDailyQuests(context, seeded(4));
    expectValidDay(daily, context);
    expect(daily.map((item) => item.kind)).toEqual(['home', 'home', 'home']);
  });

  // Every mix of low, high, and exactly 50 on the five attributes, for both
  // quest styles, over 30 days with one swap a day. Neither drawn nor
  // swapped-in quests repeat within 7 days.
  it('never repeats a quest within 7 days, for any player', () => {
    const options: Side[] = ['low', 'high', 'neutral'];
    for (let mix = 0; mix < 3 ** ATTRIBUTE_IDS.length; mix++) {
      const sides = {} as Record<AttributeId, Side>;
      ATTRIBUTE_IDS.forEach((attribute, i) => {
        sides[attribute] = options[Math.floor(mix / 3 ** i) % 3];
      });
      for (const questStyle of ['comfort', 'explore'] as const) {
        const random = seeded(mix);
        let shown: ShownQuest[] = [];
        let day = '2026-11-02';
        for (let n = 0; n < 30; n++, day = addDays(day, 1)) {
          const context: PickContext = {
            sides,
            questStyle,
            focusAttributes: ['socialEnergy'],
            usedQuestIds: recentQuestIds(shown, day),
          };
          const daily = pickDailyQuests(context, random);
          const drawn = daily.map((item) => item.questId);
          expect(drawn.filter((id) => context.usedQuestIds.includes(id)), `${mix} ${questStyle} ${day}`).toEqual([]);
          const swapped = swapQuest(daily, n % 3, context, random);
          expect(context.usedQuestIds, `${mix} ${questStyle} ${day} swap`).not.toContain(swapped.questId);
          shown = [...shown, ...[...drawn, swapped.questId].map((questId) => ({ questId, day }))];
        }
      }
    }
  });
});

describe('recentQuestIds', () => {
  const shown: ShownQuest[] = [
    { questId: 'cur-01', day: '2026-11-02' }, // Monday
    { questId: 'cur-02', day: '2026-11-03' },
    { questId: 'cur-03', day: '2026-11-08' }, // Sunday
  ];

  it('keeps out quests shown today and on the 6 days before', () => {
    expect(recentQuestIds(shown, '2026-11-08')).toEqual(['cur-01', 'cur-02', 'cur-03']);
  });

  it('lets a Monday quest come back the next Monday', () => {
    expect(recentQuestIds(shown, '2026-11-09')).toEqual(['cur-02', 'cur-03']);
  });
});

describe('swapQuest', () => {
  it('swaps a stretch quest for a home quest when every stretch quest was shown recently', () => {
    const daily = pickDailyQuests(explorer, seeded(5));
    const stretchIds = QUESTS.filter((q) => q.pole !== SIDES[q.attribute]).map((q) => q.id);
    const context = { ...explorer, usedQuestIds: stretchIds };
    const replacement = swapQuest(daily, 0, context, seeded(5));
    expect(daily[0].kind).toBe('stretch');
    expect(replacement.kind).toBe('home');
    expectValidDay(daily.map((item, i) => (i === 0 ? replacement : item)), context);
  });

  it('replaces a quest with a new one of the same kind', () => {
    for (let seed = 0; seed < 100; seed++) {
      const random = seeded(seed);
      const daily = pickDailyQuests(explorer, random);
      for (let index = 0; index < 3; index++) {
        const replacement = swapQuest(daily, index, explorer, random);
        expect(replacement.kind).toBe(daily[index].kind);
        expect(daily.map((item) => item.questId)).not.toContain(replacement.questId);
        const after = daily.map((item, i) => (i === index ? replacement : item));
        expectValidDay(after, explorer);
      }
    }
  });
});
