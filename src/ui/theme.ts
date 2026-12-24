/**
 * Stone: the app is the touchstone. Dark matte surfaces, one gold accent (the streak),
 * square geometry, IBM Plex. Fixed rules: verdicts use colour + icon + words;
 * body type >= 17; tap targets >= 48.
 */
import type { VerdictKind } from '@/core';

export const color = {
  bg: '#0E0F10', // the ground around the stone
  surface: '#17181A', // stone
  raised: '#1F2023', // inner stone: inputs, rows
  border: '#2E2F33',
  hairline: '#242528',
  text: '#EEECE6',
  body: '#CFCCC4',
  muted: '#8C8A83',
  gold: '#C8A04A', // the streak; the only accent
  goldLight: '#E6CF8E',
  goldEdge: '#7A5F22', // hard edge under pressed buttons
  onGold: '#17181A',
} as const;

/** fg: text, stamp border and icon fill on stone. onFg: the glyph inside the icon. */
export const verdictColor: Record<VerdictKind, { fg: string; onFg: string; icon: string }> = {
  likely_scam: { fg: '#F0614F', onFg: '#17181A', icon: '✕' },
  cant_tell: { fg: '#E3A93B', onFg: '#17181A', icon: '!' },
  matches_sebi_format: { fg: '#4CC38A', onFg: '#17181A', icon: '✓' },
};

/** Plex Sans Devanagari also carries Plex's Latin and ₹, so one family covers EN, Hinglish and Hindi. */
export const font = {
  regular: 'IBMPlexSansDevanagari_400Regular',
  semibold: 'IBMPlexSansDevanagari_600SemiBold',
  mono: 'IBMPlexMono_400Regular',
  monoSemibold: 'IBMPlexMono_600SemiBold',
} as const;

export const space = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32 } as const;
export const radius = { sm: 4, md: 6 } as const;
export const type = { caption: 13, small: 15, body: 17, title: 24, display: 30 } as const;
export const minTap = 48;
/** How far a pressed button travels onto its gold edge. */
export const pressDepth = 4;
