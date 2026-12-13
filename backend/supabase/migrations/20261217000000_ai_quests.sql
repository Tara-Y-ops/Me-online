-- Sprint 2: quests written by AI for each player (PRD v2 FR-12). Each row
-- has the same fields as a hand-written quest in data/quests.json, in
-- Chinese and English. Only the write-quests Edge Function adds rows.

create table public.ai_quests (
  user_id uuid not null references auth.users (id) on delete cascade,
  id text not null, -- e.g. 'ai-2026-12-21-curiosity-high-1'; unique per player
  week date not null, -- The Monday of the week it was written for
  attribute text not null
    check (attribute in ('curiosity', 'discipline', 'socialEnergy', 'warmth', 'calm')),
  pole text not null check (pole in ('low', 'high')),
  category text not null
    check (category in ('body', 'campus', 'creative', 'food', 'learning', 'social', 'solo')),
  minutes integer not null check (minutes between 5 and 60),
  title_zh text not null,
  title_en text not null,
  description_zh text not null, -- How to do it
  description_en text not null,
  done_when_zh text not null, -- When it counts as done
  done_when_en text not null,
  model text not null, -- Which model wrote it, for the research
  created_at timestamptz not null default now(),
  primary key (user_id, id)
);

-- Players read their own quests (the app downloads them in PR D5). The
-- function writes with the service role; new tables here grant nothing by
-- default, so both rights are given explicitly.
grant select on public.ai_quests to authenticated;
grant select, insert on public.ai_quests to service_role;

-- The function reads the player's recent check-ins to know what they did.
grant select on public.check_ins to service_role;

alter table public.ai_quests enable row level security;

create policy "Players read their own AI quests" on public.ai_quests
  for select to authenticated using (user_id = (select auth.uid()));
