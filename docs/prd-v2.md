# Me Online V2 Feature List

Owner: Tiantong Yang

Status: Draft for Sprint 2

This list builds on the [V1 PRD](prd.md). Requirement numbers continue from V1. Each item says whether it changes, replaces, removes, or adds to a V1 requirement. Anything not listed here stays as in V1.

## Summary of changes

| Requirement | Change | What it does |
|---|---|---|
| FR-3 Check-in | Changed | Reaction plus an optional note; tags removed; result card shows exploration and chapter progress |
| FR-4 Attribute changes | Removed | Check-ins no longer change Big Five scores |
| FR-5 Character screen | Changed | Adds an entry to Weekly Chapters |
| FR-6 Badge Wall | Replaces the Preference Map | One tab per pole, an AI badge for every check-in |
| FR-10 Weekly Chapters | New | An AI chapter for every week with 3 or more check-ins |
| FR-11 AI content | New | Language, tone, and failure rules for badges and chapters |

## Functional Requirements

### FR-3 Check-in (changed)

- **FR-3.2** A check-in is one required tap on Liked, Okay, or Disliked.
- **FR-3.3** The player can add an optional note of up to 200 characters. The empty field shows a prompt, such as "Did anything surprise you while doing it?"
- **FR-3.4** A line below the field says the note is used to create badges and weekly chapters.
- **FR-3.5** Tags are removed (V1 FR-3.3). History no longer shows tags.
- **FR-3.6** The result card no longer shows any attribute change. It shows two lines:
  - How many times the player explored the quest's pole this week, such as "You've explored your Recharge alone side 3 times this week 🌱". Every reaction counts.
  - Chapter progress: "N more check-ins to unlock this week's chapter" below 3 check-ins, and "This week's chapter is unlocked. See you Monday" from 3 on.

**Acceptance criteria**

- [ ] A check-in can be saved with a reaction and no note.
- [ ] No tag input appears anywhere in the app.
- [ ] The note is saved and shows in the badge details.
- [ ] The result card shows no percentage or score change.
- [ ] The count on the result card matches the player's check-ins on that pole this week.

### FR-4 Attribute changes (removed)

- **FR-4.4** Check-ins no longer change attribute scores. The Big Five on the Character screen comes only from the quiz (the 15-item BFI-2-XS, or the full 60-item BFI-2 if the player finished it).
- **FR-4.5** The weekly limit and side switching (V1 FR-4.1 to FR-4.3) are removed.
- **FR-4.6** Stretch quests in FR-2 are set from the quiz result and stay fixed.

### FR-5 Character screen (changed)

- **FR-5.2** The Character screen keeps the Big Five display and adds an entry to Weekly Chapters (FR-10).

### FR-6 Badge Wall (replaces the Preference Map)

- **FR-6.1** The page shows 10 tabs, one for each pole of the five attributes, in the Character screen's order with the high pole first.
- **FR-6.2** Each check-in goes to the tab of the quest's own pole, including quests the player disliked.
- **FR-6.3** After each check-in, AI creates a badge from the quest, the reaction, and the note. A badge has a name and a one-sentence description.
- **FR-6.4** Inside a tab, badges are grouped into Liked, Okay, and Disliked, each group with its own style, newest first.
- **FR-6.5** Tapping a badge shows the quest, the completion time, the reaction, and the note.
- **FR-6.6** A tab with no badges shows a grey placeholder and a prompt, such as "You haven't explored this side yet. Try one of today's quests?"
- **FR-6.7** The V1 unlock after 5 check-ins is removed. Badges appear from the first check-in.

**Acceptance criteria**

- [ ] After a check-in, a new badge appears in the right tab and group.
- [ ] Tapping a badge shows all of its details.
- [ ] If badge creation fails, a placeholder badge shows and is filled in later.

### FR-10 Weekly Chapters (new)

- **FR-10.1** Weekly Chapters are shown as a book, with one chapter per week in order.
- **FR-10.2** A week runs from Monday 4:00 a.m. to the next Monday 4:00 a.m., China time, the same as the quest refresh. A week unlocks with 3 or more check-ins.
- **FR-10.3** Every Monday at 4:00 a.m. China time, AI creates the chapter for the week that just ended. A chapter does not change once created.
- **FR-10.4** A chapter is based on that week's quests, reactions, notes, and the poles explored. It has four fixed parts of 2 to 3 sentences each:
  1. This week's keywords
  2. What you did
  3. What you found
  4. Try next week
- **FR-10.5** A week with fewer than 3 check-ins shows a locked blank page. The current week shows its progress, as in FR-3.6.

**Acceptance criteria**

- [ ] A week with 3 or more check-ins shows all four parts after Monday 4:00 a.m.
- [ ] Check-ins made late on Sunday night are included in that week's chapter.
- [ ] A week with fewer than 3 check-ins shows a locked page.
- [ ] Every quest a chapter mentions is one the player checked in that week.

### FR-11 AI content (new)

- **FR-11.1** Badges and chapters are written in the player's interface language, Chinese or English.
- **FR-11.2** AI content describes only what the player did and felt. It does not label the player's personality or judge either pole as better.
- **FR-11.3** If creation fails, the app retries in the background. The player sees no error, and no data is lost.
