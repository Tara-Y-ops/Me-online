-- The check-in-reply Edge Function reads and writes check_in_replies with
-- the service role. New tables in this project grant nothing by default,
-- so the service role needs these rights explicitly. Players still only
-- read their own rows (see 20261215000000_check_in_replies.sql).
grant select, insert on public.check_in_replies to service_role;
