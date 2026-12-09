-- Run after deploying both functions and storing two Vault secrets:
-- me_online_worker_url = https://PROJECT.supabase.co/functions/v1/v2-worker
-- me_online_worker_secret = same value as the WORKER_SECRET Edge secret.
-- No literal credentials belong in this file.
create extension if not exists pg_cron;
create extension if not exists pg_net;
select cron.schedule('me-online-v2-worker','* * * * *', $$
  select net.http_post(
    url := (select decrypted_secret from vault.decrypted_secrets where name='me_online_worker_url'),
    headers := jsonb_build_object('Content-Type','application/json','Authorization','Bearer ' ||
      (select decrypted_secret from vault.decrypted_secrets where name='me_online_worker_secret')),
    body := '{}'::jsonb,
    timeout_milliseconds := 10000
  );
$$);
-- The minute tick retries failures and late sync. enqueue_weekly_content
-- admits only finished weeks at China Monday 04:00; unique job keys make
-- ticks safe to repeat without re-generating a chapter or quest batch.
