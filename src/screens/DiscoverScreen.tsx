import React, { useMemo, useRef, useState } from 'react';
import { BottomNav } from '../components/BottomNav';
import { PosterImage } from '../components/PosterImage';
import { useApp } from '../context/AppContext';
import { CATALOG } from '../data/catalog';
import { ACCENT_GRADIENTS, MOOD_MAP } from '../data/moods';
import { formatTimeFilterLabel, getRecommendedTitles } from '../utils/recommender';

export const DiscoverScreen: React.FC = () => {
  const {
    state,
    navigateTo,
    openFeedbackSheet,
    toggleWatchlist,
    isInWatchlist,
    skipTitle,
    resetSkipped,
    showToast,
  } = useApp();

  const [viewMode, setViewMode] = useState<'stack' | 'list'>('stack');
  const [deckIndex, setDeckIndex] = useState(0);
  const [swipeFeedback, setSwipeFeedback] = useState<string | null>(null);
  const [dragX, setDragX] = useState(0);
  const dragStartRef = useRef<number | null>(null);

  const activeMood = MOOD_MAP[state.checkIn.mood];

  const deck = useMemo(
    () => getRecommendedTitles(CATALOG, state, { excludeSkipped: true }),
    [state]
  );

  const safeIdx = deck.length > 0 ? deckIndex % deck.length : 0;
  const activeEntry = deck[safeIdx];

  const triggerSwipeFeedback = (msg: string) => {
    setSwipeFeedback(msg);
  };

  const handleSkip = () => {
    if (!activeEntry) return;
    const remaining = Math.max(1, deck.length - 1);
    skipTitle(activeEntry.item.id);
    setDeckIndex(safeIdx % remaining);
    triggerSwipeFeedback('Skipped — tuning your next pick');
  };

  const handleSaveToWatchlist = () => {
    if (!activeEntry) return;
    const alreadyIn = isInWatchlist(activeEntry.item.id);
    if (!alreadyIn) {
      toggleWatchlist(activeEntry.item.id);
    }
    setDeckIndex((prev) => (prev + 1) % Math.max(1, deck.length));
    triggerSwipeFeedback(
      alreadyIn ? `${activeEntry.item.title} is already in your Watchlist` : 'Saved to your Watchlist'
    );
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    dragStartRef.current = e.clientX;
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (dragStartRef.current === null) return;
    setDragX(e.clientX - dragStartRef.current);
  };

  const handlePointerUp = () => {
    if (dragStartRef.current === null) return;
    if (dragX < -75) {
      handleSkip();
    } else if (dragX > 75) {
      handleSaveToWatchlist();
    }
    dragStartRef.current = null;
    setDragX(0);
  };

  return (
    <div className="relative min-h-screen w-full max-w-md mx-auto bg-surface overflow-x-hidden flex flex-col">
      {/* Ambient Mood Gradient */}
      {state.preferences.moodAdaptiveGradients && (
        <div
          className={`pointer-events-none absolute inset-x-0 top-0 h-80 bg-gradient-to-b ${
            ACCENT_GRADIENTS[activeMood.accent]
          } transition-colors duration-mood-shift ease-mood-shift`}
        />
      )}

      {/* Header */}
      <header className="relative z-10 px-page-margin pt-gutter-xl pb-gutter-md flex items-center justify-between gap-gutter-md">
        <div className="flex flex-col gap-gutter-xs">
          <button
            type="button"
            onClick={() => navigateTo('check-in')}
            className="inline-flex items-center gap-1 font-label text-label-sm text-primary hover:underline text-left"
          >
            <span>
              {activeMood.emoji} {activeMood.label} • {formatTimeFilterLabel(state.checkIn.time)}
              {state.checkIn.format !== 'both' ? ` • ${state.checkIn.format === 'movie' ? 'Movies' : 'Series'}` : ''}
            </span>
            <span className="material-symbols-outlined text-label-sm" aria-hidden="true">
              edit
            </span>
          </button>
          <h1 className="font-display text-headline-lg text-on-surface">For your mood</h1>
        </div>

        {/* Stack / List View Toggle */}
        <div className="inline-flex items-center p-gutter-xs rounded-full bg-surface-container border border-outline-variant">
          <button
            type="button"
            aria-pressed={viewMode === 'stack'}
            onClick={() => setViewMode('stack')}
            className={`inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full font-label text-label-sm transition-colors duration-state-change ${
              viewMode === 'stack'
                ? 'bg-primary text-on-primary'
                : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            <span className="material-symbols-outlined text-label-md" aria-hidden="true">
              style
            </span>
            <span>Stack</span>
          </button>
          <button
            type="button"
            aria-pressed={viewMode === 'list'}
            onClick={() => setViewMode('list')}
            className={`inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full font-label text-label-sm transition-colors duration-state-change ${
              viewMode === 'list'
                ? 'bg-primary text-on-primary'
                : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            <span className="material-symbols-outlined text-label-md" aria-hidden="true">
              view_list
            </span>
            <span>List</span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 flex-1 min-w-0 px-page-margin pb-28 flex flex-col gap-gutter-xl">
        {viewMode === 'stack' ? (
          activeEntry ? (
            <section className="flex flex-col gap-gutter-lg">
              {/* Swipe Hint Bar */}
              <div className="flex items-center justify-between px-gutter-sm text-on-surface-variant font-label text-label-sm">
                <span className="inline-flex items-center gap-gutter-xs">
                  <span className="material-symbols-outlined text-label-md text-error" aria-hidden="true">
                    arrow_back
                  </span>
                  <span>Swipe left to skip</span>
                </span>
                <span className="font-mono text-mono-sm tabular-nums">
                  {safeIdx + 1} of {deck.length}
                </span>
                <span className="inline-flex items-center gap-gutter-xs">
                  <span>Right to save</span>
                  <span className="material-symbols-outlined text-label-md text-success" aria-hidden="true">
                    arrow_forward
                  </span>
                </span>
              </div>

              {/* Stacked Card Container */}
              <div className="relative select-none touch-pan-y">
                {/* Subtle back card depth */}
                <div className="absolute inset-x-3 -bottom-2 h-full rounded-xl bg-surface-container-low border border-outline-variant opacity-70" />

                {/* Active Swipe Card */}
                <article
                  onPointerDown={handlePointerDown}
                  onPointerMove={handlePointerMove}
                  onPointerUp={handlePointerUp}
                  onPointerCancel={handlePointerUp}
                  style={{
                    transform: `translateX(${dragX}px) rotate(${dragX * 0.03}deg)`,
                  }}
                  className="relative rounded-xl overflow-hidden bg-surface-container border border-outline-variant transition-transform duration-state-change cursor-grab active:cursor-grabbing"
                >
                  <div className="relative aspect-[3/4] w-full bg-surface-container-high overflow-hidden">
                    <PosterImage item={activeEntry.item} className="w-full h-full object-cover pointer-events-none" />
                    <div className="absolute inset-0 bg-gradient-to-t from-scrim via-scrim/60 to-transparent" />

                    {/* Top Badges */}
                    <div className="absolute top-gutter-lg inset-x-gutter-lg flex items-center justify-between">
                      <span className="px-gutter-md py-gutter-xs rounded-full bg-scrim/85 border border-primary/40 text-primary font-mono text-mono-sm tabular-nums">
                        {activeEntry.matchPercent}% match
                      </span>
                      <span className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-scrim/85 text-on-surface font-mono text-mono-sm tabular-nums">
                        <span
                          className="material-symbols-outlined text-warning text-label-md"
                          style={{ fontVariationSettings: "'FILL' 1" }}
                          aria-hidden="true"
                        >
                          star
                        </span>
                        <span>{activeEntry.item.communityRating.toFixed(1)}</span>
                      </span>
                    </div>

                    {/* Swipe Overlay Indicators */}
                    {dragX > 35 && (
                      <div className="absolute top-16 left-6 px-3 py-1 rounded-full bg-success/90 text-on-success font-label text-label-md">
                        Save to Watchlist
                      </div>
                    )}
                    {dragX < -35 && (
                      <div className="absolute top-16 right-6 px-3 py-1 rounded-full bg-error/90 text-on-error font-label text-label-md">
                        Skip
                      </div>
                    )}

                    {/* Bottom Overlay Info */}
                    <div className="absolute bottom-0 inset-x-0 p-gutter-lg flex flex-col gap-gutter-sm">
                      <div className="flex flex-wrap items-center gap-gutter-xs">
                        <span className="px-gutter-md py-gutter-xs rounded-full bg-surface-container-high/90 text-on-surface-variant font-mono text-mono-sm tabular-nums">
                          {activeEntry.item.year} • {activeEntry.item.runtimeLabel} •{' '}
                          {activeEntry.item.genres[0]}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => navigateTo('details', activeEntry.item.id)}
                        className="group flex items-baseline justify-between gap-gutter-sm text-left"
                      >
                        <h2 className="font-display text-display-lg-mobile text-on-surface group-hover:text-primary transition-colors">
                          {activeEntry.item.title}
                        </h2>
                        <span
                          className="material-symbols-outlined text-on-surface-variant text-title-md shrink-0"
                          aria-hidden="true"
                        >
                          open_in_new
                        </span>
                      </button>
                      <p className="font-body text-body-md text-on-surface-variant text-pretty">
                        {activeEntry.reason}
                      </p>
                    </div>
                  </div>
                </article>
              </div>

              {/* Quick Action Controls */}
              <div className="grid grid-cols-3 gap-gutter-md pt-gutter-xs">
                <button
                  type="button"
                  onClick={handleSkip}
                  className="flex flex-col items-center justify-center gap-gutter-xs py-gutter-md px-gutter-sm rounded-lg bg-surface-container border border-outline-variant text-on-surface-variant hover:text-error hover:border-error/40 transition-colors duration-state-change active:scale-95"
                >
                  <span className="material-symbols-outlined text-headline-md text-error" aria-hidden="true">
                    close
                  </span>
                  <span className="font-label text-label-sm">Not Interested</span>
                </button>

                <button
                  type="button"
                  onClick={() => openFeedbackSheet(activeEntry.item.id)}
                  className="flex flex-col items-center justify-center gap-gutter-xs py-gutter-md px-gutter-sm rounded-lg bg-surface-container border border-outline-variant text-on-surface-variant hover:text-on-surface transition-colors duration-state-change active:scale-95"
                >
                  <span className="material-symbols-outlined text-headline-md text-tertiary" aria-hidden="true">
                    check_circle
                  </span>
                  <span className="font-label text-label-sm">Mark Watched</span>
                </button>

                <button
                  type="button"
                  onClick={handleSaveToWatchlist}
                  className="flex flex-col items-center justify-center gap-gutter-xs py-gutter-md px-gutter-sm rounded-lg bg-primary text-on-primary transition-transform duration-state-change hover:opacity-90 active:scale-95"
                >
                  <span
                    className="material-symbols-outlined text-headline-md"
                    style={{ fontVariationSettings: "'FILL' 1" }}
                    aria-hidden="true"
                  >
                    {isInWatchlist(activeEntry.item.id) ? 'bookmark_added' : 'bookmark_add'}
                  </span>
                  <span className="font-label text-label-sm">
                    {isInWatchlist(activeEntry.item.id) ? 'In Watchlist' : 'Watchlist'}
                  </span>
                </button>
              </div>

              {swipeFeedback && (
                <p className="text-center font-label text-label-md text-primary">{swipeFeedback}</p>
              )}
            </section>
          ) : (
            <section className="rounded-xl bg-surface-container border border-outline-variant p-gutter-xl flex flex-col items-center text-center gap-gutter-md">
              <span className="material-symbols-outlined text-display-lg text-primary" aria-hidden="true">
                auto_awesome
              </span>
              <h2 className="font-headline text-headline-md text-on-surface">
                You&apos;ve reviewed every pick in this stack
              </h2>
              <p className="font-body text-body-md text-on-surface-variant">
                Bring back skipped titles or adjust your mood check-in to explore fresh picks.
              </p>
              <div className="flex gap-gutter-sm pt-gutter-xs">
                <button
                  type="button"
                  onClick={() => {
                    resetSkipped();
                    setDeckIndex(0);
                    setSwipeFeedback(null);
                  }}
                  className="px-gutter-lg py-gutter-sm rounded-full bg-primary text-on-primary font-label text-label-md"
                >
                  Reset skipped
                </button>
                <button
                  type="button"
                  onClick={() => navigateTo('check-in')}
                  className="px-gutter-lg py-gutter-sm rounded-full bg-surface-container-high border border-outline-variant text-on-surface font-label text-label-md"
                >
                  Change mood
                </button>
              </div>
            </section>
          )
        ) : (
          /* Vertical List View */
          <section className="flex flex-col gap-gutter-md">
            {state.skippedIds.length > 0 && (
              <div className="flex items-center justify-between px-gutter-md py-gutter-sm rounded-lg bg-surface-container border border-outline-variant">
                <span className="font-body text-label-sm text-on-surface-variant">
                  {state.skippedIds.length} skipped {state.skippedIds.length === 1 ? 'title' : 'titles'} hidden
                </span>
                <button
                  type="button"
                  onClick={() => {
                    resetSkipped();
                    setDeckIndex(0);
                    showToast('Restored skipped titles');
                  }}
                  className="font-label text-label-sm text-primary hover:underline"
                >
                  Restore all
                </button>
              </div>
            )}
            {deck.map(({ item, matchPercent }) => {
              const saved = isInWatchlist(item.id);
              return (
                <article
                  key={item.id}
                  className="rounded-lg bg-surface-container border border-outline-variant p-gutter-md flex gap-gutter-md"
                >
                  <button
                    type="button"
                    onClick={() => navigateTo('details', item.id)}
                    className="w-24 aspect-[2/3] rounded overflow-hidden shrink-0 bg-surface-container-high"
                    aria-label={`Open ${item.title}`}
                  >
                    <PosterImage item={item} compact />
                  </button>
                  <div className="flex-1 flex flex-col justify-between gap-gutter-sm min-w-0">
                    <div className="flex flex-col gap-gutter-xs">
                      <div className="flex items-center justify-between gap-gutter-sm">
                        <span className="px-gutter-sm py-gutter-xs rounded-full bg-primary/15 text-primary font-mono text-mono-sm tabular-nums">
                          {matchPercent}% match
                        </span>
                        <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
                          ★ {item.communityRating.toFixed(1)}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => navigateTo('details', item.id)}
                        className="font-title text-title-md text-on-surface hover:text-primary text-left truncate"
                      >
                        {item.title}
                      </button>
                      <span className="font-body text-label-sm text-on-surface-variant tabular-nums truncate">
                        {item.year} • {item.runtimeLabel} • {item.genres[0]}
                      </span>
                    </div>
                    <div className="flex items-center gap-gutter-sm">
                      <button
                        type="button"
                        onClick={() => {
                          const added = toggleWatchlist(item.id);
                          showToast(added ? 'Added to Watchlist' : 'Removed from Watchlist');
                        }}
                        className={`flex-1 py-gutter-xs px-gutter-md rounded-full font-label text-label-sm transition-colors ${
                          saved
                            ? 'bg-surface-container-high border border-primary/50 text-primary'
                            : 'bg-primary text-on-primary hover:opacity-90'
                        }`}
                      >
                        {saved ? 'In Watchlist' : 'Add to Watchlist'}
                      </button>
                      <button
                        type="button"
                        onClick={() => openFeedbackSheet(item.id)}
                        aria-label={`Mark ${item.title} as watched`}
                        className="p-gutter-xs rounded-full bg-surface-container-high border border-outline-variant text-on-surface hover:border-tertiary hover:text-tertiary transition-colors"
                      >
                        <span className="material-symbols-outlined text-title-md">check</span>
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </section>
        )}
      </main>

      <BottomNav activeTab="discover" />
    </div>
  );
};
