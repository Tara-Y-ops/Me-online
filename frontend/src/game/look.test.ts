import { describe, expect, it } from 'vitest';
import { DEFAULT_LOOK, lookOrDefault } from './look';

describe('lookOrDefault', () => {
  it('keeps a saved look', () => {
    expect(lookOrDefault({ cover: 'cover-3', avatar: 'avatar-5' })).toEqual({ cover: 'cover-3', avatar: 'avatar-5' });
  });

  it('uses the first presets when nothing is saved', () => {
    expect(lookOrDefault(null)).toEqual(DEFAULT_LOOK);
    expect(lookOrDefault({ cover: null, avatar: null })).toEqual({ cover: 'cover-1', avatar: 'avatar-1' });
  });

  it('replaces an unknown ID with the default, one part at a time', () => {
    expect(lookOrDefault({ cover: 'cover-99', avatar: 'avatar-2' })).toEqual({ cover: 'cover-1', avatar: 'avatar-2' });
  });
});
