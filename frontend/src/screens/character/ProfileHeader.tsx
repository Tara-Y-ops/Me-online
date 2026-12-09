import { useState } from 'react';
import { BadgeArt } from '../../components/CollectionUI';
import type { Collection, Reward } from '../../game/rewards';
import { updateShowcase } from '../../remote/collection';
import { v2 } from '../../text/v2';
// The top of the Profile tab, the same on both pages (PRD v2 FR-5.1): the
// cover and avatar the player picked, the settings gear and "编辑形象" on the
// cover, the name, the check-in count, and the three showcase slots.
// Badges arrive in a later part, so every showcase slot is empty for now.

import { Pencil, Plus, Settings } from 'lucide-react';
import { AVATAR_ICONS, COVER_BACKGROUNDS } from '../../components/lookPresets';
import type { Look } from '../../game/look';
import { TEXT } from '../../text';

// Three showcase slots (PRD v2 open defaults).
const SHOWCASE_SLOTS = 3;

interface ProfileHeaderProps {
  collection: Collection;
  rewards: Reward[];
  onBadge: (reward: Reward) => void;
  name: string;
  checkInCount: number;
  look: Look;
  onEditLook: () => void;
  onOpenSettings: () => void;
}

export function ProfileHeader({ name, checkInCount, look, onEditLook, onOpenSettings, collection, rewards, onBadge }: ProfileHeaderProps) {
  const [error, setError] = useState(false);
  const [busy, setBusy] = useState(false);
  async function change(index: number, move: boolean) {
    const slots = [...collection.showcase];
    if (move && index > 0) [slots[index - 1], slots[index]] = [slots[index], slots[index - 1]];
    else slots[index] = null;
    setBusy(true); setError(false);
    try { await updateShowcase(slots); } catch { setError(true); } finally { setBusy(false); }
  }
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
          <p className="hint">{TEXT.characterTab.checkInCount(checkInCount)}</p>
        </div>
      </div>

      {error && <p role="alert">{v2().retrySave}</p>}
      <h2 className="profile-label">{TEXT.profile.showcase}</h2>
      <div className="showcase">
        {Array.from({ length: SHOWCASE_SLOTS }, (_, i) => {
          const badge = rewards.find(r => r.id === collection.showcase[i]);
          return <div key={i} className="showcase-item">{badge ? <>
            <button className="showcase-badge" type="button" onClick={() => onBadge(badge)} aria-label={badge.name || v2().creating}><BadgeArt reward={badge}/></button>
            <div className="showcase-actions"><button type="button" disabled={busy} onClick={() => void change(i, false)}>{v2().remove}</button>{i > 0 && <button type="button" disabled={busy} onClick={() => void change(i, true)}>{v2().previous}</button>}</div>
          </> : <div className="showcase-slot"><Plus size={20} aria-hidden="true"/><span>{TEXT.profile.emptySlot}</span></div>}</div>;
        })}
      </div>
    </div>
  );
}
