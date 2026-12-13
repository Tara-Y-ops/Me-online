// Supabase Edge Function: the quote and response for one check-in
// (PRD v2 FR-3.3, FR-3.4). See docs/ai.md.
//
// D1 trial: takes a check-in as JSON and returns {quote, response} from
// Qwen on Alibaba Cloud Model Studio (Bailian, mainland China site). The
// app does not call it yet; D2 adds streaming, saving, and a daily limit.
//
// Only signed-in app users can call it (every phone has an anonymous user).
// The function checks the caller's token itself, because the app's public
// key alone gets past the Supabase gateway. The API key is the
// DASHSCOPE_API_KEY secret in Supabase and never reaches the phone.

import { buildMessages, type CheckInInput } from './prompt.ts';

// The mainland China (Beijing) endpoint. A key only works on the site it
// was made on.
const QWEN_URL = 'https://dashscope.aliyuncs.com/compatible-mode/v1/chat/completions';
const MODEL = Deno.env.get('QWEN_TEXT_MODEL') ?? 'qwen-plus';

// The app runs on another domain, so the browser needs these headers.
const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

Deno.serve(async (request) => {
  if (request.method === 'OPTIONS') {
    return new Response('ok', { headers: CORS });
  }
  if (!(await isSignedInUser(request))) {
    return json({ error: 'Sign-in required' }, 401);
  }

  const input = readInput(await request.json().catch(() => null));
  if (!input) {
    return json({ error: 'Invalid check-in' }, 400);
  }

  // Trimmed, in case a space or line break was pasted with the key.
  const apiKey = Deno.env.get('DASHSCOPE_API_KEY')?.trim();
  if (!apiKey) {
    return json({ error: 'DASHSCOPE_API_KEY is not set' }, 500);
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
    // Model Studio explains the problem in the body, e.g. a wrong region or
    // a model that is not turned on. It never contains the API key.
    const detail = (await reply.text()).slice(0, 300);
    return json({ error: `Model request failed: ${reply.status}`, detail }, 502);
  }

  const data = await reply.json();
  const content = JSON.parse(data.choices?.[0]?.message?.content ?? '{}');
  if (typeof content.quote !== 'string' || typeof content.response !== 'string') {
    return json({ error: 'Model gave an unexpected answer' }, 502);
  }
  return json({ quote: content.quote, response: content.response, model: MODEL });
});

// Asks Supabase Auth whether the caller's token belongs to a real user.
// SUPABASE_URL and SUPABASE_ANON_KEY are set in every Edge Function.
async function isSignedInUser(request: Request): Promise<boolean> {
  const authorization = request.headers.get('Authorization');
  if (!authorization?.startsWith('Bearer ')) {
    return false;
  }
  const response = await fetch(`${Deno.env.get('SUPABASE_URL')}/auth/v1/user`, {
    headers: { Authorization: authorization, apikey: Deno.env.get('SUPABASE_ANON_KEY') ?? '' },
  });
  return response.ok;
}

// Checks the request body and keeps only what the prompt needs.
function readInput(body: unknown): CheckInInput | null {
  const b = body as Partial<CheckInInput> | null;
  if (
    !b ||
    typeof b.questTitle !== 'string' ||
    !['liked', 'okay', 'disliked'].includes(b.reaction as string) ||
    !['zh', 'en'].includes(b.language as string)
  ) {
    return null;
  }
  return {
    questTitle: b.questTitle.slice(0, 100),
    reaction: b.reaction!,
    note: typeof b.note === 'string' ? b.note.slice(0, 200) : '',
    language: b.language!,
    recentQuotes: Array.isArray(b.recentQuotes) ? b.recentQuotes.filter((q) => typeof q === 'string').slice(0, 20) : [],
  };
}

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...CORS, 'Content-Type': 'application/json' },
  });
}
