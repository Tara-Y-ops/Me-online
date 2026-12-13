-- Sprint 2: the AI quote and response for each check-in (PRD v2 FR-3.3,
-- FR-3.4). One row per check-in, written only by the check-in-reply Edge
-- Function (with the service role key), so players cannot change them.

create table public.check_in_replies (
  user_id uuid not null references auth.users (id) on delete cascade,
  check_in_id text not null, -- check_ins.client_id
  quote text not null, -- An original line by the AI, not attributed to anyone
  response text not null, -- One or two sentences about this check-in
  language text not null check (language in ('zh', 'en')), -- Written in this language (FR-8.2)
  model text not null, -- Which model wrote it, for the research
  created_at timestamptz not null default now(),
  -- One reply per check-in; asking again returns the saved one.
  primary key (user_id, check_in_id)
);

-- Players can read their own replies, e.g. when signing in on a new phone.
-- There is no insert, update, or delete for players.
grant select on public.check_in_replies to authenticated;

alter table public.check_in_replies enable row level security;

create policy "Players read their own replies" on public.check_in_replies
  for select to authenticated using (user_id = (select auth.uid()));
