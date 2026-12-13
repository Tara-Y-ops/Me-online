// The app after onboarding: the three tabs (Today, Book, Profile) with the
// bottom navigation bar, and the full-screen pages opened from them. Today's
// quests and the check-ins live here so all these pages share them.
// Each tab and its pages live in their own folder: today/, book/, history/,
// character/ (the Profile tab), and account/.

import { useEffect, useState } from 'react';
import { BottomNav, type Tab } from '../components/BottomNav';
import { gameDay } from '../game/chinaTime';
import { findQuest } from '../game/quests';
import { itemsFor, type QuizForm } from '../game/quizRounds';
import { canSwap } from '../game/today';
import { checkInsInWeek, weekOf } from '../game/week';
import type { Character, CheckIn, CheckInForm, Language, PlayerSetup, Profile } from '../game/types';
import { getAccountEmail, signOut } from '../remote/auth';
import { markChapterRead } from '../remote/chapters';
import { SYNCED_EVENT, syncToServer } from '../remote/sync';
import { loadChapters, markReadOnDevice } from '../storage/chapters';
import { loadCheckIns, submitCheckIn } from '../storage/checkIns';
import { loadLook, saveLook } from '../storage/look';
import { loadShowcase, saveShowcase } from '../storage/showcase';
import { finishRound, resumeOrStartRound, saveRoundProgress, startNewRound } from '../storage/quizRounds';
import { openToday, swapTodayQuest } from '../storage/todayQuests';
import { TEXT } from '../text';
import { AuthScreen } from './account/AuthScreen';
import { BookTab, weekRange } from './book/BookTab';
import { ChapterScreen } from './book/ChapterScreen';
import { BadgeScreen } from './character/BadgeScreen';
import { EditLookScreen } from './character/EditLookScreen';
import { ProfileTab } from './character/ProfileTab';
import { SettingsScreen } from './character/SettingsScreen';
import { RetakeScreen } from './character/RetakeScreen';
import { HistoryDetail } from './history/HistoryDetail';
import { HistoryScreen } from './history/HistoryScreen';
import { QuestStyleScreen } from './onboarding/QuestStyleScreen';
import { QuizScreen } from './onboarding/QuizScreen';
import { CheckInResultCard } from './today/CheckInResultCard';
import { CheckInScreen } from './today/CheckInScreen';
import { QuestDetail } from './today/QuestDetail';
import { TodayTab } from './today/TodayTab';

// What fills the screen: the tabs, or one full-screen page on top of them.
// Quest positions are indexes into today's quests; historyDetail's index is
// into the check-ins.
type Page =
  | { name: 'tabs' }
  | { name: 'questDetail'; index: number }
  // Opened from a quest card or the detail page; back returns there.
  | { name: 'checkIn'; index: number; from: 'tabs' | 'questDetail' }
  // The check-in just saved, shown until "完成" is tapped.
  | { name: 'result'; checkIn: CheckIn }
  // Opened from the Book tab, or from Today when all quests are done; back
  // returns to that tab.
  | { name: 'history' }
  // backTo: where back returns; History unless opened from a chapter.
  | { name: 'historyDetail'; index: number; backTo?: Page }
  | { name: 'chapter'; week: string }
  | { name: 'badge'; week: string }
  // Retake the quiz from Profile, then answer a round of the chosen form.
  | { name: 'retake' }
  | { name: 'retakeQuiz'; form: QuizForm }
  | { name: 'editLook' }
  // Settings, and the pages opened from it; back returns to settings.
  | { name: 'settings' }
  | { name: 'questStyle' }
  | { name: 'auth' };

const TABS: Page = { name: 'tabs' };

interface MainProps {
  profile: Profile;
  character: Character;
  setup: PlayerSetup;
  onCharacterChange: (character: Character) => void; // After a quiz round is finished
  onSetupChange: (setup: PlayerSetup) => void; // After changing the quest style
  language: Language;
  onChangeLanguage: (language: Language) => void; // From settings
}

export function Main(props: MainProps) {
  const { profile, character, setup, onCharacterChange, onSetupChange, language, onChangeLanguage } = props;
  // The app opens on the Today board (docs/user-flows.md).
  const [tab, setTab] = useState<Tab>('today');
  const [page, setPage] = useState<Page>(TABS);
  // Loads today's saved quests, or picks a new set on a new game day.
  const [today, setToday] = useState(() => openToday(character, setup));
  const [checkIns, setCheckIns] = useState(loadCheckIns);
  // Chapters are downloaded by the background sync; they are read again
  // whenever the tab changes or a sync finishes, so new ones show up (FR-10.3).
  const [chapters, setChapters] = useState(loadChapters);
  const [showcase, setShowcase] = useState(loadShowcase);
  useEffect(() => {
    setChapters(loadChapters());
  }, [tab]);
  useEffect(() => {
    const reload = () => setChapters(loadChapters());
    window.addEventListener(SYNCED_EVENT, reload);
    return () => window.removeEventListener(SYNCED_EVENT, reload);
  }, []);
  // The signed-in email, or null for an anonymous player.
  const [accountEmail, setAccountEmail] = useState<string | null>(null);

  useEffect(() => {
    getAccountEmail().then(setAccountEmail);
  }, []);

  // Uploads today's quests whenever they change: a new day's set, a swap, or
  // a check-in.
  useEffect(() => {
    syncToServer();
  }, [today]);

  // If the app was left open past 4:00 a.m., the new game day starts when the
  // player comes back to it (PRD v2 FR-2.6). Any open page belonged to the old
  // day's quests, so it closes and Today shows the new set. A note typed but
  // not submitted is not kept.
  useEffect(() => {
    function startNewDay() {
      if (document.visibilityState === 'visible' && gameDay() !== today.day) {
        setToday(openToday(character, setup));
        setPage(TABS);
        setTab('today');
      }
    }
    document.addEventListener('visibilitychange', startNewDay);
    return () => document.removeEventListener('visibilitychange', startNewDay);
  }, [today, character, setup]);

  // History reads the check-ins again when it opens, so AI replies filled in
  // by the background sync since then show up (FR-11.1).
  useEffect(() => {
    if (page.name === 'history') {
      setCheckIns(loadCheckIns());
    }
  }, [page.name]);

  // Opening a chapter clears its unread dot (FR-10.3).
  function openChapter(week: string) {
    setChapters(markReadOnDevice(week));
    markChapterRead(week);
    setPage({ name: 'chapter', week });
  }

  function swap(index: number) {
    setToday(swapTodayQuest(today, index, character, setup));
  }

  // Saves the check-in and shows the result card.
  function saveCheckIn(index: number, form: CheckInForm) {
    const saved = submitCheckIn(today, today.quests[index].questId, form);
    setToday(saved.today);
    // Read back from storage, so a repeated save never shows twice.
    setCheckIns(loadCheckIns());
    setPage({ name: 'result', checkIn: saved.checkIn });
  }

  switch (page.name) {
    case 'result':
      return (
        <CheckInResultCard
          checkIn={page.checkIn}
          weekCount={checkInsInWeek(checkIns, weekOf(page.checkIn.day))}
          onReplySaved={() => setCheckIns(loadCheckIns())}
          // "完成" goes back to the Today tab.
          onDone={() => {
            setPage(TABS);
            setTab('today');
          }}
        />
      );

    case 'checkIn': {
      const { index, from } = page;
      const item = today.quests[index];
      return (
        <CheckInScreen
          quest={findQuest(item.questId)}
          kind={item.kind}
          onBack={() => setPage(from === 'questDetail' ? { name: 'questDetail', index } : TABS)}
          onSave={(form) => saveCheckIn(index, form)}
        />
      );
    }

    case 'questDetail': {
      const { index } = page;
      const item = today.quests[index];
      return (
        <QuestDetail
          quest={findQuest(item.questId)}
          kind={item.kind}
          done={today.doneQuestIds.includes(item.questId)}
          canSwap={canSwap(today, index)}
          swapUsed={today.swapUsed}
          onBack={() => setPage(TABS)}
          onCheckIn={() => setPage({ name: 'checkIn', index, from: 'questDetail' })}
          onSwap={() => swap(index)}
        />
      );
    }

    case 'history':
      return (
        <HistoryScreen
          checkIns={checkIns}
          onOpen={(index) => setPage({ name: 'historyDetail', index })}
          onBack={() => setPage(TABS)}
          onGoToday={() => {
            setPage(TABS);
            setTab('today');
          }}
        />
      );

    case 'historyDetail':
      return (
        <HistoryDetail
          checkIn={checkIns[page.index]}
          onBack={() => setPage(page.backTo ?? { name: 'history' })}
        />
      );

    case 'badge': {
      const chapter = chapters.find((c) => c.week === page.week);
      if (!chapter) {
        return null;
      }
      return (
        <BadgeScreen
          chapter={chapter}
          weekLabel={weekRange(chapter.week)}
          chapters={chapters}
          showcase={showcase}
          onShowcaseChange={(next) => {
            setShowcase(next);
            saveShowcase(next);
            syncToServer(); // The showcase belongs to the player (FR-9.1)
          }}
          onOpenChapter={() => openChapter(chapter.week)}
          onBack={() => setPage(TABS)}
        />
      );
    }

    case 'chapter': {
      const chapter = chapters.find((c) => c.week === page.week);
      if (!chapter) {
        return null;
      }
      return (
        <ChapterScreen
          chapter={chapter}
          weekLabel={weekRange(chapter.week)}
          checkIns={checkIns}
          onOpenCheckIn={(index) => setPage({ name: 'historyDetail', index, backTo: page })}
          onBack={() => setPage(TABS)}
        />
      );
    }

    case 'retake':
      return (
        <RetakeScreen
          onBack={() => setPage(TABS)}
          onResume={(form) => setPage({ name: 'retakeQuiz', form })}
          onStart={(form) => {
            startNewRound(form);
            setPage({ name: 'retakeQuiz', form });
          }}
        />
      );

    case 'retakeQuiz':
      return (
        <QuizScreen
          title={TEXT.quizForms[page.form]}
          items={itemsFor(page.form)}
          // The round was started on the retake page; this resumes it.
          loadProgress={() => resumeOrStartRound(page.form)}
          saveProgress={saveRoundProgress}
          // Progress is kept, so the round can be continued later.
          onExit={() => setPage({ name: 'retake' })}
          // The new result shows on Profile at once. Today's quests stay the
          // same; the next draw uses it (FR-2.5).
          onFinish={(answers) => {
            onCharacterChange(finishRound(answers));
            setPage(TABS);
          }}
        />
      );

    case 'editLook':
      return (
        <EditLookScreen
          current={loadLook()}
          onBack={() => setPage(TABS)}
          onSave={(look) => {
            saveLook(look);
            syncToServer();
            setPage(TABS);
          }}
        />
      );

    case 'settings':
      return (
        <SettingsScreen
          setup={setup}
          accountEmail={accountEmail}
          onBack={() => setPage(TABS)}
          onEditStyle={() => setPage({ name: 'questStyle' })}
          onSignIn={() => setPage({ name: 'auth' })}
          onSignOut={signOut}
          language={language}
          onChangeLanguage={onChangeLanguage}
        />
      );

    case 'questStyle':
      return (
        <QuestStyleScreen
          current={setup}
          onBack={() => setPage({ name: 'settings' })}
          onFinish={(questStyle, focusAttributes) => {
            onSetupChange({ ...setup, questStyle, focusAttributes });
            setPage({ name: 'settings' });
          }}
        />
      );

    case 'auth':
      return (
        <AuthScreen
          initialTab="signUp"
          onBack={() => setPage({ name: 'settings' })}
          onSkip={() => setPage({ name: 'settings' })}
          onSignedIn={(email) => {
            setAccountEmail(email);
            setPage({ name: 'settings' });
          }}
        />
      );

    case 'tabs':
      return (
        <>
          {/* Today is laid out as a column that fills the screen. */}
          <main className={tab === 'today' ? 'screen screen-fill' : 'screen'}>
            {tab === 'today' && (
              <TodayTab
                today={today}
                onOpen={(index) => setPage({ name: 'questDetail', index })}
                onCheckIn={(index) => setPage({ name: 'checkIn', index, from: 'tabs' })}
                onViewHistory={() => setPage({ name: 'history' })}
              />
            )}
            {tab === 'book' && (
              <BookTab
                checkIns={checkIns}
                currentWeek={weekOf(gameDay())}
                chapters={chapters}
                onOpenChapter={openChapter}
                onOpenHistory={() => setPage({ name: 'history' })}
              />
            )}
            {tab === 'profile' && (
              <ProfileTab
                profile={profile}
                character={character}
                checkInCount={checkIns.length}
                look={loadLook()}
                onEditLook={() => setPage({ name: 'editLook' })}
                onOpenSettings={() => setPage({ name: 'settings' })}
                onRetake={() => setPage({ name: 'retake' })}
                chapters={chapters}
                showcase={showcase}
                onOpenBadge={(week) => setPage({ name: 'badge', week })}
              />
            )}
          </main>
          <BottomNav current={tab} onChange={setTab} unreadBook={chapters.some((c) => !c.readAt)} />
        </>
      );
  }
}
