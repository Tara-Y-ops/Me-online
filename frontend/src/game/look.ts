// The player's Profile look: a cover and an avatar, each picked from presets
// (PRD v2 FR-5.1). There is no image upload. Only preset IDs are saved; how
// each one looks is in components/lookPresets.ts.

export const COVER_IDS = ['cover-1', 'cover-2', 'cover-3', 'cover-4', 'cover-5', 'cover-6'] as const;
export const AVATAR_IDS = [
  'avatar-1',
  'avatar-2',
  'avatar-3',
  'avatar-4',
  'avatar-5',
  'avatar-6',
  'avatar-7',
  'avatar-8',
] as const;

export type CoverId = (typeof COVER_IDS)[number];
export type AvatarId = (typeof AVATAR_IDS)[number];

export interface Look {
  cover: CoverId;
  avatar: AvatarId;
}

// Until the player picks, everyone starts with the first of each.
export const DEFAULT_LOOK: Look = { cover: COVER_IDS[0], avatar: AVATAR_IDS[0] };

// A saved or downloaded look, with any missing or unknown ID replaced by the
// default, e.g. if a preset is removed in a later version.
export function lookOrDefault(saved: { cover?: string | null; avatar?: string | null } | null): Look {
  const cover = COVER_IDS.find((id) => id === saved?.cover) ?? DEFAULT_LOOK.cover;
  const avatar = AVATAR_IDS.find((id) => id === saved?.avatar) ?? DEFAULT_LOOK.avatar;
  return { cover, avatar };
}
