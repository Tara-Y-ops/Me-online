# V2 implementation and deployment handoff

This implementation follows `docs/prd-v2.md` on main as of commit `2a0e737`.
Preference clues, Next stop and manual card drawing remain out of V2 scope.

## Review status

- Implemented: check-in idempotency, pending/streaming reward UI, badge wall and filters, badge details, three-slot showcase, Book progress and chapter reader, unread state, quiz snapshots, private generated images, personal quest pool, durable generation jobs, retries and late-sync chapter handling.
- Functional UI currently inherits the existing neutral style. The replacement palette and illustration direction are **not approved or applied**. Review the MagicPath “Me Online · UI foundations workshop”, project `481312711930679296`, component `481312716754128896`: existing milk-lilac brand, muted illustrated keepsakes, and stronger archive styling. This is a design prototype, not connected to real accounts.
- A dev-only functional component gallery is available at `/?components=1`; it does not initialize account sync or write fixture data to storage.
- No production database, Edge Function, provider account or scheduled job was changed from this checkout. Production AI quality, China connectivity, latency and spend remain unverified until deployment credentials are configured.

## Backend deployment order

1. Apply existing migrations, then `backend/supabase/migrations/20261209000000_collections.sql`. The migration refuses duplicate `(user_id, day, quest_id)` records instead of deleting research data; review any existing duplicates before retrying. It creates pending rewards for historical check-ins, so estimate the initial generation cost before enabling workers.
2. Configure the Edge secrets below. All are server-only. Do not place provider keys in Vite variables, Git, PRs or screenshots.
3. From `backend/`, deploy with Supabase CLI: `supabase functions deploy v2` and `supabase functions deploy v2-worker`. `config.toml` disables the gateway's legacy JWT verification; the user endpoint verifies the bearer token with `auth.getUser`, while the worker validates a separate secret.
4. Create Vault secrets `me_online_worker_url` and `me_online_worker_secret`, then run `backend/supabase/schedule.sql`. The minute tick enqueues due Monday work and resumes failed jobs. The worker secret must match `WORKER_SECRET` in Edge secrets.
5. Deploy the frontend with its existing Supabase URL and publishable key. Deploy the backend first: restoring an account now requires fetching its collection successfully, so a partial restore cannot erase an AI task's definition.
6. Use a test account to verify real generation and a full offline/reconnect flow before inviting testers. Compare deployment behavior with the automated checks below.

| Edge secret | Purpose |
|---|---|
| `TEXT_API_BASE` | HTTPS base for an OpenAI-compatible chat-completions service |
| `TEXT_API_KEY`, `TEXT_MODEL` | Enabled text credential and model/endpoint ID |
| `IMAGE_API_BASE` | HTTPS base for a compatible images/generations service |
| `IMAGE_API_KEY`, `IMAGE_MODEL` | Enabled image credential and model/endpoint ID |
| `IMAGE_SIZE` | Optional; defaults to `1024x1024`, set to the chosen model's supported size |
| `WORKER_SECRET` | Separate high-entropy secret for the scheduled worker |

Supabase supplies `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` and `SUPABASE_ANON_KEY` to the runtime.

### Provider selection gate

Volcengine Ark is a candidate for the first China-hosted trial: a currently enabled Doubao text endpoint and Seedream image endpoint, with `https://ark.cn-beijing.volces.com/api/v3` as the API base. Use the model/endpoint IDs actually enabled in the account, not guessed IDs. The adapter accepts both URL and base64 image responses and copies images into private Storage rather than retaining expiring provider URLs.

This candidate is not a verified production selection. Before enabling it, check: mainland browser → app → Supabase reachability; Edge → provider reachability; Chinese and English output; text first chunk; image latency; sample safety and factual grounding; cost per active user (up to 3 badges/day plus 20 new quests/week). Test the hosting and database path as well as the model. Do not assume a China-hosted model alone satisfies the PRD's access requirement.

Primary references: [Ark image generation](https://docs.volcengine.com/docs/ark/image-generation-api?lang=en), [Supabase background tasks](https://supabase.com/docs/guides/functions/background-tasks), [Supabase scheduling](https://supabase.com/docs/guides/functions/schedule-functions).

## Data and job behavior

- `rewards`: unique per user's task/day. Response text is persisted as chunks while generated; the UI polls the durable collection, so closing the page does not terminate work. Text metadata and image generation are separate jobs.
- `chapters`: unique per user/week. At least three check-ins are required. Content, included evidence IDs and the latest completed quiz before the boundary are frozen on successful generation. Later check-ins remain visible in the appended late-sync section.
- `personal_quests`: two slots per user/week/attribute/pole. Schema and bilingual checks run before a separate model safety/novelty review; failed admission retries without making the draft drawable. Exact-title checks plus model review do not prove semantic novelty; inspect outputs in the pilot.
- `generation_jobs`: atomic `SKIP LOCKED` claims, five-minute leases, idempotent target keys and capped exponential retry delay. Failed process leases can be reclaimed. Record job IDs/status, not user notes or model output, in operational logs.
- `showcases`: exactly three entries, owned rewards only, no duplicate slot IDs.
- Server jobs may write generated data. Users can read only their own records; authenticated API operations validate ownership before updating showcase or read state.
- User-facing failures stay pending/writing as required by the PRD. Operators can inspect attempts and last-error categories. Monitor old pending jobs and failure rates so endless waiting does not go unnoticed.
- The weekly scheduler runs in UTC, while the SQL boundary uses `Asia/Shanghai` minus four hours. Running it repeatedly does not create another chapter or quest batch.

## Test and review commands

From `frontend/`:

```sh
npm ci
npm test
npm run build
npm run test:db
npm run test:e2e
```

Database tests use embedded PostgreSQL with test Auth/Storage schemas. They execute the real migrations and check uniqueness, reward triggers, thresholds, repeat scheduling, queue leases and RLS. They do not emulate the Storage HTTP API, Vault, pg_net or deployed Edge limits.

Browser tests use installed Chrome (`channel: chrome`), a local Vite server and mocked account/AI responses. They verify the real UI and persistence flow but do not validate a paid provider. On CI, install Chrome with `npx playwright install chrome` first. Server type check from the repo root:

```sh
npx --yes deno check backend/supabase/functions/v2/index.ts backend/supabase/functions/v2-worker/index.ts
```

## Operational safeguards and deletion

Pause the cron job before a rollout rollback or a bulk cleanup. Already saved check-ins remain available; do not roll back by dropping user tables. For a user deletion request, remove all objects in that user's `badges/<user-id>/` prefix through the Storage API, then delete the auth user; the owned rows cascade. Confirm no active generation lease remains before deleting so a worker cannot re-create an image during cleanup. Verify Storage is empty afterwards. Deleting auth rows alone does not delete stored images.

## Remaining release gates

- Select/configure and measure a real text/image provider; validate content and cost using consented test data.
- Apply migrations, deploy functions, enable Vault-backed scheduling, and verify Storage policies in the target project.
- Review MagicPath colors/components/illustrations together before replacing the functional UI styling.
- Run live China-network and offline/multi-device checks. The PRD's 3-second text / usual 60-second image targets are unmeasured, not guaranteed by animations.
