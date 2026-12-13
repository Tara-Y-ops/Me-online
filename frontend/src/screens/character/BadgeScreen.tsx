// One badge's details (PRD v2 FR-6.3, FR-5.2): the image, name, and
// description, the week it comes from with a link to its chapter, and the
// showcase: put it in a slot (empty or replacing), move it, or take it out.

import { PageHeader } from '../../components/PageHeader';
import { BadgeImage } from '../../components/BadgeImage';
import { moveSlot, placeBadge, removeBadge, type Showcase } from '../../game/showcase';
import type { Chapter } from '../../game/types';
import { localizeAi, TEXT } from '../../text';

interface BadgeScreenProps {
  chapter: Chapter;
  weekLabel: string;
  chapters: Chapter[]; // To name the badges already in the showcase
  showcase: Showcase;
  onShowcaseChange: (showcase: Showcase) => void;
  onOpenChapter: () => void;
  onBack: () => void;
}

export function BadgeScreen(props: BadgeScreenProps) {
  const { chapter, weekLabel, chapters, showcase, onShowcaseChange, onOpenChapter, onBack } = props;
  const slot = showcase.indexOf(chapter.week); // -1 when not in the showcase
  const nameOf = (week: string) => localizeAi(chapters.find((c) => c.week === week)?.badge.name);

  return (
    <div className="page">
      <PageHeader title={TEXT.badge.title} onBack={onBack} />

      <div className="page-body badge-detail">
        <BadgeImage path={chapter.badge.imagePath} alt={localizeAi(chapter.badge.name)} size={160} />
        <h1 className="badge-name">{localizeAi(chapter.badge.name)}</h1>
        <p className="hint">{localizeAi(chapter.badge.description)}</p>
        {!chapter.badge.imagePath && <p className="hint">{TEXT.badge.inProgress}</p>}

        <button type="button" className="book-entry" onClick={onOpenChapter}>
          <span className="book-entry-title">{localizeAi(chapter.title)}</span>
          <span className="hint">{weekLabel}</span>
        </button>

        <h2 className="form-heading">{TEXT.badge.showcase}</h2>
        {/* Each slot: tap to put this badge there, replacing what it holds. */}
        <div className="showcase-picker">
          {showcase.map((week, i) => (
            <button
              key={i}
              type="button"
              className={week === chapter.week ? 'showcase-choice showcase-choice-current' : 'showcase-choice'}
              onClick={() => onShowcaseChange(placeBadge(showcase, chapter.week, i))}
            >
              <span className="hint">{i + 1}</span>
              <span>{week ? nameOf(week) : TEXT.profile.emptySlot}</span>
            </button>
          ))}
        </div>
        {slot >= 0 && (
          <div className="button-row showcase-actions">
            <button type="button" className="button-secondary" disabled={slot === 0} onClick={() => onShowcaseChange(moveSlot(showcase, slot, -1))}>
              {TEXT.badge.moveLeft}
            </button>
            <button type="button" className="button-secondary" disabled={slot === showcase.length - 1} onClick={() => onShowcaseChange(moveSlot(showcase, slot, 1))}>
              {TEXT.badge.moveRight}
            </button>
            <button type="button" className="button-secondary" onClick={() => onShowcaseChange(removeBadge(showcase, chapter.week))}>
              {TEXT.badge.remove}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
