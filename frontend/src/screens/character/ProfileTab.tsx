// Profile tab (PRD v2 "Pages", FR-5.1): the shared header, then two pages
// switched by tabs: Me (default) and Badges. The header stays the same on
// both. Badges shows the badge wall (FR-6.2).

import { useState } from 'react';
import type { Look } from '../../game/look';
import type { Showcase } from '../../game/showcase';
import type { Chapter, Profile } from '../../game/types';
import { BadgesPage } from './BadgesPage';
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
  chapters: Chapter[]; // Newest first; each has one badge
  showcase: Showcase;
  onOpenBadge: (week: string) => void;
}

export function ProfileTab(props: ProfileTabProps) {
  const { profile, checkInCount, look, onEditLook, onOpenSettings, chapters, showcase, onOpenBadge, ...meProps } = props;
  const [page, setPage] = useState<ProfilePage>('me');

  return (
    <>
      <ProfileHeader
        name={profile.name}
        checkInCount={checkInCount}
        look={look}
        onEditLook={onEditLook}
        onOpenSettings={onOpenSettings}
        chapters={chapters}
        showcase={showcase}
        onOpenBadge={onOpenBadge}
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

      {page === 'me' ? <MePage {...meProps} /> : <BadgesPage chapters={chapters} onOpenBadge={onOpenBadge} />}
    </>
  );
}
