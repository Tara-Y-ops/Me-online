// Supabase Edge Function: the quote and response for one check-in
// (PRD v2 FR-3.3, FR-3.4, FR-8.2, FR-11), each written in Chinese and
// English so the app can show the player's current language. See docs/ai.md.
//
// For each call:
// 1. Only a signed-in app user may call (every phone has an anonymous user).
// 2. If this check-in already has a reply, it is returned as saved, so a
//    retry never generates or pays twice.
// 3. A player gets at most DAILY_LIMIT new replies in 24 hours, so a bug
//    cannot run up a large bill.
// 4. Qwen writes the reply, avoiding the player's recent quotes, and it is
//    saved in check_in_replies before it is returned. A player who leaves
//    the app still gets it later.
// The API key is the DASHSCOPE_API_KEY secret and never reaches the phone.

import { recentQuotes, repliesInLastDay, savedReply, saveReply, signedInUserId, type Reply } from './db.ts';
import { buildMessages, type CheckInInput } from './prompt.ts';

// Model Studio's mainland China (Beijing) endpoint. A key only works on the
// site it was made on.
const QWEN_URL = 'https://dashscope.aliyuncs.com/compatible-mode/v1/chat/completions';
const MODEL = Deno.env.get('QWEN_TEXT_MODEL') ?? 'qwen-plus';

// Normal play is at most 3 check-ins a day; this leaves room for a few more.
const DAILY_LIMIT = 6;
// How many of the player's latest quotes the AI is told to avoid.
const RECENT_QUOTES = 20;

// The app runs on another domain, so the browser needs these headers.
const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

Deno.serve(async (request) => {
  if (request.method === 'OPTIONS') {
    return new Response('ok', { headers: CORS });
  }
  const userId = await signedInUserId(request);
  if (!userId) {
    return json({ error: 'Sign-in required' }, 401);
  }

  const body = await request.json().catch(() => null);
  const checkInId = typeof body?.checkInId === 'string' ? body.checkInId.slice(0, 80) : '';
  const input = readInput(body);
  if (!checkInId || !input) {
    return json({ error: 'Invalid check-in' }, 400);
  }

  try {
    const saved = await savedReply(userId, checkInId);
    if (saved) {
      return json(saved);
    }
    if ((await repliesInLastDay(userId)) >= DAILY_LIMIT) {
      return json({ error: 'Daily limit reached' }, 429);
    }

    const reply = await writeReply({ ...input, recentQuotes: await recentQuotes(userId, RECENT_QUOTES) });
    if ('error' in reply) {
      return json(reply, 502);
    }
    await saveReply({ user_id: userId, check_in_id: checkInId, ...reply, model: MODEL });
    // If another request for this check-in saved first, its reply is the
    // one kept, so return that one: every caller sees the same reply.
    return json((await savedReply(userId, checkInId)) ?? reply);
  } catch (error) {
    return json({ error: String(error) }, 500);
  }
});

// Asks Qwen for the quote and response in both languages. On failure,
// returns Model Studio's error message, which never contains the API key.
async function writeReply(input: CheckInInput): Promise<Reply | { error: string }> {
  const apiKey = Deno.env.get('DASHSCOPE_API_KEY')?.trim(); // In case a space was pasted with it
  if (!apiKey) {
    return { error: 'DASHSCOPE_API_KEY is not set' };
  }
  const reply = await fetch(QWEN_URL, {
    method: 'POST',
    headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: MODEL,
      messages: buildMessages(input),
      response_format: { type: 'json_object' },
      temperature: 0.9, // Some variety, so quotes rarely repeat
    }),
  });
  if (!reply.ok) {
    return { error: `Model request failed: ${reply.status} ${(await reply.text()).slice(0, 300)}` };
  }
  const data = await reply.json();
  const content = JSON.parse(data.choices?.[0]?.message?.content ?? '{}');
  const parts = ['quote_zh', 'quote_en', 'response_zh', 'response_en'] as const;
  if (!parts.every((part) => typeof content[part] === 'string' && content[part].trim())) {
    return { error: 'Model gave an unexpected answer' };
  }
  return {
    quote_zh: content.quote_zh.trim(),
    quote_en: content.quote_en.trim(),
    response_zh: content.response_zh.trim(),
    response_en: content.response_en.trim(),
  };
}

// Checks the request body and keeps only what the prompt needs. Recent
// quotes come from the database, not the phone.
function readInput(body: unknown): Omit<CheckInInput, 'recentQuotes'> | null {
  const b = body as Partial<CheckInInput> | null;
  if (
    !b ||
    typeof b.questTitle?.zh !== 'string' ||
    typeof b.questTitle?.en !== 'string' ||
    !['liked', 'okay', 'disliked'].includes(b.reaction as string) ||
    !['zh', 'en'].includes(b.language as string)
  ) {
    return null;
  }
  return {
    questTitle: { zh: b.questTitle.zh.slice(0, 100), en: b.questTitle.en.slice(0, 100) },
    reaction: b.reaction!,
    note: typeof b.note === 'string' ? b.note.slice(0, 200) : '',
    language: b.language!,
  };
}

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...CORS, 'Content-Type': 'application/json' },
  });
}
