// Reads and writes the check_in_replies table through Supabase's REST API,
// using the service role key that every Edge Function has. Players can only
// read this table, so only this function can add replies.

const URL = Deno.env.get('SUPABASE_URL');
const SERVICE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
const HEADERS = { apikey: SERVICE_KEY, Authorization: `Bearer ${SERVICE_KEY}`, 'Content-Type': 'application/json' };

// Each part in Chinese and English (FR-8.2). Replies saved before both
// languages were written have only one; the other is null.
export interface Reply {
  quote_zh: string | null;
  quote_en: string | null;
  response_zh: string | null;
  response_en: string | null;
}

// The user id behind the caller's sign-in token, or null if it is not a
// signed-in user. The app's public key alone gets past the Supabase gateway,
// so this check is what keeps strangers from using the AI.
export async function signedInUserId(request: Request): Promise<string | null> {
  const authorization = request.headers.get('Authorization');
  if (!authorization?.startsWith('Bearer ')) {
    return null;
  }
  const response = await fetch(`${URL}/auth/v1/user`, {
    headers: { Authorization: authorization, apikey: Deno.env.get('SUPABASE_ANON_KEY') ?? '' },
  });
  if (!response.ok) {
    return null;
  }
  const user = await response.json();
  return typeof user.id === 'string' ? user.id : null;
}

// The reply already saved for this check-in, if any.
export async function savedReply(userId: string, checkInId: string): Promise<Reply | null> {
  const rows = await select(
    `user_id=eq.${userId}&check_in_id=eq.${encodeURIComponent(checkInId)}&select=quote_zh,quote_en,response_zh,response_en`,
  );
  return rows[0] ?? null;
}

// How many replies this player got in the last 24 hours, for the daily limit.
export async function repliesInLastDay(userId: string): Promise<number> {
  const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
  const rows = await select(`user_id=eq.${userId}&created_at=gte.${since}&select=check_in_id`);
  return rows.length;
}

// The player's latest quotes in both languages, newest first, so the AI can
// avoid them.
export async function recentQuotes(userId: string, count: number): Promise<string[]> {
  const rows = await select(`user_id=eq.${userId}&select=quote_zh,quote_en&order=created_at.desc&limit=${count}`);
  return rows.flatMap((row: { quote_zh: string | null; quote_en: string | null }) =>
    [row.quote_zh, row.quote_en].filter((quote): quote is string => Boolean(quote)),
  );
}

// Saves a new reply. If two requests for the same check-in race, the first
// one wins and the second is ignored; the caller then reads the saved one.
export async function saveReply(row: Reply & { user_id: string; check_in_id: string; model: string }): Promise<void> {
  const response = await fetch(`${URL}/rest/v1/check_in_replies?on_conflict=user_id,check_in_id`, {
    method: 'POST',
    headers: { ...HEADERS, Prefer: 'resolution=ignore-duplicates' },
    body: JSON.stringify(row),
  });
  if (!response.ok) {
    throw new Error(`Saving the reply failed: ${response.status} ${await response.text()}`);
  }
}

async function select(query: string) {
  const response = await fetch(`${URL}/rest/v1/check_in_replies?${query}`, { headers: HEADERS });
  if (!response.ok) {
    throw new Error(`Reading replies failed: ${response.status} ${await response.text()}`);
  }
  return response.json();
}
