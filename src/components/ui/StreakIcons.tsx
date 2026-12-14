import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

/**
 * 100% solid opaque sculpted Saylo Flame (ZERO url(#) SVG references).
 * Hot-Pink triple-layered flame when lit; crystalline Pastel Sky spark when waiting.
 */
export function FlameIcon({
  size = 20,
  lit = true,
  color,
}: {
  size?: number;
  lit?: boolean;
  color?: string;
}) {
  const outer = color ?? (lit ? '#FF2E93' : '#38BDF8');
  const mid = lit ? '#FF75BA' : '#7DD3FC';
  const core = lit ? '#FFF0F7' : '#EBF7FF';

  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      {/* Outer flame silhouette */}
      <Path
        d="M12.4 2.2C12.4 2.2 18.4 6.3 18.4 12.6C18.4 16.9 15.6 20.6 11.9 20.6C8.2 20.6 5.6 17.4 5.6 13.4C5.6 10.6 7.2 8.1 9.1 6.5C8.9 8.2 9.5 9.3 10.4 9.7C9.9 7.1 10.8 4.2 12.4 2.2Z"
        fill={outer}
      />
      {/* Mid radiant layer */}
      <Path
        d="M12.2 8.8C12.2 8.8 15.9 11.4 15.9 14.9C15.9 17.6 14.1 19.6 11.9 19.6C9.7 19.6 8.1 17.7 8.1 15.3C8.1 12.9 10.1 10.7 12.2 8.8Z"
        fill={mid}
      />
      {/* Luminous inner core */}
      <Path
        d="M12 13.3C12 13.3 13.9 14.7 13.9 16.6C13.9 17.9 13 18.9 11.9 18.9C10.8 18.9 10 17.9 10 16.7C10 15.4 10.9 14.2 12 13.3Z"
        fill={core}
      />
    </Svg>
  );
}

/**
 * Animated breathing flame inside an Apple-Fitness-style daily goal progress ring.
 */
export function StreakGoalRing({
  size = 96,
  progressPct,
  lit,
  trackColor,
  ringColor,
}: {
  size?: number;
  progressPct: number;
  lit: boolean;
  trackColor: string;
  ringColor: string;
}) {
  const pulse = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: lit ? 1.08 : 1.04,
          duration: lit ? 950 : 1400,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 1,
          duration: lit ? 950 : 1400,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [lit, pulse]);

  const strokeWidth = 6;
  const r = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * r;
  const clamped = Math.max(lit ? 14 : 6, Math.min(100, progressPct));
  const dashOffset = circumference * (1 - clamped / 100);

  return (
    <View style={[styles.ringWrap, { width: size, height: size }]}>
      <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} fill="none">
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={trackColor}
          strokeWidth={strokeWidth}
        />
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={ringColor}
          strokeWidth={strokeWidth}
          strokeDasharray={`${circumference} ${circumference}`}
          strokeDashoffset={dashOffset}
          strokeLinecap="round"
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </Svg>

      <Animated.View
        style={[
          styles.flameCenter,
          { transform: [{ scale: pulse }] },
        ]}
      >
        <FlameIcon size={Math.round(size * 0.5)} lit={lit} />
      </Animated.View>
    </View>
  );
}

export function ShieldFreezeIcon({
  size = 20,
  color = '#0EA5E9',
  filled = true,
}: {
  size?: number;
  color?: string;
  filled?: boolean;
}) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M12 2.8L4.5 6V11.8C4.5 16.5 7.7 20.4 12 21.6C16.3 20.4 19.5 16.5 19.5 11.8V6L12 2.8Z"
        fill={color}
        fillOpacity={filled ? 0.2 : 0.05}
        stroke={color}
        strokeWidth={2}
        strokeLinejoin="round"
      />
      <Path
        d="M12 7.5V16.5M8.2 10L15.8 14M15.8 10L8.2 14"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
        opacity={filled ? 1 : 0.45}
      />
    </Svg>
  );
}

const styles = StyleSheet.create({
  ringWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  flameCenter: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
