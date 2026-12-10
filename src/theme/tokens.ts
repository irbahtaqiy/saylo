import type { FontScale, ThemeMode } from '../types/saylo';

export interface SayloPalette {
  mode: ThemeMode;
  canvas: string;
  surface: string;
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

// 65% Stark Pure White / 25% Airy Sky Blue / 10% Unexpected Electric Hot Pink Signature.
export const LIGHT_PALETTE: SayloPalette = {
  mode: 'light',
  canvas: '#FFFFFF',
  surface: '#FFFFFF',
  surfaceAlt: '#EBF6FF',
  ink: '#0A1929',
  inkMuted: '#4B647A',
  primary: '#5CC8FF',
  primaryText: '#082032',
  primaryInk: '#026AA2',
  primaryBright: '#38BDF8',
  primarySoft: '#E8F5FF',
  primarySoftText: '#035388',
  accent: '#D81470',
  accentText: '#FFFFFF',
  accentPop: '#FF2A8F',
  accentSoft: '#FDE8F3',
  accentSoftText: '#9D174D',
  lanternFill: '#FF2A8F',
  success: '#15803D',
  successText: '#FFFFFF',
  successSoft: '#DCFCE7',
  successSoftText: '#14532D',
  danger: '#BE123C',
  dangerText: '#FFFFFF',
  dangerSoft: '#FFE4E6',
  dangerSoftText: '#881337',
  borderSubtle: '#E1EEF9',
  borderControl: '#94B4CE',
  skyGradTop: '#D8F0FF',
  skyGradBottom: '#FFFFFF',
};

export const DARK_PALETTE: SayloPalette = {
  mode: 'dark',
  canvas: '#09131F',
  surface: '#101E2E',
  surfaceAlt: '#16293F',
  ink: '#F8FAFC',
  inkMuted: '#9FB8D0',
  primary: '#5CC8FF',
  primaryText: '#071826',
  primaryInk: '#7DD3FC',
  primaryBright: '#38BDF8',
  primarySoft: '#102F4A',
  primarySoftText: '#BAE6FD',
  accent: '#E11977',
  accentText: '#FFFFFF',
  accentPop: '#FF4CA3',
  accentSoft: '#3B1128',
  accentSoftText: '#FBCFE8',
  lanternFill: '#FF4CA3',
  success: '#4ADE80',
  successText: '#0B2415',
  successSoft: '#143322',
  successSoftText: '#86EFAC',
  danger: '#FB7185',
  dangerText: '#2A0810',
  dangerSoft: '#38141D',
  dangerSoftText: '#FDA4AF',
  borderSubtle: '#1B3149',
  borderControl: '#6D8AA6',
  skyGradTop: '#0F2B46',
  skyGradBottom: '#09131F',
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
    display: Math.round(32 * m),
    h1: Math.round(25 * m),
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
  card: 26,
  sheet: 28,
} as const;
