import React, { useMemo, useState } from 'react';
import { BottomNav } from '../components/BottomNav';
import { PosterImage } from '../components/PosterImage';
import { useApp } from '../context/AppContext';
import { CATALOG_MAP } from '../data/catalog';
import { ACCENT_GRADIENTS, MOOD_MAP } from '../data/moods';
import { MediaType } from '../types';
import { scoreTitleForState } from '../utils/recommender';

type SortOption = 'mood' | 'runtime' | 'date';

export const WatchlistScreen: React.FC = () => {
  const {
    state,
    navigateTo,
    removeFromWatchlist,
    startWatching,
    openFeedbackSheet,
    showToast,
  } = useApp();

  const [activeTab, setActiveTab] = useState<MediaType>('movie');
  const [sortBy, setSortBy] = useState<SortOption>('mood');
  const [surpriseId, setSurpriseId] = useState<string | null>(null);

  const activeMood = MOOD_MAP[state.checkIn.mood];

  const enrichedItems = useMemo(() => {
    return state.watchlist
      .map((entry) => {
        const item = CATALOG_MAP[entry.titleId];
        if (!item) return null;
        const { matchPercent } = scoreTitleForState(item, state);
        return {
          item,
          addedAt: entry.addedAt,
          matchPercent,
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);
  }, [state]);

  const movieCount = enrichedItems.filter((x) => x.item.type === 'movie').length;
  const seriesCount = enrichedItems.filter((x) => x.item.type === 'series').length;

  const visibleList = useMemo(() => {
    const filtered = enrichedItems.filter((x) => x.item.type === activeTab);
    return [...filtered].sort((a, b) => {
      if (sortBy === 'mood') return b.matchPercent - a.matchPercent;
      if (sortBy === 'runtime') return a.item.runtimeMinutes - b.item.runtimeMinutes;
      return new Date(b.addedAt).getTime() - new Date(a.addedAt).getTime();
    });
  }, [enrichedItems, activeTab, sortBy]);

  const surprisePick = useMemo(() => {
    if (!surpriseId) return null;
    return enrichedItems.find((x) => x.item.id === surpriseId) ?? visibleList[0] ?? null;
  }, [surpriseId, enrichedItems, visibleList]);

  const handleSurpriseMe = () => {
    const pool = visibleList.length > 0 ? visibleList : enrichedItems;
    if (pool.length === 0) {
      showToast('Add a title to your Watchlist first');
      return;
    }
    if (surpriseId && pool.length === 1) {
      setSurpriseId(null);
      return;
    }
    const candidates = pool.filter((p) => p.item.id !== surpriseId);
    const chosen = candidates[Math.floor(Math.random() * candidates.length)] || pool[0];
    setSurpriseId(chosen.item.id);
  };

  return (
    <div className="relative min-h-screen w-full max-w-md mx-auto bg-surface overflow-x-hidden flex flex-col">
      {/* Ambient Mood Gradient */}
      {state.preferences.moodAdaptiveGradients && (
        <div
          className={`pointer-events-none absolute inset-x-0 top-0 h-72 bg-gradient-to-b ${
            ACCENT_GRADIENTS[activeMood.accent]
          } transition-colors duration-mood-shift ease-mood-shift`}
        />
      )}

      {/* Header */}
      <header className="relative z-10 px-page-margin pt-gutter-xl pb-gutter-md flex flex-col gap-gutter-md">
        <div className="flex items-center justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm text-on-surface-variant">Saved for later</span>
            <h1 className="font-display text-headline-lg text-on-surface">Watchlist</h1>
          </div>
          <button
            type="button"
            onClick={handleSurpriseMe}
            className="inline-flex items-center gap-gutter-xs px-gutter-lg py-gutter-sm rounded-full bg-primary text-on-primary font-label text-label-md transition-transform duration-state-change active:scale-95 hover:opacity-90"
          >
            <span className="material-symbols-outlined text-label-lg" aria-hidden="true">
              casino
            </span>
            <span>Surprise me</span>
          </button>
        </div>

        {/* Movies / Series Tabs */}
        <div className="grid grid-cols-2 p-gutter-xs rounded-full bg-surface-container border border-outline-variant">
          <button
            type="button"
            aria-selected={activeTab === 'movie'}
            onClick={() => setActiveTab('movie')}
            className={`py-gutter-sm rounded-full font-label text-label-md transition-colors duration-state-change ${
              activeTab === 'movie'
                ? 'bg-primary text-on-primary'
                : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            Movies ({movieCount})
          </button>
          <button
            type="button"
            aria-selected={activeTab === 'series'}
            onClick={() => setActiveTab('series')}
            className={`py-gutter-sm rounded-full font-label text-label-md transition-colors duration-state-change ${
              activeTab === 'series'
                ? 'bg-primary text-on-primary'
                : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            Series ({seriesCount})
          </button>
        </div>

        {/* Sort Pills */}
        <div className="flex items-center gap-gutter-sm">
          <span className="font-label text-label-sm text-on-surface-variant">Sort by:</span>
          {(
            [
              { id: 'mood', label: 'Mood' },
              { id: 'runtime', label: 'Runtime' },
              { id: 'date', label: 'Date added' },
            ] as { id: SortOption; label: string }[]
          ).map((pill) => {
            const active = sortBy === pill.id;
            return (
              <button
                key={pill.id}
                type="button"
                onClick={() => setSortBy(pill.id)}
                className={`px-gutter-md py-gutter-xs rounded-full font-label text-label-sm border transition-colors ${
                  active
                    ? 'bg-surface-container-high border-primary/50 text-primary'
                    : 'bg-surface-container border-outline-variant text-on-surface-variant hover:text-on-surface'
                }`}
              >
                {pill.label}
              </button>
            );
          })}
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 flex-1 min-w-0 px-page-margin pb-28 flex flex-col gap-gutter-md">
        {/* Surprise Me Callout */}
        {surprisePick && (
          <div className="rounded-lg bg-primary-container border border-primary/40 p-gutter-md flex items-center justify-between gap-gutter-md">
            <div className="flex flex-col gap-gutter-xs min-w-0">
              <span className="font-label text-label-sm text-on-primary-container">
                Tonight&apos;s {activeMood.label} pick for you
              </span>
              <span className="font-title text-title-md text-on-surface truncate">
                {surprisePick.item.title} • {surprisePick.matchPercent}% match
              </span>
            </div>
            <button
              type="button"
              onClick={() => startWatching(surprisePick.item.id)}
              className="shrink-0 px-gutter-md py-gutter-xs rounded-full bg-primary text-on-primary font-label text-label-sm"
            >
              Watch now
            </button>
          </div>
        )}

        {/* Watchlist Items */}
        {visibleList.length === 0 ? (
          <section className="rounded-xl bg-surface-container border border-outline-variant p-gutter-xl flex flex-col items-center text-center gap-gutter-md mt-gutter-md">
            <span className="material-symbols-outlined text-display-lg text-on-surface-variant">
              bookmark_border
            </span>
            <h2 className="font-headline text-headline-md text-on-surface">
              No {activeTab === 'movie' ? 'movies' : 'series'} saved yet
            </h2>
            <p className="font-body text-body-md text-on-surface-variant">
              Swipe right in Discover or tap the bookmark button on any title to save it for later.
            </p>
            <button
              type="button"
              onClick={() => navigateTo('discover')}
              className="px-gutter-lg py-gutter-sm rounded-full bg-primary text-on-primary font-label text-label-md"
            >
              Explore picks
            </button>
          </section>
        ) : (
          <section className="flex flex-col gap-gutter-md">
            {visibleList.map(({ item, matchPercent }) => {
              const primaryMood = MOOD_MAP[item.moods[0]];
              return (
                <article
                  key={item.id}
                  className="rounded-lg bg-surface-container border border-outline-variant p-gutter-md flex items-center gap-gutter-md"
                >
                  <button
                    type="button"
                    onClick={() => navigateTo('details', item.id)}
                    className="w-20 aspect-[2/3] rounded overflow-hidden shrink-0 bg-surface-container-high"
                    aria-label={`Open ${item.title}`}
                  >
                    <PosterImage item={item} compact />
                  </button>

                  <div className="flex-1 flex flex-col gap-gutter-xs min-w-0">
                    <div className="flex items-center gap-gutter-xs flex-wrap">
                      <span className="whitespace-nowrap shrink-0 px-gutter-sm py-0.5 rounded-full bg-primary/15 text-primary font-mono text-mono-sm tabular-nums">
                        {matchPercent}% match
                      </span>
                      <span className="whitespace-nowrap font-mono text-label-sm text-on-surface-variant tabular-nums">
                        {item.runtimeLabel}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => navigateTo('details', item.id)}
                      className="font-title text-title-md text-on-surface hover:text-primary text-left truncate"
                    >
                      {item.title}
                    </button>
                    <span className="font-body text-label-sm text-on-surface-variant truncate">
                      {primaryMood.label} • {item.moodTags[0]?.label || item.genres[0]}
                    </span>
                  </div>

                  <div className="shrink-0 flex flex-col items-end gap-gutter-xs">
                    <button
                      type="button"
                      onClick={() => startWatching(item.id)}
                      className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded-full bg-primary text-on-primary font-label text-label-sm hover:opacity-90 active:scale-95 transition-transform"
                    >
                      <span
                        className="material-symbols-outlined text-label-md"
                        style={{ fontVariationSettings: "'FILL' 1" }}
                        aria-hidden="true"
                      >
                        play_arrow
                      </span>
                      <span>Watch now</span>
                    </button>
                    <div className="flex items-center gap-gutter-xs">
                      <button
                        type="button"
                        onClick={() => openFeedbackSheet(item.id)}
                        aria-label={`Mark ${item.title} watched`}
                        className="p-1 rounded-full text-on-surface-variant hover:text-tertiary transition-colors"
                        title="Mark watched"
                      >
                        <span className="material-symbols-outlined text-title-md">check_circle</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          removeFromWatchlist(item.id);
                          showToast(`Removed ${item.title}`);
                        }}
                        aria-label={`Remove ${item.title} from watchlist`}
                        className="p-1 rounded-full text-on-surface-variant hover:text-error transition-colors"
                        title="Remove"
                      >
                        <span className="material-symbols-outlined text-title-md">delete_outline</span>
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </section>
        )}
      </main>

      <BottomNav activeTab="watchlist" />
    </div>
  );
};
