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

// Pure White canvas + Airy Sky Blue + Vivid Electric Hot Pink (#FF1E8E / #D81470 >= 5.06:1 WCAG AA).
export const LIGHT_PALETTE: SayloPalette = {
  mode: 'light',
  canvas: '#FFFFFF',
  surface: '#FFFFFF',
  surfaceGlass: 'rgba(255, 255, 255, 0.84)',
  surfaceAlt: '#F2F9FF',
  ink: '#0B1F33',
  inkMuted: '#47627A',
  primary: '#D81470',
  primaryDeep: '#B80E5D',
  primaryText: '#FFFFFF',
  primaryInk: '#026AA2',
  primaryBright: '#38BDF8',
  primarySoft: '#E6F5FF',
  primarySoftText: '#035388',
  accent: '#D81470',
  accentText: '#FFFFFF',
  accentPop: '#FF1E8E',
  accentSoft: '#FFE8F4',
  accentSoftText: '#9E0B50',
  lanternFill: '#FF1E8E',
  success: '#15803D',
  successText: '#FFFFFF',
  successSoft: '#DCFCE7',
  successSoftText: '#14532D',
  danger: '#BE123C',
  dangerText: '#FFFFFF',
  dangerSoft: '#FFE4E6',
  dangerSoftText: '#881337',
  borderSubtle: '#DCEEFB',
  borderControl: '#8CB4D2',
  skyGradTop: '#D8F0FF',
  skyGradBottom: '#FFFFFF',
};

export const DARK_PALETTE: SayloPalette = {
  mode: 'dark',
  canvas: '#07111C',
  surface: '#0F1D2E',
  surfaceGlass: 'rgba(15, 29, 46, 0.82)',
  surfaceAlt: '#152940',
  ink: '#F8FAFC',
  inkMuted: '#A1BAD2',
  primary: '#FF3B9A',
  primaryDeep: '#E11D84',
  primaryText: '#FFFFFF',
  primaryInk: '#7DD3FC',
  primaryBright: '#38BDF8',
  primarySoft: '#102F4A',
  primarySoftText: '#BAE6FD',
  accent: '#FF4DA6',
  accentText: '#1A0410',
  accentPop: '#FF1E8E',
  accentSoft: '#3D1029',
  accentSoftText: '#FFC6E3',
  lanternFill: '#FF3B9A',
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
  skyGradBottom: '#07111C',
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
