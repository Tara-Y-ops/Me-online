declare const EdgeRuntime: { waitUntil(promise: Promise<unknown>): void };
import { checked, db, drain } from '../_shared/worker.ts';

// Invoked by pg_cron. The secret is separate from user JWTs and is stored in
// Supabase Vault + Edge secrets. Never expose this endpoint credential to UI.
Deno.serve(async request => {
  const secret = Deno.env.get('WORKER_SECRET');
  if (request.method !== 'POST' || !secret || request.headers.get('Authorization') !== `Bearer ${secret}`) return new Response('Unauthorized', { status: 401 });
  await checked(db().rpc('enqueue_weekly_content'));
  EdgeRuntime.waitUntil(Promise.all([drain(), drain(), drain()]));
  return Response.json({ accepted: true });
});
