import { useState } from 'react';
import { AttributeBar } from '../../components/AttributeBar';
import { ATTRIBUTE_IDS, sideOf } from '../../game/attributes';
import { findQuest } from '../../game/quests';
import { checkInKey, inWeek, type Chapter } from '../../game/rewards';
import type { CheckIn } from '../../game/types';
import { localize } from '../../text';
import { v2 } from '../../text/v2';

export function ChapterReader({ chapter, checkIns, onReference }: { chapter: Chapter; checkIns: CheckIn[]; onReference: (checkIn: CheckIn) => void }) {
  const [page, setPage] = useState(0);
  const [all, setAll] = useState(false);
  const sections = [{ title: chapter.title, body: '' }, { title: v2().moment, body: chapter.moment }, { title: v2().connection, body: chapter.connection }, { title: v2().ideas, body: chapter.ideas }];
  const late = inWeek(checkIns, chapter.week).filter(c => !chapter.included.includes(checkInKey(c)));
  const refs = checkIns.filter(c => chapter.references.includes(checkInKey(c)));
  function links(items: CheckIn[]) { return items.map(c => <button key={checkInKey(c)} type="button" className="experience-link" onClick={() => onReference(c)}>{c.day} · {localize(findQuest(c.questId).title)}</button>); }
  return <div className="chapter-reader"><div className="chapter-pages">{sections.map((section, i) => (all || i === page) && <section key={`${chapter.id}:${i}`} className="chapter-page"><span className="chapter-kicker">{chapter.week} · {i + 1} / 4</span><h3>{section.title}</h3>{section.body && <p>{section.body}</p>}</section>)}</div>
    {!all && <div className="chapter-controls"><button type="button" className="button-outline" disabled={page === 0} onClick={() => setPage(page - 1)}>{v2().previousPage}</button><button type="button" className="button-primary" onClick={() => page < 3 ? setPage(page + 1) : setAll(true)}>{page < 3 ? v2().next : v2().finish}</button></div>}
    {!all && <button type="button" className="text-link read-all" onClick={() => setAll(true)}>{v2().skip}</button>}
    {refs.length > 0 && <details><summary>{v2().references}</summary>{links(refs)}</details>}
    <details><summary>{v2().snapshot}</summary>{chapter.snapshot?.scores ? <><p className="hint">{chapter.snapshot.form === 'full' ? 60 : 15} · {chapter.snapshot.completedAt?.slice(0, 10)}</p>{ATTRIBUTE_IDS.map(a => <AttributeBar key={a} attribute={a} score={chapter.snapshot!.scores![a]} side={sideOf(chapter.snapshot!.scores![a])} />)}</> : <p>{v2().noSnapshot}</p>}</details>
    {late.length > 0 && <section><h4>{v2().later}</h4>{links(late)}</section>}</div>;
}
