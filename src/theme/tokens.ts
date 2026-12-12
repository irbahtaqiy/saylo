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
  primaryDeep: string;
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

// Crisp Flat Modern Palette (Zero blurry rainbow): Pure White (#FFFFFF) + Solid Sky Blue (#0277BD / #38BDF8) + Sharp Hot Pink (#FF2E93) accent ONLY.
export const LIGHT_PALETTE: SayloPalette = {
  mode: 'light',
  canvas: '#FFFFFF',
  surface: '#FFFFFF',
  surfaceGlass: '#FFFFFF',
  surfaceAlt: '#F0F9FF',
  ink: '#0F172A',
  inkMuted: '#475569',
  primary: '#0277BD',
  primaryDeep: '#0369A1',
  primaryText: '#FFFFFF',
  primaryInk: '#0277BD',
  primaryBright: '#38BDF8',
  primarySoft: '#E0F2FE',
  primarySoftText: '#0369A1',
  accent: '#E11D74',
  accentText: '#FFFFFF',
  accentPop: '#FF2E93',
  accentSoft: '#FFF0F7',
  accentSoftText: '#9D174D',
  lanternFill: '#FF2E93',
  success: '#15803D',
  successText: '#FFFFFF',
  successSoft: '#DCFCE7',
  successSoftText: '#14532D',
  danger: '#BE123C',
  dangerText: '#FFFFFF',
  dangerSoft: '#FFE4E6',
  dangerSoftText: '#881337',
  borderSubtle: '#E2EFFA',
  borderControl: '#93C5FD',
  skyGradTop: '#F0F9FF',
  skyGradBottom: '#FFFFFF',
};

export const DARK_PALETTE: SayloPalette = {
  mode: 'dark',
  canvas: '#08101C',
  surface: '#0F1C2E',
  surfaceGlass: '#0F1C2E',
  surfaceAlt: '#152740',
  ink: '#F8FAFC',
  inkMuted: '#9DB7D0',
  primary: '#38BDF8',
  primaryDeep: '#0EA5E9',
  primaryText: '#051928',
  primaryInk: '#7DD3FC',
  primaryBright: '#38BDF8',
  primarySoft: '#102D48',
  primarySoftText: '#BAE6FD',
  accent: '#FF4DA6',
  accentText: '#1A0410',
  accentPop: '#FF2E93',
  accentSoft: '#3B1028',
  accentSoftText: '#FBCFE8',
  lanternFill: '#FF2E93',
  success: '#4ADE80',
  successText: '#0B2415',
  successSoft: '#143322',
  successSoftText: '#86EFAC',
  danger: '#FB7185',
  dangerText: '#2A0810',
  dangerSoft: '#38141D',
  dangerSoftText: '#FDA4AF',
  borderSubtle: '#1D334E',
  borderControl: '#6482A0',
  skyGradTop: '#0C1A2B',
  skyGradBottom: '#08101C',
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
