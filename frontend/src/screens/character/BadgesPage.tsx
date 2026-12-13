// The badge wall on Profile (PRD v2 FR-6.2): every badge, newest first, with
// no filters. Each chapter has one badge. Tapping one opens its details.

import { BadgeImage } from '../../components/BadgeImage';
import type { Chapter } from '../../game/types';
import { localizeAi, TEXT } from '../../text';

interface BadgesPageProps {
  chapters: Chapter[]; // Newest first
  onOpenBadge: (week: string) => void;
}

export function BadgesPage({ chapters, onOpenBadge }: BadgesPageProps) {
  if (chapters.length === 0) {
    return <p className="hint badges-empty">{TEXT.profile.badgesEmpty}</p>;
  }
  return (
    <div className="badge-grid">
      {chapters.map((chapter) => (
        <button key={chapter.week} type="button" className="badge-tile" onClick={() => onOpenBadge(chapter.week)}>
          <BadgeImage path={chapter.badge.imagePath} alt={localizeAi(chapter.badge.name)} size={76} />
          <span>{localizeAi(chapter.badge.name)}</span>
          {!chapter.badge.imagePath && <span className="hint">{TEXT.badge.inProgress}</span>}
        </button>
      ))}
    </div>
  );
}
