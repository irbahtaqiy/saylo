import { Platform } from 'react-native';

export type HapticKind = 'light' | 'medium' | 'success' | 'error';

const WEB_PATTERNS: Record<HapticKind, number | number[]> = {
  light: 10,
  medium: 18,
  success: [12, 36, 18],
  error: [20, 40, 20],
};

// Lightweight cross-platform tactile vibration helper (gracefully silent on unsupported browsers).
export function triggerHaptic(kind: HapticKind = 'light'): void {
  if (Platform.OS !== 'web') return;
  if (typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') return;
  try {
    navigator.vibrate(WEB_PATTERNS[kind]);
  } catch {
    // Ignore browser autoplay/gesture restrictions.
  }
}
