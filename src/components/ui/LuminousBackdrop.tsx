import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg';
import type { SayloPalette } from '../../theme/tokens';

interface LuminousBackdropProps {
  palette: SayloPalette;
  height?: number;
  variant?: 'hero' | 'subtle';
}

/**
 * Saylo's signature luminous Hot-Pink (#FF2E93) + Sky-Blue (#38BDF8) radiant aura
 * over a crisp pure white (or deep midnight) canvas. Pure SVG RadialGradients render
 * identically on Web, iOS, and Android while keeping typography >10:1 crystal-clear.
 */
export function LuminousBackdrop({
  palette,
  height = 420,
  variant = 'hero',
}: LuminousBackdropProps) {
  const isDark = palette.mode === 'dark';
  const pinkPeak = variant === 'hero' ? (isDark ? 0.34 : 0.27) : isDark ? 0.24 : 0.2;
  const pinkMid = variant === 'hero' ? (isDark ? 0.14 : 0.11) : isDark ? 0.09 : 0.08;
  const skyPeak = variant === 'hero' ? (isDark ? 0.26 : 0.25) : isDark ? 0.18 : 0.18;

  return (
    <View pointerEvents="none" style={[styles.wrap, { height }]}>
      <Svg width="100%" height={height} viewBox="0 0 390 420" preserveAspectRatio="none">
        <Defs>
          {/* Signature glowing Hot-Pink radiant orb (upper-right / hero signature) */}
          <RadialGradient id="sayloPinkGlow" cx="84%" cy="18%" rx="68%" ry="56%">
            <Stop offset="0%" stopColor="#FF2E93" stopOpacity={pinkPeak} />
            <Stop offset="42%" stopColor="#FF5CAF" stopOpacity={pinkMid} />
            <Stop offset="100%" stopColor="#FF2E93" stopOpacity={0} />
          </RadialGradient>

          {/* Soft luminous Sky-Blue counterbalance glow (upper-left) */}
          <RadialGradient id="sayloSkyGlow" cx="14%" cy="28%" rx="64%" ry="54%">
            <Stop offset="0%" stopColor="#38BDF8" stopOpacity={skyPeak} />
            <Stop offset="48%" stopColor="#7DD3FC" stopOpacity={skyPeak * 0.4} />
            <Stop offset="100%" stopColor="#38BDF8" stopOpacity={0} />
          </RadialGradient>

          {/* Whisper Hot-Pink lower rim radiance */}
          <RadialGradient id="sayloPinkMist" cx="30%" cy="76%" rx="55%" ry="40%">
            <Stop offset="0%" stopColor="#FF2E93" stopOpacity={isDark ? 0.12 : 0.09} />
            <Stop offset="100%" stopColor="#FF2E93" stopOpacity={0} />
          </RadialGradient>
        </Defs>

        <Rect x="0" y="0" width="390" height="420" fill="url(#sayloSkyGlow)" />
        <Rect x="0" y="0" width="390" height="420" fill="url(#sayloPinkGlow)" />
        <Rect x="0" y="0" width="390" height="420" fill="url(#sayloPinkMist)" />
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
