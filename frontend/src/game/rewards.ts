import { addDays, gameWeekStart } from './chinaTime';
import type { Quest } from './quests';
import type { QuizRound } from './quizRounds';
import type { CheckIn, Language } from './types';

export type GenerationStatus = 'pending' | 'running' | 'ready' | 'retry';
export interface Reward {
  id: string;
  questId: string;
  day: string;
  createdAt: string;
  language: Language;
  response: string;
  name: string;
  description: string;
  imageUrl?: string;
  imageExpiresAt?: number;
  status: GenerationStatus;
}
export interface Chapter {
  id: string;
  week: string;
  status: GenerationStatus;
  language: Language;
  title: string;
  moment: string;
  connection: string;
  ideas: string;
  references: string[];
  included: string[];
  snapshot: Pick<QuizRound, 'form' | 'completedAt' | 'scores'> | null;
  readAt: string | null;
}
export interface Collection {
  checkIns?: CheckIn[];
  rewards: Reward[];
  chapters: Chapter[];
  quests: Quest[];
  showcase: (string | null)[];
  syncedKeys: string[];
}
export const emptyCollection = (): Collection => ({ rewards: [], chapters: [], quests: [], showcase: [null, null, null], syncedKeys: [] });
export const checkInKey = (c: Pick<CheckIn, 'createdAt' | 'questId'>) => `${new Date(c.createdAt).toISOString()}|${c.questId}`;
export function inWeek(checkIns: CheckIn[], week: string): CheckIn[] {
  return checkIns.filter(c => c.day >= week && c.day < addDays(week, 7));
}
export function weekEntries(checkIns: CheckIn[], chapters: Chapter[], now = new Date()) {
  const current = gameWeekStart(now);
  const weeks = new Set([current, ...chapters.map(c => c.week), ...checkIns.map(c => gameWeekStart(new Date(`${c.day}T04:00:00+08:00`)))]);
  return [...weeks].sort().reverse().map(week => ({
    week, current: week === current, count: inWeek(checkIns, week).length,
    chapter: chapters.find(c => c.week === week),
  }));
}
export function pendingReward(c: CheckIn, language: Language): Reward {
  return { id: `local:${c.day}:${c.questId}`, questId: c.questId, day: c.day, createdAt: c.createdAt,
    language, response: '', name: '', description: '', status: 'pending' };
}
export function mergeRewards(checkIns: CheckIn[], collection: Collection, language: Language): Reward[] {
  return checkIns.map(c => collection.rewards.find(r => r.questId === c.questId && r.day === c.day) ?? pendingReward(c, language))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}
export function placeBadge(slots: (string | null)[], badgeId: string | null, index: number): (string | null)[] {
  if (index < 0 || index > 2) throw new Error('Invalid showcase slot');
  return Array.from({ length: 3 }, (_, i) => i === index ? badgeId : slots[i] === badgeId && badgeId !== null ? null : slots[i] ?? null);
}
