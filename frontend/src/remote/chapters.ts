// Downloads the player's weekly chapters and badges, marks a chapter as read
// on the server, and gets a short-lived link to a badge image in the
// private "badges" bucket (PRD v2 FR-10, FR-6.1). Errors are ignored: the
// next sync tries again, and the app shows what it already has.

import type { AttributeId } from '../game/attributes';
import type { Chapter } from '../game/types';
import { loadChapters, saveChapters } from '../storage/chapters';
import { supabase } from './supabase';

interface ChapterRow {
  week: string;
  check_in_count: number;
  title_zh: string;
  title_en: string;
  moment_zh: string;
  moment_en: string;
  moment_check_in_ids: string[];
  link_zh: string;
  link_en: string;
  link_check_in_ids: string[];
  ideas_zh: string;
  ideas_en: string;
  check_in_ids: string[] | null;
  quiz_snapshot: { form: 'short' | 'full'; completed_at: string; scores: Record<AttributeId, number> } | null;
  badge_name_zh: string;
  badge_name_en: string;
  badge_description_zh: string;
  badge_description_en: string;
  badge_image_path: string | null;
  read_at: string | null;
}

export function chapterFromRow(row: ChapterRow): Chapter {
  return {
    week: row.week,
    checkInCount: row.check_in_count,
    title: { zh: row.title_zh, en: row.title_en },
    moment: { zh: row.moment_zh, en: row.moment_en },
    momentCheckInIds: row.moment_check_in_ids,
    link: { zh: row.link_zh, en: row.link_en },
    linkCheckInIds: row.link_check_in_ids,
    ideas: { zh: row.ideas_zh, en: row.ideas_en },
    checkInIds: row.check_in_ids ?? null,
    quizSnapshot: row.quiz_snapshot
      ? { form: row.quiz_snapshot.form, completedAt: row.quiz_snapshot.completed_at, scores: row.quiz_snapshot.scores }
      : null,
    badge: {
      name: { zh: row.badge_name_zh, en: row.badge_name_en },
      description: { zh: row.badge_description_zh, en: row.badge_description_en },
      imagePath: row.badge_image_path,
    },
    readAt: row.read_at,
  };
}

// Call only once signed in; row-level security returns this player's rows.
// A chapter read on this device before the server knew keeps its read time.
export async function downloadChapters(): Promise<void> {
  if (!supabase) {
    return;
  }
  const { data, error } = await supabase
    .from('chapters')
    .select('*')
    .order('week', { ascending: false })
    .returns<ChapterRow[]>();
  if (error || !data) {
    return;
  }
  const readHere = new Map(loadChapters().map((chapter) => [chapter.week, chapter.readAt]));
  saveChapters(
    data.map(chapterFromRow).map((chapter) => ({ ...chapter, readAt: chapter.readAt ?? readHere.get(chapter.week) ?? null })),
  );
}

// Records on the server that the player opened the chapter (FR-10.3).
export async function markChapterRead(week: string): Promise<void> {
  await supabase?.from('chapters').update({ read_at: new Date().toISOString() }).eq('week', week).is('read_at', null);
}

// A link to the badge image that works for an hour, or null.
export async function badgeImageUrl(path: string): Promise<string | null> {
  const { data } = (await supabase?.storage.from('badges').createSignedUrl(path, 3600)) ?? { data: null };
  return data?.signedUrl ?? null;
}
