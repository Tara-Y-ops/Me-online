import { useState } from 'react';
import { BadgeTile, Dialog, WeekProgress } from '../components/CollectionUI';
import { emptyCollection, type Chapter, type Reward } from '../game/rewards';
import { ChapterReader } from './book/ChapterReader';
import { v2 } from '../text/v2';

// Dev-only, isolated fixtures: no auth, sync, mutation or account persistence.
const badge: Reward = { id: 'fixture', questId: 'cur-01', day: '2026-12-09', createdAt: '2026-12-09T04:00:00Z', language: 'zh', status: 'pending', name: 'A small discovery', description: 'A keepsake of a real experience.', response: '' };
const chapter: Chapter = { id: 'fixture', week: '2026-11-30', language: 'en', status: 'ready', title: 'A little space for discovery', moment: 'A small change in your routine became something worth remembering.', connection: 'These are sample words for layout review, not generated personal insights.', ideas: 'What would you like to notice next week?', references: [], included: [], snapshot: null, readAt: null };
export function ComponentPreview() {
  const [selected, setSelected] = useState(false);
  const [count, setCount] = useState(2);
  return <div className="app"><main className="screen"><p role="status">{v2().preview}</p><h1>V2 components</h1>
    <p>Visual direction is reviewed in the MagicPath workshop. This page checks functional states using the current app styles.</p>
    <h2>Progress</h2><WeekProgress count={count}/><button type="button" className="button-outline" onClick={() => setCount((count + 1) % 5)}>Change progress</button>
    <h2>Badge states</h2><div className="badge-grid"><BadgeTile reward={badge} onClick={() => setSelected(true)}/><BadgeTile reward={{...badge,id:'retry',status:'retry',name:'A long keepsake name that wraps naturally'}} onClick={() => setSelected(true)}/></div>
    <h2>Chapter</h2><ChapterReader chapter={chapter} checkIns={[]} onReference={() => undefined}/>
    {selected && <Dialog title="Fixture detail" onClose={() => setSelected(false)}><p>No changes are written to your account.</p><p>{emptyCollection().showcase.length} showcase slots</p></Dialog>}
  </main></div>;
}
