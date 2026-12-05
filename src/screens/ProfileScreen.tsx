import React, { useMemo, useState } from 'react';
import { BottomNav } from '../components/BottomNav';
import { useApp } from '../context/AppContext';
import { ACCENT_BAR_BG, ACCENT_GRADIENTS, MOOD_MAP } from '../data/moods';
import { verdictToAccuracyScore } from '../utils/recommender';

const BASE_GENRES = ['Indie Drama', 'Feel-Good Comedy', 'Sci-Fi', 'Animation', 'Romance', 'Thriller'];
const ALL_PLATFORMS = ['Netflix', 'Apple TV+', 'Max', 'Hulu', 'Prime Video', 'Disney+'];

export const ProfileScreen: React.FC = () => {
  const {
    state,
    updatePreferences,
    toggleGenre,
    addCustomGenre,
    togglePlatform,
    resetAllData,
    showToast,
  } = useApp();

  const { preferences, history, weeklyMoodPattern } = state;
  const activeMood = MOOD_MAP[state.checkIn.mood];

  const [editingName, setEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState(preferences.displayName);
  const [addingGenre, setAddingGenre] = useState(false);
  const [genreDraft, setGenreDraft] = useState('');

  const avgMatch = useMemo(() => {
    if (history.length === 0) return 93;
    const sum = history.reduce((acc, h) => acc + verdictToAccuracyScore(h.moodMatch), 0);
    return Math.round(sum / history.length);
  }, [history]);

  const allGenres = useMemo(() => {
    const set = new Set([...BASE_GENRES, ...preferences.favouriteGenres]);
    return Array.from(set);
  }, [preferences.favouriteGenres]);

  const handleSaveName = () => {
    const clean = nameDraft.trim() || 'Maya Lin';
    updatePreferences({ displayName: clean });
    setNameDraft(clean);
    setEditingName(false);
    showToast('Name updated locally');
  };

  const handleAddGenre = (e: React.FormEvent) => {
    e.preventDefault();
    if (!genreDraft.trim()) {
      setAddingGenre(false);
      return;
    }
    addCustomGenre(genreDraft);
    setGenreDraft('');
    setAddingGenre(false);
  };

  return (
    <div className="relative min-h-screen w-full max-w-md mx-auto bg-surface overflow-x-hidden flex flex-col">
      {/* Ambient Mood Gradient */}
      {preferences.moodAdaptiveGradients && (
        <div
          className={`pointer-events-none absolute inset-x-0 top-0 h-72 bg-gradient-to-b ${
            ACCENT_GRADIENTS[activeMood.accent]
          } transition-colors duration-mood-shift ease-mood-shift`}
        />
      )}

      {/* Header / Local Identity (No Login / No Password) */}
      <header className="relative z-10 px-page-margin pt-gutter-xl pb-gutter-md flex items-center gap-gutter-lg">
        <div
          aria-hidden="true"
          className="w-16 h-16 rounded-full bg-gradient-to-br from-primary/35 via-mood-sad/25 to-surface-container-high border-2 border-primary flex items-center justify-center shrink-0 font-display text-headline-lg text-on-surface shadow-inner"
        >
          {preferences.displayName
            .split(' ')
            .map((p) => p.charAt(0))
            .join('')
            .slice(0, 2)
            .toUpperCase() || 'ML'}
        </div>

        <div className="flex flex-col gap-gutter-xs flex-1 min-w-0">
          {editingName ? (
            <div className="flex items-center gap-gutter-xs">
              <input
                type="text"
                value={nameDraft}
                onChange={(e) => setNameDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleSaveName();
                }}
                className="w-full rounded-lg bg-surface-container border border-primary px-gutter-sm py-1 font-display text-title-md text-on-surface focus:outline-none"
                aria-label="Your display name"
                autoFocus
              />
              <button
                type="button"
                onClick={handleSaveName}
                className="px-gutter-md py-1 rounded-full bg-primary text-on-primary font-label text-label-sm shrink-0"
              >
                Save
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-gutter-xs">
              <h1 className="font-display text-headline-lg text-on-surface truncate">
                {preferences.displayName}
              </h1>
              <button
                type="button"
                onClick={() => {
                  setNameDraft(preferences.displayName);
                  setEditingName(true);
                }}
                aria-label="Edit local name"
                className="p-1 text-on-surface-variant hover:text-primary transition-colors"
              >
                <span className="material-symbols-outlined text-label-lg" aria-hidden="true">
                  edit
                </span>
              </button>
            </div>
          )}

          <span className="font-body text-body-md text-on-surface-variant tabular-nums">
            {history.length} titles watched • {avgMatch}% mood match avg
          </span>
          <span className="inline-flex items-center gap-1 font-label text-label-sm text-tertiary">
            <span className="material-symbols-outlined text-label-md" aria-hidden="true">
              verified_user
            </span>
            <span>No account or password needed • Saved on this device</span>
          </span>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 flex-1 min-w-0 px-page-margin pb-28 flex flex-col gap-gutter-xl">
        {/* Weekly Mood Stats Chart */}
        <section className="rounded-xl bg-surface-container border border-outline-variant p-gutter-lg flex flex-col gap-gutter-md">
          <div className="flex items-baseline justify-between">
            <h2 className="font-headline text-title-md text-on-surface">Weekly mood patterns</h2>
            <span className="font-label text-label-sm text-on-surface-variant">Last 7 days</span>
          </div>

          {/* 7-Day Bar Chart */}
          <div className="grid grid-cols-7 items-end gap-gutter-sm h-28 pt-gutter-sm">
            {weeklyMoodPattern.map((point, index) => {
              const moodDef = MOOD_MAP[point.mood];
              const heightPct = Math.min(100, Math.max(25, point.intensity * 19));
              return (
                <div
                  key={`${point.dayLabel}-${index}`}
                  className="flex flex-col items-center gap-gutter-xs h-full justify-end"
                  title={`${moodDef.label} (${moodDef.emoji})`}
                >
                  <div
                    className={`w-full rounded-sm ${ACCENT_BAR_BG[moodDef.accent]} transition-all duration-mood-shift`}
                    style={{ height: `${heightPct}%` }}
                  />
                  <span className="font-mono text-mono-sm text-on-surface-variant">
                    {point.dayLabel}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Legend */}
          <div className="flex flex-wrap gap-gutter-md pt-gutter-xs text-label-sm text-on-surface-variant">
            <span className="inline-flex items-center gap-gutter-xs">
              <span className="w-2.5 h-2.5 rounded-full bg-mood-happy" />
              Happy
            </span>
            <span className="inline-flex items-center gap-gutter-xs">
              <span className="w-2.5 h-2.5 rounded-full bg-mood-calm" />
              Calm
            </span>
            <span className="inline-flex items-center gap-gutter-xs">
              <span className="w-2.5 h-2.5 rounded-full bg-mood-sad" />
              Sad
            </span>
            <span className="inline-flex items-center gap-gutter-xs">
              <span className="w-2.5 h-2.5 rounded-full bg-mood-thrilled" />
              Thrilled
            </span>
          </div>
        </section>

        {/* Favourite Genres */}
        <section className="flex flex-col gap-gutter-md">
          <h2 className="font-headline text-title-md text-on-surface">Favourite genres</h2>
          <div className="flex flex-wrap gap-gutter-sm">
            {allGenres.map((genre) => {
              const active = preferences.favouriteGenres.includes(genre);
              return (
                <button
                  key={genre}
                  type="button"
                  aria-pressed={active}
                  onClick={() => toggleGenre(genre)}
                  className={`px-gutter-lg py-gutter-sm rounded-full font-label text-label-md transition-colors duration-state-change ${
                    active
                      ? 'bg-primary text-on-primary'
                      : 'bg-surface-container border border-outline-variant text-on-surface hover:bg-surface-container-high'
                  }`}
                >
                  {genre}
                </button>
              );
            })}

            {addingGenre ? (
              <form onSubmit={handleAddGenre} className="inline-flex items-center gap-1">
                <input
                  type="text"
                  value={genreDraft}
                  onChange={(e) => setGenreDraft(e.target.value)}
                  placeholder="Genre..."
                  className="w-28 px-gutter-md py-gutter-xs rounded-full bg-surface-container border border-primary text-label-md text-on-surface focus:outline-none"
                  autoFocus
                />
                <button
                  type="submit"
                  className="px-gutter-md py-gutter-xs rounded-full bg-primary text-on-primary font-label text-label-sm"
                >
                  Add
                </button>
              </form>
            ) : (
              <button
                type="button"
                onClick={() => setAddingGenre(true)}
                className="px-gutter-lg py-gutter-sm rounded-full bg-surface-container border border-outline-variant text-on-surface-variant font-label text-label-md hover:text-on-surface"
              >
                + Add
              </button>
            )}
          </div>
        </section>

        {/* Streaming Platforms Selector */}
        <section className="flex flex-col gap-gutter-md">
          <h2 className="font-headline text-title-md text-on-surface">Your streaming platforms</h2>
          <div className="grid grid-cols-2 gap-gutter-sm">
            {ALL_PLATFORMS.map((platform) => {
              const active = preferences.streamingPlatforms.includes(platform);
              return (
                <button
                  key={platform}
                  type="button"
                  aria-pressed={active}
                  onClick={() => togglePlatform(platform)}
                  className={`flex items-center justify-between px-gutter-lg py-gutter-md rounded-lg border font-label text-label-md transition-colors duration-state-change ${
                    active
                      ? 'bg-primary/15 border-primary text-on-surface'
                      : 'bg-surface-container border-outline-variant text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  <span>{platform}</span>
                  <span
                    className={`material-symbols-outlined text-title-md ${
                      active ? 'text-primary' : 'text-outline'
                    }`}
                    style={active ? { fontVariationSettings: "'FILL' 1" } : undefined}
                  >
                    {active ? 'check_circle' : 'radio_button_unchecked'}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Settings */}
        <section className="rounded-lg bg-surface-container border border-outline-variant divide-y divide-outline-variant">
          <div className="p-gutter-lg flex items-center justify-between gap-gutter-md">
            <div className="flex flex-col">
              <span className="font-label text-label-md text-on-surface">
                Mood-adaptive gradients
              </span>
              <span className="font-body text-label-sm text-on-surface-variant">
                Shift accent glow when mood changes
              </span>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={preferences.moodAdaptiveGradients}
              onClick={() =>
                updatePreferences({
                  moodAdaptiveGradients: !preferences.moodAdaptiveGradients,
                })
              }
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full p-0.5 transition-colors duration-state-change ${
                preferences.moodAdaptiveGradients
                  ? 'bg-primary justify-end'
                  : 'bg-surface-container-highest justify-start'
              }`}
            >
              <span
                className={`h-5 w-5 rounded-full ${
                  preferences.moodAdaptiveGradients ? 'bg-on-primary' : 'bg-on-surface-variant'
                }`}
              />
            </button>
          </div>

          <div className="p-gutter-lg flex items-center justify-between gap-gutter-md">
            <div className="flex flex-col">
              <span className="font-label text-label-md text-on-surface">
                Evening check-in reminder
              </span>
              <span className="font-body text-label-sm text-on-surface-variant">
                Daily at 8:30 PM
              </span>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={preferences.eveningReminder}
              onClick={() =>
                updatePreferences({
                  eveningReminder: !preferences.eveningReminder,
                })
              }
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full p-0.5 transition-colors duration-state-change ${
                preferences.eveningReminder
                  ? 'bg-primary justify-end'
                  : 'bg-surface-container-highest justify-start'
              }`}
            >
              <span
                className={`h-5 w-5 rounded-full ${
                  preferences.eveningReminder ? 'bg-on-primary' : 'bg-on-surface-variant'
                }`}
              />
            </button>
          </div>

          <div className="p-gutter-lg flex items-center justify-between gap-gutter-md">
            <div className="flex flex-col">
              <span className="font-label text-label-md text-on-surface">Reset local data</span>
              <span className="font-body text-label-sm text-on-surface-variant">
                Restore starter watchlist, history, and preferences
              </span>
            </div>
            <button
              type="button"
              onClick={resetAllData}
              className="px-gutter-md py-gutter-xs rounded-full bg-surface-container-high border border-outline-variant text-on-surface font-label text-label-sm hover:border-error hover:text-error transition-colors"
            >
              Reset
            </button>
          </div>
        </section>
      </main>

      <BottomNav activeTab="profile" />
    </div>
  );
};
