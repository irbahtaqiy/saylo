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

// Strict 60-30-10 Brand Palette:
// 60% Pure Crisp White (#FFFFFF) canvas & airy cards
// 30% Pastel Sky Blue (#EEF8FF / #DCF2FF / #64C8FA / #38BDF8) primary CTAs, surfaces & progress
// 10% Electric Hot Pink (#FF2E93) luminous brand glow, Saylo. dot, Slo's gills & lit streak flame
// Zero black buttons; soft deep marine slate (#162D46) used strictly for readable text ink.
export const LIGHT_PALETTE: SayloPalette = {
  mode: 'light',
  canvas: '#FFFFFF',
  surface: '#FFFFFF',
  surfaceGlass: 'rgba(255, 255, 255, 0.92)',
  surfaceAlt: '#EEF8FF',
  ink: '#162D46',
  inkMuted: '#5B738C',
  primary: '#64C8FA',
  primaryDeep: '#33B1F2',
  primaryText: '#072B47',
  primaryInk: '#0284C7',
  primaryBright: '#38BDF8',
  primarySoft: '#DCF2FF',
  primarySoftText: '#07446B',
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
  borderSubtle: '#DCEFFA',
  borderControl: '#9AD9FA',
  skyGradTop: '#EBF7FF',
  skyGradBottom: '#FFFFFF',
};

export const DARK_PALETTE: SayloPalette = {
  mode: 'dark',
  canvas: '#081221',
  surface: '#0F1C30',
  surfaceGlass: 'rgba(15, 28, 48, 0.90)',
  surfaceAlt: '#142742',
  ink: '#F1F7FD',
  inkMuted: '#99B4CF',
  primary: '#7DD3FC',
  primaryDeep: '#38BDF8',
  primaryText: '#06243B',
  primaryInk: '#7DD3FC',
  primaryBright: '#38BDF8',
  primarySoft: '#13304F',
  primarySoftText: '#BAE6FD',
  accent: '#FF4DA6',
  accentText: '#1A0410',
  accentPop: '#FF2E93',
  accentSoft: '#351026',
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
  borderSubtle: '#1D3352',
  borderControl: '#355880',
  skyGradTop: '#0E2038',
  skyGradBottom: '#081221',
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
    h1: Math.round(24 * m),
    h2: Math.round(19 * m),
    h3: Math.round(16 * m),
    body: Math.round(15 * m),
    bodySmall: Math.round(13.5 * m),
    caption: Math.round(13 * m),
    micro: Math.round(12 * m),
    lineHeightBody: Math.round(22 * m),
    lineHeightHeading: Math.round(30 * m),
  };
}

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
} as const;

export const RADII = {
  card: 22,
  pill: 999,
  chip: 14,
  button: 18,
  input: 16,
} as const;
