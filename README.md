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

![Database schema](docs/images/database-schema.png)

The image shows the Sprint 1 tables. Sprint 2 added:

- `quiz_rounds`: every quiz round, finished or not.
- `check_in_replies`: the AI quote and response for each check-in.
- `ai_quests`: AI-written quests, per player and week.
- `chapters`: one chapter and badge per player and finished week. Badge images are in the private `badges` storage bucket.

Row-level security lets each player read only their own rows. Only the Edge Functions, with the service role key, write AI content. Nobody can delete through the app.

The tables are created by the SQL files in [backend/supabase/migrations](backend/supabase/migrations), run in order. The full column list is in the [data model](docs/data-model.md).

## Data flow

```mermaid
%%{init: {'theme': 'neutral'}}%%
flowchart LR
    subgraph Phone
        UI[Screens] --> LS[(localStorage)]
    end
    subgraph Supabase
        AUTH[Auth]
        DB[(Tables)]
        FN[Edge Functions]
        CRON[pg_cron jobs]
    end
    AI[Alibaba Model Studio: Qwen, Wan]
    UI -->|First open: anonymous sign-in| AUTH
    LS -->|Upload on open, after each save, and when back online| DB
    DB -->|Sign in on another phone: download the account| LS
    AUTH -.->|Row-level security: own rows only| DB
    UI -->|After a check-in| FN
    CRON -->|Monday: quests; hourly: chapters| FN
    FN <--> AI
    FN -->|Replies, quests, chapters, badges| DB
    DB -->|Download on each sync| LS
```

1. Every change is saved to localStorage first, so the app works without a connection.
2. The app then uploads a copy to Supabase. If the upload fails, the data stays on the phone and the next upload tries again.
3. Signing up adds an email and password to the anonymous user, so the uploaded rows stay with the account.
4. Signing in on another phone downloads the account's data and writes it to that phone.
5. AI content is written on the server, so the API key never reaches the phone. The app asks for a reply after each check-in; scheduled jobs in the database write the weekly quests and chapters. Each sync downloads what is new.

## Project structure

```
Me-online/
├── backend/
│   └── supabase/
│       ├── functions/    Edge Functions that call the AI models
│       │   ├── check-in-reply/   Quote and response for one check-in
│       │   ├── write-quests/     One player's AI quests for a week
│       │   ├── write-chapter/    One player's chapter and badge for a week
│       │   └── _shared/          Code and data used by several functions
│       └── migrations/   SQL that creates the tables and jobs, run in order
├── data/
│   └── quests.json       The hand-written quest bank, in Chinese and English
├── docs/                 PRD, user flows, data model, wireframes
└── frontend/             Web app (React + TypeScript + Vite)
    └── src/
        ├── game/         Game rules as pure functions, with unit tests
        ├── storage/      Saving data on the phone (localStorage)
        ├── remote/       Supabase: sign-in, upload, restore, AI content
        ├── components/   Pieces shared by several screens
        ├── screens/      One folder per tab or flow
        │   ├── onboarding/   Welcome, consent, quiz, character setup
        │   ├── today/        Today's quests, detail, check-in, result card
        │   ├── book/         Book tab and chapter page
        │   ├── character/    Profile tab, edit look, retake, and settings
        │   ├── history/      History and history detail
        │   └── account/      Sign in and sign up
        ├── styles/       One stylesheet per feature, plus shared ones
        └── text/         All interface text, in Chinese and English
```

## Deployment and tech stack

- **Frontend:** React 18, TypeScript, and Vite, tested with Vitest. Icons from lucide-react.
- **Backend:** Supabase (Postgres, Auth, row-level security, Storage, Edge Functions, pg_cron, and Vault).
- **AI:** Alibaba Cloud Model Studio, mainland China site: `qwen-plus` for text and Wan for badge images. Setup and deployment are in [docs/ai.md](docs/ai.md).
- **Hosting:** Vercel deploys `main` automatically, with `frontend` as the root directory. It needs two environment variables, `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`.
