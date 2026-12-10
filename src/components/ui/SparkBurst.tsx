import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, View } from 'react-native';

interface SparkBurstProps {
  active: boolean;
  reducedMotion?: boolean;
}

const PARTICLES = [
  { angle: -150, dist: 58, color: '#D63694', size: 8 },
  { angle: -120, dist: 72, color: '#38BDF8', size: 10 },
  { angle: -90, dist: 64, color: '#FF6BB5', size: 7 },
  { angle: -60, dist: 74, color: '#0284C7', size: 9 },
  { angle: -30, dist: 58, color: '#D63694', size: 8 },
  { angle: 20, dist: 54, color: '#7DD3FC', size: 7 },
  { angle: 160, dist: 54, color: '#38BDF8', size: 7 },
];

export function SparkBurst({ active, reducedMotion = false }: SparkBurstProps) {
  const progress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!active || reducedMotion) return;
    progress.setValue(0);
    Animated.timing(progress, {
      toValue: 1,
      duration: 680,
      useNativeDriver: true,
    }).start();
  }, [active, reducedMotion, progress]);

  if (!active || reducedMotion) return null;

  return (
    <View pointerEvents="none" style={styles.anchor}>
      {PARTICLES.map((p, idx) => {
        const rad = (p.angle * Math.PI) / 180;
        const tx = progress.interpolate({
          inputRange: [0, 1],
          outputRange: [0, Math.cos(rad) * p.dist],
        });
        const ty = progress.interpolate({
          inputRange: [0, 1],
          outputRange: [0, Math.sin(rad) * p.dist],
        });
        const opacity = progress.interpolate({
          inputRange: [0, 0.2, 1],
          outputRange: [0, 1, 0],
        });
        const scale = progress.interpolate({
          inputRange: [0, 0.35, 1],
          outputRange: [0.3, 1.15, 0.4],
        });

        return (
          <Animated.View
            key={idx}
            style={[
              styles.dot,
              {
                width: p.size,
                height: p.size,
                borderRadius: p.size / 2,
                backgroundColor: p.color,
                opacity,
                transform: [{ translateX: tx }, { translateY: ty }, { scale }],
              },
            ]}
          />
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  anchor: {
    position: 'absolute',
    top: '45%',
    left: '50%',
    width: 1,
    height: 1,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 20,
  },
  dot: {
    position: 'absolute',
  },
});
