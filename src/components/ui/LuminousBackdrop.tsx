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
    const pinkStrong = variant === 'hero' ? (isDark ? 0.3 : 0.24) : isDark ? 0.22 : 0.17;
    const skyStrong = variant === 'hero' ? (isDark ? 0.24 : 0.26) : isDark ? 0.18 : 0.2;

    const webBg = {
      backgroundImage: [
        `radial-gradient(ellipse 72% 62% at 88% 12%, rgba(255, 46, 147, ${pinkStrong}) 0%, rgba(255, 46, 147, ${pinkStrong * 0.35}) 42%, rgba(255, 46, 147, 0) 76%)`,
        `radial-gradient(ellipse 68% 58% at 12% 20%, rgba(56, 189, 248, ${skyStrong}) 0%, rgba(125, 211, 252, ${skyStrong * 0.38}) 46%, rgba(56, 189, 248, 0) 78%)`,
      ].join(', '),
    } as unknown as ViewStyle;

    return <View pointerEvents="none" style={[styles.wrap, { height }, webBg]} />;
  }

  const pinkPeak = variant === 'hero' ? (isDark ? 0.3 : 0.24) : isDark ? 0.2 : 0.17;
  const skyPeak = variant === 'hero' ? (isDark ? 0.24 : 0.25) : isDark ? 0.18 : 0.2;

  return (
    <View pointerEvents="none" style={[styles.wrap, { height }]}>
      <Svg width="100%" height={height} viewBox="0 0 390 420" preserveAspectRatio="none">
        <Defs>
          <RadialGradient id={`${uid}Pink`} cx="88%" cy="14%" rx="68%" ry="58%">
            <Stop offset="0%" stopColor="#FF2E93" stopOpacity={pinkPeak} />
            <Stop offset="45%" stopColor="#FF5CAF" stopOpacity={pinkPeak * 0.35} />
            <Stop offset="100%" stopColor="#FF2E93" stopOpacity={0} />
          </RadialGradient>
          <RadialGradient id={`${uid}Sky`} cx="12%" cy="22%" rx="66%" ry="56%">
            <Stop offset="0%" stopColor="#38BDF8" stopOpacity={skyPeak} />
            <Stop offset="48%" stopColor="#7DD3FC" stopOpacity={skyPeak * 0.35} />
            <Stop offset="100%" stopColor="#38BDF8" stopOpacity={0} />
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
