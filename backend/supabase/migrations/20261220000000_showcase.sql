-- Sprint 2: the three showcase slots on Profile (PRD v2 FR-5.2, FR-9.1).
-- Each slot holds the week of a chapter whose badge is shown, or null.
alter table public.players add column showcase jsonb;
