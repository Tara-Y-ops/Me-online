import { describe, expect, it } from 'vitest';
import { cleanNote } from './checkIn';

describe('cleanNote', () => {
  it('trims spaces and cuts long notes', () => {
    expect(cleanNote('  聊得很开心  ')).toBe('聊得很开心');
    expect(cleanNote('好'.repeat(250))).toHaveLength(200);
  });
});
