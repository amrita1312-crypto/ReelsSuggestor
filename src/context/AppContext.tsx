import React, { createContext, useContext, useEffect, useState } from 'react';
import { MAYA_AVATAR_URL } from '../data/catalog';
import {
  AppState,
  MoodCheckInState,
  MoodId,
  MoodMatchVerdict,
  ScreenId,
  UserPreferences,
} from '../types';

const STORAGE_KEY = 'moodreel_local_state_v1';

const DEFAULT_STATE: AppState = {
  checkIn: {
    mood: 'happy',
    intent: 'match',
    format: 'both',
    time: '2hrs',
    language: 'Any',
  },
  watchlist: [
    { titleId: 'paddington-2', addedAt: '2026-12-04T20:00:00Z' },
    { titleId: 'palm-springs', addedAt: '2026-12-03T19:30:00Z' },
    { titleId: 'past-lives', addedAt: '2026-12-02T21:15:00Z' },
    { titleId: 'amelie', addedAt: '2026-12-01T18:45:00Z' },
    { titleId: 'ted-lasso', addedAt: '2026-12-04T17:00:00Z' },
    { titleId: 'the-bear', addedAt: '2026-12-03T15:00:00Z' },
    { titleId: 'fleabag', addedAt: '2026-12-02T14:00:00Z' },
  ],
  history: [
    {
      id: 'h-1',
      titleId: 'chef',
      watchedAt: '2026-12-04T21:30:00Z',
      moodWhenWatched: 'stressed',
      rating: 5,
      moodMatch: 'yes',
      note: 'Instant stress relief—those Cuban sandwiches never fail.',
    },
    {
      id: 'h-2',
      titleId: 'spirited-away',
      watchedAt: '2026-12-02T22:10:00Z',
      moodWhenWatched: 'lonely',
      rating: 5,
      moodMatch: 'yes',
      note: 'The train scene over water always settles my mind.',
    },
    {
      id: 'h-3',
      titleId: 'past-lives',
      watchedAt: '2026-11-26T20:45:00Z',
      moodWhenWatched: 'nostalgic',
      rating: 4.5,
      moodMatch: 'yes',
      note: 'Quietly devastating in the best way.',
    },
    {
      id: 'h-4',
      titleId: 'the-bear',
      watchedAt: '2026-11-18T21:00:00Z',
      moodWhenWatched: 'excited',
      rating: 4.8,
      moodMatch: 'yes',
      note: 'Pure electric energy.',
    },
    {
      id: 'h-5',
      titleId: 'spirited-away',
      watchedAt: '2026-10-19T19:30:00Z',
      moodWhenWatched: 'stressed',
      rating: 5,
      moodMatch: 'yes',
    },
    {
      id: 'h-6',
      titleId: 'spirited-away',
      watchedAt: '2026-09-12T20:00:00Z',
      moodWhenWatched: 'nostalgic',
      rating: 5,
      moodMatch: 'yes',
    },
    {
      id: 'h-7',
      titleId: 'spirited-away',
      watchedAt: '2026-08-03T21:00:00Z',
      moodWhenWatched: 'lonely',
      rating: 5,
      moodMatch: 'yes',
    },
    {
      id: 'h-8',
      titleId: 'ted-lasso',
      watchedAt: '2026-10-28T20:15:00Z',
      moodWhenWatched: 'stressed',
      rating: 5,
      moodMatch: 'yes',
    },
    {
      id: 'h-9',
      titleId: 'ted-lasso',
      watchedAt: '2026-09-22T20:15:00Z',
      moodWhenWatched: 'sad',
      rating: 5,
      moodMatch: 'yes',
    },
    {
      id: 'h-10',
      titleId: 'ted-lasso',
      watchedAt: '2026-08-14T20:15:00Z',
      moodWhenWatched: 'happy',
      rating: 5,
      moodMatch: 'yes',
    },
    {
      id: 'h-11',
      titleId: 'chef',
      watchedAt: '2026-10-11T19:45:00Z',
      moodWhenWatched: 'stressed',
      rating: 5,
      moodMatch: 'yes',
    },
    {
      id: 'h-12',
      titleId: 'chef',
      watchedAt: '2026-09-05T19:45:00Z',
      moodWhenWatched: 'happy',
      rating: 5,
      moodMatch: 'yes',
    },
    {
      id: 'h-13',
      titleId: 'paddington-2',
      watchedAt: '2026-10-03T18:30:00Z',
      moodWhenWatched: 'sad',
      rating: 5,
      moodMatch: 'yes',
    },
    {
      id: 'h-14',
      titleId: 'paddington-2',
      watchedAt: '2026-08-29T18:30:00Z',
      moodWhenWatched: 'stressed',
      rating: 5,
      moodMatch: 'yes',
    },
    {
      id: 'h-15',
      titleId: 'grand-budapest',
      watchedAt: '2026-10-20T22:00:00Z',
      moodWhenWatched: 'nostalgic',
      rating: 4,
      moodMatch: 'yes',
    },
    {
      id: 'h-16',
      titleId: 'grand-budapest',
      watchedAt: '2026-09-01T22:00:00Z',
      moodWhenWatched: 'sad',
      rating: 4,
      moodMatch: 'yes',
    },
  ],
  ratings: {
    chef: 5,
    'past-lives': 4,
    'spirited-away': 5,
    'ted-lasso': 5,
    'paddington-2': 5,
    'the-bear': 5,
    'grand-budapest': 4,
  },
  rewatchIds: [
    'spirited-away',
    'ted-lasso',
    'paddington-2',
    'chef',
    'grand-budapest',
    'past-lives',
  ],
  continueWatching: [
    {
      titleId: 'ted-lasso',
      episodeLabel: 'S2 E4 • 18m left',
      progressPercent: 67,
      updatedAt: '2026-12-04T22:00:00Z',
    },
    {
      titleId: 'the-bear',
      episodeLabel: 'S1 E6 • 22m left',
      progressPercent: 33,
      updatedAt: '2026-12-03T22:00:00Z',
    },
  ],
  skippedIds: [],
  preferences: {
    displayName: 'Maya Lin',
    avatarUrl: MAYA_AVATAR_URL,
    favouriteGenres: ['Indie Drama', 'Feel-Good Comedy'],
    streamingPlatforms: ['Netflix', 'Apple TV+', 'Max', 'Prime Video'],
    moodAdaptiveGradients: true,
    eveningReminder: true,
  },
  weeklyMoodPattern: [
    { dayLabel: 'M', mood: 'stressed', intensity: 3 },
    { dayLabel: 'T', mood: 'sad', intensity: 2 },
    { dayLabel: 'W', mood: 'happy', intensity: 4 },
    { dayLabel: 'T', mood: 'stressed', intensity: 3 },
    { dayLabel: 'F', mood: 'excited', intensity: 5 },
    { dayLabel: 'S', mood: 'happy', intensity: 5 },
    { dayLabel: 'S', mood: 'lonely', intensity: 4 },
  ],
};

function loadInitialState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<AppState>;
    return {
      ...DEFAULT_STATE,
      ...parsed,
      checkIn: { ...DEFAULT_STATE.checkIn, ...(parsed.checkIn || {}) },
      preferences: { ...DEFAULT_STATE.preferences, ...(parsed.preferences || {}) },
    };
  } catch {
    return DEFAULT_STATE;
  }
}

interface LogFeedbackInput {
  titleId: string;
  rating: number;
  moodMatch: MoodMatchVerdict;
  note?: string;
  moodWhenWatched?: MoodId;
}

interface NavSnapshot {
  screen: ScreenId;
  titleId: string | null;
}

interface AppContextValue {
  state: AppState;
  currentScreen: ScreenId;
  selectedTitleId: string | null;
  feedbackTargetTitleId: string | null;
  toastMessage: string | null;
  navigateTo: (screen: ScreenId, titleId?: string) => void;
  goBack: () => void;
  openFeedbackSheet: (titleId: string) => void;
  closeFeedbackSheet: () => void;
  showToast: (msg: string) => void;
  setCheckIn: (partial: Partial<MoodCheckInState>) => void;
  quickSwitchMood: (mood: MoodId) => void;
  toggleWatchlist: (titleId: string) => boolean;
  isInWatchlist: (titleId: string) => boolean;
  removeFromWatchlist: (titleId: string) => void;
  setRating: (titleId: string, stars: number) => void;
  toggleRewatch: (titleId: string) => void;
  logWatchFeedback: (input: LogFeedbackInput) => void;
  startWatching: (titleId: string) => void;
  skipTitle: (titleId: string) => void;
  resetSkipped: () => void;
  updatePreferences: (partial: Partial<UserPreferences>) => void;
  toggleGenre: (genre: string) => void;
  addCustomGenre: (genre: string) => void;
  togglePlatform: (platform: string) => void;
  resetAllData: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AppState>(loadInitialState);
  const [navStack, setNavStack] = useState<NavSnapshot[]>([
    { screen: 'check-in', titleId: null },
  ]);
  const [feedbackTargetTitleId, setFeedbackTargetTitleId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  const currentNav = navStack[navStack.length - 1];

  const showToast = (msg: string) => {
    setToastMessage(msg);
  };

  useEffect(() => {
    if (!toastMessage) return;
    const t = window.setTimeout(() => setToastMessage(null), 2600);
    return () => window.clearTimeout(t);
  }, [toastMessage]);

  const navigateTo = (screen: ScreenId, titleId?: string) => {
    setNavStack((prev) => {
      const next: NavSnapshot = {
        screen,
        titleId: titleId ?? prev[prev.length - 1].titleId,
      };
      // Avoid pushing duplicate consecutive entries for primary tabs
      const isPrimaryTab =
        screen === 'home' ||
        screen === 'discover' ||
        screen === 'watchlist' ||
        screen === 'history' ||
        screen === 'profile';
      if (isPrimaryTab) {
        return [{ screen: 'check-in', titleId: null }, next];
      }
      return [...prev, next];
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const goBack = () => {
    setNavStack((prev) => {
      if (prev.length <= 1) return [{ screen: 'home', titleId: null }];
      return prev.slice(0, -1);
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openFeedbackSheet = (titleId: string) => {
    setFeedbackTargetTitleId(titleId);
  };

  const closeFeedbackSheet = () => {
    setFeedbackTargetTitleId(null);
  };

  const setCheckIn = (partial: Partial<MoodCheckInState>) => {
    setState((prev) => {
      const nextCheckIn = { ...prev.checkIn, ...partial };
      let nextPattern = prev.weeklyMoodPattern;
      if (partial.mood && partial.mood !== prev.checkIn.mood) {
        nextPattern = [
          ...prev.weeklyMoodPattern.slice(0, 6),
          {
            dayLabel: prev.weeklyMoodPattern[6]?.dayLabel || 'S',
            mood: partial.mood,
            intensity: 5,
          },
        ];
      }
      return {
        ...prev,
        checkIn: nextCheckIn,
        weeklyMoodPattern: nextPattern,
      };
    });
  };

  const quickSwitchMood = (mood: MoodId) => {
    setCheckIn({ mood });
  };

  const isInWatchlist = (titleId: string) =>
    state.watchlist.some((w) => w.titleId === titleId);

  const toggleWatchlist = (titleId: string): boolean => {
    let added = false;
    setState((prev) => {
      const exists = prev.watchlist.some((w) => w.titleId === titleId);
      if (exists) {
        added = false;
        return {
          ...prev,
          watchlist: prev.watchlist.filter((w) => w.titleId !== titleId),
        };
      }
      added = true;
      return {
        ...prev,
        watchlist: [{ titleId, addedAt: new Date().toISOString() }, ...prev.watchlist],
      };
    });
    return added;
  };

  const removeFromWatchlist = (titleId: string) => {
    setState((prev) => ({
      ...prev,
      watchlist: prev.watchlist.filter((w) => w.titleId !== titleId),
    }));
  };

  const setRating = (titleId: string, stars: number) => {
    setState((prev) => ({
      ...prev,
      ratings: { ...prev.ratings, [titleId]: stars },
    }));
  };

  const toggleRewatch = (titleId: string) => {
    setState((prev) => {
      const exists = prev.rewatchIds.includes(titleId);
      return {
        ...prev,
        rewatchIds: exists
          ? prev.rewatchIds.filter((id) => id !== titleId)
          : [titleId, ...prev.rewatchIds],
      };
    });
  };

  const logWatchFeedback = ({
    titleId,
    rating,
    moodMatch,
    note,
    moodWhenWatched,
  }: LogFeedbackInput) => {
    const moodUsed = moodWhenWatched ?? state.checkIn.mood;
    setState((prev) => {
      const newEntry = {
        id: 'h-' + Date.now(),
        titleId,
        watchedAt: new Date().toISOString(),
        moodWhenWatched: moodUsed,
        rating,
        moodMatch,
        note: note?.trim() || undefined,
      };

      const nextRewatch =
        rating >= 4 && !prev.rewatchIds.includes(titleId)
          ? [titleId, ...prev.rewatchIds]
          : prev.rewatchIds;

      return {
        ...prev,
        history: [newEntry, ...prev.history],
        ratings: { ...prev.ratings, [titleId]: rating },
        rewatchIds: nextRewatch,
        continueWatching: prev.continueWatching.filter((c) => c.titleId !== titleId),
        watchlist: prev.watchlist.filter((w) => w.titleId !== titleId),
        weeklyMoodPattern: [
          ...prev.weeklyMoodPattern.slice(0, 6),
          {
            dayLabel: prev.weeklyMoodPattern[6]?.dayLabel || 'S',
            mood: moodUsed,
            intensity: 5,
          },
        ],
      };
    });
    setFeedbackTargetTitleId(null);
    showToast('Saved to Watch History');
  };

  const startWatching = (titleId: string) => {
    setState((prev) => {
      const existing = prev.continueWatching.find((c) => c.titleId === titleId);
      if (existing) {
        const nextProgress = Math.min(95, existing.progressPercent + 20);
        return {
          ...prev,
          continueWatching: [
            {
              ...existing,
              progressPercent: nextProgress,
              episodeLabel:
                nextProgress >= 85 ? 'Almost finished • 6m left' : existing.episodeLabel,
              updatedAt: new Date().toISOString(),
            },
            ...prev.continueWatching.filter((c) => c.titleId !== titleId),
          ],
        };
      }
      return {
        ...prev,
        continueWatching: [
          {
            titleId,
            episodeLabel: 'In progress • 34m left',
            progressPercent: 28,
            updatedAt: new Date().toISOString(),
          },
          ...prev.continueWatching,
        ],
      };
    });
    navigateTo('details', titleId);
    showToast('Added to Continue Watching');
  };

  const skipTitle = (titleId: string) => {
    setState((prev) => ({
      ...prev,
      skippedIds: prev.skippedIds.includes(titleId)
        ? prev.skippedIds
        : [...prev.skippedIds, titleId],
    }));
  };

  const resetSkipped = () => {
    setState((prev) => ({ ...prev, skippedIds: [] }));
  };

  const updatePreferences = (partial: Partial<UserPreferences>) => {
    setState((prev) => ({
      ...prev,
      preferences: { ...prev.preferences, ...partial },
    }));
  };

  const toggleGenre = (genre: string) => {
    setState((prev) => {
      const exists = prev.preferences.favouriteGenres.includes(genre);
      const next = exists
        ? prev.preferences.favouriteGenres.filter((g) => g !== genre)
        : [...prev.preferences.favouriteGenres, genre];
      return {
        ...prev,
        preferences: { ...prev.preferences, favouriteGenres: next },
      };
    });
  };

  const addCustomGenre = (genre: string) => {
    const clean = genre.trim();
    if (!clean) return;
    setState((prev) => {
      if (prev.preferences.favouriteGenres.includes(clean)) return prev;
      return {
        ...prev,
        preferences: {
          ...prev.preferences,
          favouriteGenres: [...prev.preferences.favouriteGenres, clean],
        },
      };
    });
  };

  const togglePlatform = (platform: string) => {
    setState((prev) => {
      const exists = prev.preferences.streamingPlatforms.includes(platform);
      const next = exists
        ? prev.preferences.streamingPlatforms.filter((p) => p !== platform)
        : [...prev.preferences.streamingPlatforms, platform];
      return {
        ...prev,
        preferences: { ...prev.preferences, streamingPlatforms: next },
      };
    });
  };

  const resetAllData = () => {
    setState(DEFAULT_STATE);
    showToast('Local data reset to defaults');
  };

  return (
    <AppContext.Provider
      value={{
        state,
        currentScreen: currentNav.screen,
        selectedTitleId: currentNav.titleId,
        feedbackTargetTitleId,
        toastMessage,
        navigateTo,
        goBack,
        openFeedbackSheet,
        closeFeedbackSheet,
        showToast,
        setCheckIn,
        quickSwitchMood,
        toggleWatchlist,
        isInWatchlist,
        removeFromWatchlist,
        setRating,
        toggleRewatch,
        logWatchFeedback,
        startWatching,
        skipTitle,
        resetSkipped,
        updatePreferences,
        toggleGenre,
        addCustomGenre,
        togglePlatform,
        resetAllData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
