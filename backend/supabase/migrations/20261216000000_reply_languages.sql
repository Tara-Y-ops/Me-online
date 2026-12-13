-- Sprint 2: every AI reply is written in both Chinese and English, and the
-- app shows the player's current language (PRD v2 FR-8.2, updated).
-- Rows written before this keep their one language; the app shows that one
-- in both languages.

alter table public.check_in_replies
  add column quote_zh text,
  add column quote_en text,
  add column response_zh text,
  add column response_en text;

-- Move each existing reply into the column of the language it was written in.
update public.check_in_replies set quote_zh = quote, response_zh = response where language = 'zh';
update public.check_in_replies set quote_en = quote, response_en = response where language = 'en';

alter table public.check_in_replies
  drop column quote,
  drop column response,
  drop column language;
