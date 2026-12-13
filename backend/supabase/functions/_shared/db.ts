// Reads and writes tables through Supabase's REST API with the service role
// key that every Edge Function has. Row-level security does not apply to
// it, so only these functions can write AI content.

export const SUPABASE_URL = Deno.env.get('SUPABASE_URL') ?? '';
export const SERVICE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
export const DB_HEADERS = {
  apikey: SERVICE_KEY,
  Authorization: `Bearer ${SERVICE_KEY}`,
  'Content-Type': 'application/json',
};

// Rows of `table` that match a PostgREST query, e.g. "user_id=eq.1&select=id".
// deno-lint-ignore no-explicit-any
export async function select(table: string, query: string): Promise<any[]> {
  const response = await fetch(`${SUPABASE_URL}/rest/v1/${table}?${query}`, { headers: DB_HEADERS });
  if (!response.ok) {
    throw new Error(`Reading ${table} failed: ${response.status} ${await response.text()}`);
  }
  return response.json();
}

// Adds rows. A row that already exists (same `onConflict` columns) is left
// as it is, so a retry or a race never writes twice.
export async function insertNew(table: string, onConflict: string, rows: unknown): Promise<void> {
  const response = await fetch(`${SUPABASE_URL}/rest/v1/${table}?on_conflict=${onConflict}`, {
    method: 'POST',
    headers: { ...DB_HEADERS, Prefer: 'resolution=ignore-duplicates' },
    body: JSON.stringify(rows),
  });
  if (!response.ok) {
    throw new Error(`Saving to ${table} failed: ${response.status} ${await response.text()}`);
  }
}
