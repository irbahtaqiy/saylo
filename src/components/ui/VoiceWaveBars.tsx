import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';

interface VoiceWaveBarsProps {
  active?: boolean;
  skyColor?: string;
  pinkColor?: string;
  compact?: boolean;
}

const REST_HEIGHTS = [5, 10, 14, 9, 5];
const ACTIVE_PEAKS = [11, 16, 18, 15, 10];

/**
 * Saylo's signature 5-bar minimalist acoustic motif.
 * Pastel Sky outer bars + single Hot-Pink center pulse — calm when idle, fluid when speaking.
 */
export function VoiceWaveBars({
  active = false,
  skyColor = '#38BDF8',
  pinkColor = '#FF2E93',
  compact = false,
}: VoiceWaveBarsProps) {
  const scale = compact ? 0.78 : 1;
  const anims = useRef(REST_HEIGHTS.map((h) => new Animated.Value(h * scale))).current;

  useEffect(() => {
    if (!active) {
      anims.forEach((v, i) => {
        Animated.timing(v, {
          toValue: REST_HEIGHTS[i] * scale,
          duration: 180,
          easing: Easing.out(Easing.quad),
          useNativeDriver: false,
        }).start();
      });
      return;
    }

    const loops = anims.map((v, i) =>
      Animated.loop(
        Animated.sequence([
          Animated.timing(v, {
            toValue: ACTIVE_PEAKS[i] * scale,
            duration: 210 + i * 45,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: false,
          }),
          Animated.timing(v, {
            toValue: Math.max(4, REST_HEIGHTS[i] * 0.65) * scale,
            duration: 210 + i * 45,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: false,
          }),
        ])
      )
    );
    loops.forEach((l) => l.start());
    return () => loops.forEach((l) => l.stop());
  }, [active, anims, scale]);

  return (
    <View style={[styles.row, { gap: compact ? 2 : 2.5, height: compact ? 15 : 19 }]}>
      {anims.map((height, i) => (
        <Animated.View
          key={i}
          style={[
            styles.bar,
            {
              width: compact ? 2.2 : 2.5,
              height,
              backgroundColor: i === 2 ? pinkColor : skyColor,
              opacity: i === 2 ? 1 : i === 1 || i === 3 ? 0.88 : 0.62,
            },
          ]}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  bar: {
    borderRadius: 999,
  },
});
