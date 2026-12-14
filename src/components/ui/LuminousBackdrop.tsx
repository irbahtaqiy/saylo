import React, { useId } from 'react';
import { Platform, StyleSheet, View, type ViewStyle } from 'react-native';
import Svg, { Circle, Defs, RadialGradient, Rect, Stop } from 'react-native-svg';
import type { SayloPalette } from '../../theme/tokens';

interface LuminousBackdropProps {
  palette: SayloPalette;
  height?: number;
  variant?: 'hero' | 'subtle' | 'ambient';
  fullScreen?: boolean;
}

/**
 * Saylo's signature living Sky-Blue (#38BDF8) + Hot-Pink (#FF2E93) atmospheric backdrop.
 * Transforms the canvas from flat white into a soft pearl-sky depth field with subtle
 * aquatic-sky floating bokeh halos that complement Slo the Sky-Axolotl while keeping
 * strict 60-30-10 readability and crisp pure-white cards.
 */
export function LuminousBackdrop({
  palette,
  height = 420,
  variant = 'hero',
  fullScreen = false,
}: LuminousBackdropProps) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const isDark = palette.mode === 'dark';

  const pinkStrong =
    variant === 'hero'
      ? isDark
        ? 0.24
        : 0.19
      : variant === 'ambient'
      ? isDark
        ? 0.18
        : 0.14
      : isDark
      ? 0.15
      : 0.12;

  const skyStrong =
    variant === 'hero'
      ? isDark
        ? 0.28
        : 0.36
      : variant === 'ambient'
      ? isDark
        ? 0.22
        : 0.28
      : isDark
      ? 0.2
      : 0.26;

  if (Platform.OS === 'web') {
    const webBg = {
      backgroundImage: [
        `radial-gradient(ellipse 68% 52% at 92% 8%, rgba(255, 46, 147, ${pinkStrong}) 0%, rgba(255, 114, 184, ${pinkStrong * 0.36}) 40%, rgba(255, 46, 147, 0) 74%)`,
        `radial-gradient(ellipse 84% 66% at 14% 12%, rgba(92, 198, 250, ${skyStrong}) 0%, rgba(186, 230, 253, ${skyStrong * 0.52}) 48%, rgba(186, 230, 253, 0) 82%)`,
        `radial-gradient(ellipse 64% 48% at 8% 82%, rgba(255, 46, 147, ${pinkStrong * 0.55}) 0%, rgba(255, 46, 147, 0) 72%)`,
        `radial-gradient(ellipse 76% 58% at 88% 76%, rgba(125, 211, 252, ${skyStrong * 0.72}) 0%, rgba(186, 230, 253, 0) 76%)`,
      ].join(', '),
    } as unknown as ViewStyle;

    return (
      <View
        pointerEvents="none"
        style={[
          fullScreen ? styles.wrapFull : [styles.wrap, { height }],
          webBg,
        ]}
      >
        {/* Subtle drifting Sky-Axolotl atmospheric bokeh bubbles */}
        <View
          style={[
            styles.bokehOrb,
            {
              width: 148,
              height: 148,
              borderRadius: 74,
              top: 26,
              right: -34,
              borderColor: isDark
                ? 'rgba(255, 46, 147, 0.16)'
                : 'rgba(255, 46, 147, 0.14)',
              backgroundColor: isDark
                ? 'rgba(255, 46, 147, 0.05)'
                : 'rgba(255, 255, 255, 0.32)',
              animation: 'sloDriftA 9s ease-in-out infinite',
            } as unknown as ViewStyle,
          ]}
        />
        <View
          style={[
            styles.bokehOrb,
            {
              width: 112,
              height: 112,
              borderRadius: 56,
              top: 132,
              left: -26,
              borderColor: isDark
                ? 'rgba(125, 211, 252, 0.16)'
                : 'rgba(56, 189, 248, 0.18)',
              backgroundColor: isDark
                ? 'rgba(56, 189, 248, 0.05)'
                : 'rgba(255, 255, 255, 0.36)',
              animation: 'sloDriftB 11s ease-in-out infinite',
            } as unknown as ViewStyle,
          ]}
        />
        {fullScreen ? (
          <View
            style={[
              styles.bokehOrb,
              {
                width: 96,
                height: 96,
                borderRadius: 48,
                bottom: 130,
                right: 18,
                borderColor: isDark
                  ? 'rgba(125, 211, 252, 0.12)'
                  : 'rgba(56, 189, 248, 0.14)',
                backgroundColor: isDark
                  ? 'rgba(56, 189, 248, 0.04)'
                  : 'rgba(255, 255, 255, 0.28)',
                animation: 'sloDriftA 13s ease-in-out infinite',
              } as unknown as ViewStyle,
            ]}
          />
        ) : null}
      </View>
    );
  }

  return (
    <View
      pointerEvents="none"
      style={fullScreen ? styles.wrapFull : [styles.wrap, { height }]}
    >
      <Svg
        width="100%"
        height="100%"
        viewBox="0 0 390 844"
        preserveAspectRatio="none"
      >
        <Defs>
          <RadialGradient id={`${uid}PinkTop`} cx="92%" cy="10%" rx="64%" ry="46%">
            <Stop offset="0%" stopColor="#FF2E93" stopOpacity={pinkStrong} />
            <Stop offset="44%" stopColor="#FF72B8" stopOpacity={pinkStrong * 0.34} />
            <Stop offset="100%" stopColor="#FF2E93" stopOpacity={0} />
          </RadialGradient>
          <RadialGradient id={`${uid}SkyTop`} cx="16%" cy="14%" rx="82%" ry="56%">
            <Stop offset="0%" stopColor="#5CC6FA" stopOpacity={skyStrong} />
            <Stop offset="50%" stopColor="#BAE6FD" stopOpacity={skyStrong * 0.48} />
            <Stop offset="100%" stopColor="#BAE6FD" stopOpacity={0} />
          </RadialGradient>
          <RadialGradient id={`${uid}PinkBot`} cx="10%" cy="84%" rx="62%" ry="44%">
            <Stop offset="0%" stopColor="#FF2E93" stopOpacity={pinkStrong * 0.5} />
            <Stop offset="100%" stopColor="#FF2E93" stopOpacity={0} />
          </RadialGradient>
          <RadialGradient id={`${uid}SkyBot`} cx="86%" cy="78%" rx="72%" ry="52%">
            <Stop offset="0%" stopColor="#7DD3FC" stopOpacity={skyStrong * 0.68} />
            <Stop offset="100%" stopColor="#BAE6FD" stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Rect x="0" y="0" width="390" height="844" fill={`url(#${uid}SkyTop)`} />
        <Rect x="0" y="0" width="390" height="844" fill={`url(#${uid}PinkTop)`} />
        <Rect x="0" y="0" width="390" height="844" fill={`url(#${uid}SkyBot)`} />
        <Rect x="0" y="0" width="390" height="844" fill={`url(#${uid}PinkBot)`} />
        <Circle
          cx="364"
          cy="96"
          r="66"
          fill="#FFFFFF"
          fillOpacity={isDark ? 0.03 : 0.28}
          stroke="#FF2E93"
          strokeOpacity={0.14}
          strokeWidth={1.2}
        />
        <Circle
          cx="22"
          cy="186"
          r="52"
          fill="#FFFFFF"
          fillOpacity={isDark ? 0.03 : 0.3}
          stroke="#38BDF8"
          strokeOpacity={0.18}
          strokeWidth={1.2}
        />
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
  wrapFull: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    overflow: 'hidden',
  },
  bokehOrb: {
    position: 'absolute',
    borderWidth: 1.2,
  },
});
