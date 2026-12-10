import React from 'react';
import { Platform, StyleSheet, View, type ViewStyle } from 'react-native';
import type { SayloPalette } from '../../theme/tokens';

interface LiveWaveformProps {
  active: boolean;
  palette: SayloPalette;
  barCount?: number;
  height?: number;
  accentCenter?: boolean;
}

const RESTING_HEIGHTS = [0.35, 0.62, 0.45, 0.92, 0.55, 0.72, 0.38];
const BAR_DELAYS_MS = [0, 90, 170, 50, 140, 210, 80];

// GPU-composited acoustic equalizer strip inspired by Speak AI & ELSA Speak.
export function LiveWaveform({
  active,
  palette,
  barCount = 7,
  height = 18,
  accentCenter = true,
}: LiveWaveformProps) {
  const centerIdx = Math.floor(barCount / 2);

  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[styles.row, { height }]}
    >
      {Array.from({ length: barCount }).map((_, idx) => {
        const restScale = RESTING_HEIGHTS[idx % RESTING_HEIGHTS.length];
        const isCenter = accentCenter && idx === centerIdx;
        const barColor = active
          ? isCenter
            ? palette.accentPop
            : palette.primaryBright
          : isCenter
          ? palette.accentPop
          : palette.primaryInk;

        const webAnimStyle =
          Platform.OS === 'web' && active
            ? ({
                animation: `sloWave 620ms cubic-bezier(0.32, 0.72, 0, 1) ${BAR_DELAYS_MS[idx % BAR_DELAYS_MS.length]}ms infinite alternate`,
              } as unknown as ViewStyle)
            : null;

        return (
          <View
            key={idx}
            style={[
              styles.bar,
              {
                height,
                backgroundColor: barColor,
                opacity: active ? 1 : 0.72,
                transform: [{ scaleY: active ? 0.85 : restScale }],
              },
              webAnimStyle,
            ]}
          />
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2.5,
  },
  bar: {
    width: 3,
    borderRadius: 2,
  },
});
