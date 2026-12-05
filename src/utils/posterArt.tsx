import React from 'react';
import { TitleItem } from '../types';

interface PosterTheme {
  bg1: string;
  bg2: string;
  accent: string;
  glow: string;
  motif:
    | 'horizon'
    | 'flame'
    | 'window'
    | 'sunburst'
    | 'lantern'
    | 'knife'
    | 'arch'
    | 'waves'
    | 'stadium'
    | 'bridge'
    | 'compass'
    | 'comet'
    | 'forest'
    | 'curtain'
    | 'neon'
    | 'cassette'
    | 'vault'
    | 'orbit'
    | 'prism';
}

const POSTER_THEMES: Record<string, PosterTheme> = {
  'walter-mitty': { bg1: '#1B2D48', bg2: '#0B111C', accent: '#FF8A3D', glow: '#FBBF24', motif: 'horizon' },
  chef: { bg1: '#3D1E10', bg2: '#140C08', accent: '#FF8A3D', glow: '#F59E0B', motif: 'flame' },
  'paddington-2': { bg1: '#1C2E4A', bg2: '#131622', accent: '#F87171', glow: '#FF8A3D', motif: 'window' },
  'palm-springs': { bg1: '#432028', bg2: '#16111A', accent: '#FF8A3D', glow: '#2DD4BF', motif: 'sunburst' },
  amelie: { bg1: '#18342E', bg2: '#130D0E', accent: '#F87171', glow: '#FBBF24', motif: 'lantern' },
  'the-bear': { bg1: '#182436', bg2: '#0B0E14', accent: '#EF4444', glow: '#A5ADC6', motif: 'knife' },
  'grand-budapest': { bg1: '#4A2538', bg2: '#191321', accent: '#F472B6', glow: '#7C6BFF', motif: 'arch' },
  'spirited-away': { bg1: '#112E33', bg2: '#0B1218', accent: '#2DD4BF', glow: '#FBBF24', motif: 'waves' },
  'ted-lasso': { bg1: '#17362A', bg2: '#0D151B', accent: '#34D399', glow: '#FF8A3D', motif: 'stadium' },
  'past-lives': { bg1: '#232042', bg2: '#0E0F18', accent: '#7C6BFF', glow: '#A5ADC6', motif: 'bridge' },
  'knives-out': { bg1: '#381B1E', bg2: '#120C0E', accent: '#EF4444', glow: '#FBBF24', motif: 'knife' },
  parasite: { bg1: '#1B2420', bg2: '#0A0D0C', accent: '#34D399', glow: '#A1A7B5', motif: 'arch' },
  'your-name': { bg1: '#241E4E', bg2: '#0B0F1E', accent: '#7C6BFF', glow: '#FF8A3D', motif: 'comet' },
  totoro: { bg1: '#16352E', bg2: '#0B1412', accent: '#2DD4BF', glow: '#34D399', motif: 'forest' },
  fleabag: { bg1: '#3A1929', bg2: '#110B10', accent: '#F43F5E', glow: '#7C6BFF', motif: 'curtain' },
  'schitts-creek': { bg1: '#3D2716', bg2: '#14100D', accent: '#FF8A3D', glow: '#FBBF24', motif: 'sunburst' },
  'abbott-elementary': { bg1: '#1F3144', bg2: '#0F151D', accent: '#FF8A3D', glow: '#34D399', motif: 'window' },
  'reply-1988': { bg1: '#31233D', bg2: '#110E17', accent: '#7C6BFF', glow: '#FF8A3D', motif: 'cassette' },
  'money-heist': { bg1: '#451218', bg2: '#12090B', accent: '#EF4444', glow: '#F87171', motif: 'vault' },
  'all-about-my-mother': { bg1: '#471B2C', bg2: '#140C14', accent: '#EF4444', glow: '#7C6BFF', motif: 'curtain' },
  eeao: { bg1: '#231942', bg2: '#0B0914', accent: '#7C6BFF', glow: '#EF4444', motif: 'orbit' },
  'love-death-robots': { bg1: '#1D1836', bg2: '#090910', accent: '#EF4444', glow: '#2DD4BF', motif: 'prism' },
  'derry-girls': { bg1: '#1B3330', bg2: '#101418', accent: '#FF8A3D', glow: '#34D399', motif: 'cassette' },
  'midnight-diner': { bg1: '#132833', bg2: '#0A0F14', accent: '#2DD4BF', glow: '#FF8A3D', motif: 'lantern' },
};

export const PosterArtwork: React.FC<{ item: TitleItem; className?: string }> = ({
  item,
  className = 'w-full h-full',
}) => {
  const theme = POSTER_THEMES[item.id] ?? {
    bg1: '#23262E',
    bg2: '#0E0F12',
    accent: item.backdropColor || '#FF8A3D',
    glow: '#7C6BFF',
    motif: 'prism',
  };

  return (
    <svg
      viewBox="0 0 300 450"
      preserveAspectRatio="xMidYMid slice"
      className={className}
      role="img"
      aria-label={`${item.title} artwork`}
    >
      <defs>
        <linearGradient id={`bg-${item.id}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={theme.bg1} />
          <stop offset="100%" stopColor={theme.bg2} />
        </linearGradient>
        <radialGradient id={`glow-${item.id}`} cx="50%" cy="40%" r="55%">
          <stop offset="0%" stopColor={theme.glow} stopOpacity="0.48" />
          <stop offset="55%" stopColor={theme.accent} stopOpacity="0.16" />
          <stop offset="100%" stopColor={theme.bg2} stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`orb-${item.id}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={theme.accent} stopOpacity="0.95" />
          <stop offset="100%" stopColor={theme.glow} stopOpacity="0.4" />
        </radialGradient>
      </defs>

      {/* Deep cinematic backdrop */}
      <rect width="300" height="450" fill={`url(#bg-${item.id})`} />
      <rect width="300" height="450" fill={`url(#glow-${item.id})`} />

      {/* Subtle atmospheric rings */}
      <circle cx="150" cy="185" r="118" fill="none" stroke={theme.accent} strokeOpacity="0.16" strokeWidth="1.5" />
      <circle cx="150" cy="185" r="84" fill="none" stroke={theme.glow} strokeOpacity="0.22" strokeWidth="1" strokeDasharray="4 6" />

      {/* Centered Motif Artwork (no text, no corner overlays) */}
      {theme.motif === 'horizon' && (
        <g>
          <circle cx="150" cy="160" r="44" fill={`url(#orb-${item.id})`} />
          <path d="M0 245 Q90 205 155 235 T300 220 L300 450 L0 450 Z" fill={theme.bg2} fillOpacity="0.72" />
          <path d="M0 280 Q110 245 200 275 T300 265 L300 450 L0 450 Z" fill={theme.accent} fillOpacity="0.24" />
        </g>
      )}

      {theme.motif === 'flame' && (
        <g>
          <circle cx="150" cy="175" r="52" fill={theme.accent} fillOpacity="0.2" />
          <path
            d="M150 112 C178 148 192 178 180 210 C172 230 130 232 120 208 C108 178 128 144 150 112 Z"
            fill={`url(#orb-${item.id})`}
          />
          <rect x="95" y="232" width="110" height="10" rx="5" fill={theme.glow} fillOpacity="0.55" />
        </g>
      )}

      {theme.motif === 'window' && (
        <g>
          <rect x="92" y="108" width="116" height="154" rx="58" fill={theme.accent} fillOpacity="0.2" stroke={theme.accent} strokeOpacity="0.65" strokeWidth="3" />
          <line x1="150" y1="108" x2="150" y2="262" stroke={theme.glow} strokeOpacity="0.4" strokeWidth="2" />
          <line x1="92" y1="185" x2="208" y2="185" stroke={theme.glow} strokeOpacity="0.4" strokeWidth="2" />
          <circle cx="150" cy="156" r="24" fill={theme.glow} fillOpacity="0.5" />
        </g>
      )}

      {theme.motif === 'sunburst' && (
        <g>
          <circle cx="150" cy="175" r="50" fill={`url(#orb-${item.id})`} />
          <path d="M0 255 L300 255 L300 450 L0 450 Z" fill={theme.bg2} fillOpacity="0.65" />
          <rect x="55" y="252" width="190" height="4" rx="2" fill={theme.glow} fillOpacity="0.6" />
          <rect x="85" y="268" width="130" height="3" rx="1.5" fill={theme.accent} fillOpacity="0.4" />
        </g>
      )}

      {theme.motif === 'lantern' && (
        <g>
          <line x1="150" y1="80" x2="150" y2="128" stroke={theme.glow} strokeOpacity="0.55" strokeWidth="2" />
          <rect x="115" y="128" width="70" height="96" rx="28" fill={`url(#orb-${item.id})`} />
          <rect x="126" y="122" width="48" height="10" rx="4" fill={theme.bg2} />
          <rect x="126" y="220" width="48" height="10" rx="4" fill={theme.bg2} />
        </g>
      )}

      {theme.motif === 'knife' && (
        <g>
          <circle cx="150" cy="180" r="56" fill={theme.accent} fillOpacity="0.18" />
          <polygon points="150,95 178,185 150,245 122,185" fill={`url(#orb-${item.id})`} />
          <circle cx="150" cy="175" r="14" fill={theme.bg2} fillOpacity="0.8" />
        </g>
      )}

      {theme.motif === 'arch' && (
        <g>
          <path d="M88 260 L88 165 A62 62 0 0 1 212 165 L212 260 Z" fill={theme.accent} fillOpacity="0.22" stroke={theme.glow} strokeOpacity="0.55" strokeWidth="2.5" />
          <path d="M112 260 L112 172 A38 38 0 0 1 188 172 L188 260 Z" fill={theme.glow} fillOpacity="0.32" />
          <circle cx="150" cy="164" r="18" fill={theme.accent} fillOpacity="0.75" />
        </g>
      )}

      {theme.motif === 'waves' && (
        <g>
          <circle cx="150" cy="155" r="46" fill={`url(#orb-${item.id})`} />
          <path d="M0 220 Q75 198 150 220 T300 220 L300 450 L0 450 Z" fill={theme.accent} fillOpacity="0.22" />
          <path d="M0 245 Q75 225 150 245 T300 245 L300 450 L0 450 Z" fill={theme.bg2} fillOpacity="0.72" />
          <path d="M40 262 L260 262" stroke={theme.glow} strokeOpacity="0.45" strokeWidth="2" strokeDasharray="10 8" />
        </g>
      )}

      {theme.motif === 'stadium' && (
        <g>
          <ellipse cx="150" cy="215" rx="98" ry="44" fill={theme.accent} fillOpacity="0.2" stroke={theme.accent} strokeOpacity="0.55" strokeWidth="2" />
          <circle cx="105" cy="135" r="16" fill={theme.glow} fillOpacity="0.65" />
          <circle cx="195" cy="135" r="16" fill={theme.glow} fillOpacity="0.65" />
          <line x1="150" y1="171" x2="150" y2="259" stroke={theme.glow} strokeOpacity="0.35" strokeWidth="2" />
        </g>
      )}

      {theme.motif === 'bridge' && (
        <g>
          <circle cx="115" cy="155" r="34" fill={theme.accent} fillOpacity="0.6" />
          <circle cx="185" cy="155" r="34" fill={theme.glow} fillOpacity="0.5" />
          <path d="M40 235 Q150 185 260 235" fill="none" stroke={theme.accent} strokeOpacity="0.75" strokeWidth="3" />
          <line x1="40" y1="252" x2="260" y2="252" stroke={theme.glow} strokeOpacity="0.35" strokeWidth="2" />
        </g>
      )}

      {theme.motif === 'comet' && (
        <g>
          <path d="M60 115 Q155 160 235 215" fill="none" stroke={theme.glow} strokeWidth="5" strokeLinecap="round" strokeOpacity="0.75" />
          <path d="M72 135 Q155 170 220 218" fill="none" stroke={theme.accent} strokeWidth="2.5" strokeLinecap="round" strokeOpacity="0.6" />
          <circle cx="235" cy="215" r="16" fill={theme.accent} />
          <circle cx="95" cy="185" r="4" fill="#fff" fillOpacity="0.7" />
          <circle cx="195" cy="125" r="3" fill="#fff" fillOpacity="0.6" />
        </g>
      )}

      {theme.motif === 'forest' && (
        <g>
          <circle cx="150" cy="155" r="48" fill={`url(#orb-${item.id})`} />
          <polygon points="85,255 115,175 145,255" fill={theme.bg2} fillOpacity="0.75" />
          <polygon points="145,255 182,160 220,255" fill={theme.bg2} fillOpacity="0.85" />
        </g>
      )}

      {theme.motif === 'curtain' && (
        <g>
          <path d="M75 100 Q112 175 90 260" fill="none" stroke={theme.accent} strokeWidth="14" strokeOpacity="0.4" strokeLinecap="round" />
          <path d="M225 100 Q188 175 210 260" fill="none" stroke={theme.accent} strokeWidth="14" strokeOpacity="0.4" strokeLinecap="round" />
          <circle cx="150" cy="180" r="32" fill={`url(#orb-${item.id})`} />
        </g>
      )}

      {theme.motif === 'cassette' && (
        <g>
          <rect x="76" y="138" width="148" height="94" rx="14" fill={theme.accent} fillOpacity="0.22" stroke={theme.accent} strokeOpacity="0.7" strokeWidth="2.5" />
          <circle cx="118" cy="185" r="18" fill={theme.glow} fillOpacity="0.65" />
          <circle cx="182" cy="185" r="18" fill={theme.glow} fillOpacity="0.65" />
          <rect x="132" y="177" width="36" height="16" rx="4" fill={theme.bg2} />
        </g>
      )}

      {theme.motif === 'vault' && (
        <g>
          <circle cx="150" cy="180" r="62" fill={theme.accent} fillOpacity="0.22" stroke={theme.accent} strokeOpacity="0.8" strokeWidth="3" />
          <circle cx="150" cy="180" r="24" fill={theme.glow} fillOpacity="0.65" />
          <line x1="150" y1="118" x2="150" y2="242" stroke={theme.bg2} strokeWidth="3" />
          <line x1="88" y1="180" x2="212" y2="180" stroke={theme.bg2} strokeWidth="3" />
        </g>
      )}

      {theme.motif === 'orbit' && (
        <g>
          <ellipse cx="150" cy="180" rx="85" ry="30" transform="rotate(-24 150 180)" fill="none" stroke={theme.accent} strokeOpacity="0.75" strokeWidth="3" />
          <ellipse cx="150" cy="180" rx="85" ry="30" transform="rotate(24 150 180)" fill="none" stroke={theme.glow} strokeOpacity="0.65" strokeWidth="3" />
          <circle cx="150" cy="180" r="22" fill={`url(#orb-${item.id})`} />
        </g>
      )}

      {theme.motif === 'prism' && (
        <g>
          <polygon points="150,110 218,228 82,228" fill={theme.accent} fillOpacity="0.25" stroke={theme.glow} strokeOpacity="0.75" strokeWidth="2.5" />
          <polygon points="150,138 190,212 110,212" fill={`url(#orb-${item.id})`} fillOpacity="0.75" />
        </g>
      )}

      {/* Subtle bottom vignette so overlaid titles remain readable */}
      <rect width="300" height="450" fill={`url(#bg-${item.id})`} fillOpacity="0.15" />
    </svg>
  );
};
