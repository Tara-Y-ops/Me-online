-- Sprint 2: every Monday, write last week's chapter and badge for each
-- player with at least 3 check-ins that week (PRD v2 FR-10.3, FR-6.1).
-- Same pattern and secret as the weekly quests job
-- (20261218000000_weekly_quests_job.sql). Safe to run again.
--
-- Runs at 4:00, 5:00, 6:00 and 7:00 China time on Mondays. Chapters already
-- written are skipped by the function, so later runs retry only failures,
-- including badge images that failed after their chapter was saved.

drop function if exists public.request_weekly_chapters(date);

-- for_week: the Monday of the finished week. Left out, it is the week that
-- just ended; given, e.g. to test or catch up:
--   select public.request_weekly_chapters('2026-12-07');
create function public.request_weekly_chapters(for_week date default null)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  finished_week date := coalesce(
    for_week,
    date_trunc('week', (now() at time zone 'Asia/Shanghai') - interval '4 hours')::date - 7
  );
  job_secret text := (
    select btrim(decrypted_secret, E' \n\r\t') from vault.decrypted_secrets where name = 'write_quests_secret'
  );
  player uuid;
  requested integer := 0;
begin
  for player in
    select user_id from public.check_ins
    where day >= finished_week and day < finished_week + 7
    group by user_id
    having count(*) >= 3
  loop
    perform net.http_post(
      url := 'https://dienkvzbsqufatgefrcw.supabase.co/functions/v1/write-chapter',
      headers := jsonb_build_object('Content-Type', 'application/json', 'x-job-secret', job_secret),
      body := jsonb_build_object('userId', player, 'week', finished_week),
      timeout_milliseconds := 300000
    );
    requested := requested + 1;
  end loop;
  return requested;
end;
$$;

revoke all on function public.request_weekly_chapters(date) from public, anon, authenticated;

select cron.schedule(
  'weekly-chapters',
  '0 20-23 * * 0', -- Sundays 20:00-23:00 UTC = Mondays 4:00-7:00 China time
  $$select public.request_weekly_chapters()$$
);
