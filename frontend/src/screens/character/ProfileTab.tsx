// Profile tab (PRD v2 "Pages", FR-5.1): the shared header, then two pages
// switched by tabs: Me (default) and Badges. The header stays the same on
// both. The Badges page is empty until badges are added (FR-6).

import { useState } from 'react';
import type { Look } from '../../game/look';
import type { Profile } from '../../game/types';
import { TEXT } from '../../text';
import { MePage, type MePageProps } from './MePage';
import { ProfileHeader } from './ProfileHeader';

type ProfilePage = 'me' | 'badges';
const PAGES: ProfilePage[] = ['me', 'badges'];

interface ProfileTabProps extends MePageProps {
  profile: Profile;
  checkInCount: number;
  look: Look;
  onEditLook: () => void;
  onOpenSettings: () => void;
}

export function ProfileTab(props: ProfileTabProps) {
  const { profile, checkInCount, look, onEditLook, onOpenSettings, ...meProps } = props;
  const [page, setPage] = useState<ProfilePage>('me');

  return (
    <>
      <ProfileHeader
        name={profile.name}
        checkInCount={checkInCount}
        look={look}
        onEditLook={onEditLook}
        onOpenSettings={onOpenSettings}
      />

      <div className="profile-tabs" role="tablist">
        {PAGES.map((value) => (
          <button
            key={value}
            type="button"
            role="tab"
            aria-selected={value === page}
            className="profile-tab"
            onClick={() => setPage(value)}
          >
            {TEXT.profile.pages[value]}
          </button>
        ))}
      </div>

      {page === 'me' ? <MePage {...meProps} /> : <p className="hint badges-empty">{TEXT.profile.badgesEmpty}</p>}
    </>
  );
}
