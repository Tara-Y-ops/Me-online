// Root component. Shows one of four stages, based on what is saved:
// 1. No profile yet: onboarding (Welcome, Consent, Name).
// 2. Profile but no character: the quiz, resuming where it stopped.
// 3. Character but no player setup: initial character, self-check, quest style.
// 4. Setup saved: the main pages (see screens/Main.tsx).
// Navigation is plain React state (no router library) to keep it simple.
// The language button sits above the first three stages. After that, the
// language is switched in Settings (PRD v2 FR-8.1).
import { useEffect, useState } from 'react';
import { LanguageButton } from './components/LanguageButton';
import { SHORT_FORM_ITEMS, type QuizAnswers } from './game/quiz';
import type { Character, Language, PlayerSetup, Profile } from './game/types';
import { syncToServer } from './remote/sync';
import { Main } from './screens/Main';
import { CharacterSetup } from './screens/onboarding/CharacterSetup';
import { Onboarding } from './screens/onboarding/Onboarding';
import { QuizScreen } from './screens/onboarding/QuizScreen';
import { loadCharacter } from './storage/character';
import { loadLanguage, saveLanguage } from './storage/language';
import { loadPlayerSetup, savePlayerSetup } from './storage/playerSetup';
import { loadProfile, saveProfile } from './storage/profile';
import { finishRound, resumeOrStartRound, saveRoundProgress } from './storage/quizRounds';
import { setLanguage, TEXT } from './text';

function App() {
  const [profile, setProfile] = useState<Profile | null>(() => loadProfile());
  const [character, setCharacter] = useState<Character | null>(() => loadCharacter());
  const [setup, setSetup] = useState<PlayerSetup | null>(() => loadPlayerSetup());
  // main.tsx has already applied the saved language to TEXT.
  const [language, setLanguageState] = useState<Language>(loadLanguage);

  // Uploads the player's data whenever it changes: after Name, the quiz, and
  // the setup.
  useEffect(() => {
    syncToServer();
  }, [profile, character, setup]);

  // Saved right after Name, so closing the app during the quiz keeps the name.
  function finishOnboarding(newProfile: Profile) {
    saveProfile(newProfile);
    setProfile(newProfile);
  }

  // The first quiz is the player's first round, the 15-item short form
  // (PRD v2 FR-1.1). Finishing it sets the character's scores.
  function finishQuiz(answers: QuizAnswers) {
    setCharacter(finishRound(answers));
  }

  function saveSetup(newSetup: PlayerSetup) {
    savePlayerSetup(newSetup);
    setSetup(newSetup);
  }

  // Sets the interface language. Changing this state re-renders every screen
  // with the new TEXT, without losing the player's place.
  function changeLanguage(next: Language) {
    saveLanguage(next);
    setLanguage(next);
    setLanguageState(next);
    syncToServer(); // The language is saved in the players row for the research
  }

  function currentScreen() {
    if (!profile) {
      return <Onboarding onFinish={finishOnboarding} />;
    }
    if (!character) {
      return (
        <QuizScreen
          title={TEXT.quiz.title}
          items={SHORT_FORM_ITEMS}
          loadProgress={() => resumeOrStartRound('short')}
          saveProgress={saveRoundProgress}
          onFinish={finishQuiz}
        />
      );
    }
    if (!setup) {
      return <CharacterSetup character={character} onFinish={saveSetup} />;
    }
    return (
      <Main
        profile={profile}
        character={character}
        setup={setup}
        onCharacterChange={setCharacter}
        onSetupChange={saveSetup}
        language={language}
        onChangeLanguage={changeLanguage}
      />
    );
  }

  return (
    <div className="app">
      {!setup && <LanguageButton onClick={() => changeLanguage(language === 'zh' ? 'en' : 'zh')} />}
      {currentScreen()}
    </div>
  );
}

export default App;
