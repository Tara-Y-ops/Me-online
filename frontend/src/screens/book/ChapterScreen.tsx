// A weekly chapter (PRD v2 FR-10.4 to FR-10.6): its dates and title, the
// chapter's badge, and the four parts. The moment and link parts list the
// check-ins they mention; tapping one opens it in History. The quiz result
// current when the week ended can be expanded. Text shows in the current
// language (FR-8.2) and fades in gently, unless reduced motion is on.
// Check-ins of the week that synced after the chapter was written are listed
// at the end; the chapter itself is never rewritten (FR-9.3). The player can
// collapse the chapter to its title and expand it again (FR-10.7).

import { ChevronDown, ChevronRight } from 'lucide-react';
import { useEffect, useState } from 'react';
import { AttributeBar } from '../../components/AttributeBar';
import { PageHeader } from '../../components/PageHeader';
import { ATTRIBUTE_IDS, sideOf } from '../../game/attributes';
import { findQuest } from '../../game/quests';
import type { Chapter, CheckIn } from '../../game/types';
import { weekOf } from '../../game/week';
import { badgeImageUrl } from '../../remote/chapters';
import { loadCollapsed, setCollapsed } from '../../storage/chapters';
import { localize, localizeAi, TEXT } from '../../text';

interface ChapterScreenProps {
  chapter: Chapter;
  weekLabel: string; // e.g. "12月7日 – 13日"
  checkIns: CheckIn[]; // All of the player's check-ins, oldest first
  onOpenCheckIn: (index: number) => void; // Position in checkIns
  onBack: () => void;
}

export function ChapterScreen({ chapter, weekLabel, checkIns, onOpenCheckIn, onBack }: ChapterScreenProps) {
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [showQuiz, setShowQuiz] = useState(false);
  const [collapsed, setCollapsedState] = useState(() => loadCollapsed().includes(chapter.week));
  function toggleCollapsed() {
    setCollapsed(chapter.week, !collapsed);
    setCollapsedState(!collapsed);
  }

  // This week's check-ins the chapter was not written from (FR-9.3). Older
  // chapters did not record theirs, so none are listed for them.
  const syncedLaterIds = chapter.checkInIds
    ? checkIns
        .filter((c) => weekOf(c.day) === chapter.week && !chapter.checkInIds!.includes(c.id))
        .map((c) => c.id)
    : [];

  useEffect(() => {
    if (chapter.badge.imagePath) {
      badgeImageUrl(chapter.badge.imagePath).then(setImageUrl);
    }
  }, [chapter.badge.imagePath]);

  // The check-ins a part mentions, in the order saved; unknown ids are skipped.
  function linked(ids: string[]) {
    return ids
      .map((id) => checkIns.findIndex((checkIn) => checkIn.id === id))
      .filter((index) => index >= 0)
      .map((index) => (
        <button key={index} type="button" className="chapter-link" onClick={() => onOpenCheckIn(index)}>
          → {localize(findQuest(checkIns[index].questId).title)} · {checkIns[index].day.slice(5).replace('-', '/')}
        </button>
      ));
  }

  return (
    <div className="page">
      <PageHeader title={TEXT.screenTitles.book} onBack={onBack} />

      <article className="page-body chapter">
        <p className="hint">
          {weekLabel} · {TEXT.book.checkInCount(chapter.checkInCount)}
        </p>
        <h1 className="chapter-title">{localizeAi(chapter.title)}</h1>

        {collapsed ? (
          <button type="button" className="button-quiet" onClick={toggleCollapsed}>
            {TEXT.book.expand}
            <ChevronDown size={16} aria-hidden="true" />
          </button>
        ) : (
          <>
            <figure className="chapter-badge">
              {imageUrl ? (
                <img src={imageUrl} alt={localizeAi(chapter.badge.name)} />
              ) : (
                <span className="chapter-badge-pending" aria-hidden="true" />
              )}
              <figcaption>
                <strong>{localizeAi(chapter.badge.name)}</strong>
                <span className="hint">{localizeAi(chapter.badge.description)}</span>
              </figcaption>
            </figure>

            <h2 className="chapter-heading">{TEXT.book.momentHeading}</h2>
            <p>{localizeAi(chapter.moment)}</p>
            {linked(chapter.momentCheckInIds)}

            <h2 className="chapter-heading">{TEXT.book.linkHeading}</h2>
            <p>{localizeAi(chapter.link)}</p>
            {linked(chapter.linkCheckInIds)}

            <h2 className="chapter-heading">{TEXT.book.ideasHeading}</h2>
            <p>{localizeAi(chapter.ideas)}</p>
            <p className="hint">{TEXT.book.ideasNote}</p>

            {chapter.quizSnapshot && (
              <>
                <button type="button" className="chapter-quiz-toggle" aria-expanded={showQuiz} onClick={() => setShowQuiz(!showQuiz)}>
                  {TEXT.book.quizHeading}
                  {showQuiz ? <ChevronDown size={18} aria-hidden="true" /> : <ChevronRight size={18} aria-hidden="true" />}
                </button>
                {showQuiz && (
                  <div className="attribute-list">
                    {ATTRIBUTE_IDS.map((attribute) => (
                      <AttributeBar
                        key={attribute}
                        attribute={attribute}
                        score={chapter.quizSnapshot!.scores[attribute]}
                        side={sideOf(chapter.quizSnapshot!.scores[attribute])}
                      />
                    ))}
                  </div>
                )}
              </>
            )}

            {syncedLaterIds.length > 0 && (
              <>
                <h2 className="chapter-heading">{TEXT.book.syncedLater(syncedLaterIds.length)}</h2>
                {linked(syncedLaterIds)}
              </>
            )}

            <button type="button" className="button-quiet" onClick={toggleCollapsed}>
              {TEXT.book.collapse}
            </button>
          </>
        )}
      </article>
    </div>
  );
}
