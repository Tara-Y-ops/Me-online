// Small helpers for requests and responses, shared by every function.

export function json(body: unknown, status = 200, headers: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(body), { status, headers: { ...headers, 'Content-Type': 'application/json' } });
}

// The {userId, week} a weekly job sends, or null if the caller is not the
// job or the body is malformed. The job proves itself with the shared
// WRITE_QUESTS_SECRET (kept in Vault as write_quests_secret), so players
// cannot call these functions and run up the bill.
export async function readJobRequest(request: Request): Promise<{ userId: string; week: string } | Response> {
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
  return { userId, week };
}

// The day `count` days after a "YYYY-MM-DD" day (before, if negative).
export function addDays(day: string, count: number): string {
  return new Date(Date.parse(day) + count * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
}
