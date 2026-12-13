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
| `check-in-reply` | Takes a check-in, returns `{quote, response}` | D1 trial; used by the app from D2 |

The source is in `backend/supabase/functions/`. Each function keeps its prompt in its own `prompt.ts`, so the wording can be reviewed without reading the request code.

## Cost

Rough numbers for 20 testers over one week; check the Model Studio console for current prices.

- **Quote and response:** a few hundred tokens per check-in, at most 3 a day. Well under one US dollar in total.
- **Chapters, badge text, and AI quests:** one of each per player per week. Also well under one dollar.
- **Badge images:** a few jiao (RMB) per image for Wan, one per player per week: a few RMB in total.

So a test week costs a few to a few dozen RMB. PR D2 adds a daily limit per player so a bug cannot run up a large bill.

## Setup

1. Sign in at [bailian.console.aliyun.com](https://bailian.console.aliyun.com) with an Alibaba Cloud (aliyun.com) account, complete real-name verification, and turn on Bailian (Model Studio).
2. Create an **API key** there (API-KEY in the left menu).
3. In the Supabase dashboard, go to **Project Settings > Edge Functions > Secrets** and add `DASHSCOPE_API_KEY` with that key. Never put the key in the code or send it in chat.
4. Optional: add `QWEN_TEXT_MODEL` to use another Qwen model. The default is `qwen-plus`.
5. Deploy from the `backend` folder with the Supabase CLI:

   ```sh
   cd backend
   npx supabase login                 # once, opens a browser
   npx supabase functions deploy check-in-reply --remote=<project-ref> --use-api
   ```

   The project ref is the part of the Supabase URL before `.supabase.co`.
