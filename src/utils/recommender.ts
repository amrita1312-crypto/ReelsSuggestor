import { MOOD_MAP } from '../data/moods';
import {
  AppState,
  MoodCheckInState,
  MoodId,
  MoodMatchVerdict,
  TitleItem,
  WatchHistoryEntry,
} from '../types';

export interface ScoredTitle {
  item: TitleItem;
  matchPercent: number;
  reason: string;
}

const MOOD_NEIGHBORS: Record<MoodId, MoodId[]> = {
  happy: ['need-a-laugh', 'adventurous', 'romantic'],
  sad: ['nostalgic', 'lonely', 'stressed'],
  stressed: ['lonely', 'sad', 'happy'],
  bored: ['excited', 'adventurous', 'need-a-laugh'],
  romantic: ['happy', 'nostalgic', 'sad'],
  adventurous: ['excited', 'happy', 'bored'],
  nostalgic: ['sad', 'romantic', 'happy'],
  lonely: ['sad', 'stressed', 'nostalgic'],
  excited: ['adventurous', 'bored', 'happy'],
  'need-a-laugh': ['happy', 'stressed', 'bored'],
};

export function matchesTimeFilter(item: TitleItem, time: MoodCheckInState['time']): boolean {
  if (time === 'under-1hr') {
    return item.runtimeMinutes <= 55;
  }
  if (time === '2hrs') {
    return item.type === 'movie' ? item.runtimeMinutes <= 145 : item.runtimeMinutes <= 60;
  }
  // 'binge' favors series and longer movies, but keeps high-match picks accessible
  return item.type === 'series' || item.runtimeMinutes >= 100;
}

export function scoreTitleForState(item: TitleItem, state: AppState): ScoredTitle {
  const { checkIn, preferences, history, skippedIds } = state;
  let score = 74;

  // 1. Direct mood match
  if (item.moods[0] === checkIn.mood) {
    score += 17;
  } else if (item.moods.includes(checkIn.mood)) {
    score += 13;
  } else {
    const neighbors = MOOD_NEIGHBORS[checkIn.mood] || [];
    const neighborHit = neighbors.find((n) => item.moods.includes(n));
    if (neighborHit) score += 6;
  }

  // 2. Intent match
  if (item.intents.includes(checkIn.intent)) {
    score += 4;
  }

  // 3. Format match
  if (checkIn.format === 'both' || item.type === checkIn.format) {
    score += 2;
  } else {
    score -= 12;
  }

  // 4. Time match
  if (matchesTimeFilter(item, checkIn.time)) {
    score += 2;
  } else {
    score -= 8;
  }

  // 5. Language match
  if (checkIn.language === 'Any' || item.language === checkIn.language) {
    score += 1;
  } else {
    score -= 14;
  }

  // 6. User favourite genres boost
  const genreMatch = item.genres.some((g) => preferences.favouriteGenres.includes(g));
  if (genreMatch) {
    score += 2;
  }

  // 7. Streaming platform availability slight boost
  const onUserPlatform = item.platforms.some((p) => preferences.streamingPlatforms.includes(p));
  if (onUserPlatform) {
    score += 1;
  }

  // 8. Community rating quality bonus
  if (item.communityRating >= 8.3) {
    score += 2;
  }

  // 9. History mood feedback adjustment
  const pastForMood = history.filter(
    (h) => h.titleId === item.id && h.moodWhenWatched === checkIn.mood
  );
  if (pastForMood.some((h) => h.moodMatch === 'yes')) score += 2;
  if (pastForMood.some((h) => h.moodMatch === 'no')) score -= 10;

  // 10. Skipped penalty
  if (skippedIds.includes(item.id)) {
    score -= 15;
  }

  const clamped = Math.max(68, Math.min(99, Math.round(score)));
  const reason = item.moodReasons[checkIn.mood] || item.defaultReason;

  return {
    item,
    matchPercent: clamped,
    reason,
  };
}

export function getRecommendedTitles(
  catalog: TitleItem[],
  state: AppState,
  options?: { strictFilters?: boolean; excludeSkipped?: boolean }
): ScoredTitle[] {
  const { checkIn, skippedIds } = state;
  const strict = options?.strictFilters ?? false;
  const excludeSkipped = options?.excludeSkipped ?? false;

  let filtered = catalog.filter((item) => {
    if (excludeSkipped && skippedIds.includes(item.id)) return false;
    if (checkIn.format !== 'both' && item.type !== checkIn.format) return false;
    if (checkIn.language !== 'Any' && item.language !== checkIn.language) return false;
    if (strict && !matchesTimeFilter(item, checkIn.time)) return false;
    return true;
  });

  // Fallback gracefully if strict filter yields too few
  if (filtered.length < 3) {
    filtered = catalog.filter((item) => {
      if (excludeSkipped && skippedIds.includes(item.id)) return false;
      if (checkIn.format !== 'both' && item.type !== checkIn.format) return false;
      return true;
    });
  }

  if (filtered.length === 0) {
    filtered = catalog;
  }

  return filtered
    .map((item) => scoreTitleForState(item, state))
    .sort((a, b) => b.matchPercent - a.matchPercent || b.item.communityRating - a.item.communityRating);
}

export function getWatchCount(history: WatchHistoryEntry[], titleId: string): number {
  return history.filter((h) => h.titleId === titleId).length;
}

export function computeMoodInsight(
  history: WatchHistoryEntry[],
  catalogMap: Record<string, TitleItem>
): { headline: string; subtext: string } {
  if (history.length === 0) {
    return {
      headline: 'Start logging watches to unlock your mood patterns.',
      subtext: 'Rate titles after watching to see how your feelings shape your taste.',
    };
  }

  // Count mood + genre pairs
  const moodCounts: Partial<Record<MoodId, number>> = {};
  const moodGenreCounts: Record<string, { mood: MoodId; genre: string; count: number }> = {};

  history.forEach((entry) => {
    moodCounts[entry.moodWhenWatched] = (moodCounts[entry.moodWhenWatched] || 0) + 1;
    const item = catalogMap[entry.titleId];
    if (!item) return;
    item.genres.forEach((genre) => {
      const key = `${entry.moodWhenWatched}::${genre}`;
      if (!moodGenreCounts[key]) {
        moodGenreCounts[key] = { mood: entry.moodWhenWatched, genre, count: 0 };
      }
      moodGenreCounts[key].count += 1;
    });
  });

  const sortedPairs = Object.values(moodGenreCounts).sort((a, b) => b.count - a.count);
  const top = sortedPairs[0];
  if (!top) {
    return {
      headline: 'Your mood cinema profile is growing.',
      subtext: `You have logged ${history.length} watches so far.`,
    };
  }

  const moodLabel = MOOD_MAP[top.mood]?.label.toLowerCase() ?? top.mood;
  const totalInMood = moodCounts[top.mood] || 1;
  const pct = Math.min(95, Math.max(55, Math.round((top.count / totalInMood) * 100)));
  const yesMatches = history.filter((h) => h.moodMatch === 'yes').length;
  const accuracy = Math.round((yesMatches / history.length) * 100);

  return {
    headline: `You reach for ${top.genre.toLowerCase()} most when ${moodLabel}.`,
    subtext: `${pct}% of your ${moodLabel} watches fit that vibe • ${accuracy}% overall mood match accuracy.`,
  };
}

export function formatTimeFilterLabel(time: MoodCheckInState['time']): string {
  switch (time) {
    case 'under-1hr':
      return 'Under 1 hr';
    case '2hrs':
      return 'Under 2 hrs';
    case 'binge':
      return 'Binge';
  }
}

export function verdictToAccuracyScore(verdict: MoodMatchVerdict): number {
  if (verdict === 'yes') return 96;
  if (verdict === 'somewhat') return 84;
  return 65;
}
