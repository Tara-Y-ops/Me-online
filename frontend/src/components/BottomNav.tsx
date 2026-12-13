// Bottom navigation bar linking the three main pages (PRD v2 "Pages").

import { BookOpen, House, User } from 'lucide-react';
import { TEXT } from '../text';

export type Tab = 'today' | 'book' | 'profile';

// Tabs in display order, each with its icon.
const TABS = [
  { id: 'today', icon: House },
  { id: 'book', icon: BookOpen },
  { id: 'profile', icon: User },
] as const;

interface BottomNavProps {
  current: Tab;
  onChange: (tab: Tab) => void;
  unreadBook?: boolean; // A red dot on Book while a chapter is unread (FR-10.3)
}

export function BottomNav({ current, onChange, unreadBook = false }: BottomNavProps) {
  return (
    <nav className="bottom-nav">
      {TABS.map(({ id, icon: Icon }) => (
        <button
          key={id}
          type="button"
          className="bottom-nav-item"
          aria-current={id === current ? 'page' : undefined}
          onClick={() => onChange(id)}
        >
          <span className="bottom-nav-icon">
            <Icon size={24} aria-hidden="true" />
            {id === 'book' && unreadBook && <i className="unread-dot" aria-label={TEXT.book.unread} />}
          </span>
          <span>{TEXT.tabs[id]}</span>
        </button>
      ))}
    </nav>
  );
}
