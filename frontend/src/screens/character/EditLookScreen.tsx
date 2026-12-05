// Edit the Profile look (PRD v2 FR-5.1): pick a cover and an avatar from the
// presets, with a live preview. No image upload. "保存" saves both and
// returns; back leaves without saving.

import { useState } from 'react';
import { PageHeader } from '../../components/PageHeader';
import { AVATAR_ICONS, COVER_BACKGROUNDS } from '../../components/lookPresets';
import { AVATAR_IDS, COVER_IDS, type Look } from '../../game/look';
import { TEXT } from '../../text';

interface EditLookScreenProps {
  current: Look;
  onBack: () => void;
  onSave: (look: Look) => void;
}

export function EditLookScreen({ current, onBack, onSave }: EditLookScreenProps) {
  const [look, setLook] = useState<Look>(current);
  const Avatar = AVATAR_ICONS[look.avatar];

  return (
    <div className="page">
      <PageHeader title={TEXT.editLook.title} onBack={onBack} />

      <div className="page-body">
        {/* Preview: the cover with the avatar on its lower edge. */}
        <div className="look-preview" style={{ background: COVER_BACKGROUNDS[look.cover] }}>
          <div className="avatar">
            <Avatar size={32} aria-hidden="true" />
          </div>
        </div>

        <h2 className="profile-label">{TEXT.editLook.cover}</h2>
        <div className="look-grid look-grid-covers" role="radiogroup" aria-label={TEXT.editLook.cover}>
          {COVER_IDS.map((id, i) => (
            <button
              key={id}
              type="button"
              role="radio"
              aria-checked={id === look.cover}
              aria-label={TEXT.editLook.coverOption(i + 1)}
              className="look-cover"
              style={{ background: COVER_BACKGROUNDS[id] }}
              onClick={() => setLook({ ...look, cover: id })}
            />
          ))}
        </div>

        <h2 className="profile-label">{TEXT.editLook.avatar}</h2>
        <div className="look-grid look-grid-avatars" role="radiogroup" aria-label={TEXT.editLook.avatar}>
          {AVATAR_IDS.map((id, i) => {
            const Icon = AVATAR_ICONS[id];
            return (
              <button
                key={id}
                type="button"
                role="radio"
                aria-checked={id === look.avatar}
                aria-label={TEXT.editLook.avatarOption(i + 1)}
                className="avatar look-avatar"
                onClick={() => setLook({ ...look, avatar: id })}
              >
                <Icon size={26} aria-hidden="true" />
              </button>
            );
          })}
        </div>

        <p className="hint">{TEXT.editLook.presetNote}</p>
      </div>

      <div className="page-footer">
        <button type="button" className="button-primary" onClick={() => onSave(look)}>
          {TEXT.editLook.save}
        </button>
      </div>
    </div>
  );
}
