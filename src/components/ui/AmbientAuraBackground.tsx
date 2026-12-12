import React, { useId } from 'react';
import { Platform, StyleSheet, View, type ViewStyle } from 'react-native';
import Svg, { Circle, Defs, RadialGradient, Stop } from 'react-native-svg';
import type { SayloPalette } from '../../theme/tokens';

interface AmbientAuraBackgroundProps {
  palette: SayloPalette;
  height?: number;
}

// OKLCH-bridged Sky Blue -> Soft Periwinkle -> Electric Hot Pink luminous mesh (zero muddy mid-tones).
export function AmbientAuraBackground({
  palette,
  height = 420,
}: AmbientAuraBackgroundProps) {
  const uid = useId().replace(/:/g, '');
  const skyId = `meshSky_${uid}`;
  const bridgeId = `meshBridge_${uid}`;
  const pinkId = `meshPink_${uid}`;
  const isDark = palette.mode === 'dark';

  return (
    <View
      pointerEvents="none"
      style={[
        styles.wrap,
        { height },
        Platform.OS === 'web'
          ? ({ filter: 'blur(44px)', WebkitFilter: 'blur(44px)' } as unknown as ViewStyle)
          : null,
      ]}
    >
      <Svg
        width="100%"
        height="100%"
        preserveAspectRatio="none"
        viewBox="0 0 420 420"
      >
        <Defs>
          {/* Luminous Sky Blue anchor (hue ~215deg) */}
          <RadialGradient id={skyId} cx="50%" cy="50%" r="50%">
            <Stop offset="0%" stopColor="#38BDF8" stopOpacity={isDark ? 0.44 : 0.48} />
            <Stop offset="55%" stopColor="#7DD3FC" stopOpacity={isDark ? 0.16 : 0.22} />
            <Stop offset="100%" stopColor="#7DD3FC" stopOpacity={0} />
          </RadialGradient>

          {/* Soft Periwinkle-Orchid OKLCH bridge (hue ~275deg) so Sky Blue & Hot Pink never muddy */}
          <RadialGradient id={bridgeId} cx="50%" cy="50%" r="50%">
            <Stop offset="0%" stopColor="#A78BFA" stopOpacity={isDark ? 0.26 : 0.20} />
            <Stop offset="60%" stopColor="#C4B5FD" stopOpacity={isDark ? 0.08 : 0.08} />
            <Stop offset="100%" stopColor="#C4B5FD" stopOpacity={0} />
          </RadialGradient>

          {/* Vibrant Juicy Electric Hot Pink bloom (hue ~340deg) */}
          <RadialGradient id={pinkId} cx="50%" cy="50%" r="50%">
            <Stop offset="0%" stopColor="#FF2E93" stopOpacity={isDark ? 0.48 : 0.38} />
            <Stop offset="50%" stopColor="#F472B6" stopOpacity={isDark ? 0.18 : 0.18} />
            <Stop offset="100%" stopColor="#FF2E93" stopOpacity={0} />
          </RadialGradient>
        </Defs>

        <Circle cx={72} cy={95} r={190} fill={`url(#${skyId})`} />
        <Circle cx={215} cy={130} r={160} fill={`url(#${bridgeId})`} />
        <Circle cx={350} cy={105} r={185} fill={`url(#${pinkId})`} />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    top: -36,
    left: -36,
    right: -36,
    overflow: 'hidden',
  },
});
