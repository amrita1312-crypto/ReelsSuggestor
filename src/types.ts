export type MoodId =
  | 'happy'
  | 'sad'
  | 'stressed'
  | 'bored'
  | 'romantic'
  | 'adventurous'
  | 'nostalgic'
  | 'lonely'
  | 'excited'
  | 'need-a-laugh';

export type MoodAccent = 'mood-happy' | 'mood-sad' | 'mood-thrilled' | 'mood-calm';

export type IntentId = 'match' | 'cheer' | 'think' | 'relax';

export type FormatFilter = 'movie' | 'series' | 'both';

export type TimeFilter = 'under-1hr' | '2hrs' | 'binge';

export type LanguageFilter = 'Any' | 'English' | 'Spanish' | 'Korean' | 'Japanese';

export type MediaType = 'movie' | 'series';

export type MoodMatchVerdict = 'yes' | 'somewhat' | 'no';

export type ScreenId =
  | 'check-in'
  | 'home'
  | 'discover'
  | 'watchlist'
  | 'history'
  | 'rewatch'
  | 'details'
  | 'profile';

export interface MoodDefinition {
  id: MoodId;
  label: string;
  emoji: string;
  accent: MoodAccent;
  tagline: string;
  quickVisible?: boolean;
}

export interface TitleItem {
  id: string;
  title: string;
  type: MediaType;
  year: number;
  runtimeLabel: string;
  runtimeMinutes: number;
  seasons?: number;
  maturityRating: string;
  communityRating: number;
  genres: string[];
  language: Exclude<LanguageFilter, 'Any'>;
  poster: string;
  backdropColor: string;
  synopsis: string;
  cast: string[];
  platforms: string[];
  moods: MoodId[];
  intents: IntentId[];
  moodTags: { label: string; accent?: MoodAccent }[];
  moodReasons: Partial<Record<MoodId, string>>;
  defaultReason: string;
  comfortNote: string;
  similarIds: string[];
}

export interface WatchHistoryEntry {
  id: string;
  titleId: string;
  watchedAt: string; // ISO date string
  moodWhenWatched: MoodId;
  rating: number; // 1-5
  moodMatch: MoodMatchVerdict;
  note?: string;
}

export interface ContinueWatchingEntry {
  titleId: string;
  episodeLabel: string; // e.g., "S2 E4 • 18m left"
  progressPercent: number;
  updatedAt: string;
}

export interface UserRatingsMap {
  [titleId: string]: number; // 1-5
}

export interface WatchlistEntry {
  titleId: string;
  addedAt: string;
}

export interface MoodCheckInState {
  mood: MoodId;
  intent: IntentId;
  format: FormatFilter;
  time: TimeFilter;
  language: LanguageFilter;
}

export interface MoodLogPoint {
  dayLabel: string;
  mood: MoodId;
  intensity: number; // 1-5 height scale
}

export interface UserPreferences {
  displayName: string;
  avatarUrl: string;
  favouriteGenres: string[];
  streamingPlatforms: string[];
  moodAdaptiveGradients: boolean;
  eveningReminder: boolean;
}

export interface AppState {
  checkIn: MoodCheckInState;
  watchlist: WatchlistEntry[];
  history: WatchHistoryEntry[];
  ratings: UserRatingsMap;
  rewatchIds: string[];
  continueWatching: ContinueWatchingEntry[];
  skippedIds: string[];
  preferences: UserPreferences;
  weeklyMoodPattern: MoodLogPoint[];
}
