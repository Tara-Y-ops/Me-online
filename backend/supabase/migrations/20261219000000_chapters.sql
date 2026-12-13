-- Sprint 2: weekly chapters and their badges (PRD v2 FR-10, FR-6.1).
-- One row per player per finished week with at least 3 check-ins, written
-- by the write-chapter Edge Function. All AI text is in Chinese and English
-- (FR-8.2). The badge image is a file in the private "badges" bucket.

create table public.chapters (
  user_id uuid not null references auth.users (id) on delete cascade,
  week date not null, -- The Monday the chapter's week started on
  check_in_count integer not null, -- Check-ins in that week when it was written
  -- The four parts (FR-10.4)
  title_zh text not null,
  title_en text not null,
  moment_zh text not null, -- A moment worth keeping
  moment_en text not null,
  moment_check_in_ids text[] not null default '{}', -- check_ins.client_id it mentions
  link_zh text not null, -- Link to earlier weeks
  link_en text not null,
  link_check_in_ids text[] not null default '{}',
  ideas_zh text not null, -- Ideas for next week
  ideas_en text not null,
  quiz_snapshot jsonb, -- The current quiz result when the week ended (FR-10.6)
  -- The chapter's badge (FR-6.1)
  badge_name_zh text not null,
  badge_name_en text not null,
  badge_description_zh text not null,
  badge_description_en text not null,
  badge_image_prompt text not null, -- Kept so a failed image can be made again
  badge_image_path text, -- Path in the "badges" bucket; null until the image is made
  model text not null,
  read_at timestamptz, -- When the player first opened it; null shows the unread dot (FR-10.3)
  created_at timestamptz not null default now(),
  -- A week never gets a second chapter.
  primary key (user_id, week)
);

-- Players read their chapters and may only mark them as read.
grant select on public.chapters to authenticated;
grant update (read_at) on public.chapters to authenticated;
-- The function writes chapters and reads what a chapter is based on.
grant select, insert, update on public.chapters to service_role;
grant select on public.quiz_rounds to service_role;

alter table public.chapters enable row level security;

create policy "Players read their own chapters" on public.chapters
  for select to authenticated using (user_id = (select auth.uid()));
create policy "Players mark their own chapters as read" on public.chapters
  for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

-- Badge images: a private bucket, one folder per player (<user_id>/<week>.png).
insert into storage.buckets (id, name, public)
values ('badges', 'badges', false)
on conflict (id) do nothing;

create policy "Players read their own badge images" on storage.objects
  for select to authenticated
  using (bucket_id = 'badges' and (storage.foldername(name))[1] = (select auth.uid())::text);
