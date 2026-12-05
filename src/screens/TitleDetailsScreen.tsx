import React from 'react';
import { BottomNav } from '../components/BottomNav';
import { PosterImage } from '../components/PosterImage';
import { useApp } from '../context/AppContext';
import { CATALOG_MAP } from '../data/catalog';
import { ACCENT_BADGE_CLASSES } from '../data/moods';
import { scoreTitleForState } from '../utils/recommender';

const PLATFORM_ICON_MAP: Record<string, { icon: string; colorClass: string }> = {
  Netflix: { icon: 'movie', colorClass: 'text-error' },
  'Apple TV+': { icon: 'live_tv', colorClass: 'text-tertiary' },
  Max: { icon: 'smart_display', colorClass: 'text-mood-sad' },
  Hulu: { icon: 'tv', colorClass: 'text-success' },
  'Prime Video': { icon: 'play_circle', colorClass: 'text-secondary' },
  'Disney+': { icon: 'auto_awesome', colorClass: 'text-primary' },
  'Paramount+': { icon: 'smart_display', colorClass: 'text-primary' },
};

export const TitleDetailsScreen: React.FC = () => {
  const {
    state,
    selectedTitleId,
    goBack,
    navigateTo,
    toggleWatchlist,
    isInWatchlist,
    setRating,
    toggleRewatch,
    openFeedbackSheet,
    showToast,
  } = useApp();

  const item = (selectedTitleId && CATALOG_MAP[selectedTitleId]) || CATALOG_MAP['past-lives'];
  const { matchPercent } = scoreTitleForState(item, state);
  const inWatchlist = isInWatchlist(item.id);
  const userRating = state.ratings[item.id] ?? 0;
  const isRewatchWorthy = state.rewatchIds.includes(item.id);

  const similarItems = item.similarIds
    .map((id) => CATALOG_MAP[id])
    .filter(Boolean)
    .map((sim) => scoreTitleForState(sim, state));

  return (
    <div className="relative min-h-screen w-full max-w-md mx-auto bg-surface overflow-x-hidden flex flex-col">
      {/* Hero Poster Banner with Contextual Back Header */}
      <header className="relative w-full aspect-[4/5] bg-surface-container-high overflow-hidden">
        <PosterImage item={item} className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-surface via-surface/40 to-scrim/60" />

        <div className="absolute top-gutter-xl inset-x-page-margin flex items-center justify-between">
          <button
            type="button"
            onClick={goBack}
            aria-label="Back"
            className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-scrim/75 border border-outline-variant text-on-surface hover:bg-surface-container-high transition-colors"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              arrow_back
            </span>
          </button>
          <span className="px-gutter-md py-gutter-xs rounded-full bg-scrim/80 border border-primary/40 text-primary font-mono text-mono-sm tabular-nums">
            {matchPercent}% mood match
          </span>
        </div>

        <div className="absolute bottom-gutter-lg inset-x-page-margin flex flex-col gap-gutter-sm">
          <div className="flex flex-wrap items-center gap-gutter-xs">
            {item.genres.slice(0, 2).map((genre) => (
              <span
                key={genre}
                className="px-gutter-md py-gutter-xs rounded-full bg-surface-container-high/90 text-on-surface font-label text-label-sm"
              >
                {genre}
              </span>
            ))}
            <span className="px-gutter-md py-gutter-xs rounded-full bg-surface-container-high/90 text-on-surface-variant font-mono text-mono-sm tabular-nums">
              {item.year} • {item.runtimeLabel}
            </span>
          </div>
          <h1 className="font-display text-display-lg-mobile text-on-surface">{item.title}</h1>
          <div className="flex items-center gap-gutter-lg text-on-surface-variant font-mono text-mono-sm tabular-nums">
            <span className="inline-flex items-center gap-gutter-xs text-on-surface">
              <span
                className="material-symbols-outlined text-warning text-label-lg"
                style={{ fontVariationSettings: "'FILL' 1" }}
                aria-hidden="true"
              >
                star
              </span>
              <span>{item.communityRating.toFixed(1)} Community</span>
            </span>
            <span>{item.maturityRating}</span>
            <span>{item.language}</span>
          </div>
        </div>
      </header>

      {/* Main Details Content */}
      <main className="relative z-10 flex-1 min-w-0 px-page-margin pb-28 flex flex-col gap-gutter-xl">
        {/* Primary Actions */}
        <section className="grid grid-cols-2 gap-gutter-md">
          <button
            type="button"
            onClick={() => {
              const added = toggleWatchlist(item.id);
              showToast(added ? 'Added to Watchlist' : 'Removed from Watchlist');
            }}
            className={`inline-flex items-center justify-center gap-gutter-sm py-gutter-md px-gutter-lg rounded-full font-label text-label-lg transition-transform duration-state-change active:scale-95 ${
              inWatchlist
                ? 'bg-surface-container-high border border-primary text-primary'
                : 'bg-primary text-on-primary'
            }`}
          >
            <span
              className="material-symbols-outlined text-title-md"
              style={inWatchlist ? { fontVariationSettings: "'FILL' 1" } : undefined}
              aria-hidden="true"
            >
              {inWatchlist ? 'bookmark_added' : 'bookmark_add'}
            </span>
            <span>{inWatchlist ? 'In Watchlist' : 'Add to Watchlist'}</span>
          </button>

          <button
            type="button"
            onClick={() => openFeedbackSheet(item.id)}
            className="inline-flex items-center justify-center gap-gutter-sm py-gutter-md px-gutter-lg rounded-full bg-surface-container-high border border-outline-variant text-on-surface font-label text-label-lg transition-colors duration-state-change hover:bg-surface-bright active:scale-95"
          >
            <span className="material-symbols-outlined text-title-md text-tertiary" aria-hidden="true">
              check_circle
            </span>
            <span>Mark Watched</span>
          </button>
        </section>

        {/* User's Own Star Rating & Rewatch-Worthy Toggle */}
        <section className="rounded-lg bg-surface-container border border-outline-variant p-gutter-lg flex flex-col gap-gutter-lg">
          <div className="flex items-center justify-between gap-gutter-md">
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-on-surface">Your rating</span>
              <span className="font-body text-label-sm text-on-surface-variant">
                {userRating > 0 ? `Rated ${userRating} of 5 stars` : 'Tap a star to rate'}
              </span>
            </div>
            <div className="flex items-center gap-gutter-xs" role="group" aria-label="Rate 1 to 5 stars">
              {[1, 2, 3, 4, 5].map((star) => {
                const filled = star <= userRating;
                return (
                  <button
                    key={star}
                    type="button"
                    onClick={() => {
                      setRating(item.id, star);
                      showToast(`Rated ${item.title} ${star}/5`);
                    }}
                    aria-label={`${star} star${star > 1 ? 's' : ''}`}
                    className={`text-headline-md transition-transform active:scale-90 ${
                      filled ? 'text-warning' : 'text-outline'
                    }`}
                  >
                    <span
                      className="material-symbols-outlined"
                      style={filled ? { fontVariationSettings: "'FILL' 1" } : undefined}
                    >
                      star
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="h-px bg-outline-variant" />

          <div className="flex items-center justify-between gap-gutter-md">
            <div className="flex items-center gap-gutter-sm">
              <span className="material-symbols-outlined text-title-md text-primary" aria-hidden="true">
                replay
              </span>
              <div className="flex flex-col">
                <span className="font-label text-label-md text-on-surface">Rewatch-worthy</span>
                <span className="font-body text-label-sm text-on-surface-variant">
                  Keep on your Rewatch Shelf
                </span>
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={isRewatchWorthy}
              onClick={() => {
                toggleRewatch(item.id);
                showToast(
                  isRewatchWorthy ? 'Removed from Rewatch Shelf' : 'Added to Rewatch Shelf'
                );
              }}
              className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full transition-colors duration-state-change ${
                isRewatchWorthy ? 'bg-primary' : 'bg-surface-container-highest'
              }`}
            >
              <span
                className={`pointer-events-none inline-block h-6 w-6 mt-0.5 ml-0.5 rounded-full bg-on-primary transition-transform duration-state-change ${
                  isRewatchWorthy ? 'translate-x-5' : 'translate-x-0 bg-on-surface-variant'
                }`}
              />
            </button>
          </div>
        </section>

        {/* Synopsis & Cast */}
        <section className="flex flex-col gap-gutter-md">
          <h2 className="font-headline text-headline-md text-on-surface">Synopsis</h2>
          <p className="font-body text-body-md text-on-surface-variant text-pretty max-w-prose">
            {item.synopsis}
          </p>
          <div className="flex flex-col gap-gutter-xs pt-gutter-xs">
            <span className="font-label text-label-sm text-on-surface-variant">Starring</span>
            <span className="font-body text-body-md text-on-surface">{item.cast.join(', ')}</span>
          </div>
        </section>

        {/* Where to Stream */}
        <section className="flex flex-col gap-gutter-md">
          <h2 className="font-headline text-headline-md text-on-surface">Where to stream</h2>
          <div className="flex flex-wrap gap-gutter-sm">
            {item.platforms.map((platform) => {
              const userHasIt = state.preferences.streamingPlatforms.includes(platform);
              const meta = PLATFORM_ICON_MAP[platform] ?? {
                icon: 'smart_display',
                colorClass: 'text-primary',
              };
              return (
                <div
                  key={platform}
                  className={`inline-flex items-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded-lg border ${
                    userHasIt
                      ? 'bg-primary/10 border-primary/40'
                      : 'bg-surface-container border-outline-variant'
                  }`}
                >
                  <span
                    className={`material-symbols-outlined text-title-md ${meta.colorClass}`}
                    aria-hidden="true"
                  >
                    {meta.icon}
                  </span>
                  <span className="font-label text-label-md text-on-surface">{platform}</span>
                  {userHasIt && (
                    <span className="font-label text-label-sm text-primary">• Yours</span>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Mood Tags */}
        <section className="flex flex-col gap-gutter-md">
          <h2 className="font-headline text-headline-md text-on-surface">Mood tags</h2>
          <div className="flex flex-wrap gap-gutter-sm">
            {item.moodTags.map((tag) => (
              <span
                key={tag.label}
                className={`px-gutter-lg py-gutter-xs rounded-full border text-on-surface font-label text-label-md ${
                  tag.accent
                    ? ACCENT_BADGE_CLASSES[tag.accent]
                    : 'bg-surface-container-high border-outline-variant'
                }`}
              >
                {tag.label}
              </span>
            ))}
          </div>
        </section>

        {/* Similar Titles Row */}
        {similarItems.length > 0 && (
          <section className="flex flex-col gap-gutter-md">
            <h2 className="font-headline text-headline-md text-on-surface">Similar titles</h2>
            <div className="flex gap-gutter-md overflow-x-auto no-scrollbar -mx-page-margin px-page-margin">
              {similarItems.map(({ item: sim, matchPercent: simMatch }) => (
                <button
                  key={sim.id}
                  type="button"
                  onClick={() => navigateTo('details', sim.id)}
                  className="shrink-0 w-36 rounded-lg bg-surface-container border border-outline-variant overflow-hidden flex flex-col text-left hover:border-outline transition-colors active:scale-[0.98]"
                >
                  <div className="relative aspect-[2/3] w-full bg-surface-container-high">
                    <PosterImage item={sim} compact />
                    <span className="absolute top-gutter-sm left-gutter-sm px-gutter-sm py-gutter-xs rounded-full bg-scrim/85 text-primary font-mono text-mono-sm tabular-nums">
                      {simMatch}% match
                    </span>
                  </div>
                  <div className="p-gutter-sm flex flex-col gap-gutter-xs w-full">
                    <h3 className="font-title text-title-md text-on-surface truncate">
                      {sim.title}
                    </h3>
                    <p className="font-body text-label-sm text-on-surface-variant tabular-nums">
                      {sim.year} • ★ {sim.communityRating.toFixed(1)}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </section>
        )}
      </main>

      <BottomNav activeTab="discover" />
    </div>
  );
};
