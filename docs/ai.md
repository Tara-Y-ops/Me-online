# AI in Me Online

This page records which AI models the app uses, why, what they cost, and how to set them up. The requirements are in the [PRD v2](prd-v2.md) (FR-3.3, FR-3.4, FR-6.1, FR-10, FR-11, FR-12, NFR-4).

## Choice

The app uses **Alibaba Cloud Model Studio (阿里云百炼), mainland China site (Beijing region)**.

| Use | Model | When |
| --- | --- | --- |
| Quote and response after a check-in | `qwen-plus` (Qwen Plus) | Each check-in |
| Weekly chapter | `qwen-plus` | Each finished week with 3+ check-ins |
| Chapter badge name and description | `qwen-plus` | With each chapter |
| Chapter badge image | Wan text-to-image (`wan2.6-t2i` or newer; picked in PR D3) | With each chapter |
| AI-written quests | `qwen-plus` | Each Monday |

Why this choice:

- **Allowed for players in mainland China.** Gemini, OpenAI, and Claude do not support mainland China in their terms. The Gemini terms only allow apps to be offered to users in available regions, and OpenAI blocks traffic from unsupported regions. All testers are in mainland China.
- **One account for text and images.** Qwen writes natural Chinese and English; Wan makes the badge images.
- **Account works.** The international site (Singapore) was tried first, but its risk control blocked the new account (`RISK.RISK_CONTROL_REJECTION`), so every model call was refused. The mainland site needs a Chinese phone number and real-name verification, and then works.
- **Calls come from Supabase, not the phone.** Supabase's servers call Beijing; the phone only talks to Supabase.

## Languages

Every piece of AI content is written in both Chinese and English when it is made (PRD FR-8.2). The app shows the player's current language, so switching language shows the other version at once, with no new call. The two versions say the same thing, each written naturally rather than translated word for word.

## How a call works

The phone never talks to the AI. It calls a Supabase Edge Function, which calls the model with the API key and returns the result. The key is stored only as a Supabase secret.

```
Phone ──(signed-in user's token)──▶ Supabase Edge Function ──(DASHSCOPE_API_KEY)──▶ Model Studio (Beijing)
```

Model Studio's chat API is OpenAI-compatible:
`https://dashscope.aliyuncs.com/compatible-mode/v1/chat/completions`.
API keys belong to one site; a key from the international site does not work here.

The function checks the caller's sign-in token itself. The app's public key alone gets past the Supabase gateway, so without this check anyone could call the AI at our cost.

## Functions

| Function | What it does | Status |
| --- | --- | --- |
| `write-quests` | Writes one player's 20 quests for one week (2 per pole), in Chinese and English, from their check-ins of the last two weeks and avoiding every title already in their pool. Only callable with the `WRITE_QUESTS_SECRET` (the weekly job); does nothing if that week's quests exist. Saves to `ai_quests` only if all 20 are well formed | Every Monday from D4b |
| `write-chapter` | Writes one player's chapter for one finished week with 3+ check-ins: the four parts and the badge name and description in both languages (`qwen-plus`), and the badge image (Wan, default `wanx2.1-t2i-turbo`, set `WAN_IMAGE_MODEL` to change). Saves the chapter first, then the image; a later run retries a missing image. Uses the same job secret as `write-quests` | Hourly, for any week that needs it |
| `check-in-reply` | Takes a check-in and its id, returns the quote and response in Chinese and English. Returns the saved reply if there is one; otherwise writes one, avoiding the player's last 20 quotes, and saves it in `check_in_replies`. At most 6 new replies per player in 24 hours | Saving from D2a; used by the app from D2b |

The app asks `check-in-reply` when a check-in's result opens. If that fails (offline, or a model error), each background sync asks again for check-ins of the last 7 game days that still have no reply, one at a time, stopping at the first failure. Signing in on a new phone downloads the saved replies without writing new ones.

The source is in `backend/supabase/functions/`. Each function keeps its prompt in its own `prompt.ts`, so the wording can be reviewed without reading the request code. Code used by several functions (the Qwen call, table reads and writes, and the weekly job's request check) is in `_shared/`.

## Weekly job

`pg_cron` in the database runs `request_weekly_quests()` at 4:00, 5:00, 6:00, and 7:00 China time every Monday (migration `20261218000000_weekly_quests_job.sql`). It calls `write-quests` once for each player with a check-in in the week that just ended, through `pg_net`. The function skips players whose quests are already written, so the later runs only retry failures (FR-12.5). The function's secret is kept in Supabase Vault as `write_quests_secret`. The database's request carries no user token, so `write-quests` is deployed with `--no-verify-jwt`; the function checks its own secret instead:

```sh
npx supabase functions deploy write-quests --no-verify-jwt --remote=<project-ref> --use-api
```

To check the last runs, in the SQL Editor:

```sql
select status_code, content::text, created from net._http_response order by created desc limit 20;
```

The chapters job (`20261221000000_chapter_catch_up.sql`) runs every hour at :10. `request_weekly_chapters()` finds every finished week with at least 3 check-ins that has no chapter yet, or whose badge image is missing, and calls `write-chapter` for up to 30 of them, sharing the same secret. So past weeks are caught up, a week completed by a late sync gets its chapter within an hour (FR-9.3), and failures keep being retried. `write-chapter` is also deployed with `--no-verify-jwt`.

## Cost

Rough numbers for 20 testers over one week; check the Model Studio console for current prices.

- **Quote and response:** a few hundred tokens per check-in, at most 3 a day. Well under one US dollar in total.
- **Chapters, badge text, and AI quests:** one of each per player per week. Also well under one dollar.
- **Badge images:** a few jiao (RMB) per image for Wan, one per player per week: a few RMB in total.

So a test week costs a few to a few dozen RMB. A daily limit of 6 new replies per player keeps a bug from running up a large bill.

## Setup

1. Sign in at [bailian.console.aliyun.com](https://bailian.console.aliyun.com) with an Alibaba Cloud (aliyun.com) account and complete real-name verification.
2. Turn on Bailian when the console asks. Until it is on, every call fails with `AccessDenied.Unpurchased`. Sending one message to `qwen-plus` in the console's experience center is a quick check.
3. Create an **API key** there (API-KEY in the left menu). Keys start with `sk-ws-`.
4. In the Supabase dashboard, go to **Project Settings > Edge Functions > Secrets** and add `DASHSCOPE_API_KEY` with that key. Never put the key in the code or send it in chat.
5. Optional: add `QWEN_TEXT_MODEL` to use another Qwen model. The default is `qwen-plus`.
6. Deploy from the `backend` folder with the Supabase CLI:

   ```sh
   cd backend
   npx supabase login                 # once, opens a browser
   npx supabase functions deploy check-in-reply --remote=<project-ref> --use-api
   ```

   The project ref is the part of the Supabase URL before `.supabase.co`.

## Trial results (PR D1)

Five check-ins sent to `check-in-reply` on 2026-12-13, each answered in 2–5 seconds without streaming:

| Check-in | Quote | Response |
| --- | --- | --- |
| 主动发言一次 · liked · "在班会上说了自己的想法，大家还挺认同的。" | 开口一瞬，心光自明。 | 你主动在班会上分享了想法，还得到了大家的认同，真好。 |
| 约朋友吃饭 · disliked · "聊得有点尴尬，回来很累。" | 相聚不必完美，真实已足够温柔。 | 你约了朋友吃饭，聊得有点尴尬，回来也觉得累，这很真实。 |
| 写 15 分钟心里的事 · okay · no note | 心事如溪，流出来就轻了。 | 你写了15分钟心里的事，还行——这本身就是一种诚实的靠近。 |
| Order something new · liked · "Tried a spicy noodle dish, surprisingly good." | New flavors bloom where curiosity takes the first bite. | You tried a spicy noodle dish and found it surprisingly good—that's a lovely little discovery. |
| Talk to the shop clerk a little longer · disliked · no note | Not every hello needs to become a conversation. | Thanks for sharing that you disliked this quest. It's helpful to know when something doesn't resonate. |

Quotes were original and unattributed, and gentle after a dislike. To tune in D2: the reaction word sometimes appears awkwardly ("还行——"), and the English reply to a dislike is generic. A call without a signed-in user is refused with 401.

The network matters as much as the model: during the trial, this computer's VPN route could not reach Cloudflare, so the Supabase project (served through Cloudflare) timed out while other sites worked. Whether players in mainland China can reach Supabase without a VPN still has to be tested (NFR-4).
