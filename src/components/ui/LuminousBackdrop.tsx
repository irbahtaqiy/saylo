import React, { useId } from 'react';
import { Platform, StyleSheet, View, type ViewStyle } from 'react-native';
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg';
import type { SayloPalette } from '../../theme/tokens';

interface LuminousBackdropProps {
  palette: SayloPalette;
  height?: number;
  variant?: 'hero' | 'subtle';
}

/**
 * Saylo's signature glowing Hot-Pink (#FF2E93) + luminous Sky-Blue (#38BDF8) aura.
 * Uses silky native CSS radial-gradients on Web (immune to SVG <defs> ID collisions
 * across mounted Expo Router screens) and unique useId() SVG gradients on iOS/Android.
 */
export function LuminousBackdrop({
  palette,
  height = 420,
  variant = 'hero',
}: LuminousBackdropProps) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const isDark = palette.mode === 'dark';

  if (Platform.OS === 'web') {
    // Strict 60-30-10 glow: airy 30% Pastel Sky Blue wash + crisp 10% Hot Pink accent glow fading to 60% Pure White
    const pinkStrong = variant === 'hero' ? (isDark ? 0.24 : 0.19) : isDark ? 0.18 : 0.14;
    const skyStrong = variant === 'hero' ? (isDark ? 0.28 : 0.42) : isDark ? 0.22 : 0.32;

    const webBg = {
      backgroundImage: [
        `radial-gradient(ellipse 62% 54% at 88% 12%, rgba(255, 46, 147, ${pinkStrong}) 0%, rgba(255, 46, 147, ${pinkStrong * 0.32}) 40%, rgba(255, 46, 147, 0) 74%)`,
        `radial-gradient(ellipse 84% 72% at 22% 16%, rgba(125, 211, 252, ${skyStrong}) 0%, rgba(186, 230, 253, ${skyStrong * 0.48}) 48%, rgba(186, 230, 253, 0) 82%)`,
      ].join(', '),
    } as unknown as ViewStyle;

    return <View pointerEvents="none" style={[styles.wrap, { height }, webBg]} />;
  }

  const pinkPeak = variant === 'hero' ? (isDark ? 0.24 : 0.19) : isDark ? 0.18 : 0.14;
  const skyPeak = variant === 'hero' ? (isDark ? 0.28 : 0.42) : isDark ? 0.22 : 0.32;

  return (
    <View pointerEvents="none" style={[styles.wrap, { height }]}>
      <Svg width="100%" height={height} viewBox="0 0 390 420" preserveAspectRatio="none">
        <Defs>
          <RadialGradient id={`${uid}Pink`} cx="88%" cy="14%" rx="60%" ry="52%">
            <Stop offset="0%" stopColor="#FF2E93" stopOpacity={pinkPeak} />
            <Stop offset="42%" stopColor="#FF6DB5" stopOpacity={pinkPeak * 0.32} />
            <Stop offset="100%" stopColor="#FF2E93" stopOpacity={0} />
          </RadialGradient>
          <RadialGradient id={`${uid}Sky`} cx="22%" cy="18%" rx="80%" ry="68%">
            <Stop offset="0%" stopColor="#7DD3FC" stopOpacity={skyPeak} />
            <Stop offset="48%" stopColor="#BAE6FD" stopOpacity={skyPeak * 0.45} />
            <Stop offset="100%" stopColor="#BAE6FD" stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Rect x="0" y="0" width="390" height="420" fill={`url(#${uid}Sky)`} />
        <Rect x="0" y="0" width="390" height="420" fill={`url(#${uid}Pink)`} />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    overflow: 'hidden',
  },
});
