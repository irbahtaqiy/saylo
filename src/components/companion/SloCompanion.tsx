import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
  type ViewStyle,
} from 'react-native';
import Svg, { Circle, G, Path, Rect } from 'react-native-svg';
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

const SKY_MAIN = '#0EA5E9';
const SKY_LIGHT = '#38BDF8';
const SKY_DEEP = '#0284C7';
const PINK_POP = '#FF2E93';
const FACE_WHITE = '#FFFFFF';
const VISOR_DARK = '#0B1726';

/**
 * Slo — Sleek lineless geometric "Sound-Spirit" mascot.
 * Designed as a living rounded speech-bubble with crisp expressive pill eyes
 * and a signature Hot-Pink floating sound spark. Zero outlines, zero AI clutter.
 */
function SloSoundSpirit({
  mood,
  isBlinking,
  sizePx,
}: {
  mood: SloMood;
  isBlinking: boolean;
  sizePx: number;
}) {
  const showWaveBars = mood === 'happy' || mood === 'celebrate';

  return (
    <Svg
      width={sizePx}
      height={sizePx}
      viewBox="0 0 140 136"
      fill="none"
      accessibilityLabel={`Slo mascot (${mood})`}
    >
      {/* Signature Hot-Pink floating sound-spark (mirrors the Saylo. dot) */}
      <Circle cx={116} cy={22} r={10.5} fill={PINK_POP} />
      <Circle cx={113} cy={19} r={3} fill="#FF85C0" opacity={0.7} />

      {/* Subtle floating mini sound-wave bars on happy / celebrate */}
      {showWaveBars ? (
        <G>
          <Rect x={8} y={54} width={5.5} height={18} rx={2.75} fill={SKY_LIGHT} />
          <Rect x={16} y={47} width={5.5} height={32} rx={2.75} fill={PINK_POP} />
          <Rect x={125} y={52} width={5.5} height={22} rx={2.75} fill={SKY_LIGHT} />
        </G>
      ) : null}

      {/* Speech-bubble tail (bottom-left) */}
      <Path
        d="M36 98 L24 122 C22 126 26 129 30 127 L58 112 Z"
        fill={SKY_DEEP}
      />

      {/* Main sleek squircle speech-bubble body */}
      <Rect x={24} y={24} width={92} height={86} rx={36} fill={SKY_MAIN} />

      {/* Crisp geometric top sheen arc (pure flat highlight, zero blur) */}
      <Path
        d="M44 33 C56 29 84 29 96 33"
        stroke={SKY_LIGHT}
        strokeWidth={5}
        strokeLinecap="round"
        opacity={0.85}
      />

      {/* Inner midnight visor screen — makes the white pill eyes razor-sharp */}
      <Rect x={36} y={42} width={68} height={48} rx={22} fill={VISOR_DARK} />

      {/* Expressive pill eyes (WALL-E EVE / Discord Clyde / FaceID precision) */}
      {isBlinking ? (
        <G>
          <Rect x={48} y={63} width={14} height={4.5} rx={2.25} fill={FACE_WHITE} />
          <Rect x={78} y={63} width={14} height={4.5} rx={2.25} fill={FACE_WHITE} />
        </G>
      ) : mood === 'celebrate' || mood === 'happy' ? (
        <G>
          <Path
            d="M48 66 C51 57 59 57 62 66"
            stroke={FACE_WHITE}
            strokeWidth={5.2}
            strokeLinecap="round"
            fill="none"
          />
          <Path
            d="M78 66 C81 57 89 57 92 66"
            stroke={FACE_WHITE}
            strokeWidth={5.2}
            strokeLinecap="round"
            fill="none"
          />
        </G>
      ) : mood === 'encourage' ? (
        <G>
          <Path
            d="M49 60 L59 64.5 L49 69"
            stroke={FACE_WHITE}
            strokeWidth={4.8}
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
          <Rect x={80} y={55} width={11} height={19} rx={5.5} fill={FACE_WHITE} />
        </G>
      ) : mood === 'curious' ? (
        <G>
          <Rect x={50} y={57} width={10} height={15} rx={5} fill={FACE_WHITE} />
          <Rect x={79} y={52} width={12} height={22} rx={6} fill={FACE_WHITE} />
        </G>
      ) : (
        <G>
          <Rect x={50} y={55} width={11} height={19} rx={5.5} fill={FACE_WHITE} />
          <Rect x={79} y={55} width={11} height={19} rx={5.5} fill={FACE_WHITE} />
        </G>
      )}

      {/* Minimalist sound-wave smile / Hot-Pink micro accent inside visor */}
      {mood === 'happy' || mood === 'celebrate' ? (
        <Path
          d="M62 76 Q70 83 78 76"
          stroke={PINK_POP}
          strokeWidth={4.2}
          strokeLinecap="round"
          fill="none"
        />
      ) : mood === 'curious' ? (
        <Circle cx={70} cy={78} r={3.5} fill={PINK_POP} />
      ) : (
        <Path
          d="M64 77 Q70 81 76 77"
          stroke={SKY_LIGHT}
          strokeWidth={3.8}
          strokeLinecap="round"
          fill="none"
        />
      )}
    </Svg>
  );
}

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
  const [isBlinking, setIsBlinking] = useState(false);
  const [tapHappy, setTapHappy] = useState(false);

  // Natural rhythmic eye blink
  useEffect(() => {
    let blinkTimeout: ReturnType<typeof setTimeout> | null = null;
    let closeTimeout: ReturnType<typeof setTimeout> | null = null;
    let active = true;

    const scheduleBlink = () => {
      const delay = 2600 + Math.floor(Math.random() * 2200);
      blinkTimeout = setTimeout(() => {
        if (!active) return;
        setIsBlinking(true);
        closeTimeout = setTimeout(() => {
          if (!active) return;
          setIsBlinking(false);
          scheduleBlink();
        }, 125);
      }, delay);
    };

    scheduleBlink();
    return () => {
      active = false;
      if (blinkTimeout) clearTimeout(blinkTimeout);
      if (closeTimeout) clearTimeout(closeTimeout);
    };
  }, []);

  // Subtle floating idle loop (respects reduced motion)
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

    const cycleMs = mood === 'celebrate' ? 1500 : 2700;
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

  const triggerBounce = () => {
    Animated.sequence([
      Animated.parallel([
        Animated.timing(tapScaleX, {
          toValue: 1.08,
          duration: 75,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(tapScaleY, {
          toValue: 0.92,
          duration: 75,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(tapY, {
          toValue: 2,
          duration: 75,
          useNativeDriver: true,
        }),
      ]),
      Animated.parallel([
        Animated.spring(tapScaleX, {
          toValue: 0.96,
          speed: 32,
          bounciness: 10,
          useNativeDriver: true,
        }),
        Animated.spring(tapScaleY, {
          toValue: 1.06,
          speed: 32,
          bounciness: 10,
          useNativeDriver: true,
        }),
        Animated.spring(tapY, {
          toValue: -7,
          speed: 28,
          bounciness: 12,
          useNativeDriver: true,
        }),
      ]),
      Animated.parallel([
        Animated.spring(tapScaleX, {
          toValue: 1,
          speed: 22,
          bounciness: 10,
          useNativeDriver: true,
        }),
        Animated.spring(tapScaleY, {
          toValue: 1,
          speed: 22,
          bounciness: 10,
          useNativeDriver: true,
        }),
        Animated.spring(tapY, {
          toValue: 0,
          speed: 22,
          bounciness: 10,
          useNativeDriver: true,
        }),
      ]),
    ]).start();
  };

  useEffect(() => {
    if (prevMoodRef.current !== mood) {
      prevMoodRef.current = mood;
      triggerBounce();
    }
  }, [mood]);

  const activeMood: SloMood = tapHappy ? 'happy' : mood;
  const isCompact = size === 'compact';
  const isMedium = size === 'medium';

  const floatDistance = isCompact ? -2 : activeMood === 'celebrate' ? -6 : -4;
  const idleTranslateY = idleAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, floatDistance],
  });
  const idleRotate = idleAnim.interpolate({
    inputRange: [0, 1],
    outputRange:
      activeMood === 'curious'
        ? ['-5deg', '-2deg']
        : activeMood === 'celebrate'
        ? ['-3deg', '3deg']
        : ['-1.5deg', '1.5deg'],
  });
  const shadowScale = idleAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 0.86],
  });
  const shadowOpacity = idleAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.16, 0.08],
  });

  const handlePress = () => {
    playTapPop();
    triggerHaptic('light');
    triggerBounce();
    setTapHappy(true);
    setTimeout(() => setTapHappy(false), 850);
    onPress?.();
  };

  if (isCompact) {
    return (
      <View style={styles.compactRow}>
        <Pressable
          onPress={handlePress}
          accessibilityRole="button"
          accessibilityLabel={`Slo mascot (${activeMood})`}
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
            <SloSoundSpirit
              mood={activeMood}
              isBlinking={isBlinking}
              sizePx={46}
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

  const vectorSize = isMedium ? 96 : 126;
  const shadowWidth = isMedium ? 54 : 72;

  return (
    <Pressable
      onPress={handlePress}
      accessibilityRole="button"
      accessibilityLabel={`Slo mascot (${activeMood})`}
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
          ],
        }}
      >
        <SloSoundSpirit
          mood={activeMood}
          isBlinking={isBlinking}
          sizePx={vectorSize}
        />
      </Animated.View>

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
    height: 7,
    borderRadius: 999,
    marginTop: -4,
  },
  compactRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  compactAvatar: {
    width: 56,
    height: 56,
    borderRadius: 18,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  compactBubble: {
    flex: 1,
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 11,
  },
});
