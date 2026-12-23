/**
 * Plain placeholder tokens. The design pass replaces the values, not the names.
 * Fixed rules: verdicts use colour + icon + words; body type >= 17; tap targets >= 48.
 */
import type { VerdictKind } from '@/core';

export const color = {
  bg: '#FFFFFF',
  surface: '#F4F4F5',
  border: '#E4E4E7',
  text: '#18181B',
  muted: '#52525B',
  accent: '#18181B',
  onAccent: '#FFFFFF',
} as const;

export const verdictColor: Record<VerdictKind, { fg: string; bg: string; icon: string }> = {
  likely_scam: { fg: '#B91C1C', bg: '#FEF2F2', icon: '✕' },
  cant_tell: { fg: '#A16207', bg: '#FEFCE8', icon: '?' },
  matches_sebi_format: { fg: '#15803D', bg: '#F0FDF4', icon: '✓' },
};

export const space = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32 } as const;
export const radius = { sm: 8, md: 12 } as const;
export const type = { body: 17, small: 15, title: 22, display: 28 } as const;
export const minTap = 48;
