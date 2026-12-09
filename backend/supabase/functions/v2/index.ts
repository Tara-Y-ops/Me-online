declare const EdgeRuntime: { waitUntil(promise: Promise<unknown>): void };
import { createClient } from 'npm:@supabase/supabase-js@2.118.0';
import { checked, db, drain, rows } from '../_shared/worker.ts';
import { keyOf } from '../_shared/rules.ts';

const headers = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type', 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Content-Type': 'application/json' };
function json(body: unknown, status = 200) { return new Response(JSON.stringify(body), { status, headers }); }
Deno.serve(async request => {
  if (request.method === 'OPTIONS') return new Response('ok', { headers });
  if (request.method !== 'POST') return json({ error: 'Method not allowed' }, 405);
  const auth = request.headers.get('Authorization');
  if (!auth?.startsWith('Bearer ')) return json({ error: 'Unauthorized' }, 401);
  const client = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_ANON_KEY')!, { global: { headers: { Authorization: auth } }, auth: { persistSession: false } });
  const { data: { user }, error } = await client.auth.getUser(auth.slice(7));
  if (error || !user) return json({ error: 'Unauthorized' }, 401);
  try {
    const body = await request.json(); const admin = db();
    if (body.action === 'showcase') {
      if (!Array.isArray(body.slots) || body.slots.length !== 3 || body.slots.some((x: unknown) => x !== null && typeof x !== 'string')) return json({ error: 'Invalid slots' }, 400);
      const ids = body.slots.filter(Boolean);
      if (new Set(ids).size !== ids.length) return json({ error: 'Duplicate badge' }, 400);
      if (ids.length) {
        const own = await checked(admin.from('rewards').select('id').eq('user_id', user.id).in('id', ids));
        if (own?.length !== ids.length) return json({ error: 'Badge unavailable' }, 400);
      }
      await checked(admin.from('showcases').upsert({ user_id: user.id, slots: body.slots }));
      return json({ ok: true });
    }
    if (body.action === 'read') {
      if (typeof body.id !== 'string') return json({ error: 'Invalid chapter' }, 400);
      await checked(admin.from('chapters').update({ read_at: new Date().toISOString() }).eq('id', body.id).eq('user_id', user.id).eq('status', 'ready'));
      return json({ ok: true });
    }
    if (body.action !== 'collection') return json({ error: 'Unknown action' }, 400);
    const [rewards, chapters, quests, checkIns, showcase] = await Promise.all([
      rows(admin, 'rewards', user.id), rows(admin, 'chapters', user.id), rows(admin, 'personal_quests', user.id), rows(admin, 'check_ins', user.id),
      checked(admin.from('showcases').select('slots').eq('user_id', user.id).maybeSingle()),
    ]);
    const paths = rewards.map(r => r.image_path).filter(Boolean);
    const signed = paths.length ? await checked(admin.storage.from('badges').createSignedUrls(paths, 3600)) : [];
    const imageUrls = new Map((signed ?? []).map(s => [s.path, s.signedUrl]));
    // Only this authenticated user's queued work may be kicked from a client.
    EdgeRuntime.waitUntil(drain(user.id));
    return json({
      checkIns: checkIns.map(c => ({ questId: c.quest_id, kind: c.kind, day: c.day, createdAt: new Date(c.created_at).toISOString(), reaction: c.reaction, note: c.note, attribute: c.attribute })),
      rewards: rewards.map(r => ({ id: r.id, questId: r.quest_id, day: r.day, createdAt: r.created_at, language: r.language, response: r.response, name: r.name, description: r.description, status: r.status, imageUrl: imageUrls.get(r.image_path), imageExpiresAt: Date.now() + 3500000 })),
      chapters: chapters.map(c => ({ id: c.id, week: c.week, language: c.language, status: c.status, title: '', moment: '', connection: '', ideas: '', references: [], ...c.content, included: c.included, snapshot: c.snapshot, readAt: c.read_at })),
      quests: quests.map(q => q.content), showcase: showcase?.slots ?? [null, null, null], syncedKeys: checkIns.map(keyOf),
    });
  } catch {
    return json({ error: 'Could not complete request' }, 503);
  }
});
