import React, { useMemo } from 'react';
import { BottomNav } from '../components/BottomNav';
import { PosterImage } from '../components/PosterImage';
import { useApp } from '../context/AppContext';
import { CATALOG_MAP } from '../data/catalog';
import { MOOD_MAP } from '../data/moods';
import { WatchHistoryEntry } from '../types';
import { computeMoodInsight, scoreTitleForState } from '../utils/recommender';

function formatMonthGroup(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return 'Recently';
  return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
}

export const WatchHistoryScreen: React.FC = () => {
  const { state, navigateTo, openFeedbackSheet } = useApp();

  const insight = useMemo(
    () => computeMoodInsight(state.history, CATALOG_MAP),
    [state.history]
  );

  const groupedHistory = useMemo(() => {
    const sorted = [...state.history].sort(
      (a, b) => new Date(b.watchedAt).getTime() - new Date(a.watchedAt).getTime()
    );
    const groups: { month: string; entries: WatchHistoryEntry[] }[] = [];
    sorted.forEach((entry) => {
      if (!CATALOG_MAP[entry.titleId]) return;
      const month = formatMonthGroup(entry.watchedAt);
      const last = groups[groups.length - 1];
      if (last && last.month === month) {
        last.entries.push(entry);
      } else {
        groups.push({ month, entries: [entry] });
      }
    });
    return groups;
  }, [state.history]);

  return (
    <div className="relative min-h-screen w-full max-w-md mx-auto bg-surface overflow-x-hidden flex flex-col">
      {/* Ambient Mood Gradient */}
      {state.preferences.moodAdaptiveGradients && (
        <div className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-gradient-to-b from-mood-sad/20 via-mood-sad/5 to-transparent" />
      )}

      {/* Header */}
      <header className="relative z-10 px-page-margin pt-gutter-xl pb-gutter-md flex items-center justify-between gap-gutter-md">
        <div className="flex flex-col gap-gutter-xs">
          <span className="font-label text-label-sm text-on-surface-variant">
            Your mood timeline
          </span>
          <h1 className="font-display text-headline-lg text-on-surface">Watch History</h1>
        </div>
        <button
          type="button"
          onClick={() => navigateTo('rewatch')}
          className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded-full bg-surface-container-high border border-outline-variant text-on-surface font-label text-label-sm hover:bg-surface-bright transition-colors"
        >
          <span className="material-symbols-outlined text-label-lg text-primary" aria-hidden="true">
            replay
          </span>
          <span>Rewatch Shelf</span>
        </button>
      </header>

      {/* Main Content */}
      <main className="relative z-10 flex-1 min-w-0 px-page-margin pb-28 flex flex-col gap-gutter-xl">
        {/* Mood Insight Card */}
        <section className="rounded-xl bg-surface-container border border-outline-variant p-gutter-lg flex items-start gap-gutter-md">
          <span className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-primary/15 text-primary shrink-0">
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              insights
            </span>
          </span>
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm text-primary">Mood insight</span>
            <p className="font-title text-title-md text-on-surface text-pretty">
              {insight.headline}
            </p>
            <span className="font-body text-label-sm text-on-surface-variant">
              {insight.subtext}
            </span>
          </div>
        </section>

        {/* Month Groups */}
        {groupedHistory.length === 0 ? (
          <section className="rounded-xl bg-surface-container border border-outline-variant p-gutter-xl flex flex-col items-center text-center gap-gutter-md">
            <span className="material-symbols-outlined text-display-lg text-on-surface-variant">
              history
            </span>
            <h2 className="font-headline text-headline-md text-on-surface">
              No watched titles yet
            </h2>
            <p className="font-body text-body-md text-on-surface-variant">
              Mark any movie or series as watched to track how your moods connect to what you love.
            </p>
          </section>
        ) : (
          groupedHistory.map((group) => (
            <section key={group.month} className="flex flex-col gap-gutter-md">
              <h2 className="font-headline text-title-md text-on-surface-variant">{group.month}</h2>

              {group.entries.map((entry) => {
                const item = CATALOG_MAP[entry.titleId];
                if (!item) return null;
                const mood = MOOD_MAP[entry.moodWhenWatched];
                const { matchPercent } = scoreTitleForState(item, state);

                return (
                  <article
                    key={entry.id}
                    className="rounded-lg bg-surface-container border border-outline-variant p-gutter-md flex items-center gap-gutter-md"
                  >
                    <button
                      type="button"
                      onClick={() => navigateTo('details', item.id)}
                      className="w-16 aspect-[2/3] rounded overflow-hidden shrink-0 bg-surface-container-high"
                      aria-label={`Open ${item.title}`}
                    >
                      <PosterImage item={item} compact />
                    </button>

                    <div className="flex-1 flex flex-col gap-gutter-xs min-w-0">
                      <div className="flex items-center justify-between gap-gutter-sm">
                        <button
                          type="button"
                          onClick={() => navigateTo('details', item.id)}
                          className="font-title text-title-md text-on-surface hover:text-primary text-left truncate"
                        >
                          {item.title}
                        </button>
                        <span className="font-mono text-mono-sm text-primary tabular-nums shrink-0">
                          {matchPercent}% match
                        </span>
                      </div>

                      <div className="flex items-center gap-x-gutter-sm gap-y-0.5 text-label-sm text-on-surface-variant flex-wrap">
                        <span className="inline-flex items-center gap-gutter-xs text-warning font-mono text-mono-sm tabular-nums">
                          <span
                            className="material-symbols-outlined text-label-md"
                            style={{ fontVariationSettings: "'FILL' 1" }}
                            aria-hidden="true"
                          >
                            star
                          </span>
                          <span>{entry.rating.toFixed(1)}</span>
                        </span>
                        <span className="truncate">
                          Watched when <span className="emoji-glyph">{mood.emoji}</span> {mood.label}
                        </span>
                      </div>

                      {entry.note && (
                        <p className="font-body text-label-sm text-on-surface-variant/85 italic truncate">
                          &ldquo;{entry.note}&rdquo;
                        </p>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => openFeedbackSheet(item.id)}
                      className="shrink-0 inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-surface-container-high border border-outline-variant text-on-surface font-label text-label-sm hover:bg-surface-bright transition-colors"
                    >
                      <span className="material-symbols-outlined text-label-md" aria-hidden="true">
                        replay
                      </span>
                      <span>Watch again</span>
                    </button>
                  </article>
                );
              })}
            </section>
          ))
        )}
      </main>

      <BottomNav activeTab="history" />
    </div>
  );
};
