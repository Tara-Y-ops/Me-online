-- Sprint 2: one row per quiz round (PRD v2 FR-1.2, FR-1.3, FR-9.1).
-- Run once in the Supabase dashboard (SQL Editor > New query > Run).
-- See docs/data-model.md for what each column holds.
--
-- The app uploads every round on each sync, so an unfinished round's row is
-- updated as the player answers. players.quiz_answers and full_test_at are
-- kept for Sprint 1 data but are no longer written.

create table public.quiz_rounds (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  started_at timestamptz not null, -- Time on the device when the round started
  form text not null check (form in ('short', 'full')), -- 15 or 60 items
  answers jsonb not null default '{}', -- BFI-2 item number -> answer 1 to 5
  item_index integer not null default 0, -- Position on screen, for resuming
  completed_at timestamptz, -- null while unfinished
  scores jsonb, -- Attribute -> score 0 to 100, set when finished
  updated_at timestamptz not null default now(),
  primary key (user_id, started_at)
);

-- Same rules as the other tables: players read, add, and update only their
-- own rows. There is no delete; data is deleted by the researcher on request.
grant select, insert, update on public.quiz_rounds to authenticated;

alter table public.quiz_rounds enable row level security;

create policy "Players read their own quiz rounds" on public.quiz_rounds
  for select to authenticated using (user_id = (select auth.uid()));
create policy "Players add their own quiz rounds" on public.quiz_rounds
  for insert to authenticated with check (user_id = (select auth.uid()));
create policy "Players update their own quiz rounds" on public.quiz_rounds
  for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));
