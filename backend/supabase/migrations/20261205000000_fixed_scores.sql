-- Sprint 2: check-ins no longer change scores (PRD v2 FR-1.4), so the app
-- stops writing the score-change columns and players.week_start.
-- The columns are kept, not dropped, so Sprint 1 test data stays readable.
-- New check-ins leave them null.
alter table public.check_ins
  alter column amount drop not null,
  alter column capped drop not null,
  alter column flipped drop not null;
