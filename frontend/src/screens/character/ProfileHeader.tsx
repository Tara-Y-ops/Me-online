// The top of the Profile tab, the same on both pages (PRD v2 FR-5.1): a cover
// area, the avatar and name, the check-in count, and the three showcase
// slots. Cover and avatar presets come later; for now both are placeholders.
// Badges arrive in a later part, so every showcase slot is empty for now.

import { Image, Plus, User } from 'lucide-react';
import { TEXT } from '../../text';

// Three showcase slots (PRD v2 open defaults).
const SHOWCASE_SLOTS = 3;

interface ProfileHeaderProps {
  name: string;
  checkInCount: number;
}

export function ProfileHeader({ name, checkInCount }: ProfileHeaderProps) {
  return (
    <div className="profile-header">
      <div className="profile-cover">
        <Image size={28} aria-hidden="true" />
      </div>

      <div className="profile-identity">
        <div className="avatar">
          <User size={32} aria-hidden="true" />
        </div>
        <div>
          <p className="profile-name">{name}</p>
          <p className="hint">{TEXT.characterTab.checkInCount(checkInCount)}</p>
        </div>
      </div>

      <h2 className="profile-label">{TEXT.profile.showcase}</h2>
      <div className="showcase">
        {Array.from({ length: SHOWCASE_SLOTS }, (_, i) => (
          <div key={i} className="showcase-slot">
            <Plus size={20} aria-hidden="true" />
            <span>{TEXT.profile.emptySlot}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
