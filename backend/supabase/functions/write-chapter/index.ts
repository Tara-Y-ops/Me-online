// Supabase Edge Function: writes one player's chapter for one finished week,
// with its badge (PRD v2 FR-10, FR-6.1). See docs/ai.md.
//
// Input: {userId, week}, where week is the Monday the finished week started.
// 1. Only the weekly job may call it: the request must carry the shared job
//    secret (WRITE_QUESTS_SECRET). Players cannot.
// 2. A week with fewer than 3 check-ins gets no chapter (FR-10.2).
// 3. If the chapter exists, it is never written again (FR-10.3). Only a
//    badge image that failed earlier is made again.
// 4. Qwen writes the four parts and the badge text in Chinese and English
//    from this week's check-ins and the four weeks before. Ids the AI
//    mentions are kept only if they are the player's (FR-10.4).
// 5. The chapter is saved first, with the quiz result current when the week
//    ended (FR-10.6). Then Wan draws the badge image, saved in the private
//    "badges" bucket. If the image fails, the next run tries again.

import QUEST_BANK from '../_shared/quests.json' with { type: 'json' };
import { buildMessages, type ChapterCheckIn } from './prompt.ts';

const DASHSCOPE = 'https://dashscope.aliyuncs.com';
const TEXT_MODEL = Deno.env.get('QWEN_TEXT_MODEL') ?? 'qwen-plus';
const IMAGE_MODEL = Deno.env.get('WAN_IMAGE_MODEL') ?? 'wanx2.1-t2i-turbo';
const SUPABASE_URL = Deno.env.get('SUPABASE_URL');
const SERVICE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
const DB_HEADERS = { apikey: SERVICE_KEY, Authorization: `Bearer ${SERVICE_KEY}`, 'Content-Type': 'application/json' };

const UNLOCK_CHECK_INS = 3;
const EARLIER_DAYS = 28; // How far back "earlier weeks" reach

const TEXT_FIELDS = [
  'title_zh', 'title_en', 'moment_zh', 'moment_en', 'link_zh', 'link_en', 'ideas_zh', 'ideas_en',
  'badge_name_zh', 'badge_name_en', 'badge_description_zh', 'badge_description_en', 'badge_image_prompt',
] as const;

Deno.serve(async (request) => {
  const secret = Deno.env.get('WRITE_QUESTS_SECRET');
  if (!secret || request.headers.get('x-job-secret') !== secret) {
    return json({ error: 'Not allowed' }, 401);
  }
  const body = await request.json().catch(() => null);
  const userId = typeof body?.userId === 'string' ? body.userId : '';
  const week = typeof body?.week === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(body.week) ? body.week : '';
  if (!userId || !week) {
    return json({ error: 'userId and week (YYYY-MM-DD) are required' }, 400);
  }
  const apiKey = Deno.env.get('DASHSCOPE_API_KEY')?.trim();
  if (!apiKey) {
    return json({ error: 'DASHSCOPE_API_KEY is not set' }, 500);
  }

  try {
    const [existing] = await select(
      'chapters',
      `user_id=eq.${userId}&week=eq.${week}&select=badge_image_path,badge_image_prompt`,
    );
    if (existing) {
      if (existing.badge_image_path) {
        return json({ skipped: 'already written' });
      }
      await makeBadgeImage(apiKey, userId, week, existing.badge_image_prompt);
      return json({ imageRetried: true });
    }

    const weekEnd = addDays(week, 7);
    const rows: {
      client_id: string | null;
      quest_id: string;
      day: string;
      created_at: string;
      reaction: ChapterCheckIn['reaction'];
      note: string;
    }[] =
      await select(
        'check_ins',
        `user_id=eq.${userId}&day=gte.${addDays(week, -EARLIER_DAYS)}&day=lt.${weekEnd}&select=client_id,quest_id,day,created_at,reaction,note&order=created_at`,
      );
    const titles = await questTitles(userId);
    const toCheckIn = (r: (typeof rows)[number]): ChapterCheckIn => ({
      // Sprint 1 rows have no client_id; this matches the app's fixed id for
      // them (withId in frontend/src/game/checkIn.ts).
      id: r.client_id ?? `sprint1-${r.quest_id}-${new Date(r.created_at).toISOString()}`,
      day: r.day,
      questTitle: titles.get(r.quest_id) ?? r.quest_id,
      reaction: r.reaction,
      note: r.note,
    });
    const thisWeek = rows.filter((r) => r.day >= week).map(toCheckIn);
    const earlier = rows.filter((r) => r.day < week).map(toCheckIn);
    if (thisWeek.length < UNLOCK_CHECK_INS) {
      return json({ skipped: `only ${thisWeek.length} check-ins` });
    }

    const chapter = await writeChapter(apiKey, thisWeek, earlier);
    if ('error' in chapter) {
      return json(chapter, 502);
    }
    const thisWeekIds = new Set(thisWeek.map((c) => c.id));
    const allIds = new Set([...thisWeekIds, ...earlier.map((c) => c.id)]);
    const { moment_check_in_ids, link_check_in_ids, ...text } = chapter;

    const saved = await fetch(`${SUPABASE_URL}/rest/v1/chapters?on_conflict=user_id,week`, {
      method: 'POST',
      headers: { ...DB_HEADERS, Prefer: 'resolution=ignore-duplicates' },
      body: JSON.stringify({
        user_id: userId,
        week,
        check_in_count: thisWeek.length,
        ...text,
        moment_check_in_ids: moment_check_in_ids.filter((id) => thisWeekIds.has(id)),
        link_check_in_ids: link_check_in_ids.filter((id) => allIds.has(id)),
        // Every check-in the chapter was written from, so check-ins of this
        // week that sync later can be listed apart (FR-9.3).
        check_in_ids: [...thisWeekIds],
        quiz_snapshot: await quizSnapshot(userId, weekEnd),
        model: TEXT_MODEL,
      }),
    });
    if (!saved.ok) {
      throw new Error(`Saving the chapter failed: ${saved.status} ${await saved.text()}`);
    }

    // The chapter is saved; a failed image is retried on the next run.
    try {
      await makeBadgeImage(apiKey, userId, week, text.badge_image_prompt);
    } catch (error) {
      return json({ written: true, imageError: String(error) });
    }
    return json({ written: true });
  } catch (error) {
    return json({ error: String(error) }, 500);
  }
});

// Asks Qwen for the chapter and badge text, and checks every field.
async function writeChapter(apiKey: string, thisWeek: ChapterCheckIn[], earlier: ChapterCheckIn[]) {
  const reply = await fetch(`${DASHSCOPE}/compatible-mode/v1/chat/completions`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: TEXT_MODEL,
      messages: buildMessages(thisWeek, earlier),
      response_format: { type: 'json_object' },
      temperature: 0.8,
    }),
  });
  if (!reply.ok) {
    return { error: `Model request failed: ${reply.status} ${(await reply.text()).slice(0, 300)}` };
  }
  const data = await reply.json();
  const c = JSON.parse(data.choices?.[0]?.message?.content ?? '{}');
  if (!TEXT_FIELDS.every((field) => typeof c[field] === 'string' && c[field].trim())) {
    return { error: 'Model gave an incomplete chapter' };
  }
  const ids = (value: unknown) => (Array.isArray(value) ? value.filter((id): id is string => typeof id === 'string') : []);
  return {
    ...(Object.fromEntries(TEXT_FIELDS.map((field) => [field, c[field].trim()])) as Record<(typeof TEXT_FIELDS)[number], string>),
    moment_check_in_ids: ids(c.moment_check_in_ids),
    link_check_in_ids: ids(c.link_check_in_ids),
  };
}

// Draws the badge with Wan (an async task: start it, then poll until done),
// saves the image in the "badges" bucket, and records its path.
async function makeBadgeImage(apiKey: string, userId: string, week: string, prompt: string): Promise<void> {
  const started = await fetch(`${DASHSCOPE}/api/v1/services/aigc/text2image/image-synthesis`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json', 'X-DashScope-Async': 'enable' },
    body: JSON.stringify({ model: IMAGE_MODEL, input: { prompt }, parameters: { size: '1024*1024', n: 1 } }),
  });
  if (!started.ok) {
    throw new Error(`Image request failed: ${started.status} ${(await started.text()).slice(0, 300)}`);
  }
  const taskId = (await started.json()).output?.task_id;

  let imageUrl = '';
  for (let i = 0; i < 30 && !imageUrl; i++) {
    await new Promise((resolve) => setTimeout(resolve, 3000));
    const task = await (await fetch(`${DASHSCOPE}/api/v1/tasks/${taskId}`, { headers: { Authorization: `Bearer ${apiKey}` } })).json();
    const status = task.output?.task_status;
    if (status === 'SUCCEEDED') {
      imageUrl = task.output.results?.[0]?.url ?? '';
    } else if (status === 'FAILED' || status === 'CANCELED') {
      throw new Error(`Image task ${status}: ${task.output?.message ?? ''}`);
    }
  }
  if (!imageUrl) {
    throw new Error('Image task did not finish in time');
  }

  // Wan's link expires after a day, so the image is copied into Storage.
  const image = await fetch(imageUrl);
  const path = `${userId}/${week}.png`;
  const uploaded = await fetch(`${SUPABASE_URL}/storage/v1/object/badges/${path}`, {
    method: 'POST',
    headers: { apikey: SERVICE_KEY, Authorization: `Bearer ${SERVICE_KEY}`, 'Content-Type': 'image/png', 'x-upsert': 'true' },
    body: await image.arrayBuffer(),
  });
  if (!uploaded.ok) {
    throw new Error(`Saving the image failed: ${uploaded.status} ${await uploaded.text()}`);
  }
  const updated = await fetch(`${SUPABASE_URL}/rest/v1/chapters?user_id=eq.${userId}&week=eq.${week}`, {
    method: 'PATCH',
    headers: DB_HEADERS,
    body: JSON.stringify({ badge_image_path: path }),
  });
  if (!updated.ok) {
    throw new Error(`Recording the image failed: ${updated.status} ${await updated.text()}`);
  }
}

// English titles of every quest the player could have done: hand-written
// ones and their AI-written ones.
async function questTitles(userId: string): Promise<Map<string, string>> {
  const titles = new Map(QUEST_BANK.map((q: { id: string; title: { en: string } }) => [q.id, q.title.en]));
  for (const q of await select('ai_quests', `user_id=eq.${userId}&select=id,title_en`)) {
    titles.set(q.id, q.title_en);
  }
  return titles;
}

// The latest quiz round finished before the week ended (FR-10.6), or null.
async function quizSnapshot(userId: string, weekEnd: string) {
  const [round] = await select(
    'quiz_rounds',
    `user_id=eq.${userId}&completed_at=lt.${weekEnd}T04:00:00%2B08:00&select=form,completed_at,scores&order=completed_at.desc&limit=1`,
  );
  return round ?? null;
}

async function select(table: string, query: string) {
  const response = await fetch(`${SUPABASE_URL}/rest/v1/${table}?${query}`, { headers: DB_HEADERS });
  if (!response.ok) {
    throw new Error(`Reading ${table} failed: ${response.status} ${await response.text()}`);
  }
  return response.json();
}

function addDays(day: string, count: number): string {
  return new Date(Date.parse(day) + count * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
}
