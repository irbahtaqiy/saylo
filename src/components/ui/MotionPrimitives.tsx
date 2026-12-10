import React, { useEffect, useRef } from 'react';
import {
  Animated,
  Easing,
  Platform,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

interface MotionRevealProps {
  children: React.ReactNode;
  delayMs?: number;
  distance?: number;
  durationMs?: number;
  style?: StyleProp<ViewStyle>;
}

// GPU-composited reveal on Web (CSS @keyframes sloReveal) and native-driver Animated on iOS/Android.
// Starts from scale(0.98) (never scale 0), fast ease-out, never blocks pointer events.
export function MotionReveal({
  children,
  delayMs = 0,
  distance = 6,
  durationMs = 190,
  style,
}: MotionRevealProps) {
  const anim = useRef(new Animated.Value(Platform.OS === 'web' ? 1 : 0)).current;

  useEffect(() => {
    if (Platform.OS === 'web') return;
    const timer = setTimeout(() => {
      Animated.timing(anim, {
        toValue: 1,
        duration: durationMs,
        easing: Easing.bezier(0.23, 1, 0.32, 1),
        useNativeDriver: true,
      }).start();
    }, delayMs);

    return () => clearTimeout(timer);
  }, [anim, delayMs, durationMs]);

  if (Platform.OS === 'web') {
    return (
      <View
        style={[
          {
            animation: `sloReveal ${durationMs}ms cubic-bezier(0.23, 1, 0.32, 1) ${delayMs}ms both`,
          } as unknown as ViewStyle,
          style,
        ]}
      >
        {children}
      </View>
    );
  }

  const translateY = anim.interpolate({
    inputRange: [0, 1],
    outputRange: [distance, 0],
  });

  const scale = anim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.98, 1],
  });

  return (
    <Animated.View
      style={[
        {
          opacity: anim,
          transform: [{ translateY }, { scale }],
        },
        style,
      ]}
    >
      {children}
    </Animated.View>
  );
}
