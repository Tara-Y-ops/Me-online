import { useState } from 'react';
import { BookOpen, History } from 'lucide-react';
import { WeekProgress } from '../../components/CollectionUI';
import { weekEntries, type Collection } from '../../game/rewards';
import type { CheckIn } from '../../game/types';
import { markChapterRead } from '../../remote/collection';
import { TEXT } from '../../text';
import { v2 } from '../../text/v2';
import { ChapterReader } from './ChapterReader';

export function BookTab({ onOpenHistory, checkIns, collection, onReference }: { onOpenHistory: () => void; checkIns: CheckIn[]; collection: Collection; onReference: (c: CheckIn) => void }) {
  const [open, setOpen] = useState<string | null>(null);
  const weeks = weekEntries(checkIns, collection.chapters);
  return <><h1 className="screen-title">{TEXT.screenTitles.book}</h1><p className="hint">{v2().bookNote}</p>
    <WeekProgress count={weeks.find(w => w.current)?.count ?? 0} />
    <div className="chapter-list">{weeks.filter(w => !w.current).map(({ week, count, chapter }) => {
      const ready = chapter?.status === 'ready';
      return <article className={`chapter-entry ${ready ? '' : 'chapter-locked'}`} key={week}>
        <button type="button" className="chapter-cover" disabled={!ready} aria-expanded={open === week} onClick={() => {
          setOpen(open === week ? null : week);
          if (chapter && !chapter.readAt) void markChapterRead(chapter.id);
        }}><BookOpen size={24} aria-hidden="true" /><span><time>{week}</time><strong>{ready ? chapter.title : count < 3 ? v2().notUnlocked : v2().writing}</strong><span className="hint">{v2().counts(count)}</span></span>{ready && !chapter.readAt && <span className="unread-dot" aria-label={v2().unread} />}</button>
        {open === week && ready && chapter && <ChapterReader chapter={chapter} checkIns={checkIns} onReference={onReference} />}
      </article>;
    })}</div>
    <button type="button" className="book-entry" onClick={onOpenHistory}><History size={20} aria-hidden="true" /><span className="book-entry-title">{TEXT.history.title}</span><span className="hint">{TEXT.book.allCheckIns}</span></button>
  </>;
}
