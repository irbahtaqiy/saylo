import React, { useId } from 'react';
import { Platform, StyleSheet, View, type ViewStyle } from 'react-native';
import Svg, { Circle, Defs, RadialGradient, Stop } from 'react-native-svg';
import type { SayloPalette } from '../../theme/tokens';

interface AmbientAuraBackgroundProps {
  palette: SayloPalette;
  height?: number;
}

// Luminous pure-white canvas accented by ethereal blurred #D63694 Hot Pink and Sky Blue light blooms.
export function AmbientAuraBackground({
  palette,
  height = 380,
}: AmbientAuraBackgroundProps) {
  const uid = useId().replace(/:/g, '');
  const pinkId = `auraPink_${uid}`;
  const skyId = `auraSky_${uid}`;
  const isDark = palette.mode === 'dark';

  return (
    <View
      pointerEvents="none"
      style={[
        styles.wrap,
        { height },
        Platform.OS === 'web'
          ? ({ filter: 'blur(32px)', WebkitFilter: 'blur(32px)' } as unknown as ViewStyle)
          : null,
      ]}
    >
      <Svg
        width="100%"
        height="100%"
        preserveAspectRatio="none"
        viewBox="0 0 420 380"
      >
        <Defs>
          <RadialGradient id={skyId} cx="50%" cy="50%" r="50%">
            <Stop offset="0%" stopColor="#38BDF8" stopOpacity={isDark ? 0.34 : 0.42} />
            <Stop offset="55%" stopColor="#7DD3FC" stopOpacity={isDark ? 0.14 : 0.22} />
            <Stop offset="100%" stopColor="#7DD3FC" stopOpacity={0} />
          </RadialGradient>

          <RadialGradient id={pinkId} cx="50%" cy="50%" r="50%">
            <Stop offset="0%" stopColor="#D63694" stopOpacity={isDark ? 0.38 : 0.32} />
            <Stop offset="55%" stopColor="#F472B6" stopOpacity={isDark ? 0.14 : 0.16} />
            <Stop offset="100%" stopColor="#D63694" stopOpacity={0} />
          </RadialGradient>
        </Defs>

        {/* Airy Sky Blue atmospheric bloom on upper-left */}
        <Circle cx={95} cy={95} r={190} fill={`url(#${skyId})`} />

        {/* Signature #D63694 Hot Pink luminous bloom on upper-right / behind Slo */}
        <Circle cx={325} cy={135} r={175} fill={`url(#${pinkId})`} />

        {/* Soft lower sky mist connecting gently into pure white */}
        <Circle cx={190} cy={260} r={160} fill={`url(#${skyId})`} opacity={0.55} />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    top: -24,
    left: -24,
    right: -24,
    overflow: 'hidden',
  },
});
