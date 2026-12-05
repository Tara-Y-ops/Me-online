-- Sprint 2: the player's Profile look, picked from presets (PRD v2 FR-5.1).
-- Each column holds a preset ID, e.g. 'cover-1' or 'avatar-3', or null if
-- the player has not picked one yet (the app then shows the first preset).
alter table public.players
  add column cover text,
  add column avatar text;
