// Book tab (PRD v2 FR-10.1, FR-10.2, FR-7.1), as in the Sprint 2 wireframe:
// - This week: its dates and progress toward the chapter.
// - Weekly chapters: every finished week with a check-in, newest first. A
//   week with 1 or 2 check-ins shows "未解锁". A week with 3 or more is
//   unlocked; until chapters are made, it says the chapter is on its way.
// - The entry to History.

import { ChevronRight, History, Lock } from 'lucide-react';
import { WeekProgress } from '../../components/WeekProgress';
import { addDays } from '../../game/chinaTime';
import type { CheckIn } from '../../game/types';
import { checkInsInWeek, finishedWeeks } from '../../game/week';
import { TEXT } from '../../text';

interface BookTabProps {
  checkIns: CheckIn[];
  currentWeek: string; // The Monday this game week started on
  onOpenHistory: () => void;
}

export function BookTab({ checkIns, currentWeek, onOpenHistory }: BookTabProps) {
  const weeks = finishedWeeks(checkIns, currentWeek);

  return (
    <>
      <h1 className="screen-title">{TEXT.screenTitles.book}</h1>

      <p className="hint book-week-dates">{TEXT.book.thisWeek(weekRange(currentWeek))}</p>
      <WeekProgress count={checkInsInWeek(checkIns, currentWeek)} />

      <h2 className="section-heading">{TEXT.book.chapters}</h2>
      {weeks.length === 0 && <p className="hint book-empty">{TEXT.book.noChapters}</p>}
      <div className="book-weeks">
        {weeks.map(({ week, count, status }) => (
          <div key={week} className={status === 'locked' ? 'book-week book-week-locked' : 'book-week'}>
            <p className="hint">
              {weekRange(week)} · {TEXT.book.checkInCount(count)}
            </p>
            {status === 'locked' ? (
              <p className="book-week-status">
                <Lock size={16} aria-hidden="true" />
                {TEXT.book.locked}
                <span className="hint">{TEXT.book.lockedNote}</span>
              </p>
            ) : (
              <p className="book-week-status">{TEXT.book.unlocked}</p>
            )}
          </div>
        ))}
      </div>

      <button type="button" className="book-entry" onClick={onOpenHistory}>
        <History size={20} aria-hidden="true" />
        <span className="book-entry-title">{TEXT.history.title}</span>
        <span className="hint">{TEXT.book.allCheckIns}</span>
        <ChevronRight size={18} aria-hidden="true" />
      </button>
    </>
  );
}

// e.g. "12月7日 – 13日" or "11月30日 – 12月6日" for the week starting on `week`.
function weekRange(week: string): string {
  const [, startMonth, startDay] = week.split('-').map(Number);
  const [, endMonth, endDay] = addDays(week, 6).split('-').map(Number);
  return TEXT.book.weekRange(startMonth, startDay, endMonth, endDay);
}
