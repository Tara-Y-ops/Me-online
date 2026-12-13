-- Sprint 2: chapters for every finished week that needs one, not only the
-- week that just ended (PRD v2 FR-10.3, FR-9.3, FR-11.1). Safe to run again.
--
-- Every hour, request_weekly_chapters() finds each player's finished weeks
-- that have at least 3 check-ins but no chapter yet, or a chapter whose badge
-- image is missing, and calls write-chapter for them. So:
-- - past weeks get their chapter (catch-up);
-- - a week brought to 3 check-ins by a late sync gets its chapter within an
--   hour (FR-9.3);
-- - failed chapters and images keep being retried (FR-11.1).
-- A week never gets a second chapter: the function skips existing ones.

-- The check-ins a chapter was written from, so the app can list check-ins
-- of that week that synced later (FR-9.3). Null for older chapters.
alter table public.chapters add column if not exists check_in_ids text[];

drop function if exists public.request_weekly_chapters(date);

create or replace function public.request_weekly_chapters()
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  -- The game week that is still running; only weeks before it are finished.
  this_week date := date_trunc('week', (now() at time zone 'Asia/Shanghai') - interval '4 hours')::date;
  job_secret text := (
    select btrim(decrypted_secret, E' \n\r\t') from vault.decrypted_secrets where name = 'write_quests_secret'
  );
  due record;
  requested integer := 0;
begin
  for due in
    select w.user_id, w.week
    from (
      -- Each player's finished weeks with at least 3 check-ins
      select c.user_id, date_trunc('week', c.day)::date as week
      from public.check_ins c
      where c.day < this_week
      group by 1, 2
      having count(*) >= 3
    ) w
    where not exists (
      select 1 from public.chapters ch
      where ch.user_id = w.user_id
        and ch.week = w.week
        and ch.badge_image_path is not null
    )
    order by w.week desc
    limit 30 -- At most 30 calls an hour; the rest wait for the next run
  loop
    perform net.http_post(
      url := 'https://dienkvzbsqufatgefrcw.supabase.co/functions/v1/write-chapter',
      headers := jsonb_build_object('Content-Type', 'application/json', 'x-job-secret', job_secret),
      body := jsonb_build_object('userId', due.user_id, 'week', due.week),
      timeout_milliseconds := 300000
    );
    requested := requested + 1;
  end loop;
  return requested;
end;
$$;

revoke all on function public.request_weekly_chapters() from public, anon, authenticated;

-- Replace the Monday-only schedule with an hourly one (at :10 past).
select cron.unschedule('weekly-chapters') where exists (select 1 from cron.job where jobname = 'weekly-chapters');
select cron.schedule('chapters-hourly', '10 * * * *', $$select public.request_weekly_chapters()$$);
