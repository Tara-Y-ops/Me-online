// Settings, opened from the gear on the Profile cover (PRD v2 "Pages"):
// - Play: quest style and focus attributes. Both open the existing page to
//   change them; changes apply from the next 4:00 a.m. refresh (FR-2.5).
// - Account: sign in or sign up as a guest, or the email and sign-out once
//   signed in (FR-9.1).
// - General: the language. Tapping it shows 中文 and English to pick from
//   (FR-8.1); content already made by the AI keeps its language (FR-8.2).

import { Check, ChevronDown, ChevronRight } from 'lucide-react';
import { useState } from 'react';
import { PageHeader } from '../../components/PageHeader';
import type { Language, PlayerSetup } from '../../game/types';
import { TEXT } from '../../text';

// Each language's name in that language, so a player can always find their own.
const LANGUAGE_NAMES: Record<Language, string> = { zh: '中文', en: 'English' };
const LANGUAGES: Language[] = ['zh', 'en'];

interface SettingsScreenProps {
  setup: PlayerSetup;
  accountEmail: string | null; // null for an anonymous player
  onBack: () => void;
  onEditStyle: () => void;
  onSignIn: () => void;
  onSignOut: () => void;
  language: Language;
  onChangeLanguage: (language: Language) => void;
}

export function SettingsScreen(props: SettingsScreenProps) {
  const { setup, accountEmail, onBack, onEditStyle, onSignIn, onSignOut, language, onChangeLanguage } = props;
  const t = TEXT.settings;
  // Whether the two language options are showing under the language row.
  const [choosingLanguage, setChoosingLanguage] = useState(false);
  const focusNames = setup.focusAttributes.map((attribute) => TEXT.attributeNames[attribute]);

  return (
    <div className="page">
      <PageHeader title={t.title} onBack={onBack} />

      <div className="page-body">
        <h2 className="settings-heading">{t.play}</h2>
        <div className="settings-group">
          <SettingsRow
            label={t.questStyle}
            value={TEXT.questStyle.options[setup.questStyle].title}
            onClick={onEditStyle}
          />
          <SettingsRow label={t.focus} value={t.focusValue(focusNames)} onClick={onEditStyle} />
        </div>
        <p className="hint settings-note">{t.playNote}</p>

        <h2 className="settings-heading">{t.account}</h2>
        <div className="settings-group">
          {accountEmail ? (
            <SettingsRow label={t.signInSync} value={accountEmail} />
          ) : (
            <SettingsRow label={t.signInSync} value={t.guest} onClick={onSignIn} />
          )}
        </div>

        <h2 className="settings-heading">{t.general}</h2>
        <div className="settings-group">
          <SettingsRow
            label={t.language}
            value={LANGUAGE_NAMES[language]}
            open={choosingLanguage}
            onClick={() => setChoosingLanguage(!choosingLanguage)}
          />
          {choosingLanguage &&
            LANGUAGES.map((option) => (
              <button
                key={option}
                type="button"
                role="radio"
                aria-checked={option === language}
                className="settings-row settings-option"
                onClick={() => {
                  onChangeLanguage(option);
                  setChoosingLanguage(false);
                }}
              >
                <span>{LANGUAGE_NAMES[option]}</span>
                {option === language && <Check size={18} aria-hidden="true" />}
              </button>
            ))}
        </div>
        <p className="hint settings-note">{t.languageNote}</p>

        {/* Signing out clears the device and returns to the welcome screen. */}
        {accountEmail && (
          <button type="button" className="text-button" onClick={onSignOut}>
            {t.signOut}
          </button>
        )}
      </div>
    </div>
  );
}

// One row: label on the left, current value on the right, and an arrow if
// tapping it does something. `open` is for a row that shows options under
// it: the arrow points down while they show.
interface SettingsRowProps {
  label: string;
  value: string;
  open?: boolean;
  onClick?: () => void;
}

function SettingsRow({ label, value, open, onClick }: SettingsRowProps) {
  const Arrow = open ? ChevronDown : ChevronRight;
  const content = (
    <>
      <span>{label}</span>
      <span className="settings-value">
        <span className="settings-value-text">{value}</span>
        {onClick && <Arrow size={18} aria-hidden="true" />}
      </span>
    </>
  );
  return onClick ? (
    <button type="button" className="settings-row" aria-expanded={open} onClick={onClick}>
      {content}
    </button>
  ) : (
    <div className="settings-row">{content}</div>
  );
}
