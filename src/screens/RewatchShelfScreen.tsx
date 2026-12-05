import React, { useMemo } from 'react';
import { BottomNav } from '../components/BottomNav';
import { PosterImage } from '../components/PosterImage';
import { useApp } from '../context/AppContext';
import { CATALOG_MAP } from '../data/catalog';
import { getWatchCount, scoreTitleForState } from '../utils/recommender';

export const RewatchShelfScreen: React.FC = () => {
  const { state, goBack, navigateTo, openFeedbackSheet } = useApp();

  const rewatchItems = useMemo(() => {
    return state.rewatchIds
      .map((id) => CATALOG_MAP[id])
      .filter(Boolean)
      .map((item) => ({
        ...scoreTitleForState(item, state),
        watchCount: Math.max(1, getWatchCount(state.history, item.id)),
      }))
      .sort((a, b) => b.watchCount - a.watchCount || b.matchPercent - a.matchPercent);
  }, [state]);

  const featured = rewatchItems[0];
  const gridItems = rewatchItems.slice(1);

  return (
    <div className="relative min-h-screen w-full max-w-md mx-auto bg-surface overflow-x-hidden flex flex-col">
      {/* Ambient Mood Gradient */}
      {state.preferences.moodAdaptiveGradients && (
        <div className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-gradient-to-b from-mood-calm/20 via-mood-calm/5 to-transparent" />
      )}

      {/* Contextual Header */}
      <header className="relative z-10 px-page-margin pt-gutter-xl pb-gutter-md flex items-center gap-gutter-md">
        <button
          type="button"
          onClick={goBack}
          aria-label="Back to Watch History"
          className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-surface-container-high border border-outline-variant text-on-surface hover:bg-surface-bright transition-colors"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            arrow_back
          </span>
        </button>
        <div className="flex flex-col">
          <span className="font-label text-label-sm text-tertiary">Comfort cinema</span>
          <h1 className="font-display text-headline-lg text-on-surface">Rewatch Shelf</h1>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 flex-1 min-w-0 px-page-margin pb-28 flex flex-col gap-gutter-lg">
        {!featured ? (
          <section className="rounded-xl bg-surface-container border border-outline-variant p-gutter-xl flex flex-col items-center text-center gap-gutter-md">
            <span className="material-symbols-outlined text-display-lg text-tertiary">replay</span>
            <h2 className="font-headline text-headline-md text-on-surface">
              Your Rewatch Shelf is empty
            </h2>
            <p className="font-body text-body-md text-on-surface-variant">
              Toggle &ldquo;Rewatch-worthy&rdquo; on any Title Details page to keep your comfort favourites right here.
            </p>
            <button
              type="button"
              onClick={() => navigateTo('discover')}
              className="px-gutter-lg py-gutter-sm rounded-full bg-primary text-on-primary font-label text-label-md"
            >
              Browse titles
            </button>
          </section>
        ) : (
          <>
            {/* Featured Rewatch Suggestion */}
            <section className="rounded-xl bg-surface-container border border-tertiary/40 p-gutter-lg flex items-center gap-gutter-md">
              <button
                type="button"
                onClick={() => navigateTo('details', featured.item.id)}
                className="w-20 aspect-[2/3] rounded overflow-hidden shrink-0 bg-surface-container-high"
                aria-label={`Open ${featured.item.title}`}
              >
                <PosterImage item={featured.item} compact />
              </button>
              <div className="flex-1 flex flex-col gap-gutter-xs min-w-0">
                <div className="flex items-center justify-between gap-gutter-sm">
                  <span className="px-gutter-sm py-gutter-xs rounded-full bg-tertiary/15 text-tertiary font-mono text-mono-sm tabular-nums">
                    Watched {featured.watchCount}x
                  </span>
                  <span className="font-mono text-mono-sm text-primary tabular-nums">
                    {featured.matchPercent}% match
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => navigateTo('details', featured.item.id)}
                  className="font-title text-title-md text-on-surface hover:text-primary text-left truncate"
                >
                  {featured.item.title}
                </button>
                <p className="font-body text-body-md text-on-surface-variant text-pretty">
                  {featured.item.comfortNote}
                </p>
                <button
                  type="button"
                  onClick={() => openFeedbackSheet(featured.item.id)}
                  className="self-start mt-gutter-xs inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-primary text-on-primary font-label text-label-sm hover:opacity-90 active:scale-95 transition-transform"
                >
                  <span
                    className="material-symbols-outlined text-label-md"
                    style={{ fontVariationSettings: "'FILL' 1" }}
                    aria-hidden="true"
                  >
                    play_arrow
                  </span>
                  <span>Watch again</span>
                </button>
              </div>
            </section>

            {/* Rewatch Grid */}
            <section className="grid grid-cols-2 gap-gutter-md">
              {gridItems.map(({ item, matchPercent, watchCount }) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigateTo('details', item.id)}
                  className="rounded-lg bg-surface-container border border-outline-variant overflow-hidden flex flex-col text-left hover:border-outline transition-colors active:scale-[0.98]"
                >
                  <div className="relative aspect-[2/3] w-full bg-surface-container-high">
                    <PosterImage item={item} compact />
                    <span className="absolute top-gutter-sm left-gutter-sm px-gutter-sm py-gutter-xs rounded-full bg-scrim/85 text-primary font-mono text-mono-sm tabular-nums">
                      {matchPercent}% match
                    </span>
                    <span className="absolute bottom-gutter-sm right-gutter-sm px-gutter-sm py-gutter-xs rounded-full bg-scrim/85 text-on-surface font-mono text-mono-sm tabular-nums">
                      {watchCount}x
                    </span>
                  </div>
                  <div className="p-gutter-md flex flex-col gap-gutter-xs w-full">
                    <h3 className="font-title text-title-md text-on-surface truncate">
                      {item.title}
                    </h3>
                    <p className="font-body text-label-sm text-on-surface-variant line-clamp-2">
                      {item.comfortNote}
                    </p>
                  </div>
                </button>
              ))}
            </section>
          </>
        )}
      </main>

      <BottomNav activeTab="history" />
    </div>
  );
};
