import { describe, expect, it } from 'vitest';
import edgeCopy from '../../../backend/supabase/functions/_shared/quests.json';
import bank from '../../../data/quests.json';

// The write-quests Edge Function reads a copy of the quest bank, since a
// function can only use files inside the functions folder. Run after
// changing data/quests.json:
//   cp data/quests.json backend/supabase/functions/_shared/quests.json
describe('quest bank copy for Edge Functions', () => {
  it('matches data/quests.json', () => {
    expect(edgeCopy).toEqual(bank);
  });
});
