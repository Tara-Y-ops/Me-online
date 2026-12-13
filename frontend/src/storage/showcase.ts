// The Profile showcase, saved on the device and uploaded with the players
// row (PRD v2 FR-5.2, FR-9.1). Rules in game/showcase.ts.

import { EMPTY_SHOWCASE, SHOWCASE_SLOTS, type Showcase } from '../game/showcase';
import { loadJson, saveJson } from './localStore';

const SHOWCASE_KEY = 'showcase';

export function loadShowcase(): Showcase {
  const saved = loadJson<Showcase>(SHOWCASE_KEY);
  return saved && saved.length === SHOWCASE_SLOTS ? saved : EMPTY_SHOWCASE;
}

export function saveShowcase(showcase: Showcase): boolean {
  return saveJson(SHOWCASE_KEY, showcase);
}
