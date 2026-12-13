-- Sprint 2: one submit makes exactly one check-in (PRD v2 FR-3.2).
-- Before running, check that no player has two check-ins for the same quest
-- on the same game day (see the query in docs/data-model.md); the second
-- constraint below fails if one does.

-- The id the phone gives each check-in. AI responses and badges link to it.
-- Null for rows uploaded in Sprint 1.
alter table public.check_ins add column client_id text;

alter table public.check_ins
  add constraint check_ins_client_id_unique unique (user_id, client_id);

-- At most one check-in per quest per game day for each player. Uploads use
-- this to skip a copy that is already on the server.
alter table public.check_ins
  add constraint check_ins_one_per_quest_per_day unique (user_id, day, quest_id);
