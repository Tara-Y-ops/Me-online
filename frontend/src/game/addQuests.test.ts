// In its own file: addQuests changes the shared quest bank, and each test
// file gets a fresh copy of it.
import { describe, expect, it } from 'vitest';
import { addQuests, findQuest, QUESTS, type Quest } from './quests';
import { pickDailyQuests } from './questPicker';

const aiQuest: Quest = {
  id: 'ai-2026-12-14-socialEnergy-high-1',
  attribute: 'socialEnergy',
  pole: 'high',
  category: 'social',
  minutes: 15,
  title: { zh: '接龙一句话', en: 'One-Sentence Chain' },
  description: { zh: '和同学轮流各说半句。', en: 'Take turns with a classmate, half a sentence each.' },
  doneWhen: { zh: '完成五轮', en: 'Five rounds done' },
};

describe('addQuests', () => {
  it('adds AI quests to the bank once, so they can be found and drawn', () => {
    addQuests([aiQuest]);
    addQuests([aiQuest]); // A second download changes nothing
    expect(QUESTS).toHaveLength(61);
    expect(findQuest(aiQuest.id)).toBe(aiQuest);

    // With every other social-high quest already shown, the stretch quest
    // for an introvert focused on social energy has to be the AI one.
    const others = QUESTS.filter((q) => q.id !== aiQuest.id).map((q) => q.id);
    const [stretch] = pickDailyQuests({
      sides: { curiosity: 'high', discipline: 'low', socialEnergy: 'low', warmth: 'low', calm: 'low' },
      questStyle: 'comfort',
      focusAttributes: ['socialEnergy'],
      usedQuestIds: others.filter((id) => findQuest(id).attribute === 'socialEnergy' && findQuest(id).pole === 'high'),
    });
    expect(stretch.questId).toBe(aiQuest.id);
  });
});
