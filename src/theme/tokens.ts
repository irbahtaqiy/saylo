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

// Harmonious Editorial Palette:
// Pure White (#FFFFFF) + Luminous Sky Blue (#38BDF8 / #0EA5E9) + Electric Hot Pink (#FF2E93)
// anchored by crisp Midnight Obsidian (#0B1220) CTAs & ink so Sky Blue and Hot Pink never clash with muddy dark blues.
export const LIGHT_PALETTE: SayloPalette = {
  mode: 'light',
  canvas: '#FFFFFF',
  surface: '#FFFFFF',
  surfaceGlass: 'rgba(255, 255, 255, 0.88)',
  surfaceAlt: '#F3F9FF',
  ink: '#0B1220',
  inkMuted: '#526075',
  primary: '#0B1220',
  primaryDeep: '#050A14',
  primaryText: '#FFFFFF',
  primaryInk: '#0284C7',
  primaryBright: '#38BDF8',
  primarySoft: '#E6F5FF',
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
  borderSubtle: '#E5EFFA',
  borderControl: '#BAE0FA',
  skyGradTop: '#F0F9FF',
  skyGradBottom: '#FFFFFF',
};

export const DARK_PALETTE: SayloPalette = {
  mode: 'dark',
  canvas: '#070D17',
  surface: '#0E1828',
  surfaceGlass: 'rgba(14, 24, 40, 0.88)',
  surfaceAlt: '#132238',
  ink: '#F8FAFC',
  inkMuted: '#99B0CA',
  primary: '#F8FAFC',
  primaryDeep: '#E2E8F0',
  primaryText: '#070D17',
  primaryInk: '#38BDF8',
  primaryBright: '#38BDF8',
  primarySoft: '#102842',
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
  borderSubtle: '#1B2D45',
  borderControl: '#355070',
  skyGradTop: '#0B1729',
  skyGradBottom: '#070D17',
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
