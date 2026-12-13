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
