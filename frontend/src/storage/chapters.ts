// The player's weekly chapters, saved on the device so the Book opens at
// once and works offline. Downloaded on each sync (remote/chapters.ts).

import type { Chapter } from '../game/types';
import { loadJson, saveJson } from './localStore';

const CHAPTERS_KEY = 'chapters';

// Newest first.
export function loadChapters(): Chapter[] {
  return loadJson<Chapter[]>(CHAPTERS_KEY) ?? [];
}

export function saveChapters(chapters: Chapter[]): boolean {
  return saveJson(CHAPTERS_KEY, chapters);
}

// Marks a chapter as read on the device, so the dot clears at once.
export function markReadOnDevice(week: string, now = new Date()): Chapter[] {
  const chapters = loadChapters().map((chapter) =>
    chapter.week === week && !chapter.readAt ? { ...chapter, readAt: now.toISOString() } : chapter,
  );
  saveChapters(chapters);
  return chapters;
}

const COLLAPSED_KEY = 'collapsedChapters';

// Weeks whose chapter the player collapsed to its title (FR-10.7). Only the
// view changes; the chapter and its check-ins stay.
export function loadCollapsed(): string[] {
  return loadJson<string[]>(COLLAPSED_KEY) ?? [];
}

export function setCollapsed(week: string, collapsed: boolean): string[] {
  const weeks = loadCollapsed().filter((w) => w !== week);
  const next = collapsed ? [...weeks, week] : weeks;
  saveJson(COLLAPSED_KEY, next);
  return next;
}
