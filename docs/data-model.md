# Data Model

This page lists what Me Online stores, where, and who can see it. It covers Sprint 1 and the Sprint 2 data added so far.

## Where data lives

The app saves everything on the phone first, in the browser's localStorage. It then uploads a copy to Supabase for the research. Uploads run when the app opens, after the player saves something (name, quiz, setup, a check-in, or a language change), and when the phone comes back online. If an upload fails, the data stays on the phone and the next upload tries again (PRD NFR-3). The player sees nothing either way.

Each phone signs in to Supabase anonymously the first time the app opens. The player does not see this step. Each phone gets its own user in Supabase, and row-level security lets a player read and write only their own rows. The researcher sees all rows in the Supabase dashboard.

The tables are created by the files in [backend/supabase/migrations](../backend/supabase/migrations), run in order in the SQL Editor.

## Tables

### players

One row per player. It is updated whenever the player's data changes.

| Column | Type | What it holds |
| --- | --- | --- |
| `user_id` | uuid | Supabase user ID, the primary key |
| `anonymous_id` | text | The device ID saved in localStorage |
| `name` | text | Display name (FR-1.1) |
| `consented_at` | timestamptz | When the player agreed to join the test (NFR-1) |
| `cover`, `avatar` | text | The Profile look the player picked, as preset IDs such as `cover-2` and `avatar-5` (FR-5.1), or null if not picked yet |
| `quiz_answers` | jsonb | Sprint 1 only: BFI-2 item number → answer from 1 to 5, for the quiz and full test. No longer written; quiz answers are in `quiz_rounds` |
| `full_test_at` | timestamptz | Sprint 1 only: when the full 60-item test was finished, or null. No longer set |
| `showcase` | jsonb | The three Profile showcase slots, each a chapter's week (its badge) or null (FR-5.2) |
| `scores` | jsonb | Attribute → current score from 0 to 100, set only by the quiz |
| `sides` | jsonb | Attribute → `low`, `high`, or `neutral` |
| `week_start` | jsonb | Sprint 1 only: the scores at the start of the week, for the weekly limit. No longer written |
| `today` | jsonb | The game day, its three quests, whether the swap is used, and which quests are checked in (FR-2) |
| `self_check` | jsonb | Attribute → `yes`, `partly`, or `no` (FR-1.7) |
| `quest_style` | text | `comfort` or `explore` (FR-1.8) |
| `focus_attributes` | text[] | One or two attributes the player wants to explore |
| `language` | text | The interface language the phone is using, `zh` or `en` |
| `created_at`, `updated_at` | timestamptz | When the row was created and last changed |

### check_ins

One row per check-in. Rows are never changed after they are saved.

| Column | Type | What it holds |
| --- | --- | --- |
| `user_id` | uuid | Supabase user ID |
| `client_id` | text | The id the phone gave the check-in (FR-3.2). AI responses and badges link to it. Null for Sprint 1 rows |
| `quest_id` | text | Quest ID from `data/quests.json`, such as `soc-01` |
| `created_at` | timestamptz | Time on the phone when the check-in was saved |
| `kind` | text | `stretch` or `home` |
| `day` | date | Game day, which starts at 4:00 a.m. China time |
| `reaction` | text | `liked`, `okay`, or `disliked` (FR-3.2) |
| `note` | text | The player's note, or an empty string |
| `tags` | text[] | Sprint 1 only: up to three tags. Empty from Sprint 2, since tags were removed (FR-3.1) |
| `attribute` | text | The quest's attribute |
| `moved_toward`, `amount`, `capped`, `flipped` | | Sprint 1 only: how the check-in moved the score. Null from Sprint 2, since check-ins no longer change scores |
| `uploaded_at` | timestamptz | When the row reached Supabase |

The primary key is `user_id`, `created_at`, and `quest_id`. Two more rules keep check-ins from repeating (FR-3.2): `client_id` is unique for each player, and each player has at most one check-in per quest per game day. Uploads skip a check-in that is already on the server.

To check for repeats before adding that rule, run this in the SQL Editor; it should return no rows:

```sql
select user_id, day, quest_id, count(*) as copies
from public.check_ins
group by user_id, day, quest_id
having count(*) > 1;
```

### check_in_replies

The AI quote and response for each check-in (FR-3.3, FR-3.4). Only the `check-in-reply` Edge Function writes rows, so players can read but not change them. Asking again for the same check-in returns the saved row.

| Column | Type | What it holds |
| --- | --- | --- |
| `user_id` | uuid | Supabase user ID |
| `check_in_id` | text | The check-in's `client_id` |
| `quote_zh`, `quote_en` | text | An original line by the AI, not attributed to anyone, in Chinese and English (FR-8.2) |
| `response_zh`, `response_en` | text | One or two sentences about the check-in, in Chinese and English |
| `model` | text | The model that wrote it, such as `qwen-plus` |
| `created_at` | timestamptz | When it was written |

The primary key is `user_id` and `check_in_id`. Replies written before both languages were made have only one language filled in; the app shows it in either language.

### ai_quests

Quests written by AI for one player (FR-12), with the same fields as a hand-written quest in `data/quests.json`. Only the `write-quests` Edge Function adds rows; players read their own.

| Column | Type | What it holds |
| --- | --- | --- |
| `user_id` | uuid | Supabase user ID |
| `id` | text | Quest ID such as `ai-2026-12-21-curiosity-high-1` |
| `week` | date | The Monday of the week it was written for |
| `attribute`, `pole` | text | The attribute and pole it belongs to |
| `category` | text | `body`, `campus`, `creative`, `food`, `learning`, `social`, or `solo` |
| `minutes` | integer | Estimated minutes, 5 to 60 |
| `title_zh`, `title_en` | text | Title |
| `description_zh`, `description_en` | text | How to do it |
| `done_when_zh`, `done_when_en` | text | When it counts as done |
| `model` | text | The model that wrote it |
| `created_at` | timestamptz | When it was written |

The primary key is `user_id` and `id`.

### chapters

One weekly chapter and its badge per player per finished week with at least 3 check-ins (FR-10, FR-6.1), written by the `write-chapter` Edge Function. All AI text is in Chinese and English (`_zh`, `_en`). Players read their own and may only set `read_at`.

| Column | Type | What it holds |
| --- | --- | --- |
| `user_id` | uuid | Supabase user ID |
| `week` | date | The Monday the chapter's week started on |
| `check_in_count` | integer | Check-ins in that week when it was written |
| `title_*`, `moment_*`, `link_*`, `ideas_*` | text | The four parts (FR-10.4) |
| `moment_check_in_ids`, `link_check_in_ids` | text[] | The check-ins (`client_id`) the moment and link parts mention |
| `check_in_ids` | text[] | Every check-in the chapter was written from; that week's check-ins not in here synced later (FR-9.3). Null for the first chapters |
| `quiz_snapshot` | jsonb | The quiz result current when the week ended: form, finish time, scores (FR-10.6) |
| `badge_name_*`, `badge_description_*` | text | The badge's name and one-sentence description |
| `badge_image_prompt` | text | The prompt for the badge image, kept for retries |
| `badge_image_path` | text | The image in the private `badges` bucket (`<user_id>/<week>.png`), or null until made |
| `model` | text | The text model that wrote it |
| `read_at` | timestamptz | When the player first opened it; null shows the unread dot (FR-10.3) |
| `created_at` | timestamptz | When it was written |

The primary key is `user_id` and `week`, so a week never gets a second chapter. Badge images are in the Storage bucket `badges`, readable only by their player.

### quiz_rounds

One row per quiz round (FR-1.2, FR-1.3). The app uploads every round on each sync, so an unfinished round's row is updated as the player answers. The latest row with `completed_at` is the current result. Rounds left unfinished stay for the research.

| Column | Type | What it holds |
| --- | --- | --- |
| `user_id` | uuid | Supabase user ID |
| `started_at` | timestamptz | Time on the phone when the round started |
| `form` | text | `short` (15 items) or `full` (60 items) |
| `answers` | jsonb | BFI-2 item number → answer from 1 to 5 |
| `item_index` | integer | The item on screen, so an unfinished round can be resumed |
| `completed_at` | timestamptz | When the last item was answered, or null while unfinished |
| `scores` | jsonb | Attribute → score from 0 to 100, set when finished |
| `updated_at` | timestamptz | When the row was last uploaded |

The primary key is `user_id` and `started_at`. A Sprint 1 player's quiz and full test are turned into finished rounds on their phone and uploaded here.

## Accounts

Signing up adds an email and password to the phone's anonymous user, so its rows stay the same. Signing in on another phone downloads the `players` row, `check_ins` with their `check_in_replies`, and `quiz_rounds`, and writes them to that phone (FR-9.1). An unfinished round can be continued there. If it is still the same game day, the phone keeps that day's quests; otherwise it picks a new set. The phone keeps its own language, since the player picked it on the welcome screen just before signing in; the account's saved language is only for the research.

## Who can see what

- **Player.** Can read, add, and update their own `players` row and `quiz_rounds`, and read and add their own `check_ins`. Nobody can delete through the app.
- **Researcher.** Sees and exports every table from the Supabase dashboard.
- **Everyone else.** The publishable key in the app is public, but without a signed-in user it opens no rows.

## Deleting a tester's data

To delete a tester's data on request (NFR-4), find their user under Authentication > Users in the Supabase dashboard and delete it. Their `players` row, `check_ins`, `check_in_replies`, `quiz_rounds`, `ai_quests`, and `chapters` are deleted with it. Their badge images are not: delete the folder named after their user ID in Storage > `badges` too. To find the right user, ask the tester for their display name and look it up in `players`.

## Data on the phone

These localStorage keys all start with `me-online:`.

| Key | What it holds |
| --- | --- |
| `anonymousId` | The device ID |
| `profile` | Name and consent time |
| `look` | The picked cover and avatar preset IDs. Missing until the player picks; the app then shows the first presets |
| `quizProgress` | Sprint 1 only: 15-item quiz answers and position. No longer written |
| `fullTestProgress` | Sprint 1 only: full test answers and position. No longer written |
| `quizRounds` | Every quiz round, oldest first: 15 or 60 items, answers, position, start and finish times, and scores. Created from the Sprint 1 quiz data the first time it is read |
| `character` | Scores and sides, set from the current quiz result |
| `playerSetup` | Self-check answers, quest style, and focus attributes |
| `today` | Today's quests, swap, and finished quests |
| `shownQuests` | Every quest shown on Today, including swapped-out ones, with its game day. Quests from the last 7 days are not drawn again. (Sprint 1 used `shownQuestIds`, without days, which is now ignored.) |
| `aiQuests` | This player's AI-written quests, downloaded from `ai_quests` on each sync and added to the quest bank when the app opens |
| `chapters` | The player's weekly chapters and badges, newest first, downloaded on each sync; a chapter opened on this device keeps its read time until the server has it |
| `showcase` | The three showcase slots, each a chapter's week or null |
| `collapsedChapters` | Weeks whose chapter the player collapsed to its title (FR-10.7) |
| `checkIns` | Every check-in, oldest first |
| `language` | `zh` or `en`, the interface language |
| `syncState` | The Supabase user the uploads belong to, and how many check-ins have been uploaded |

Supabase also keeps the anonymous session in localStorage under its own key.
