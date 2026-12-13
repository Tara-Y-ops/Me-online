# Me Online UI review — updated 2026-12-13

Design review only, available locally and in the existing MagicPath project. This branch contains the authorized design-preview submission; application source and production services are unchanged. The original working tree and PR #68 remain unchanged. Approval of the design is required before the full UI implementation phase.

## Open and review

Requires Node.js 20+ and npm. From the repository root:

```sh
cd ui-review
npm ci
npm run dev
```

Local previews:

- http://127.0.0.1:4181/?view=foundations — foundations, states, self-check and motion.
- http://127.0.0.1:4181/?view=journey — three-page functional prototype.

This preview has its own package manifest and lockfile; no adjacent checkout or dependency symlink is needed. Both MagicPath designs use the same source components as this preview. Each MagicPath directory preserves the server-provided App/CSS scaffold; the local preview has its own entry point.

All names, badges, notes, chapters and counts are fixtures. Prototype changes live only in React state; reloading resets them. No auth, database, image generation or AI calls occur. A streamed response is a timed text demonstration. The external “badge ready” control simulates an image becoming available; the user-facing wait state has no fake countdown. Settings and retake entries are explicitly bounded previews, not implementations of those existing flows.

## Current design decisions

- Keep milk-lilac #A68CC8, deep purple #7E64A6 and tint #EFE9F5 from the original local UI. Body #292431, secondary text #6F6475, background #F7F5F8.
- Five category colors always appear with text. Use static directional personality bars, anchored to the dominant pole; neutral is a centered marker. No flowing watercolor animation. No XP, levels, score changes from check-ins, clue system or manual card draw.
- White reading surfaces; illustration on covers and keepsakes. Paper layering reserved for the showcase and Book.
- Chinese-first Noto Serif SC / Source Han Serif SC / Songti SC. External Google font CSS is used for the remote review renderer; production implementation should preserve reliable local fallbacks and avoid requiring external font loading.
- Tokens: controls 10–12px radius, cards 16px, major containers 20–24px; 4/8 spacing rhythm. Interaction 150ms, panels/dialogs 260ms, badge reveal 600ms, chapter transitions 300ms. No continuous decorative motion.
- Three main tabs stay Today / Book / Profile. Profile retains shared header and Me/Badges switching. Weekly chapter threshold stays three check-ins, with Monday 04:00 China boundary.

## Page integration and coverage

Feature baseline: Tara main `2a0e737` plus the local V2 additions at `9f2e316`. Tara's Sprint 2 wireframe overview and PRD are the layout/behavior source; original `design-sync` and modified CSS are visual references only.

| Page or state | Existing source | This review | UI rewrite after approval |
|---|---|---|---|
| Welcome, name and consent | Tara Sprint 1 / current code; original colored UI | Foundation controls and type | Preserve flow; apply common theme |
| 15/60-item quiz and results | Tara current code | Type, selection states, static result rows | Preserve scoring and progress |
| Self-check “这像你吗” | Tara current code + supplied screenshot | Five three-position sliders, centered defaults; next enabled provisionally for review | Apply this component pattern |
| Initial character, focus and quest style | Tara current code + local visual reference | Category, selection and action components | Preserve setup rules |
| Today and task detail | Tara current code; local Today design | Complete page + detail + one-swap demonstration | Bind to existing task data |
| Check-in | Tara current code | Reactions, 200-character note, failed save/retry | Preserve data and reaction semantics |
| Response and badge pending/ready | Tara Sprint 2 wireframes + V2 additions | Stream demonstration, leave/return, external readiness control | Bind to durable reward state |
| Profile header, avatar, background | Tara current code | Cover, avatar, editable name/cover sample | Bind existing appearance fields |
| Showcase and badge placement | Tara wireframe + V2 additions | Three slots, choose/replace, remove/move earlier | Bind owned badges and saved slots |
| Big Five / Me | Tara current code; original attribute styling | Static directional bar + pole labels + leaning text; original category colors | Preserve exact percentage formatting |
| Badges, filters, details | Tara wireframe + V2 additions | Collection, sample category filters, empty and pending states, original experience entry | Implement all existing filters consistently |
| Book overview | Tara wireframe + V2 additions | Progress, unread/read, writing, insufficient-week and first-visit states | Bind canonical weekly data |
| Chapter reader and snapshot | Tara wireframe + V2 additions | Four sections, read-all, snapshot and evidence route | Preserve snapshot and evidence semantics |
| History and detail | Tara current code | History route and fixture entries | Complete original detail rendering |
| Retake, settings, account | Tara current code | Navigation entry / bounded preview; full restyle deferred | Preserve all existing actions |

## Skills installed and applied

- `frontend-design` from `anthropics/skills/skills/frontend-design`: subject-specific composition, deliberate typography, meaningful archive structure, restrained decoration and screenshot critique.
- `ui-ux-pro-max` from `nextlevelbuilder/ui-ux-pro-max-skill/.claude/skills/ui-ux-pro-max`, including scripts, references and data. Verified by running design-system, reduced-motion and React focus/state searches.
- Search-generated page patterns leaned toward marketing pages and were not a fit for this app. They were not persisted as the design system. Keep the user's existing palette and navigation; apply verified contrast, focus, reduced-motion and state-management guidance instead.
- MagicPath production MCP code sessions created two new designs in the existing project. Original design remains intact.

## Review gate

Review the full pages first, then the component board and four motion types. Record requested changes and iterate on these prototypes. Begin the actual UI rewrite only after explicit design approval. The user authorized committing and pushing this design branch on December 13. Application rewrites, PR updates, reviewer invitations and deployment still require explicit approval.

## Validation completed

- TypeScript check and Vite production build passed.
- `node validate.mjs` passed 13 grouped browser checks: check-in/reward/showcase; chapter/read-all/snapshot/history; failed-save note retention and retry; offline saved feedback; first-visit empty states; five centered self-check sliders, keyboard controls and default continuation; input validation; dialog Escape/focus restoration; reduced motion; both boards at 360/390/430px with English long content; no runtime errors. Results and screenshots are in `validation/`.
- Declared color-pair contrast ratios: white on primary 4.93:1; body on white 15.10:1; secondary text on canvas 5.16:1; selected text on lilac 6.63:1. These checks are not a full accessibility certification.
- Inspected desktop and mobile renders, as well as the built MagicPath previews. The prototype uses fixtures; these checks do not validate backend behavior, true AI streaming or device-specific rendering.
- MagicPath foundations component `481329548630310912`; journey component `481329561288720384`. Original component `481312716754128896` was preserved.
- Main implementation checkout remains clean at `9f2e316`; Tara preview remains clean. Original tracked local changes retain their prior 3-file / 324-insertion / 107-deletion footprint.

## December 12 review update

All four requests in `review-notes.md` are implemented in these prototypes and synchronized to the two existing MagicPath boards. Self-check defaults to “基本符合” with continuation enabled as a provisional review choice. Today retains the greeting, three actionable cards and navigation; duplicate progress and nonessential top/bottom text are removed. Profile removes “15 题” and shows dominant-side color bars with low/high pole labels. The chapter snapshot reuses the same static bar presentation.

Layout reference: [Things Today](https://culturedcode.com/things/support/articles/4001304/) emphasizes tasks relevant today. Applying that task-first hierarchy here is our design interpretation, not a claim that Things uses these cards or proportions.

New checks verify fill direction and widths, neutral marker, removal of duplicate information, default slider values and arrow keys, and full Today content at 360/390/430px widths with 740/810px simulated screen heights. Long English text remains scrollable. Screenshots include `validation/today-390.png`; grouped results are in `validation/results.json`.

Latest MagicPath revisions: foundations `482344306829570048`, journey `482344317411790848`. No production application changes, PR updates or deployment.

## Book-like type and response update

All prototype text now uses Noto Serif SC, with Source Han Serif SC / Songti SC fallbacks. The obsolete check-in footer sentence is removed. A successful check-in selects an original short saying from a task-category library, then shows a separate one-sentence reflection below it. Current reflections are **local note-aware templates**, not AI calls; quote selection is stable during rerenders and uses gentler text for an unpleasant experience. The normal production pipeline remains unchanged.

The current implementation creates a badge per check-in (`backend/supabase/migrations/20261209000000_collections.sql`, trigger `check_in_reward` on branch `codex/v2-complete` (PR #68)). Moving badge acquisition to chapter generation is a pending product choice, not yet implemented. The preview retains the original acquisition rule until that choice is answered.

Validation: 13 grouped checks including note-dependent reflection, actual quote content, removed helper, typography configuration, 360/390/430px layouts, save/retry, offline and reduced motion. Screenshot: `validation/quote-response.png`.

## Verify this checkout

```sh
npm run build
# Keep the dev server running in another terminal; validation uses installed Google Chrome.
npm run validate
```

Validation defaults to port 4181. Use `UI_REVIEW_URL=http://127.0.0.1:4182/ npm run validate` with `npm run dev -- --port 4182` to check a second checkout. Screenshots in `validation/` contain fixture data only. Preserved MagicPath App/index.css files are round-trip scaffolds; local builds compile generated components using `main.tsx`.

December 13 reproducibility check: fresh `npm ci`, production build and all 13 browser-check groups passed against this isolated checkout on port 4182.
