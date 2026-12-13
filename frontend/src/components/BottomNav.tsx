// Bottom navigation bar linking the three main pages (PRD v2 "Pages").

import { BookOpen, House, User } from 'lucide-react';
import { TEXT } from '../text';
import { v2 } from '../text/v2';

export type Tab = 'today' | 'book' | 'profile';

// Tabs in display order, each with its icon.
const TABS = [
  { id: 'today', icon: House },
  { id: 'book', icon: BookOpen },
  { id: 'profile', icon: User },
] as const;

interface BottomNavProps {
  unread?: boolean;
  current: Tab;
  onChange: (tab: Tab) => void;
}

export function BottomNav({ current, onChange, unread }: BottomNavProps) {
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
          <Icon size={24} aria-hidden="true" />
          <span>{TEXT.tabs[id]}{id === 'book' && unread && <span className="unread-dot" aria-label={v2().unread} />}</span>
        </button>
      ))}
    </nav>
  );
}
