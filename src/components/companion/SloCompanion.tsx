import React, { useEffect, useRef } from 'react';
import {
  Animated,
  Easing,
  Image,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
  type ViewStyle,
} from 'react-native';
import { triggerHaptic } from '../../services/haptics';
import { playTapPop } from '../../services/sound';
import type { SayloPalette } from '../../theme/tokens';
import type { SrsCard } from '../../types/saylo';

export type SloMood = 'calm' | 'happy' | 'curious' | 'encourage' | 'celebrate';

interface SloCompanionProps {
  cards?: SrsCard[];
  palette: SayloPalette;
  mood?: SloMood;
  size?: 'hero' | 'medium' | 'compact';
  showOrbit?: boolean;
  message?: string;
  onPress?: () => void;
}

const SLO_FOX_ASSET = require('../../../assets/mascot/slo-fox.png');

export function SloCompanion({
  palette,
  mood = 'calm',
  size = 'hero',
  message,
  onPress,
}: SloCompanionProps) {
  const idleAnim = useRef(new Animated.Value(0)).current;
  const tapY = useRef(new Animated.Value(0)).current;
  const tapScaleX = useRef(new Animated.Value(1)).current;
  const tapScaleY = useRef(new Animated.Value(1)).current;
  const prevMoodRef = useRef<SloMood>(mood);

  // Continuous gentle breathing + floating motion so Slo feels alive, never stiff
  useEffect(() => {
    const prefersReduced =
      Platform.OS === 'web' &&
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      idleAnim.setValue(0);
      return;
    }

    const cycleMs = mood === 'celebrate' ? 1400 : mood === 'happy' ? 2100 : 2800;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(idleAnim, {
          toValue: 1,
          duration: cycleMs / 2,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(idleAnim, {
          toValue: 0,
          duration: cycleMs / 2,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [idleAnim, mood]);

  const triggerPlayfulHop = () => {
    Animated.sequence([
      // Anticipation squash
      Animated.parallel([
        Animated.timing(tapScaleX, {
          toValue: 1.08,
          duration: 85,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(tapScaleY, {
          toValue: 0.92,
          duration: 85,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(tapY, {
          toValue: 3,
          duration: 85,
          useNativeDriver: true,
        }),
      ]),
      // Spring stretch hop
      Animated.parallel([
        Animated.spring(tapScaleX, {
          toValue: 0.95,
          speed: 30,
          bounciness: 10,
          useNativeDriver: true,
        }),
        Animated.spring(tapScaleY, {
          toValue: 1.07,
          speed: 30,
          bounciness: 10,
          useNativeDriver: true,
        }),
        Animated.spring(tapY, {
          toValue: -10,
          speed: 28,
          bounciness: 12,
          useNativeDriver: true,
        }),
      ]),
      // Soft landing settle
      Animated.parallel([
        Animated.spring(tapScaleX, {
          toValue: 1,
          speed: 20,
          bounciness: 11,
          useNativeDriver: true,
        }),
        Animated.spring(tapScaleY, {
          toValue: 1,
          speed: 20,
          bounciness: 11,
          useNativeDriver: true,
        }),
        Animated.spring(tapY, {
          toValue: 0,
          speed: 20,
          bounciness: 10,
          useNativeDriver: true,
        }),
      ]),
    ]).start();
  };

  useEffect(() => {
    if (prevMoodRef.current !== mood) {
      prevMoodRef.current = mood;
      triggerPlayfulHop();
    }
  }, [mood]);

  const isCompact = size === 'compact';
  const isMedium = size === 'medium';

  const floatDistance = isCompact ? -2 : mood === 'celebrate' ? -8 : -5;
  const idleTranslateY = idleAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, floatDistance],
  });
  const idleRotate = idleAnim.interpolate({
    inputRange: [0, 1],
    outputRange:
      mood === 'curious'
        ? ['-5deg', '-1deg']
        : mood === 'celebrate'
        ? ['-3deg', '4deg']
        : ['-1.5deg', '2deg'],
  });
  const idleBreatheY = idleAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.025],
  });
  const shadowScale = idleAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 0.84],
  });
  const shadowOpacity = idleAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.16, 0.08],
  });

  const handlePress = () => {
    playTapPop();
    triggerHaptic('light');
    triggerPlayfulHop();
    onPress?.();
  };

  if (isCompact) {
    return (
      <View style={styles.compactRow}>
        <Pressable
          onPress={handlePress}
          accessibilityRole="button"
          accessibilityLabel={`Slo the Arctic Fox mascot (${mood})`}
          style={Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null}
        >
          <Animated.View
            style={[
              styles.compactAvatar,
              {
                backgroundColor: palette.surfaceAlt,
                borderColor: palette.borderSubtle,
                transform: [
                  { translateY: idleTranslateY },
                  { scaleX: tapScaleX },
                  { scaleY: tapScaleY },
                  { rotate: idleRotate },
                ],
              },
            ]}
          >
            <Image
              source={SLO_FOX_ASSET}
              resizeMode="contain"
              accessibilityLabel={`Slo mascot (${mood})`}
              style={styles.compactImg}
            />
          </Animated.View>
        </Pressable>
        {message ? (
          <View
            style={[
              styles.compactBubble,
              {
                backgroundColor: palette.surface,
                borderColor: palette.borderSubtle,
              },
            ]}
          >
            <Text style={{ color: palette.ink, fontSize: 14, lineHeight: 20 }}>
              {message}
            </Text>
          </View>
        ) : null}
      </View>
    );
  }

  const imgSize = isMedium ? 128 : 186;
  const shadowWidth = isMedium ? 68 : 96;

  return (
    <Pressable
      onPress={handlePress}
      accessibilityRole="button"
      accessibilityLabel={`Slo the Arctic Fox mascot (${mood})`}
      style={({ pressed }) => [
        styles.centerWrap,
        { opacity: pressed ? 0.96 : 1 },
        Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
      ]}
    >
      <Animated.View
        style={{
          transform: [
            { translateY: idleTranslateY },
            { translateY: tapY },
            { rotate: idleRotate },
            { scaleX: tapScaleX },
            { scaleY: tapScaleY },
            { scaleY: idleBreatheY },
          ],
        }}
      >
        <Image
          source={SLO_FOX_ASSET}
          resizeMode="contain"
          accessibilityLabel={`Slo the Arctic Fox mascot (${mood})`}
          style={{ width: imgSize, height: imgSize }}
        />
      </Animated.View>

      {/* Soft dynamic ground shadow that shrinks as Slo floats up */}
      <Animated.View
        pointerEvents="none"
        style={[
          styles.groundShadow,
          {
            width: shadowWidth,
            backgroundColor: palette.primary,
            opacity: shadowOpacity,
            transform: [{ scaleX: shadowScale }],
          },
        ]}
      />

      {message ? (
        <Text
          style={{
            color: palette.inkMuted,
            fontSize: 13.5,
            fontWeight: '600',
            textAlign: 'center',
            marginTop: 8,
          }}
        >
          {message}
        </Text>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  centerWrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  groundShadow: {
    height: 10,
    borderRadius: 999,
    marginTop: -6,
  },
  compactRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  compactAvatar: {
    width: 60,
    height: 60,
    borderRadius: 18,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  compactImg: {
    width: 54,
    height: 54,
  },
  compactBubble: {
    flex: 1,
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 11,
  },
});
