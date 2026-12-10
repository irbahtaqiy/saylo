import React, { useId } from 'react';
import { Platform, StyleSheet, View, type ViewStyle } from 'react-native';
import Svg, { Circle, Defs, RadialGradient, Stop } from 'react-native-svg';
import type { SayloPalette } from '../../theme/tokens';

interface AmbientAuraBackgroundProps {
  palette: SayloPalette;
  height?: number;
}

// Luminous pure-white canvas bathed in balanced blurred Sky Blue (#38BDF8) and signature #D63694 Hot Pink blooms.
export function AmbientAuraBackground({
  palette,
  height = 440,
}: AmbientAuraBackgroundProps) {
  const uid = useId().replace(/:/g, '');
  const pinkId = `auraPink_${uid}`;
  const skyId = `auraSky_${uid}`;
  const cyanId = `auraCyan_${uid}`;
  const isDark = palette.mode === 'dark';

  return (
    <View
      pointerEvents="none"
      style={[
        styles.wrap,
        { height },
        Platform.OS === 'web'
          ? ({ filter: 'blur(38px)', WebkitFilter: 'blur(38px)' } as unknown as ViewStyle)
          : null,
      ]}
    >
      <Svg
        width="100%"
        height="100%"
        preserveAspectRatio="none"
        viewBox="0 0 420 440"
      >
        <Defs>
          <RadialGradient id={skyId} cx="50%" cy="50%" r="50%">
            <Stop offset="0%" stopColor="#38BDF8" stopOpacity={isDark ? 0.42 : 0.50} />
            <Stop offset="55%" stopColor="#7DD3FC" stopOpacity={isDark ? 0.16 : 0.24} />
            <Stop offset="100%" stopColor="#7DD3FC" stopOpacity={0} />
          </RadialGradient>

          <RadialGradient id={pinkId} cx="50%" cy="50%" r="50%">
            <Stop offset="0%" stopColor="#D63694" stopOpacity={isDark ? 0.44 : 0.36} />
            <Stop offset="52%" stopColor="#F472B6" stopOpacity={isDark ? 0.16 : 0.18} />
            <Stop offset="100%" stopColor="#D63694" stopOpacity={0} />
          </RadialGradient>

          <RadialGradient id={cyanId} cx="50%" cy="50%" r="50%">
            <Stop offset="0%" stopColor="#0EA5E9" stopOpacity={isDark ? 0.28 : 0.24} />
            <Stop offset="100%" stopColor="#0EA5E9" stopOpacity={0} />
          </RadialGradient>
        </Defs>

        {/* Bright Sky Blue glow sweeping from upper-left */}
        <Circle cx={88} cy={110} r={195} fill={`url(#${skyId})`} />

        {/* Signature #D63694 Hot Pink luminous mist floating upper-right behind Slo */}
        <Circle cx={335} cy={128} r={185} fill={`url(#${pinkId})`} />

        {/* Subtle mid-horizon azure mist bridging smoothly into pure white */}
        <Circle cx={200} cy={275} r={175} fill={`url(#${cyanId})`} />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    top: -32,
    left: -32,
    right: -32,
    overflow: 'hidden',
  },
});
