// The top of the Profile tab, the same on both pages (PRD v2 FR-5.1): the
// cover and avatar the player picked, the settings gear and "编辑形象" on the
// cover, the name, the check-in and badge counts, and the three showcase
// slots (FR-5.2). A slot with a badge opens its details.

import { Pencil, Plus, Settings } from 'lucide-react';
import { BadgeImage } from '../../components/BadgeImage';
import { AVATAR_ICONS, COVER_BACKGROUNDS } from '../../components/lookPresets';
import type { Look } from '../../game/look';
import type { Showcase } from '../../game/showcase';
import type { Chapter } from '../../game/types';
import { localizeAi, TEXT } from '../../text';

interface ProfileHeaderProps {
  name: string;
  checkInCount: number;
  look: Look;
  onEditLook: () => void;
  onOpenSettings: () => void;
  chapters: Chapter[]; // Each has one badge
  showcase: Showcase;
  onOpenBadge: (week: string) => void;
}

export function ProfileHeader(props: ProfileHeaderProps) {
  const { name, checkInCount, look, onEditLook, onOpenSettings, chapters, showcase, onOpenBadge } = props;
  const Avatar = AVATAR_ICONS[look.avatar];

  return (
    <div className="profile-header">
      <div className="profile-cover" style={{ background: COVER_BACKGROUNDS[look.cover] }}>
        <button type="button" className="settings-button" aria-label={TEXT.settings.open} onClick={onOpenSettings}>
          <Settings size={20} aria-hidden="true" />
        </button>
        <button type="button" className="edit-look-button" onClick={onEditLook}>
          <Pencil size={14} aria-hidden="true" />
          {TEXT.editLook.title}
        </button>
      </div>

      <div className="profile-identity">
        <div className="avatar">
          <Avatar size={32} aria-hidden="true" />
        </div>
        <div>
          <p className="profile-name">{name}</p>
          <p className="hint">
            {TEXT.characterTab.checkInCount(checkInCount)} · {TEXT.profile.badgeCount(chapters.length)}
          </p>
        </div>
      </div>

      <h2 className="profile-label">{TEXT.profile.showcase}</h2>
      <div className="showcase">
        {showcase.map((week, i) => {
          const chapter = week ? chapters.find((c) => c.week === week) : undefined;
          return chapter ? (
            <button key={i} type="button" className="showcase-slot showcase-slot-filled" onClick={() => onOpenBadge(chapter.week)}>
              <BadgeImage path={chapter.badge.imagePath} alt={localizeAi(chapter.badge.name)} size={56} />
              <span>{localizeAi(chapter.badge.name)}</span>
            </button>
          ) : (
            <div key={i} className="showcase-slot">
              <Plus size={20} aria-hidden="true" />
              <span>{TEXT.profile.emptySlot}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
