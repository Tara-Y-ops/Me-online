// How each Profile look preset appears (IDs in game/look.ts). Covers are CSS
// backgrounds and avatars are icons, so there are no image files. Swapping in
// real artwork later only changes this file.

import { Bird, Cat, Dog, Fish, Flower2, Rabbit, Star, Turtle, type LucideIcon } from 'lucide-react';
import type { AvatarId, CoverId } from '../game/look';

export const COVER_BACKGROUNDS: Record<CoverId, string> = {
  'cover-1': '#e9e2ee', // The theme's pale lilac
  'cover-2': 'linear-gradient(135deg, #fde2e4, #fad2e1)',
  'cover-3': 'linear-gradient(135deg, #e2ece9, #bee1e6)',
  'cover-4': 'linear-gradient(135deg, #fff1c1, #ffd6a5)',
  'cover-5': 'linear-gradient(135deg, #dfe7fd, #cddafd)',
  'cover-6': 'linear-gradient(135deg, #e9e4f0, #d3cce3)',
};

export const AVATAR_ICONS: Record<AvatarId, LucideIcon> = {
  'avatar-1': Cat,
  'avatar-2': Dog,
  'avatar-3': Rabbit,
  'avatar-4': Bird,
  'avatar-5': Fish,
  'avatar-6': Turtle,
  'avatar-7': Flower2,
  'avatar-8': Star,
};
