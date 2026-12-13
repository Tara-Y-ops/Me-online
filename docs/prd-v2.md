# Me Online PRD (Sprint 2)

This document replaces the [V1 PRD](prd.md) for Sprint 2 and can be read on its own. Requirement numbers follow V1 so changes are easy to trace. Each requirement heading says what it changes in V1. FR-4 is removed and folded into FR-1.4. Requirements are ordered by the player's flow, not by number.

## Scope

### In scope for Sprint 2

- A daily draw of three quests, with one swap a day, from the hand-written pool plus AI-written quests added for each player.
- Check-in with a required reaction and an optional note. Tags are removed.
- After every check-in, a short quote and a response, both written by AI. One AI badge (image, name, description) for every weekly chapter.
- A Profile with a shared header, a three-badge showcase, the Big Five, and the badge wall.
- A Book with weekly AI chapters and History.
- Quiz retakes, 15 or 60 items, at any time.
- Chinese and English for the interface and AI content.
- Offline check-ins that sync later.

### Out of scope

**Moved to V3**

- **Preference clues:** patterns found from repeated likes or dislikes, which the player confirms and which then shape later quests.
- **Next stop:** a direction picked at the end of a chapter that steers the next week's quests. Sprint 2 keeps only the "Ideas for next week" text in FR-10.4.

**Not planned:** coins, XP levels, pets, free building, sharing, and leaderboards.

## Pages

The bottom navigation is **Today / Book / Profile**.

| Page | Content |
|---|---|
| Today | The day's three quest cards. Quest detail → check-in → quote and response. |
| Book | This week's check-in progress, weekly chapters listed by week, and the entry to History. |
| Profile | A shared header with background, avatar, name, and a showcase of three badge slots. Below it are two pages, switched by tabs: **Me** (default; Big Five, the date of the current result, retake) and **Badges** (the badge wall). Quest style, focus attributes, account, and language settings open from Profile. |

## Time and Count Rules

These rules apply to all requirements below. All times are China time (UTC+8).

| Item | Rule |
|---|---|
| Game day | 4:00 a.m. to 4:00 a.m. the next day |
| Week | Monday 4:00 a.m. to the next Monday 4:00 a.m. |
| Check-in time | The time the player taps submit, recorded on the device. It decides the check-in's game day and week, online or offline. |
| Daily set | Three quests, drawn once per game day |
| Swap | One per day, only for a quest not yet checked in. The swapped-out quest does not return that day. |
| Check-in | One per quest, so up to three per day |
| Chapter | One per finished week with at least 3 check-ins of any reaction, on any days. Created from Monday 4:00 a.m. for the week that just ended. |

Example: Monday Nov 30, 4:00 a.m. to Monday Dec 7, 4:00 a.m. is one week. A check-in at 3:59 a.m. on Dec 7 counts for that week, and its chapter is created from 4:00 a.m. on Dec 7.

## Functional Requirements

### FR-1 Quiz and scores (changes FR-1, removes FR-4)

- **FR-1.1** First-time onboarding stays as in V1: display name, consent, the 15-item BFI-2-XS (Soto & John, 2017b) in Chinese (Zhang et al., 2022) or English, the result, the self-check, quest style, and focus attributes. The self-check gives each attribute a three-step slider, 非常符合 / 基本符合 / 并不符合 (Very true / Mostly true / Not true), that starts at 基本符合; the player can continue without moving it.
- **FR-1.2** The player can retake the quiz from Profile at any time, choosing the 15-item BFI-2-XS or the 60-item BFI-2 (Soto & John, 2017a). Each retake is a new round that asks all of its items and does not reuse earlier answers. An unfinished round can be resumed and does not replace the current result.
- **FR-1.3** The latest completed round is the current result. It stores the date, quiz type, and five scores. Profile shows the date it was completed, and the retake page shows its quiz type and date.
- **FR-1.4** Scoring stays as in V1: answers are scored with the BFI-2 key and turned into five attributes from 0 to 100 (Cohen et al., 1999). A score of exactly 50 is neutral. Check-ins, badges, and chapters never change scores. V1 score changes from check-ins, the weekly limit, side switches, and adding check-in changes back after the 60-item quiz are removed (V1 FR-1.6, FR-4).
- **FR-1.5** A stretch quest is one on the opposite pole of the current result, so stretch only changes after a new quiz. For a neutral attribute, both poles count as home quests, and if it is a focus attribute, either pole can be a stretch quest.

**Attribute poles**

- **Curiosity**, from Familiar (low) to Explorer (high)
- **Discipline**, from Free-flowing (low) to Planner (high)
- **Social Energy**, from Recharge alone (low) to Recharge with people (high)
- **Warmth**, from Independent (low) to Caring (high)
- **Calm**, from Sensitive (low) to Steady (high)

Neither pole is better than the other. Screens show how far the player leans as a percentage toward that side, with one decimal place, and never show the raw 0 to 100 score. A neutral attribute is shown as neutral.

### FR-2 Daily draw (changes FR-2)

- **FR-2.1** On a new game day, the three quests are drawn and saved as soon as the player opens the app, or comes back to it after 4:00 a.m. There is no draw button or animation. Reloading shows the same set.
- **FR-2.2** The set follows V1 FR-2.1: three different quests covering at least two attributes, with one stretch quest for Comfort and two for Explore, taken from the focus attributes. If the focus attributes cannot fill the stretch quota, stretch quests come from the opposite poles of other attributes.
- **FR-2.3** Quests come from the player's pool: the hand-written quests plus their AI-written quests (FR-12). The draw never repeats a quest shown in the last 7 game days, counting the day it was shown and including quests swapped out, so a quest shown on a Monday can return the next Monday. If no stretch quest is left, that slot gets a home quest instead. This can happen when two or more attributes are exactly 50, since their quests all count as home.
- **FR-2.4** A swap keeps the set's rules: stretch replaces stretch and home replaces home. If no stretch quest is left, a stretch quest is swapped for a home quest, as in FR-2.3.
- **FR-2.5** Changes to quest style, focus attributes, or the quiz result apply from the next set that has not been drawn yet. Today's set does not change.
- **FR-2.6** Unfinished quests expire when the game day ends, and Today starts the new day at 4:00 a.m. A note that was typed but not submitted is not kept.

### FR-12 AI-written quests (new)

- **FR-12.1** AI writes new quests in the same form as the hand-written ones: an attribute and pole, a title, how to do it, when it counts as done, and the estimated minutes. Like all AI content, each quest is written in both Chinese and English (FR-8.2).
- **FR-12.2** Each player has their own pool: the hand-written quests plus the AI quests written for them. The draw and swap rules in FR-2 apply to the whole pool, so a new quest is drawn like any other.
- **FR-12.3** New quests are based on the player's check-ins: the quests they did, their reactions, and their notes. They are new activities, not rewordings of quests already in the pool. Each one is safe, legal, free or low cost, and can be done in one day.
- **FR-12.4** Quests are written in the background, so the draw never waits for them. Every Monday at 4:00 a.m., the weekly job adds two new quests for each of the 10 poles for every player who checked in during the week that just ended, based on their check-ins of the last two weeks. A player with no check-ins that week gets no new quests until a later Monday. Until a player's first Monday, the pool is the hand-written quests only.
- **FR-12.5** A quest that fails to be written is retried (FR-11.1). AI quests follow the tone rules in FR-11.2.

### FR-3 Check-in and reward (changes FR-3)

- **FR-3.1** The only required input is Liked, Okay, or Disliked. The player can add an optional note of up to 200 characters. The empty field shows a prompt, such as "Did anything surprise you while doing it?", and a line below it says the note is used for badges and chapters. Tags are removed.
- **FR-3.2** One submit creates one check-in. Double taps, retries, and reloads do not create duplicates. Check-ins do not create badges; badges come with weekly chapters (FR-6.1).
- **FR-3.3** After saving, the app confirms the save, shows a short quote written by AI for this check-in, and a one- or two-sentence response below it that appears word by word. The player can leave at any point, and the quote and response keep generating. Offline, the result shows no quote or response; both are made once the phone is online and saved with the check-in.
- **FR-3.4** The quote and response are saved with the check-in and shown again in History. The quote is an original line written by the AI and is not attributed to anyone. It fits the quest's theme and the player's reaction, gentler after a dislike, and avoids quotes the player has seen recently. The response fits the quest and the player's feedback. Neither mentions scores, frames a dislike as failure, or invents feelings the player did not write.
- **FR-3.5** The result shows this week's progress: "N more check-ins to unlock this week's chapter", or from 3 check-ins, "This week's chapter is unlocked. It arrives next Monday."

### FR-5 Profile and showcase (changes FR-5)

- **FR-5.1** The header stays the same on both Profile pages. Backgrounds and avatars are chosen from presets, with no image upload.
- **FR-5.2** From a badge's details, "Add to showcase" puts it in an empty slot or replaces one. A badge can fill only one slot. Slots can be reordered, and removing a badge from the showcase does not delete it. A badge whose image is still generating can be shown.

### FR-6 Badge wall (replaces the Preference Map)

- **FR-6.1** Each weekly chapter creates one badge with an AI-generated image, a name, and a one-sentence description, made together with the chapter from that week's check-ins (FR-10). A week that does not unlock a chapter has no badge, so a player's first badge arrives with their first chapter.
- **FR-6.2** The wall shows all badges, newest first. There are no filters.
- **FR-6.3** Tapping a badge shows its name and description, the week it comes from with a link to its chapter, and the showcase action.
- **FR-6.4** A badge that is still generating or failed keeps its place with an "In progress" label and a basic style, and is replaced in place when ready.
- **FR-6.5** The V1 preference table and energizer and drainer lists are removed.

### FR-10 Book and weekly chapters (new)

- **FR-10.1** The contents list has an entry for every week with at least one check-in, newest first. The current week shows its progress.
- **FR-10.2** A finished week with 1 or 2 check-ins shows its dates, check-in count, and "Not unlocked", with no chapter text.
- **FR-10.3** From Monday 4:00 a.m., the new chapter and its badge (FR-6.1) are created, and the chapter shows "Writing" until it is ready. It is then marked unread, with a red dot on the Book tab and on the chapter's entry. The dot clears when the player opens the chapter. If creation fails, the same chapter is retried. A week never gets a second chapter.
- **FR-10.4** A chapter is based on that week's quests, reactions, and notes, and has four parts:
  1. **Title**
  2. **A moment worth keeping:** one to three sentences about a check-in from the week.
  3. **Link to earlier weeks:** one to three sentences connecting this week to check-ins from earlier weeks. If there are no earlier check-ins, it describes this week instead.
  4. **Ideas for next week:** two or three sentences of suggestions based on this week. They do not change which quests the player gets.

  Parts 2 and 3 link to the check-ins they mention. Every check-in a chapter mentions is one the player made.
- **FR-10.5** Chapters use light animation, such as a page turn, fades, and badges appearing. The player can skip it, and it follows the device's reduced-motion setting.
- **FR-10.6** Each chapter stores the quiz result that was current when the week ended, shown as an expandable extra. Later retakes do not change it.
- **FR-10.7** A chapter's text does not change once created. The player can collapse a chapter to its title and tap it to expand it again. Collapsing never deletes the chapter or its check-ins.

### FR-7 History (changes FR-7)

- **FR-7.1** History opens from Book and lists check-ins newest first, with the date, quest, reaction, and note. Tapping one opens the full quest with that check-in below it. It stays read-only.

### FR-8 Language (changes FR-8)

- **FR-8.1** The interface, quests, and quiz are available in Chinese and English. During onboarding, a button at the top of each screen switches the language. After onboarding, the player picks 中文 or English in Settings, opened from Profile.
- **FR-8.2** All AI content (check-in quotes and responses, chapters, badge names and descriptions, and AI quests) is written in both Chinese and English when it is created, and the app shows the player's current language. Switching language shows the other version at once; it does not redraw quests or recreate anything.

### FR-9 Data and sync (changes FR-9)

- **FR-9.1** Guest mode, sign-in, sync, privacy, and data deletion stay as in V1. The new data also belongs to the player: daily sets and swaps, quiz rounds, the showcase, badge status, AI quotes and responses, chapters, and AI quests.
- **FR-9.2** Offline, check-ins on quests already drawn are saved on the device and upload quietly once the phone is back online. There is no offline message; the result looks the same online or offline. The quote and response are made once the phone is online. Retries do not change the check-in time or count the check-in twice. Drawing quests, creating AI content, and restoring on a new device need a connection.
- **FR-9.3** If a check-in syncs after its week has ended and brings the week to 3 check-ins, that week's chapter is created. If the chapter already exists, the check-in is listed in a "Synced later" section at the end of the chapter, with a link to it. The chapter text is not rewritten, and the week's check-in count in the contents is updated.

### FR-11 AI content (new)

- **FR-11.1** Quotes, responses, badges, chapters, and AI quests retry on their own in the background. The player sees no error, and a failure never blocks the daily quests or loses a check-in.
- **FR-11.2** AI content describes only what the player did and wrote. It does not label the player's personality, judge either pole as better, treat the number of check-ins as how much the player likes something, or guess reasons the player did not write.

## Acceptance Criteria

| Scenario | Expected result |
|---|---|
| Reload or reopen the app on the same game day | Same three quests; swap and check-in status unchanged |
| Leave the app open past 4:00 a.m., then come back to it | Today shows the new day's quests |
| Retake the quiz or change quest style after today's draw | Today's set unchanged; the next set uses the new settings |
| Check in, then leave before the response is ready | Check-in counted; the quote and response are saved when ready and shown in History |
| Submit the same check-in twice | One check-in |
| A week unlocks a chapter | One badge is made with the chapter; weeks without a chapter have no badge |
| Every stretch quest was shown in the last 7 days | The draw or swap gives a home quest; nothing repeats |
| The weekly job runs on Monday at 4:00 a.m. | Two new AI quests for each pole join the player's pool and can be drawn from that day |
| Check-ins on Sunday night and Monday at 3:59 a.m. | Count for the week that just ended; 4:00 a.m. counts for the new week |
| A finished week with 1 or 2 check-ins | No chapter; the week shows "Not unlocked" |
| Three check-ins on one day and none on other days | The week unlocks a chapter |
| A new chapter is ready | Red dot on the Book tab and the entry; it clears after opening |
| Complete a new quiz | Profile shows the new date and the retake page the new type; old chapters keep their stored result |
| Switch between Profile pages | Header unchanged; Me shows the Big Five, Badges shows the wall |
| Switch language after a check-in, badge, or chapter is created | Its AI text shows in the new language at once, with nothing recreated |
| An offline check-in syncs after its week ended | Counted once in its original week; chapter created or "Synced later" added |
| AI creation fails | No error shown; the badge or chapter shows "In progress" or "Writing" and is filled in after a retry |

## Non-Functional Requirements

- **NFR-1 Performance.** The Today board loads in under 2 seconds on a normal phone connection. The check-in quote and response usually appear within 5 seconds, and a badge image is usually ready within 60 seconds of its chapter being created.
- **NFR-2 Reliability.** If an upload or AI request fails, the data stays on the device or server and is retried. Nothing is lost.
- **NFR-3 Data deletion.** After the test, a tester's data, including badges, images, chapters, and AI quests, is deleted on request.
- **NFR-4 Access.** Every service the app uses, including the AI models, works from mainland China without a VPN.

## Technical Approach

- **Front end.** React with TypeScript.
- **Back end and data.** Supabase (PostgreSQL, Auth, row-level security, Storage for badge images).
- **AI.** Calls go through Supabase Edge Functions so API keys never reach the browser. The text and image models are to be chosen early in Sprint 2. They must meet NFR-4 and support both Chinese and English.
- **Weekly job.** A scheduled job runs every Monday at 4:00 a.m. China time. It creates chapters for the week that just ended and writes each player's new AI quests. It also picks up chapters and quests that failed, or chapters that became due after a late sync.
- **Hosting.** Vercel.
- **Language.** Interface text comes from Chinese and English translation files.
- **Testing.** Unit tests for game-day and week boundaries, draw and swap rules, and duplicate-free check-ins, plus one end-to-end test of the check-in flow (moved from Sprint 1).

The tables and what each one stores are in data-model.md, which will be updated for the new data in FR-9.1.

## User Test

The Sprint 2 test runs for one week, from Monday 4:00 a.m. to the next Monday 4:00 a.m. Testers are recruited the same way as in Sprint 1. The exit interview takes place after the chapter is created on the following Monday, so testers can read their chapter.

## Open Defaults for Review

- Three showcase slots.
- A 7-day window before quests repeat.
- Two new AI quests per pole each week, written on Monday.
- Up to three sentences per chapter part.
- The check-in quote and response appear within 5 seconds, and a chapter's badge image is ready within 60 seconds.

## References

Cohen, P., Cohen, J., Aiken, L. S., & West, S. G. (1999). The problem of units and the circumstance for POMP. *Multivariate Behavioral Research, 34*(3), 315-346. https://doi.org/10.1207/S15327906MBR3403_2

Marcia, J. E. (1966). Development and validation of ego-identity status. *Journal of Personality and Social Psychology, 3*(5), 551-558. https://doi.org/10.1037/h0023281

Myers, I. B., McCaulley, M. H., Quenk, N. L., & Hammer, A. L. (1998). *MBTI manual: A guide to the development and use of the Myers-Briggs Type Indicator* (3rd ed.). Consulting Psychologists Press.

Soto, C. J., & John, O. P. (2017a). The next Big Five Inventory (BFI-2): Developing and assessing a hierarchical model with 15 facets to enhance bandwidth, fidelity, and predictive power. *Journal of Personality and Social Psychology, 113*(1), 117-143. https://doi.org/10.1037/pspp0000096

Soto, C. J., & John, O. P. (2017b). Short and extra-short forms of the Big Five Inventory-2: The BFI-2-S and BFI-2-XS. *Journal of Research in Personality, 68*, 69-81. https://doi.org/10.1016/j.jrp.2017.02.004

Wu, D. (2016, June 8). *Choosing college subjects in China is a major hassle*. Sixth Tone. https://www.sixthtone.com/news/923

Wu, W., Hao, W., Zeng, G., & Du, W. (2024). From personality types to social labels: The impact of using MBTI on social anxiety among Chinese youth. *Frontiers in Psychology, 15*, Article 1419492. https://doi.org/10.3389/fpsyg.2024.1419492

Zhang, B., Li, Y. M., Li, J., Luo, J., Ye, Y., Yin, L., Chen, Z., Soto, C. J., & John, O. P. (2022). The Big Five Inventory-2 in China: A comprehensive psychometric evaluation in four diverse samples. *Assessment, 29*(6), 1262-1284. https://doi.org/10.1177/10731911211008245
