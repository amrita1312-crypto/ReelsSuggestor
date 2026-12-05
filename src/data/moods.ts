import { IntentId, MoodAccent, MoodDefinition, MoodId } from '../types';

export const MOODS: MoodDefinition[] = [
  {
    id: 'happy',
    label: 'Happy',
    emoji: '😊',
    accent: 'mood-happy',
    tagline: 'Bright, buoyant stories that ride your good energy.',
    quickVisible: true,
  },
  {
    id: 'sad',
    label: 'Sad',
    emoji: '😢',
    accent: 'mood-sad',
    tagline: 'Tender, bittersweet cinema that feels like a quiet embrace.',
    quickVisible: true,
  },
  {
    id: 'stressed',
    label: 'Stressed',
    emoji: '😫',
    accent: 'mood-calm',
    tagline: 'Low-stakes warmth and soothing rhythm to let your shoulders drop.',
  },
  {
    id: 'bored',
    label: 'Bored',
    emoji: '🥱',
    accent: 'mood-thrilled',
    tagline: 'Kinetic hooks and propulsive pacing to snap you right in.',
  },
  {
    id: 'romantic',
    label: 'Romantic',
    emoji: '🥰',
    accent: 'mood-happy',
    tagline: 'Yearning glances, chemistry, and unforgettable connection.',
  },
  {
    id: 'adventurous',
    label: 'Adventurous',
    emoji: '🧭',
    accent: 'mood-thrilled',
    tagline: 'Sweeping horizons and daring journeys far from the sofa.',
  },
  {
    id: 'nostalgic',
    label: 'Nostalgic',
    emoji: '📼',
    accent: 'mood-sad',
    tagline: 'Golden-hour memories, retro textures, and timeless charm.',
  },
  {
    id: 'lonely',
    label: 'Lonely',
    emoji: '🌙',
    accent: 'mood-calm',
    tagline: 'Gentle company and deeply human characters for quiet nights.',
  },
  {
    id: 'excited',
    label: 'Excited',
    emoji: '⚡',
    accent: 'mood-thrilled',
    tagline: 'High-wire tension, electric style, and big-screen momentum.',
    quickVisible: true,
  },
  {
    id: 'need-a-laugh',
    label: 'Need a Laugh',
    emoji: '😂',
    accent: 'mood-happy',
    tagline: 'Sharp wit, effortless banter, and guaranteed belly laughs.',
  },
];

export const QUICK_MOODS: MoodId[] = ['happy', 'sad', 'excited', 'stressed'];

export const MOOD_MAP: Record<MoodId, MoodDefinition> = MOODS.reduce(
  (acc, m) => {
    acc[m.id] = m;
    return acc;
  },
  {} as Record<MoodId, MoodDefinition>
);

export const INTENTS: { id: IntentId; label: string }[] = [
  { id: 'match', label: 'Match my mood' },
  { id: 'cheer', label: 'Cheer me up' },
  { id: 'think', label: 'Make me think' },
  { id: 'relax', label: 'Relax' },
];

export const ACCENT_GRADIENTS: Record<MoodAccent, string> = {
  'mood-happy': 'from-mood-happy/25 via-mood-happy/5 to-transparent',
  'mood-sad': 'from-mood-sad/25 via-mood-sad/5 to-transparent',
  'mood-thrilled': 'from-mood-thrilled/25 via-mood-thrilled/5 to-transparent',
  'mood-calm': 'from-mood-calm/25 via-mood-calm/5 to-transparent',
};

export const ACCENT_TILE_CLASSES: Record<MoodAccent, string> = {
  'mood-happy': 'bg-mood-happy/15 border-2 border-mood-happy',
  'mood-sad': 'bg-mood-sad/15 border-2 border-mood-sad',
  'mood-thrilled': 'bg-mood-thrilled/15 border-2 border-mood-thrilled',
  'mood-calm': 'bg-mood-calm/15 border-2 border-mood-calm',
};

export const ACCENT_BAR_BG: Record<MoodAccent, string> = {
  'mood-happy': 'bg-mood-happy',
  'mood-sad': 'bg-mood-sad',
  'mood-thrilled': 'bg-mood-thrilled',
  'mood-calm': 'bg-mood-calm',
};

export const ACCENT_BADGE_CLASSES: Record<MoodAccent, string> = {
  'mood-happy': 'bg-mood-happy/15 border-mood-happy/40',
  'mood-sad': 'bg-mood-sad/15 border-mood-sad/40',
  'mood-thrilled': 'bg-mood-thrilled/15 border-mood-thrilled/40',
  'mood-calm': 'bg-mood-calm/15 border-mood-calm/40',
};
