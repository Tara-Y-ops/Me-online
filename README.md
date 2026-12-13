# Me Online

Me Online is a mobile web app that turns everyday life into a role-playing game, so players can find out what they actually like by trying things for themselves. Each day it gives three small real-world quests. The player tries one, then checks in with Liked, Okay, or Disliked. A Big Five quiz sets five attributes on their character, which decide which quests stay in their comfort zone and which stretch them.

It is built for undergraduates in mainland China who have mostly followed paths set by school and parents, and who have had little chance to test what they enjoy. The attributes are game values, not a personality assessment.

**Live app:** https://me-online-three.vercel.app/

## Features

Sprint 1 built the core loop; Sprint 2 added AI and the weekly reward.

**Sprint 1**

- **Onboarding.** Welcome, consent, display name, and the 15-item BFI-2-XS quiz in Chinese.
- **Character.** Five attributes from 0 to 100, a self-check, and a choice of Comfort or Explore quest style with one or two focus attributes.
- **Today board.** A greeting and three quests a day that refresh at 4:00 a.m. China time. One swap a day from the quest detail page, and no repeats within 7 days.
- **Check-ins.** Liked, Okay, or Disliked, with an optional note of up to 200 characters. Check-ins never change scores; only the quiz does.
- **History.** Opened from the Book tab. Past check-ins, newest first, each with a read-only detail page.
- **Accounts.** Every phone starts as an anonymous player. Email sign-up keeps the data saved so far, and signing in on another phone restores it.
- **Cloud backup.** Data is saved on the phone first and uploaded to Supabase. Failed uploads retry quietly.

**Sprint 2**

- **AI reply to each check-in.** A quote and a short response, typed out word by word, written in Chinese and English so a language switch changes them at once. Recent quotes are not repeated; at most 6 replies a player a day.
- **AI quests.** Every Monday at 4:00 a.m. China time, players who checked in the week before get new quests written from their last two weeks of check-ins, mixed into the quest bank.
- **Book and weekly chapters.** This week's progress, and every finished week. A week with 3 or more check-ins gets an AI chapter (title, highlight, link to earlier weeks, ideas for next week) with a red dot until it is read. Check-ins that synced after the chapter was written are listed at its end, and a chapter can be collapsed.
- **Badges.** Each chapter comes with a badge drawn by an image model. Badges appear on the Profile badge wall; up to three can be shown in the showcase.
- **Quiz rounds.** Retake the quiz at any time, 15 or 60 items, and resume an unfinished round. Profile shows the latest result as two-way attribute bars.
- **Profile look.** A cover and an avatar picked from presets.
- **Settings.** Quest style and focus attributes, sign-in and sync, and the language.

## Documentation

| Document | What it covers |
| --- | --- |
| [PRD v2](docs/prd-v2.md) | Current goals, scope, and requirements (Sprint 2) |
| [PRD v1](docs/prd.md) | The Sprint 1 requirements, kept for reference |
| [User flows](docs/user-flows.md) | First-time player, daily play, and reflection, with flow diagrams |
| [Data model](docs/data-model.md) | Every table column and localStorage key, and who can see what |
| [AI](docs/ai.md) | Which AI models the app uses, why, the cost, and how to set them up |
| [Wireframes](docs/wireframes/sprint1) | One image per Sprint 1 screen |
| [Wireframes (Sprint 2)](docs/wireframes/sprint2) | Sprint 2 screens that differ from Sprint 1 |

## Database schema

```mermaid
%%{init: {'theme': 'neutral'}}%%
erDiagram
    USERS ||--|| players : "has"
    USERS ||--o{ check_ins : "makes"
    USERS ||--o{ quiz_rounds : "takes"
    USERS ||--o{ check_in_replies : "gets"
    USERS ||--o{ ai_quests : "gets"
    USERS ||--o{ chapters : "gets"
    check_ins ||--o| check_in_replies : "client_id = check_in_id"

    USERS["auth.users"] {
        uuid id PK
    }
    players {
        uuid user_id PK "FK auth.users"
        text anonymous_id
        text name
        timestamptz consented_at
        jsonb quiz_answers
        timestamptz full_test_at
        jsonb scores "current result"
        jsonb sides
        jsonb self_check
        text quest_style "comfort or explore"
        text_array focus_attributes
        jsonb week_start
        jsonb today "today's quests"
        text language
        text cover
        text avatar
        jsonb showcase "3 badge slots"
        timestamptz created_at
        timestamptz updated_at
    }
    check_ins {
        uuid user_id PK "FK auth.users"
        timestamptz created_at PK
        text quest_id PK
        text client_id UK "id made on the phone"
        date day "game day"
        text kind
        text reaction "liked, okay, disliked"
        text note
        text_array tags
        text attribute
        text moved_toward
        numeric amount
        bool capped
        bool flipped
        timestamptz uploaded_at
    }
    quiz_rounds {
        uuid user_id PK "FK auth.users"
        timestamptz started_at PK
        text form "short or full"
        jsonb answers
        int item_index
        timestamptz completed_at
        jsonb scores
        timestamptz updated_at
    }
    check_in_replies {
        uuid user_id PK "FK auth.users"
        text check_in_id PK
        text quote_zh
        text quote_en
        text response_zh
        text response_en
        text model
        timestamptz created_at
    }
    ai_quests {
        uuid user_id PK "FK auth.users"
        text id PK
        date week
        text attribute
        text pole
        text category
        int minutes
        text title_zh
        text title_en
        text description_zh
        text description_en
        text done_when_zh
        text done_when_en
        text model
        timestamptz created_at
    }
    chapters {
        uuid user_id PK "FK auth.users"
        date week PK "Monday"
        int check_in_count
        text_array check_in_ids
        text title_zh
        text title_en
        text moment_zh
        text moment_en
        text_array moment_check_in_ids
        text link_zh
        text link_en
        text_array link_check_in_ids
        text ideas_zh
        text ideas_en
        jsonb quiz_snapshot
        text badge_name_zh
        text badge_name_en
        text badge_description_zh
        text badge_description_en
        text badge_image_prompt
        text badge_image_path "badges bucket"
        text model
        timestamptz read_at
        timestamptz created_at
    }
```

Every table is keyed by the player (`user_id`), and a player's rows are deleted with their user. `text_array` is Postgres `text[]`.

| Table | One row per | Written by |
| --- | --- | --- |
| `auth.users` | Phone or account. Each phone gets an anonymous user the first time the app opens | Supabase Auth |
| `players` | Player: name, consent, current scores, quest style, today's quests, language, look, and showcase | The app |
| `check_ins` | Check-in. Never changed after it is saved | The app |
| `quiz_rounds` | Quiz round, finished or not, with its answers and scores | The app |
| `check_in_replies` | AI quote and response for one check-in, in Chinese and English | `check-in-reply` |
| `ai_quests` | AI-written quest, for one player and week | `write-quests` |
| `chapters` | Chapter and badge, for one player and finished week | `write-chapter` |

- Badge images are in the private `badges` storage bucket. The app shows them through short-lived links.
- Row-level security lets each player read only their own rows. The app writes only the player's own data; AI content is written only by the Edge Functions, with the service role key. Nobody can delete through the app.
- The tables, policies, and scheduled jobs are created by the SQL files in [backend/supabase/migrations](backend/supabase/migrations), run in order. Every column is listed in the [data model](docs/data-model.md).

## Data flow

```mermaid
%%{init: {'theme': 'neutral'}}%%
flowchart TB
    subgraph Phone
        UI[Screens] <--> LS[(localStorage)]
    end
    subgraph Supabase
        AUTH[Auth]
        DB[(Tables and badge images)]
        FN[Edge Functions]
        CRON[pg_cron jobs]
    end
    AI[Alibaba Model Studio<br/>Qwen text, Wan images]

    UI -->|1. First open: anonymous sign-in| AUTH
    LS -->|2. Upload player data and check-ins| DB
    UI -->|3. After a check-in: ask for a reply| FN
    CRON -->|4. Monday 4:00: quests<br/>hourly: chapters| FN
    FN <-->|Prompt and answer| AI
    FN -->|Save replies, quests,<br/>chapters, badge images| DB
    DB -->|5. Each sync: download AI content| LS
```

1. **Sign-in.** The first time the app opens, it signs in anonymously. Signing up later adds an email and password to the same user, so nothing is lost; signing in on another phone downloads the account's data.
2. **Local first, then upload.** Every change is saved to localStorage first, so the app works without a connection. A sync then uploads it. If the upload fails, the data stays on the phone and the next sync tries again.
3. **Check-in reply.** After a check-in, the app calls `check-in-reply` with the player's sign-in token. The function asks Qwen for a quote and a response in both languages, saves them, and returns them. A reply that could not be made then is filled in by a later sync.
4. **Weekly jobs.** `pg_cron` in the database calls `write-quests` every Monday at 4:00 China time for players who checked in the week before, and `write-chapter` every hour for each finished week with 3 or more check-ins that still has no chapter or badge image. The jobs prove themselves with a secret kept in Vault.
5. **Download.** Each sync downloads the player's AI quests and chapters to localStorage, and the screens update.

The AI API key is a Supabase secret: it never reaches the phone.

## Project structure

```
Me-online/
├── .github/
│   └── pull_request_template.md
├── backend/
│   └── supabase/
│       ├── functions/            Edge Functions (Deno), the only code that calls the AI
│       │   ├── check-in-reply/       Quote and response for one check-in
│       │   │   ├── index.ts              Request handling, daily limit, saving
│       │   │   ├── db.ts                 check_in_replies reads and writes
│       │   │   └── prompt.ts             The prompt
│       │   ├── write-quests/         One player's AI quests for a week (index.ts, prompt.ts)
│       │   ├── write-chapter/        One player's chapter and badge for a week (index.ts, prompt.ts)
│       │   └── _shared/              Used by several functions
│       │       ├── dashscope.ts          The Qwen call and the API key
│       │       ├── db.ts                 Table reads and writes with the service role key
│       │       ├── http.ts               Responses, the weekly job's request check, dates
│       │       └── quests.json           Copy of data/quests.json (functions only see this folder)
│       └── migrations/           SQL for tables, policies, and jobs, run in order
├── data/
│   └── quests.json               The hand-written quest bank, in Chinese and English
├── docs/
│   ├── prd-v2.md, prd.md         Requirements for Sprint 2 and Sprint 1
│   ├── user-flows.md             Player journeys with flow diagrams
│   ├── data-model.md             Every table column and localStorage key
│   ├── ai.md                     AI models, cost, setup, and deployment
│   └── wireframes/               Sprint 1 and Sprint 2 screens
└── frontend/                     Web app (React + TypeScript + Vite)
    └── src/
        ├── game/                 Game rules as pure functions, with unit tests
        ├── storage/              Saving data on the phone (localStorage)
        ├── remote/               Supabase: sign-in, sync, AI replies, quests, and chapters
        ├── components/           Pieces shared by several screens
        ├── screens/              One folder per tab or flow
        │   ├── onboarding/           Welcome, consent, quiz, self-check, character setup
        │   ├── today/                Today's quests, detail, check-in, result card
        │   ├── book/                 Book tab and chapter page
        │   ├── character/            Profile tab, badges, edit look, retake, and settings
        │   ├── history/              History and history detail
        │   └── account/              Sign in and sign up
        ├── styles/               One stylesheet per feature, plus shared ones
        └── text/                 All interface text, in Chinese and English
```

Each layer only uses the ones above it in this list: screens call remote and storage, which use game. Game rules have no I/O, so they are unit-tested on their own.

## Deployment and tech stack

- **Frontend:** React 18, TypeScript, and Vite, tested with Vitest. Icons from lucide-react.
- **Hosting:** Vercel deploys `main` automatically, with `frontend` as the root directory. It needs two environment variables, `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`.
- **Backend:** Supabase: Postgres with row-level security, Auth, Storage, Edge Functions, `pg_cron` and `pg_net` for the scheduled jobs, and Vault for the job secret. Migrations are run in order in the SQL Editor.
- **AI:** Alibaba Cloud Model Studio, mainland China site: `qwen-plus` for text and Wan (`wanx2.1-t2i-turbo`) for badge images. The functions need the secrets `DASHSCOPE_API_KEY` and `WRITE_QUESTS_SECRET`. Setup and deploy commands are in [docs/ai.md](docs/ai.md).
