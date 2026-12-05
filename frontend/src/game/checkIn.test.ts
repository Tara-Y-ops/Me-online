import { describe, expect, it } from 'vitest';
import { cleanNote, cleanTags } from './checkIn';

describe('cleanNote', () => {
  it('trims spaces and cuts long notes', () => {
    expect(cleanNote('  聊得很开心  ')).toBe('聊得很开心');
    expect(cleanNote('好'.repeat(250))).toHaveLength(200);
  });
});

describe('cleanTags', () => {
  it('drops empty and repeated tags and keeps at most three', () => {
    expect(cleanTags([' 聊天 ', '', '新朋友', '聊天', '食堂', '安静'])).toEqual(['聊天', '新朋友', '食堂']);
  });

  it('cuts tags longer than ten characters', () => {
    expect(cleanTags(['一二三四五六七八九十十一'])).toEqual(['一二三四五六七八九十']);
  });
});
