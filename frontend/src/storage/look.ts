// Saves the player's Profile look on the device (rules in game/look.ts).

import { lookOrDefault, type Look } from '../game/look';
import { loadJson, saveJson } from './localStore';

const LOOK_KEY = 'look';

// The saved look, or the first presets if the player has not picked yet.
export function loadLook(): Look {
  return lookOrDefault(loadJson<Look>(LOOK_KEY));
}

// Whether the player has picked a look, so a default is not uploaded as a
// choice.
export function hasSavedLook(): boolean {
  return loadJson<Look>(LOOK_KEY) !== null;
}

export function saveLook(look: Look): boolean {
  return saveJson(LOOK_KEY, look);
}
