import React from 'react';
import { useApp } from '../context/AppContext';
import {
  ACCENT_GRADIENTS,
  ACCENT_TILE_CLASSES,
  INTENTS,
  MOOD_MAP,
  MOODS,
} from '../data/moods';
import { FormatFilter, LanguageFilter, TimeFilter } from '../types';

const FORMAT_OPTIONS: { id: FormatFilter; label: string }[] = [
  { id: 'movie', label: 'Movie' },
  { id: 'series', label: 'Series' },
  { id: 'both', label: 'Both' },
];

const TIME_OPTIONS: { id: TimeFilter; label: string }[] = [
  { id: 'under-1hr', label: 'Under 1 hr' },
  { id: '2hrs', label: '2 hrs' },
  { id: 'binge', label: 'Binge' },
];

const LANGUAGE_OPTIONS: LanguageFilter[] = ['Any', 'English', 'Spanish', 'Korean', 'Japanese'];

export const MoodCheckInScreen: React.FC = () => {
  const { state, setCheckIn, navigateTo } = useApp();
  const { checkIn, preferences } = state;
  const activeMood = MOOD_MAP[checkIn.mood];

  return (
    <div className="relative min-h-screen w-full max-w-md mx-auto bg-surface overflow-x-hidden flex flex-col">
      {/* Ambient Mood Gradient Backdrop */}
      {preferences.moodAdaptiveGradients && (
        <div
          className={`pointer-events-none absolute inset-x-0 top-0 h-80 bg-gradient-to-b ${
            ACCENT_GRADIENTS[activeMood.accent]
          } transition-colors duration-mood-shift ease-mood-shift`}
        />
      )}

      {/* Header */}
      <header className="relative z-10 flex items-center justify-between px-page-margin pt-gutter-xl pb-gutter-md">
        <div className="flex items-center gap-gutter-sm">
          <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-primary/15 text-primary">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              className="w-4 h-4"
              aria-hidden="true"
            >
              <rect x="3" y="5" width="18" height="14" rx="3" stroke="currentColor" strokeWidth="2" />
              <circle cx="8" cy="12" r="2" fill="currentColor" />
              <circle cx="16" cy="12" r="2" fill="currentColor" />
              <path d="M9 12h6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </span>
          <span className="font-headline text-title-md text-on-surface">MoodReel</span>
        </div>
        <button
          type="button"
          onClick={() => navigateTo('home')}
          className="font-label text-label-md text-on-surface-variant hover:text-on-surface transition-colors duration-state-change"
        >
          Skip for now
        </button>
      </header>

      {/* Main Content */}
      <main className="relative z-10 flex-1 min-w-0 px-page-margin pb-section flex flex-col gap-gutter-xl">
        {/* Prompt Heading */}
        <section className="flex flex-col gap-gutter-sm pt-gutter-xs">
          <h1 className="font-display text-display-lg-mobile text-on-surface text-balance">
            How are you feeling right now?
          </h1>
          <p className="font-body text-body-md text-on-surface-variant text-pretty max-w-prose">
            Pick a mood and we will tune tonight&apos;s movies and series to match your headspace.
          </p>
        </section>

        {/* Mood Grid (10 Large Emoji Tiles) */}
        <section aria-label="Select your mood" className="grid grid-cols-2 gap-gutter-md">
          {MOODS.map((m) => {
            const isSelected = checkIn.mood === m.id;
            return (
              <button
                key={m.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => setCheckIn({ mood: m.id })}
                className={`p-gutter-lg rounded-lg flex flex-col items-center justify-center gap-gutter-sm text-center cursor-pointer transition-colors duration-state-change ease-state-change active:scale-[0.98] ${
                  isSelected
                    ? ACCENT_TILE_CLASSES[m.accent]
                    : 'bg-surface-container border border-outline-variant hover:bg-surface-container-high'
                }`}
              >
                <span className="emoji-glyph text-display-lg-mobile" aria-hidden="true">
                  {m.emoji}
                </span>
                <span className="font-label text-label-lg text-on-surface">{m.label}</span>
              </button>
            );
          })}
        </section>

        {/* Optional Intent: What do you want? */}
        <section className="flex flex-col gap-gutter-md">
          <div className="flex items-baseline justify-between">
            <h2 className="font-headline text-title-md text-on-surface">What do you want?</h2>
            <span className="font-label text-label-sm text-on-surface-variant">Optional</span>
          </div>
          <div className="flex flex-wrap gap-gutter-sm">
            {INTENTS.map((intent) => {
              const active = checkIn.intent === intent.id;
              return (
                <button
                  key={intent.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setCheckIn({ intent: intent.id })}
                  className={`inline-flex items-center gap-gutter-xs px-gutter-lg py-gutter-sm rounded-full font-label text-label-md transition-colors duration-state-change ease-state-change ${
                    active
                      ? 'bg-primary text-on-primary'
                      : 'bg-surface-container border border-outline-variant text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface'
                  }`}
                >
                  <span>{intent.label}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Filters: Format, Time Available, Language */}
        <section className="flex flex-col gap-gutter-lg rounded-lg bg-surface-container-low border border-outline-variant p-gutter-lg">
          {/* Format */}
          <div className="flex flex-col gap-gutter-sm">
            <span className="font-label text-label-md text-on-surface-variant">Format</span>
            <div className="grid grid-cols-3 gap-gutter-sm">
              {FORMAT_OPTIONS.map((opt) => {
                const active = checkIn.format === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setCheckIn({ format: opt.id })}
                    className={`justify-center inline-flex items-center px-gutter-md py-gutter-sm rounded-full font-label text-label-md transition-colors duration-state-change ${
                      active
                        ? 'bg-primary text-on-primary'
                        : 'bg-surface-container border border-outline-variant text-on-surface-variant hover:text-on-surface'
                    }`}
                  >
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Time Available */}
          <div className="flex flex-col gap-gutter-sm">
            <span className="font-label text-label-md text-on-surface-variant">Time available</span>
            <div className="grid grid-cols-3 gap-gutter-sm">
              {TIME_OPTIONS.map((opt) => {
                const active = checkIn.time === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setCheckIn({ time: opt.id })}
                    className={`justify-center inline-flex items-center px-gutter-md py-gutter-sm rounded-full font-label text-label-md transition-colors duration-state-change ${
                      active
                        ? 'bg-primary text-on-primary'
                        : 'bg-surface-container border border-outline-variant text-on-surface-variant hover:text-on-surface'
                    }`}
                  >
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Language */}
          <div className="flex flex-col gap-gutter-sm">
            <span className="font-label text-label-md text-on-surface-variant">Language</span>
            <div className="flex gap-gutter-sm overflow-x-auto no-scrollbar pb-gutter-xs">
              {LANGUAGE_OPTIONS.map((lang) => {
                const active = checkIn.language === lang;
                return (
                  <button
                    key={lang}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setCheckIn({ language: lang })}
                    className={`shrink-0 inline-flex items-center px-gutter-lg py-gutter-sm rounded-full font-label text-label-md transition-colors duration-state-change ${
                      active
                        ? 'bg-primary text-on-primary'
                        : 'bg-surface-container border border-outline-variant text-on-surface-variant hover:text-on-surface'
                    }`}
                  >
                    <span>{lang}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Primary CTA */}
        <div className="pt-gutter-sm pb-gutter-md">
          <button
            type="button"
            onClick={() => navigateTo('home')}
            className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-xl py-gutter-lg rounded-full bg-primary text-on-primary font-label text-label-lg transition-transform duration-state-change ease-state-change hover:opacity-90 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <span>Show my picks</span>
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              arrow_forward
            </span>
          </button>
        </div>
      </main>
    </div>
  );
};
