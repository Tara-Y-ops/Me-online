-- Sprint 2: every Monday, write new AI quests for each player who checked in
-- during the week that just ended (PRD v2 FR-12.4, FR-12.5).
--
-- Before running this file the first time, store the function's secret in
-- Vault once, in the SQL Editor (paste the value of WRITE_QUESTS_SECRET in
-- place of ...):
--   select vault.create_secret('...', 'write_quests_secret');
--
-- How it works: pg_cron runs request_weekly_quests() at 4:00, 5:00, 6:00
-- and 7:00 China time on Mondays (20:00-23:00 UTC on Sundays). Each run
-- calls write-quests once per player through pg_net. A player whose quests
-- are already written is skipped by the function, so the later runs only
-- retry the ones that failed.

create extension if not exists pg_cron;
create extension if not exists pg_net;

-- Safe to run this file again: the function and the schedule are replaced.
drop function if exists public.request_weekly_quests();
drop function if exists public.request_weekly_quests(date);

-- for_week: the Monday to write quests for. Left out, it is the game week
-- that starts now; given, it runs for that week, e.g. to test or catch up:
--   select public.request_weekly_quests('2026-12-14');
create function public.request_weekly_quests(for_week date default null)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  -- The game week that starts now: Monday 4:00 a.m. China time is Sunday
  -- 20:00 UTC, so 4 hours after it the UTC date is already that Monday.
  new_week date := coalesce(
    for_week,
    date_trunc('week', (now() at time zone 'Asia/Shanghai') - interval '4 hours')::date
  );
  -- Trimmed, in case a line break was pasted with the secret.
  job_secret text := (
    select btrim(decrypted_secret, E' \n\r\t') from vault.decrypted_secrets where name = 'write_quests_secret'
  );
  player uuid;
  requested integer := 0;
begin
  -- Players with a check-in in the week that just ended (by game day).
  for player in
    select distinct user_id from public.check_ins
    where day >= new_week - 7 and day < new_week
  loop
    perform net.http_post(
      url := 'https://dienkvzbsqufatgefrcw.supabase.co/functions/v1/write-quests',
      headers := jsonb_build_object('Content-Type', 'application/json', 'x-job-secret', job_secret),
      body := jsonb_build_object('userId', player, 'week', new_week),
      timeout_milliseconds := 150000
    );
    requested := requested + 1;
  end loop;
  return requested;
end;
$$;

-- Only the scheduler runs it, not players.
revoke all on function public.request_weekly_quests(date) from public, anon, authenticated;

select cron.schedule(
  'weekly-ai-quests',
  '0 20-23 * * 0', -- Sundays 20:00-23:00 UTC = Mondays 4:00-7:00 China time
  $$select public.request_weekly_quests()$$
);
