// Turns the data saved on the device into rows for the Supabase tables
// (docs/data-model.md), works out which check-ins still need uploading, and
// turns downloaded rows back into device data after signing in.
// These functions only compute; remote/sync.ts and remote/auth.ts do the
// network calls.

import type { AttributeId, Side } from '../game/attributes';
import { withId, type Reaction } from '../game/checkIn';
import { REMAINING_ITEMS } from '../game/fullTest';
import { lookOrDefault, type AvatarId, type CoverId, type Look } from '../game/look';
import type { QuestKind, ShownQuest } from '../game/questPicker';
import type { Showcase } from '../game/showcase';
import { SHORT_FORM_ITEMS, type QuizAnswers } from '../game/quiz';
import type { QuizForm, QuizRound } from '../game/quizRounds';
import type { TodayState } from '../game/today';
import type {
  Bilingual,
  Character,
  CheckIn,
  Language,
  PlayerSetup,
  Profile,
  QuestStyle,
  SelfCheck,
} from '../game/types';
import type { QuizProgress } from '../storage/quizProgress';

// Everything the players row is built from. Only the profile is required;
// the other parts are added as the player gets to them.
export interface PlayerData {
  userId: string;
  anonymousId: string;
  profile: Profile;
  look: Look | null; // null until the player picks one
  showcase: Showcase;
  character: Character | null;
  setup: PlayerSetup | null;
  today: TodayState | null;
  language: Language;
}

// Column names match the files in backend/supabase/migrations.
// Not sent: quiz_answers and full_test_at, which hold Sprint 1 data and are
// only read when restoring (see SavedPlayerRow). Quiz rounds have their own
// table.
export interface PlayerRow {
  user_id: string;
  anonymous_id: string;
  name: string;
  consented_at: string;
  cover: CoverId | null;
  avatar: AvatarId | null;
  showcase: Showcase | null; // null in rows saved before the showcase existed
  scores: Record<AttributeId, number> | null;
  sides: Record<AttributeId, Side> | null;
  today: TodayState | null;
  self_check: Record<AttributeId, SelfCheck> | null;
  quest_style: QuestStyle | null;
  focus_attributes: AttributeId[] | null;
  language: Language;
  updated_at: string;
}

export interface CheckInRow {
  user_id: string;
  client_id: string | null; // null for rows uploaded in Sprint 1
  quest_id: string;
  created_at: string;
  kind: QuestKind;
  day: string;
  reaction: Reaction;
  note: string;
  attribute: AttributeId;
  // Not sent: tags (Sprint 1 only), which keeps its default, an empty list.
}

export function playerRow(data: PlayerData, now: Date): PlayerRow {
  const { character, setup } = data;
  return {
    user_id: data.userId,
    anonymous_id: data.anonymousId,
    name: data.profile.name,
    consented_at: data.profile.consentedAt,
    cover: data.look?.cover ?? null,
    avatar: data.look?.avatar ?? null,
    showcase: data.showcase,
    scores: character?.scores ?? null,
    sides: character?.sides ?? null,
    today: data.today,
    self_check: setup?.selfCheck ?? null,
    quest_style: setup?.questStyle ?? null,
    focus_attributes: setup?.focusAttributes ?? null,
    language: data.language,
    updated_at: now.toISOString(),
  };
}

export function checkInRow(userId: string, checkIn: CheckIn): CheckInRow {
  return {
    user_id: userId,
    client_id: checkIn.id,
    quest_id: checkIn.questId,
    created_at: checkIn.createdAt,
    kind: checkIn.kind,
    day: checkIn.day,
    reaction: checkIn.reaction,
    note: checkIn.note,
    attribute: checkIn.attribute,
  };
}

export interface QuizRoundRow {
  user_id: string;
  started_at: string;
  form: QuizForm;
  answers: QuizAnswers;
  item_index: number;
  completed_at: string | null;
  scores: Record<AttributeId, number> | null;
  updated_at: string;
}

export function quizRoundRow(userId: string, round: QuizRound, now: Date): QuizRoundRow {
  return {
    user_id: userId,
    started_at: round.startedAt,
    form: round.form,
    answers: round.answers,
    item_index: round.index,
    completed_at: round.completedAt ?? null,
    scores: round.scores ?? null,
    updated_at: now.toISOString(),
  };
}

// The AI quote and response saved on the server for one check-in, each in
// Chinese and English (null for a language a reply was not written in).
// Only the columns the app needs are downloaded.
export interface CheckInReplyRow {
  check_in_id: string;
  quote_zh: string | null;
  quote_en: string | null;
  response_zh: string | null;
  response_en: string | null;
}

// A check-in's AI quote and response as the app keeps them.
export interface Reply {
  quote: Bilingual;
  response: Bilingual;
}

// Turns the server's columns (quote_zh, quote_en, response_zh, response_en)
// into the app's two-language texts. Missing languages stay missing.
export function replyFromRow(row: Partial<Omit<CheckInReplyRow, 'check_in_id'>>): Reply {
  const pick = (zh?: string | null, en?: string | null): Bilingual => ({
    ...(zh && { zh }),
    ...(en && { en }),
  });
  return { quote: pick(row.quote_zh, row.quote_en), response: pick(row.response_zh, row.response_en) };
}


// What has reached Supabase so far, saved on the device.
export interface SyncState {
  userId: string; // The Supabase user the uploads belong to
  checkInsUploaded: number; // Check-ins are saved oldest first, so the first N are uploaded
}

// The check-ins still to upload for this user. If the user has changed, for
// example because the anonymous user was deleted and a new one signed in,
// everything is uploaded again under the new user.
export function pendingCheckIns(checkIns: CheckIn[], state: SyncState | null, userId: string): CheckIn[] {
  const uploaded = state?.userId === userId ? state.checkInsUploaded : 0;
  return checkIns.slice(uploaded);
}

// Everything written back to the device after signing in to an account
// that already has data (FR-9.1). Today's quests carry over if it is still
// the same game day; otherwise the app picks a new set as usual. Quests
// already checked in or shown today are marked as shown so they do not come
// back (FR-2.2).
export interface RestoredData {
  profile: Profile;
  look: Look | null; // null if the player never picked one
  showcase: Showcase | null; // null if never saved
  quizRounds: QuizRound[]; // Oldest first; empty for a Sprint 1 account
  // Sprint 1 answers. When quizRounds is empty, the app turns these into
  // rounds the first time it reads them (storage/quizRounds.ts).
  quizProgress: QuizProgress;
  fullTestProgress: QuizProgress | null; // null if the full test was never started
  character: Character | null; // null if the quiz was not finished
  setup: PlayerSetup | null; // null if setup was not finished
  checkIns: CheckIn[]; // Oldest first
  today: TodayState | null; // null on a new game day
  // Rebuilt from check-ins and the saved day's quests. Swapped-out quests
  // that were never checked in are not saved on the server, so they are lost.
  shownQuests: ShownQuest[];
}

// The downloaded players row also has the time it was created and the
// Sprint 1 quiz columns.
export type SavedPlayerRow = PlayerRow & {
  created_at: string;
  quiz_answers: QuizAnswers;
  full_test_at: string | null;
};

// currentDay is the game day on this phone (see chinaTime.ts).
export function restoredData(
  player: SavedPlayerRow,
  checkInRows: CheckInRow[],
  quizRoundRows: QuizRoundRow[],
  currentDay: string,
  replyRows: CheckInReplyRow[] = [],
): RestoredData {
  // Each check-in gets its AI quote and response back, matched by its id.
  const replies = new Map(replyRows.map((row) => [row.check_in_id, row]));
  const answers = player.quiz_answers;
  const checkIns = [...checkInRows]
    .sort((a, b) => Date.parse(a.created_at) - Date.parse(b.created_at))
    .map(
      (row): CheckIn =>
        withId({
          // Sprint 1 rows have no client_id; withId gives them their fixed id.
          ...(row.client_id && { id: row.client_id }),
          questId: row.quest_id,
          kind: row.kind,
          day: row.day,
          createdAt: new Date(row.created_at).toISOString(),
          reaction: row.reaction,
          note: row.note,
          attribute: row.attribute,
        }),
    )
    .map((checkIn) => {
      const row = replies.get(checkIn.id);
      return row ? { ...checkIn, ...replyFromRow(row) } : checkIn;
    });

  const startedFullTest = REMAINING_ITEMS.some((item) => answers[item.id] !== undefined);
  const savedToday = player.today; // The last game day saved, maybe not today
  return {
    profile: { name: player.name, consentedAt: player.consented_at },
    look: player.cover || player.avatar ? lookOrDefault(player) : null,
    showcase: player.showcase ?? null,
    quizRounds: [...quizRoundRows]
      .sort((a, b) => Date.parse(a.started_at) - Date.parse(b.started_at))
      .map(
        (row): QuizRound => ({
          form: row.form,
          answers: row.answers,
          index: row.item_index,
          // Supabase returns times as "+00:00"; saved times use "Z".
          startedAt: new Date(row.started_at).toISOString(),
          ...(row.completed_at && { completedAt: new Date(row.completed_at).toISOString() }),
          ...(row.scores && { scores: row.scores }),
        }),
      ),
    quizProgress: { answers, index: resumeIndex(SHORT_FORM_ITEMS, answers) },
    fullTestProgress: startedFullTest ? { answers, index: resumeIndex(REMAINING_ITEMS, answers) } : null,
    character:
      player.scores && player.sides
        ? {
            scores: player.scores,
            sides: player.sides,
            createdAt: player.created_at,
            ...(player.full_test_at && { fullTestAt: player.full_test_at }),
          }
        : null,
    setup:
      player.self_check && player.quest_style && player.focus_attributes
        ? {
            selfCheck: player.self_check,
            questStyle: player.quest_style,
            focusAttributes: player.focus_attributes,
            completedAt: player.updated_at,
          }
        : null,
    checkIns,
    today: savedToday?.day === currentDay ? savedToday : null,
    shownQuests: [
      ...checkIns.map((checkIn) => ({ questId: checkIn.questId, day: checkIn.day })),
      ...(savedToday?.quests.map((quest) => ({ questId: quest.questId, day: savedToday.day })) ?? []),
    ],
  };
}

// The first unanswered item, or the last item if all are answered.
function resumeIndex(items: { id: number }[], answers: QuizAnswers): number {
  const index = items.findIndex((item) => answers[item.id] === undefined);
  return index === -1 ? items.length - 1 : index;
}
