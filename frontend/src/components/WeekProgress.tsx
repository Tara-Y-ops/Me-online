// This week's check-ins toward the weekly chapter (PRD v2 FR-3.5): the
// count, three segments that fill one per check-in, and how many more
// unlock the chapter, or that it is unlocked and arrives next Monday.
// Shown on the check-in result; the Book tab will reuse it.

import { BookOpen } from 'lucide-react';
import { CHAPTER_UNLOCK_CHECK_INS, checkInsToUnlock } from '../game/week';
import { TEXT } from '../text';

export function WeekProgress({ count }: { count: number }) {
  const left = checkInsToUnlock(count);

  return (
    <div className="week-progress">
      <p className="week-progress-count">
        <BookOpen size={18} aria-hidden="true" />
        {TEXT.weekProgress.count(count)}
      </p>
      <div className="week-progress-segments" aria-hidden="true">
        {Array.from({ length: CHAPTER_UNLOCK_CHECK_INS }, (_, i) => (
          <span key={i} className={i < count ? 'week-segment week-segment-on' : 'week-segment'} />
        ))}
      </div>
      <p className="hint">{left > 0 ? TEXT.weekProgress.toUnlock(left) : TEXT.weekProgress.unlocked}</p>
    </div>
  );
}
