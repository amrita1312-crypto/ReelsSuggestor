import React, { useMemo, useState } from 'react';
import { BottomNav } from '../components/BottomNav';
import { PosterImage } from '../components/PosterImage';
import { useApp } from '../context/AppContext';
import { CATALOG, CATALOG_MAP } from '../data/catalog';
import {
  ACCENT_GRADIENTS,
  ACCENT_TILE_CLASSES,
  MOOD_MAP,
  QUICK_MOODS,
} from '../data/moods';
import {
  getRecommendedTitles,
  getWatchCount,
  scoreTitleForState,
} from '../utils/recommender';

function getGreetingPrefix(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export const HomeScreen: React.FC = () => {
  const {
    state,
    navigateTo,
    quickSwitchMood,
    toggleWatchlist,
    isInWatchlist,
    startWatching,
    showToast,
  } = useApp();

  const [moodDrawerOpen, setMoodDrawerOpen] = useState(false);

  const activeMood = MOOD_MAP[state.checkIn.mood];
  const firstName = state.preferences.displayName.split(' ')[0] || 'Friend';

  const recommendations = useMemo(
    () => getRecommendedTitles(CATALOG, state, { excludeSkipped: true }),
    [state]
  );

  const heroPick = recommendations[0] ?? scoreTitleForState(CATALOG[0], state);
  const pickedForMood = recommendations.slice(1, 7);

  // Determine highest-rated or most recently loved title for "Because you loved X"
  const lovedTitle = useMemo(() => {
    const lovedHistory = state.history.find((h) => h.rating >= 4.5 && CATALOG_MAP[h.titleId]);
    if (lovedHistory) return CATALOG_MAP[lovedHistory.titleId];
    return CATALOG_MAP['chef'];
  }, [state.history]);

  const becauseYouLoved = useMemo(() => {
    const similar = lovedTitle.similarIds
      .map((id) => CATALOG_MAP[id])
      .filter(Boolean)
      .map((item) => scoreTitleForState(item, state));
    if (similar.length >= 3) return similar;
    const extras = recommendations
      .filter((r) => r.item.id !== lovedTitle.id && !similar.some((s) => s.item.id === r.item.id))
      .slice(0, 4 - similar.length);
    return [...similar, ...extras];
  }, [lovedTitle, recommendations, state]);

  const rewatchFavourites = useMemo(() => {
    return state.rewatchIds
      .map((id) => CATALOG_MAP[id])
      .filter(Boolean)
      .map((item) => ({
        ...scoreTitleForState(item, state),
        watchCount: Math.max(1, getWatchCount(state.history, item.id)),
      }))
      .slice(0, 6);
  }, [state]);

  const heroInWatchlist = isInWatchlist(heroPick.item.id);

  const handleToggleHeroWatchlist = () => {
    const added = toggleWatchlist(heroPick.item.id);
    showToast(added ? 'Added to Watchlist' : 'Removed from Watchlist');
  };

  return (
    <div className="relative min-h-screen w-full max-w-md mx-auto bg-surface overflow-x-hidden flex flex-col">
      {/* Mood-Adaptive Ambient Gradient */}
      {state.preferences.moodAdaptiveGradients && (
        <div
          className={`pointer-events-none absolute inset-x-0 top-0 h-96 bg-gradient-to-b ${
            ACCENT_GRADIENTS[activeMood.accent]
          } transition-colors duration-mood-shift ease-mood-shift`}
        />
      )}

      {/* Header: Current Mood Greeting + Change Mood Button */}
      <header className="relative z-10 px-page-margin pt-gutter-xl pb-gutter-md flex flex-col gap-gutter-md">
        <div className="flex items-center justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm text-on-surface-variant">
              {getGreetingPrefix()}, {firstName}
            </span>
            <h1 className="font-display text-headline-lg text-on-surface text-balance">
              Feeling {activeMood.label}{' '}
              <span className="emoji-glyph" aria-hidden="true">
                {activeMood.emoji}
              </span>
            </h1>
          </div>
          <button
            type="button"
            onClick={() => setMoodDrawerOpen((prev) => !prev)}
            aria-expanded={moodDrawerOpen}
            className="shrink-0 inline-flex items-center justify-center gap-gutter-xs px-gutter-lg py-gutter-sm rounded-full bg-surface-container-high border border-outline-variant text-on-surface font-label text-label-md transition-colors duration-state-change ease-state-change hover:bg-surface-bright active:scale-95"
          >
            <span className="material-symbols-outlined text-label-lg text-primary" aria-hidden="true">
              tune
            </span>
            <span>Change mood</span>
          </button>
        </div>

        {/* Quick Mood Switcher Drawer */}
        {moodDrawerOpen && (
          <div className="flex flex-wrap gap-gutter-sm py-gutter-xs">
            {QUICK_MOODS.map((mId) => {
              const m = MOOD_MAP[mId];
              const active = state.checkIn.mood === mId;
              return (
                <button
                  key={mId}
                  type="button"
                  onClick={() => {
                    quickSwitchMood(mId);
                    showToast(`Mood tuned to ${m.label}`);
                  }}
                  className={`shrink-0 inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full font-label text-label-md transition-colors duration-state-change ${
                    active
                      ? `${ACCENT_TILE_CLASSES[m.accent]} text-on-surface`
                      : 'bg-surface-container border border-outline-variant text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  <span className="emoji-glyph">{m.emoji}</span>
                  <span>{m.label}</span>
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => navigateTo('check-in')}
              className="shrink-0 inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-surface-container-high text-primary font-label text-label-md hover:bg-surface-bright transition-colors"
            >
              <span>All moods</span>
              <span className="material-symbols-outlined text-label-md" aria-hidden="true">
                arrow_forward
              </span>
            </button>
          </div>
        )}
      </header>

      {/* Main Scrollable Content */}
      <main className="relative z-10 flex-1 min-w-0 px-page-margin pb-28 flex flex-col gap-section">
        {/* Hero Top Pick Card */}
        <section aria-label="Top pick for your mood">
          <article className="relative rounded-xl overflow-hidden bg-surface-container border border-outline-variant">
            <div className="relative aspect-[3/4] w-full overflow-hidden bg-surface-container-high">
              <button
                type="button"
                onClick={() => navigateTo('details', heroPick.item.id)}
                className="w-full h-full block text-left"
                aria-label={`Open details for ${heroPick.item.title}`}
              >
                <PosterImage item={heroPick.item} className="w-full h-full object-cover" />
              </button>
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-scrim via-scrim/65 to-transparent" />

              {/* Top Badges */}
              <div className="pointer-events-none absolute top-gutter-lg inset-x-gutter-lg flex items-center justify-between gap-gutter-sm">
                <span className="px-gutter-md py-gutter-xs rounded-full bg-scrim/80 border border-primary/40 text-primary font-mono text-mono-sm tabular-nums">
                  {heroPick.matchPercent}% match
                </span>
                <span className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-scrim/80 text-on-surface font-mono text-mono-sm tabular-nums">
                  <span
                    className="material-symbols-outlined text-warning text-label-md"
                    style={{ fontVariationSettings: "'FILL' 1" }}
                    aria-hidden="true"
                  >
                    star
                  </span>
                  <span>{heroPick.item.communityRating.toFixed(1)}</span>
                </span>
              </div>

              {/* Bottom Hero Details */}
              <div className="absolute bottom-0 inset-x-0 p-gutter-lg flex flex-col gap-gutter-md">
                <div className="flex flex-wrap items-center gap-gutter-xs">
                  {heroPick.item.genres.slice(0, 2).map((genre) => (
                    <span
                      key={genre}
                      className="px-gutter-md py-gutter-xs rounded-full bg-surface-container-high/90 text-on-surface font-label text-label-sm"
                    >
                      {genre}
                    </span>
                  ))}
                  <span className="px-gutter-md py-gutter-xs rounded-full bg-surface-container-high/90 text-on-surface-variant font-mono text-mono-sm tabular-nums">
                    {heroPick.item.year} • {heroPick.item.runtimeLabel}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => navigateTo('details', heroPick.item.id)}
                  className="flex flex-col gap-gutter-xs text-left group"
                >
                  <h2 className="font-display text-display-lg-mobile text-on-surface text-balance group-hover:text-primary transition-colors">
                    {heroPick.item.title}
                  </h2>
                  <p className="font-body text-body-md text-on-surface-variant text-pretty">
                    Why this fits your mood: {heroPick.reason}
                  </p>
                </button>

                <div className="flex items-center gap-gutter-sm pt-gutter-xs">
                  <button
                    type="button"
                    onClick={() => startWatching(heroPick.item.id)}
                    className="flex-1 inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-md rounded-full bg-primary text-on-primary font-label text-label-lg transition-transform duration-state-change ease-state-change hover:opacity-90 active:scale-95"
                  >
                    <span
                      className="material-symbols-outlined text-title-md"
                      style={{ fontVariationSettings: "'FILL' 1" }}
                      aria-hidden="true"
                    >
                      play_arrow
                    </span>
                    <span>Watch now</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleToggleHeroWatchlist}
                    aria-label={heroInWatchlist ? 'Remove from watchlist' : 'Add to watchlist'}
                    className={`inline-flex items-center justify-center w-11 h-11 rounded-full border transition-colors duration-state-change active:scale-95 ${
                      heroInWatchlist
                        ? 'bg-primary/20 border-primary text-primary'
                        : 'bg-surface-container-high/90 border-outline-variant text-on-surface hover:bg-surface-bright'
                    }`}
                  >
                    <span
                      className="material-symbols-outlined text-title-md"
                      style={heroInWatchlist ? { fontVariationSettings: "'FILL' 1" } : undefined}
                      aria-hidden="true"
                    >
                      {heroInWatchlist ? 'bookmark_added' : 'bookmark_add'}
                    </span>
                  </button>
                </div>
              </div>
            </div>
          </article>
        </section>

        {/* Carousel 1: Picked for your mood */}
        <section className="flex flex-col gap-gutter-md">
          <div className="flex items-baseline justify-between">
            <h2 className="font-headline text-headline-md text-on-surface">
              Picked for your mood
            </h2>
            <button
              type="button"
              onClick={() => navigateTo('discover')}
              className="font-label text-label-md text-primary hover:underline"
            >
              See all
            </button>
          </div>
          <div className="flex gap-gutter-md overflow-x-auto no-scrollbar -mx-page-margin px-page-margin">
            {pickedForMood.map(({ item, matchPercent }) => (
              <button
                key={item.id}
                type="button"
                onClick={() => navigateTo('details', item.id)}
                className="shrink-0 w-40 rounded-lg bg-surface-container border border-outline-variant overflow-hidden flex flex-col text-left hover:border-outline transition-colors active:scale-[0.98]"
              >
                <div className="relative aspect-[2/3] w-full bg-surface-container-high overflow-hidden">
                  <PosterImage item={item} compact />
                  <span className="absolute top-gutter-sm left-gutter-sm px-gutter-sm py-gutter-xs rounded-full bg-scrim/85 text-primary font-mono text-mono-sm tabular-nums">
                    {matchPercent}% match
                  </span>
                </div>
                <div className="p-gutter-md flex flex-col gap-gutter-xs w-full">
                  <h3 className="font-title text-title-md text-on-surface leading-tight truncate">
                    {item.title}
                  </h3>
                  <p className="font-body text-label-sm text-on-surface-variant tabular-nums truncate">
                    {item.type === 'series' ? item.runtimeLabel : `${item.year} • ${item.runtimeLabel}`} • ★{' '}
                    {item.communityRating.toFixed(1)}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* Carousel 2: Because you loved X */}
        <section className="flex flex-col gap-gutter-md">
          <div className="flex items-baseline justify-between">
            <h2 className="font-headline text-headline-md text-on-surface">
              Because you loved {lovedTitle.title}
            </h2>
            <button
              type="button"
              onClick={() => navigateTo('discover')}
              className="font-label text-label-md text-primary hover:underline"
            >
              See all
            </button>
          </div>
          <div className="flex gap-gutter-md overflow-x-auto no-scrollbar -mx-page-margin px-page-margin">
            {becauseYouLoved.map(({ item, matchPercent }) => (
              <button
                key={item.id}
                type="button"
                onClick={() => navigateTo('details', item.id)}
                className="shrink-0 w-40 rounded-lg bg-surface-container border border-outline-variant overflow-hidden flex flex-col text-left hover:border-outline transition-colors active:scale-[0.98]"
              >
                <div className="relative aspect-[2/3] w-full bg-surface-container-high overflow-hidden">
                  <PosterImage item={item} compact />
                  <span className="absolute top-gutter-sm left-gutter-sm px-gutter-sm py-gutter-xs rounded-full bg-scrim/85 text-primary font-mono text-mono-sm tabular-nums">
                    {matchPercent}% match
                  </span>
                </div>
                <div className="p-gutter-md flex flex-col gap-gutter-xs w-full">
                  <h3 className="font-title text-title-md text-on-surface leading-tight truncate">
                    {item.title}
                  </h3>
                  <p className="font-body text-label-sm text-on-surface-variant tabular-nums truncate">
                    {item.type === 'series' ? item.runtimeLabel : `${item.year} • ${item.runtimeLabel}`} • ★{' '}
                    {item.communityRating.toFixed(1)}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* Carousel 3: Rewatch favourites */}
        {rewatchFavourites.length > 0 && (
          <section className="flex flex-col gap-gutter-md">
            <div className="flex items-baseline justify-between">
              <h2 className="font-headline text-headline-md text-on-surface">
                Rewatch favourites
              </h2>
              <button
                type="button"
                onClick={() => navigateTo('rewatch')}
                className="font-label text-label-md text-primary hover:underline"
              >
                See all
              </button>
            </div>
            <div className="flex gap-gutter-md overflow-x-auto no-scrollbar -mx-page-margin px-page-margin">
              {rewatchFavourites.map(({ item, matchPercent, watchCount }) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigateTo('details', item.id)}
                  className="shrink-0 w-40 rounded-lg bg-surface-container border border-outline-variant overflow-hidden flex flex-col text-left hover:border-outline transition-colors active:scale-[0.98]"
                >
                  <div className="relative aspect-[2/3] w-full bg-surface-container-high overflow-hidden">
                    <PosterImage item={item} compact />
                    <span className="absolute top-gutter-sm left-gutter-sm px-gutter-sm py-gutter-xs rounded-full bg-scrim/85 text-primary font-mono text-mono-sm tabular-nums">
                      {matchPercent}% match
                    </span>
                  </div>
                  <div className="p-gutter-md flex flex-col gap-gutter-xs w-full">
                    <h3 className="font-title text-title-md text-on-surface leading-tight truncate">
                      {item.title}
                    </h3>
                    <p className="font-body text-label-sm text-on-surface-variant tabular-nums truncate">
                      Watched {watchCount}x • ★ {item.communityRating.toFixed(1)}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </section>
        )}

        {/* Carousel 4: Continue watching */}
        {state.continueWatching.length > 0 && (
          <section className="flex flex-col gap-gutter-md">
            <div className="flex items-baseline justify-between">
              <h2 className="font-headline text-headline-md text-on-surface">Continue watching</h2>
            </div>
            <div className="flex gap-gutter-md overflow-x-auto no-scrollbar -mx-page-margin px-page-margin">
              {state.continueWatching.map((cw) => {
                const item = CATALOG_MAP[cw.titleId];
                if (!item) return null;
                const { matchPercent } = scoreTitleForState(item, state);
                return (
                  <button
                    key={cw.titleId}
                    type="button"
                    onClick={() => navigateTo('details', item.id)}
                    className="shrink-0 w-64 rounded-lg bg-surface-container border border-outline-variant overflow-hidden flex flex-col text-left hover:border-outline transition-colors active:scale-[0.98]"
                  >
                    <div className="relative aspect-video w-full bg-surface-container-high overflow-hidden">
                      <PosterImage item={item} className="w-full h-full object-cover" />
                      <div className="absolute inset-0 bg-gradient-to-t from-scrim/80 via-transparent to-transparent" />
                      <span className="absolute top-gutter-sm left-gutter-sm px-gutter-sm py-gutter-xs rounded-full bg-scrim/85 text-primary font-mono text-mono-sm tabular-nums">
                        {matchPercent}% match
                      </span>
                      <span className="absolute bottom-gutter-sm right-gutter-sm inline-flex items-center justify-center w-9 h-9 rounded-full bg-primary text-on-primary">
                        <span
                          className="material-symbols-outlined text-title-md"
                          style={{ fontVariationSettings: "'FILL' 1" }}
                          aria-hidden="true"
                        >
                          play_arrow
                        </span>
                      </span>
                      <div className="absolute bottom-0 inset-x-0 h-1 bg-surface-container-highest">
                        <div
                          className="h-full bg-primary transition-all duration-state-change"
                          style={{ width: `${cw.progressPercent}%` }}
                        />
                      </div>
                    </div>
                    <div className="p-gutter-md flex flex-col gap-gutter-xs">
                      <h3 className="font-title text-title-md text-on-surface">{item.title}</h3>
                      <p className="font-body text-label-sm text-on-surface-variant tabular-nums">
                        {cw.episodeLabel}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        )}
      </main>

      <BottomNav activeTab="home" />
    </div>
  );
};
