import React from 'react';
import { useApp } from '../context/AppContext';
import { ScreenId } from '../types';

interface NavTab {
  id: ScreenId;
  label: string;
  icon: string;
}

const TABS: NavTab[] = [
  { id: 'home', label: 'Home', icon: 'home' },
  { id: 'discover', label: 'Discover', icon: 'explore' },
  { id: 'watchlist', label: 'Watchlist', icon: 'bookmark' },
  { id: 'history', label: 'History', icon: 'history' },
  { id: 'profile', label: 'Profile', icon: 'person' },
];

export const BottomNav: React.FC<{ activeTab?: ScreenId }> = ({ activeTab }) => {
  const { currentScreen, navigateTo } = useApp();
  const resolvedActive = activeTab ?? currentScreen;

  // Map sub-screens to their parent tab highlight
  const normalizedActive: ScreenId =
    resolvedActive === 'rewatch'
      ? 'history'
      : resolvedActive === 'details'
        ? 'discover'
        : resolvedActive;

  return (
    <nav
      aria-label="Primary navigation"
      className="fixed bottom-0 inset-x-0 z-40 max-w-md mx-auto bg-surface-container-low/95 backdrop-blur-md border-t border-outline-variant px-gutter-sm py-gutter-sm"
    >
      <div className="grid grid-cols-5 items-center">
        {TABS.map((tab) => {
          const isActive = normalizedActive === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => navigateTo(tab.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`flex flex-col items-center justify-center gap-gutter-xs py-gutter-xs transition-colors duration-state-change ${
                isActive ? 'text-primary' : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              <span
                className="material-symbols-outlined text-headline-md"
                style={isActive ? { fontVariationSettings: "'FILL' 1" } : undefined}
                aria-hidden="true"
              >
                {tab.icon}
              </span>
              <span className="font-label text-label-sm">{tab.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
