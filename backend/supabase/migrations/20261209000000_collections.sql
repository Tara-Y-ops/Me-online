alter table public.players add column if not exists shown_quests jsonb not null default '[]';

-- V2: durable generated content. Apply after the existing migrations.
-- Do not silently discard old duplicate check-ins: resolve any duplicates
-- reported by this index before retrying this migration.
create unique index if not exists check_ins_daily_unique on public.check_ins(user_id, day, quest_id);

create table public.rewards (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users on delete cascade,
  quest_id text not null,
  day date not null,
  created_at timestamptz not null,
  language text not null check (language in ('zh','en')),
  response text not null default '',
  name text not null default '',
  description text not null default '',
  image_path text,
  status text not null default 'pending' check(status in ('pending','running','ready','retry')),
  unique(user_id,day,quest_id)
);
create table public.chapters (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users on delete cascade,
  week date not null,
  language text not null check(language in ('zh','en')),
  status text not null default 'pending' check(status in ('pending','running','ready','retry')),
  content jsonb not null default '{}',
  included jsonb not null default '[]',
  snapshot jsonb,
  read_at timestamptz,
  unique(user_id,week)
);
create table public.personal_quests (
  id text primary key,
  user_id uuid not null references auth.users on delete cascade,
  batch_week date not null,
  attribute text not null,
  pole text not null check(pole in ('low','high')),
  ordinal integer not null check(ordinal in (0,1)),
  content jsonb not null,
  unique(user_id,batch_week,attribute,pole,ordinal)
);
create table public.showcases (
  user_id uuid primary key references auth.users on delete cascade,
  slots jsonb not null default '[null,null,null]' check(jsonb_array_length(slots)=3)
);
create table public.generation_jobs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users on delete cascade,
  kind text not null check(kind in ('reward_text','reward_image','chapter','quests')),
  target text not null,
  status text not null default 'pending' check(status in ('pending','running','done')),
  attempts integer not null default 0,
  run_after timestamptz not null default now(),
  lease_until timestamptz,
  lease_token uuid,
  last_error text,
  unique(user_id,kind,target)
);
create index generation_due on public.generation_jobs(status,run_after);
create index personal_quests_owner on public.personal_quests(user_id);

alter table public.rewards enable row level security;
alter table public.chapters enable row level security;
alter table public.personal_quests enable row level security;
alter table public.showcases enable row level security;
alter table public.generation_jobs enable row level security;
grant all on public.rewards,public.chapters,public.personal_quests,public.showcases,public.generation_jobs to service_role;
grant select on public.rewards,public.chapters,public.personal_quests,public.showcases to authenticated;
create policy rewards_owner on public.rewards for select to authenticated using(user_id=auth.uid());
create policy chapters_owner on public.chapters for select to authenticated using(user_id=auth.uid());
create policy quests_owner on public.personal_quests for select to authenticated using(user_id=auth.uid());
create policy showcases_owner on public.showcases for select to authenticated using(user_id=auth.uid());
-- All generated writes and job access are service-role only.

create function public.enqueue_reward() returns trigger language plpgsql security definer set search_path=public as $$
declare rid uuid;
begin
  insert into rewards(user_id,quest_id,day,created_at,language)
  values(new.user_id,new.quest_id,new.day,new.created_at,coalesce((select language from players where user_id=new.user_id),'zh'))
  on conflict(user_id,day,quest_id) do nothing returning id into rid;
  if rid is not null then
    insert into generation_jobs(user_id,kind,target) values(new.user_id,'reward_text',rid::text) on conflict do nothing;
  end if;
  return new;
end $$;
create trigger check_in_reward after insert on public.check_ins for each row execute function public.enqueue_reward();

-- Populate missing rewards for pre-V2 records without duplicating future jobs.
insert into public.rewards(user_id,quest_id,day,created_at,language)
select c.user_id,c.quest_id,c.day,c.created_at,coalesce(p.language,'zh') from public.check_ins c join public.players p using(user_id)
on conflict do nothing;
insert into public.generation_jobs(user_id,kind,target)
select user_id,'reward_text',id::text from public.rewards on conflict do nothing;

create function public.enqueue_weekly_content() returns void language plpgsql security definer set search_path=public as $$
declare current_week date := date_trunc('week',now() at time zone 'Asia/Shanghai' - interval '4 hours')::date;
begin
  insert into chapters(user_id,week,language)
  select c.user_id,date_trunc('week',c.day::timestamp)::date,coalesce(p.language,'zh')
  from check_ins c join players p using(user_id)
  where c.day<current_week
  group by c.user_id,date_trunc('week',c.day::timestamp)::date,p.language having count(*)>=3
  on conflict do nothing;
  insert into generation_jobs(user_id,kind,target)
  select user_id,'chapter',id::text from chapters where status<>'ready' on conflict do nothing;
  -- First Monday means the next Monday after onboarding, not the current
  -- Monday for a player who joined later that same game week.
  insert into generation_jobs(user_id,kind,target)
  select p.user_id,'quests',current_week::text||':'||a||':'||pole
  from players p cross join unnest(array['curiosity','discipline','socialEnergy','warmth','calm']) a
  cross join unnest(array['low','high']) pole
  where p.created_at < (current_week::timestamp+interval '4 hours') at time zone 'Asia/Shanghai'
    and p.scores is not null
  on conflict do nothing;
end $$;

create function public.claim_generation_job(owner_id uuid default null) returns setof public.generation_jobs
language sql security definer set search_path=public as $$
  update generation_jobs set status='running',attempts=attempts+1,
    lease_until=now()+interval '5 minutes',lease_token=gen_random_uuid()
  where id=(select id from generation_jobs where (owner_id is null or user_id=owner_id)
    and ((status='pending' and run_after<=now()) or (status='running' and lease_until<now()))
    order by case kind when 'reward_text' then 0 when 'reward_image' then 1 else 2 end,run_after
    for update skip locked limit 1)
  returning *;
$$;
revoke all on function public.enqueue_reward() from public;
revoke all on function public.enqueue_weekly_content() from public;
revoke all on function public.claim_generation_job(uuid) from public;
grant execute on function public.enqueue_weekly_content() to service_role;
grant execute on function public.claim_generation_job(uuid) to service_role;

insert into storage.buckets(id,name,public) values('badges','badges',false) on conflict do nothing;
create policy badge_image_owner on storage.objects for select to authenticated
using(bucket_id='badges' and (storage.foldername(name))[1]=auth.uid()::text);
