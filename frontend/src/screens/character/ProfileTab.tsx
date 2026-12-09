import { BadgeWall, BadgeDetail } from './BadgeWall';
import { mergeRewards, type Collection, type Reward } from '../../game/rewards';
import type { CheckIn } from '../../game/types';
import { loadLanguage } from '../../storage/language';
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
  collection: Collection;
  checkIns: CheckIn[];
  profile: Profile;
  checkInCount: number;
  look: Look;
  onEditLook: () => void;
  onOpenSettings: () => void;
}

export function ProfileTab(props: ProfileTabProps) {
  const { profile, checkInCount, look, onEditLook, onOpenSettings, collection, checkIns, ...meProps } = props;
  const rewards = mergeRewards(checkIns, collection, loadLanguage());
  const [selected, setSelected] = useState<Reward | null>(null);
  const activeReward = selected && rewards.find(r => r.day === selected.day && r.questId === selected.questId);
  const activeCheckIn = activeReward && checkIns.find(c => c.day === activeReward.day && c.questId === activeReward.questId);
  const [page, setPage] = useState<ProfilePage>('me');

  return (
    <>
      <ProfileHeader
        collection={collection}
        rewards={rewards}
        onBadge={setSelected}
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

      {page === 'me' ? <MePage {...meProps} /> : <BadgeWall rewards={rewards} checkIns={checkIns} onOpen={setSelected} />}
      {activeReward && activeCheckIn && <BadgeDetail reward={activeReward} checkIn={activeCheckIn} collection={collection} onClose={() => setSelected(null)} />}
    </>
  );
}
