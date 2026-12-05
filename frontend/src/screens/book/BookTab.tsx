// Book tab. For now it only has the entry to History (PRD v2 FR-7.1).
// This week's progress and the weekly chapters are added above it later
// (FR-10).

import { ChevronRight, History } from 'lucide-react';
import { TEXT } from '../../text';

interface BookTabProps {
  onOpenHistory: () => void;
}

export function BookTab({ onOpenHistory }: BookTabProps) {
  return (
    <>
      <h1 className="screen-title">{TEXT.screenTitles.book}</h1>

      <button type="button" className="book-entry" onClick={onOpenHistory}>
        <History size={20} aria-hidden="true" />
        <span className="book-entry-title">{TEXT.history.title}</span>
        <span className="hint">{TEXT.book.allCheckIns}</span>
        <ChevronRight size={18} aria-hidden="true" />
      </button>
    </>
  );
}
