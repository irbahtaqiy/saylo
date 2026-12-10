import type { FontScale, ThemeMode } from '../types/saylo';

export interface SayloPalette {
  mode: ThemeMode;
  canvas: string;
  surface: string;
  surfaceGlass: string;
  surfaceAlt: string;
  ink: string;
  inkMuted: string;
  primary: string;
  primaryText: string;
  primaryInk: string;
  primaryBright: string;
  primarySoft: string;
  primarySoftText: string;
  accent: string;
  accentText: string;
  accentPop: string;
  accentSoft: string;
  accentSoftText: string;
  lanternFill: string;
  success: string;
  successText: string;
  successSoft: string;
  successSoftText: string;
  danger: string;
  dangerText: string;
  dangerSoft: string;
  dangerSoftText: string;
  borderSubtle: string;
  borderControl: string;
  skyGradTop: string;
  skyGradBottom: string;
}

// Pure White canvas illuminated by ethereal blurred #D63694 Hot Pink + Sky Blue blooms;
// Primary CTAs use crisp Deep Ink (light) / Sky Blue (dark) so Hot Pink lives organically in the aura & Hero Slo.
export const LIGHT_PALETTE: SayloPalette = {
  mode: 'light',
  canvas: '#FFFFFF',
  surface: '#FFFFFF',
  surfaceGlass: 'rgba(255, 255, 255, 0.84)',
  surfaceAlt: '#EDF7FF',
  ink: '#0A1929',
  inkMuted: '#476177',
  primary: '#0A1929',
  primaryText: '#FFFFFF',
  primaryInk: '#026AA2',
  primaryBright: '#38BDF8',
  primarySoft: '#E6F4FF',
  primarySoftText: '#035388',
  accent: '#B8237B',
  accentText: '#FFFFFF',
  accentPop: '#D63694',
  accentSoft: '#FCEBF5',
  accentSoftText: '#8E175E',
  lanternFill: '#D63694',
  success: '#15803D',
  successText: '#FFFFFF',
  successSoft: '#DCFCE7',
  successSoftText: '#14532D',
  danger: '#BE123C',
  dangerText: '#FFFFFF',
  dangerSoft: '#FFE4E6',
  dangerSoftText: '#881337',
  borderSubtle: '#E2EEF8',
  borderControl: '#94B4CE',
  skyGradTop: '#D8F0FF',
  skyGradBottom: '#FFFFFF',
};

export const DARK_PALETTE: SayloPalette = {
  mode: 'dark',
  canvas: '#08111C',
  surface: '#101D2D',
  surfaceGlass: 'rgba(16, 29, 45, 0.82)',
  surfaceAlt: '#16283D',
  ink: '#F8FAFC',
  inkMuted: '#A1BAD2',
  primary: '#5CC8FF',
  primaryText: '#071826',
  primaryInk: '#7DD3FC',
  primaryBright: '#38BDF8',
  primarySoft: '#102F4A',
  primarySoftText: '#BAE6FD',
  accent: '#F062B5',
  accentText: '#1E0614',
  accentPop: '#D63694',
  accentSoft: '#3A142C',
  accentSoftText: '#FBCFE8',
  lanternFill: '#F062B5',
  success: '#4ADE80',
  successText: '#0B2415',
  successSoft: '#143322',
  successSoftText: '#86EFAC',
  danger: '#FB7185',
  dangerText: '#2A0810',
  dangerSoft: '#38141D',
  dangerSoftText: '#FDA4AF',
  borderSubtle: '#1D334C',
  borderControl: '#6D8AA6',
  skyGradTop: '#0F2B46',
  skyGradBottom: '#08111C',
};

export function getPalette(mode: ThemeMode): SayloPalette {
  return mode === 'dark' ? DARK_PALETTE : LIGHT_PALETTE;
}

const FONT_MULTIPLIERS: Record<FontScale, number> = {
  standard: 1.0,
  large: 1.15,
  extra_large: 1.28,
};

export function getTypography(scale: FontScale) {
  const m = FONT_MULTIPLIERS[scale];
  return {
    display: Math.round(31 * m),
    h1: Math.round(24 * m),
    h2: Math.round(18.5 * m),
    body: Math.round(15.5 * m),
    bodySmall: Math.round(13.5 * m),
    caption: Math.round(12 * m),
    lineHeightBody: Math.round(23 * m),
    lineHeightHeading: Math.round(31 * m),
  };
}

export const RADII = {
  chip: 10,
  input: 16,
  button: 16,
  card: 24,
  sheet: 28,
} as const;
