import React, { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext';
import { CATALOG_MAP } from '../data/catalog';
import { MOOD_MAP } from '../data/moods';
import { MoodMatchVerdict } from '../types';
import { scoreTitleForState } from '../utils/recommender';
import { PosterImage } from './PosterImage';

const MATCH_CHOICES: { id: MoodMatchVerdict; label: string }[] = [
  { id: 'yes', label: 'Yes' },
  { id: 'somewhat', label: 'Somewhat' },
  { id: 'no', label: 'No' },
];

export const RatingFeedbackSheet: React.FC = () => {
  const {
    state,
    feedbackTargetTitleId,
    closeFeedbackSheet,
    logWatchFeedback,
    navigateTo,
  } = useApp();

  const item = feedbackTargetTitleId ? CATALOG_MAP[feedbackTargetTitleId] : null;
  const existingRating = feedbackTargetTitleId ? state.ratings[feedbackTargetTitleId] || 4 : 4;

  const [stars, setStars] = useState<number>(existingRating);
  const [moodMatch, setMoodMatch] = useState<MoodMatchVerdict>('yes');
  const [note, setNote] = useState<string>('');

  useEffect(() => {
    if (feedbackTargetTitleId) {
      setStars(state.ratings[feedbackTargetTitleId] || 4);
      setMoodMatch('yes');
      setNote('');
    }
  }, [feedbackTargetTitleId, state.ratings]);

  if (!item) return null;

  const { matchPercent } = scoreTitleForState(item, state);
  const currentMood = MOOD_MAP[state.checkIn.mood];

  const handleSave = () => {
    logWatchFeedback({
      titleId: item.id,
      rating: stars,
      moodMatch,
      note,
      moodWhenWatched: state.checkIn.mood,
    });
    navigateTo('history');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center max-w-md mx-auto">
      {/* Backdrop */}
      <button
        type="button"
        aria-label="Close feedback sheet"
        onClick={closeFeedbackSheet}
        className="absolute inset-0 bg-scrim/80 backdrop-blur-sm transition-opacity duration-surface-enter"
      />

      {/* Bottom Sheet */}
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="sheet-title"
        className="relative z-10 w-full rounded-t-xl bg-surface-container border-t border-outline-variant px-page-margin pt-gutter-md pb-gutter-xl flex flex-col gap-gutter-xl shadow-2xl"
      >
        {/* Drag Handle */}
        <div className="flex justify-center">
          <div className="w-12 h-1.5 rounded-full bg-outline" />
        </div>

        {/* Header */}
        <div className="flex items-start justify-between gap-gutter-md">
          <div className="flex items-center gap-gutter-md">
            <div className="w-14 aspect-[2/3] rounded overflow-hidden shrink-0 bg-surface-container-high">
              <PosterImage item={item} compact />
            </div>
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-primary">Marked as watched</span>
              <h2 id="sheet-title" className="font-headline text-headline-md text-on-surface">
                {item.title}
              </h2>
              <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
                {matchPercent}% match • {currentMood.emoji} {currentMood.label}
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={closeFeedbackSheet}
            aria-label="Close feedback sheet"
            className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-surface-container-high text-on-surface-variant hover:text-on-surface transition-colors"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        {/* Star Rating */}
        <div className="flex flex-col gap-gutter-sm">
          <span className="font-label text-label-md text-on-surface">How would you rate it?</span>
          <div className="flex items-center justify-between px-gutter-lg py-gutter-md rounded-lg bg-surface-container-low border border-outline-variant">
            <div className="flex items-center gap-gutter-sm" role="group" aria-label="Star rating">
              {[1, 2, 3, 4, 5].map((val) => {
                const filled = val <= stars;
                return (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setStars(val)}
                    aria-label={`${val} star${val > 1 ? 's' : ''}`}
                    className={`text-display-lg-mobile transition-transform duration-state-change active:scale-90 ${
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
            <span className="font-mono text-mono-sm text-on-surface tabular-nums">
              {stars} / 5
            </span>
          </div>
        </div>

        {/* Did it match your mood? */}
        <div className="flex flex-col gap-gutter-sm">
          <span className="font-label text-label-md text-on-surface">Did it match your mood?</span>
          <div className="grid grid-cols-3 gap-gutter-sm">
            {MATCH_CHOICES.map((choice) => {
              const active = moodMatch === choice.id;
              return (
                <button
                  key={choice.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setMoodMatch(choice.id)}
                  className={`py-gutter-md px-gutter-sm rounded-full font-label text-label-md transition-colors duration-state-change ${
                    active
                      ? 'bg-primary text-on-primary'
                      : 'bg-surface-container-low border border-outline-variant text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  {choice.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Optional Short Note */}
        <div className="flex flex-col gap-gutter-sm">
          <label htmlFor="mood-note" className="font-label text-label-md text-on-surface">
            Short note (optional)
          </label>
          <textarea
            id="mood-note"
            rows={3}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="e.g., Quietly devastating in the best way..."
            className="w-full rounded-lg bg-surface-container-low border border-outline-variant px-gutter-md py-gutter-sm text-body-md text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
          />
        </div>

        {/* Submit */}
        <button
          type="button"
          onClick={handleSave}
          className="w-full inline-flex items-center justify-center gap-gutter-sm py-gutter-lg px-gutter-xl rounded-full bg-primary text-on-primary font-label text-label-lg transition-transform duration-state-change active:scale-95 hover:opacity-90"
        >
          <span>Save feedback</span>
        </button>
      </section>
    </div>
  );
};
