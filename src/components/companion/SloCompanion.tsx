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
import Svg, {
  ClipPath,
  Defs,
  Ellipse,
  G,
  Path,
} from 'react-native-svg';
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

const SKY_BODY = '#38BDF8';
const SKY_WING = '#0284C7';
const SKY_SHEEN = '#7DD3FC';
const BELLY_ICE = '#EFF8FF';
const PINK_POP = '#FF2E93';
const PINK_DEEP = '#E11D74';
const EYE_INK = '#0F172A';

// Golden-ratio lineless songbird body silhouette (passes 16px squint test)
const BIRD_BODY_PATH =
  'M 86 28 C 117 28, 134 50, 132 78 C 130 110, 108 132, 76 132 C 51 132, 33 116, 20 97 C 17 92, 21 86, 27 87 C 40 89, 48 83, 51 71 C 55 46, 66 28, 86 28 Z';

/**
 * Slo — Lineless geometric minimalist Sky-Bird mascot.
 * Inspired by Alfrey Davilla / Headspace / Gentler Streak shape language:
 * pure smooth Golden-Ratio curves, zero black outlines, crisp Sky-Blue & White
 * layered geometry, and sharp Hot-Pink beak + crest spark.
 */
function SloBirdVector({
  mood,
  isBlinking,
  sizePx,
}: {
  mood: SloMood;
  isBlinking: boolean;
  sizePx: number;
}) {
  const isSinging = mood === 'happy' || mood === 'celebrate';
  const clipId = `sloBirdClip_${sizePx}`;

  return (
    <Svg
      width={sizePx}
      height={sizePx}
      viewBox="0 0 162 152"
      fill="none"
      accessibilityLabel={`Slo the Sky-Bird mascot (${mood})`}
    >
      <Defs>
        <ClipPath id={clipId}>
          <Path d={BIRD_BODY_PATH} />
        </ClipPath>
      </Defs>

      {/* Minimal perched feet ticks */}
      <Path
        d="M 73 128 L 73 139 M 69 139 L 79 139"
        stroke={SKY_WING}
        strokeWidth={3.8}
        strokeLinecap="round"
      />
      <Path
        d="M 91 128 L 91 139 M 87 139 L 97 139"
        stroke={SKY_WING}
        strokeWidth={3.8}
        strokeLinecap="round"
      />

      {/* Signature Hot-Pink playful crest feather on crown */}
      <Path
        d="M 77 31 C 74 16, 85 9, 93 17 C 90 22, 87 26, 85 31 Z"
        fill={PINK_POP}
      />

      {/* Main Sky-Blue lineless body */}
      <Path d={BIRD_BODY_PATH} fill={SKY_BODY} />

      {/* Clipped internal geometric layers (100% seamless lineless edges) */}
      <G clipPath={`url(#${clipId})`}>
        {/* Soft luminous crown sheen */}
        <Ellipse cx={88} cy={34} rx={30} ry={12} fill={SKY_SHEEN} opacity={0.65} />

        {/* Sculpted crisp ice-white swept cheek & belly crescent (clean edge on #FFFFFF canvas) */}
        <Path
          d="M 138 64 C 109 64, 92 84, 90 112 C 89 126, 98 138, 126 138 L 146 138 Z"
          fill={BELLY_ICE}
        />

        {/* Sculpted deep-sky folded wing */}
        <Path
          d="M 52 79 C 54 71, 65 71, 75 78 C 91 89, 93 111, 75 119 C 58 126, 44 114, 48 93 C 49 86, 51 82, 52 79 Z"
          fill={SKY_WING}
        />
        {/* Crisp inner wing feather edge */}
        <Path
          d="M 59 88 C 69 92, 75 101, 72 110"
          stroke={SKY_BODY}
          strokeWidth={3.2}
          strokeLinecap="round"
          opacity={0.75}
        />
      </G>

      {/* Signature Hot-Pink Beak (closed calm smile vs joyful singing open beak) */}
      {isSinging ? (
        <G>
          {/* Upper beak tilted up */}
          <Path
            d="M 127 57 C 136 52, 145 54, 146 59 C 142 62, 134 64, 127 64 Z"
            fill={PINK_POP}
          />
          {/* Lower beak tilted down */}
          <Path
            d="M 127 64 C 134 66, 141 69, 142 73 C 136 75, 129 73, 125 68 Z"
            fill={PINK_DEEP}
          />
          {/* Subtle minimal voice-arc ripples in front of beak */}
          <Path
            d="M 150 52 C 154 57, 154 64, 150 69"
            stroke={PINK_POP}
            strokeWidth={3}
            strokeLinecap="round"
          />
          <Path
            d="M 156 47 C 161 55, 161 66, 156 74"
            stroke={SKY_BODY}
            strokeWidth={2.6}
            strokeLinecap="round"
            opacity={0.75}
          />
        </G>
      ) : (
        <Path
          d="M 127 58 C 136 57, 144 61, 143 65 C 142 69, 134 71, 126 68 Z"
          fill={PINK_POP}
        />
      )}

      {/* Subtle soft Hot-Pink cheek blush */}
      <Ellipse cx={98} cy={70} rx={5.5} ry={3.1} fill={PINK_POP} opacity={0.28} />

      {/* 3/4 Expressive Minimal Eyes (balanced optical sweet spot, zero anime sparkles) */}
      {isBlinking ? (
        <G>
          <Path
            d="M 92 57 L 102 57"
            stroke={EYE_INK}
            strokeWidth={3.6}
            strokeLinecap="round"
          />
          <Path
            d="M 111 57 L 119 57"
            stroke={EYE_INK}
            strokeWidth={3.4}
            strokeLinecap="round"
          />
        </G>
      ) : isSinging ? (
        <G>
          <Path
            d="M 92 59 Q 97 51 102 59"
            stroke={EYE_INK}
            strokeWidth={3.6}
            strokeLinecap="round"
            fill="none"
          />
          <Path
            d="M 111 59 Q 115 52 119 59"
            stroke={EYE_INK}
            strokeWidth={3.4}
            strokeLinecap="round"
            fill="none"
          />
        </G>
      ) : mood === 'encourage' ? (
        <G>
          <Path
            d="M 93 53 L 101 57 L 93 61"
            stroke={EYE_INK}
            strokeWidth={3.5}
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
          <Ellipse cx={115} cy={57} rx={3.3} ry={4.6} fill={EYE_INK} />
        </G>
      ) : (
        <G>
          <Ellipse cx={97} cy={57} rx={4.2} ry={5.2} fill={EYE_INK} />
          <Ellipse cx={115} cy={57} rx={3.3} ry={4.6} fill={EYE_INK} />
          {mood === 'curious' ? (
            <Path
              d="M 91 47 Q 97 43 103 46"
              stroke={EYE_INK}
              strokeWidth={2.8}
              strokeLinecap="round"
              fill="none"
            />
          ) : null}
        </G>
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
      const delay = 2800 + Math.floor(Math.random() * 2200);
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

  // Subtle floating idle motion (respects reduced motion)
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

    const cycleMs = mood === 'celebrate' ? 1600 : 3000;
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

  const triggerChirpHop = () => {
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
          toValue: 0.95,
          speed: 32,
          bounciness: 10,
          useNativeDriver: true,
        }),
        Animated.spring(tapScaleY, {
          toValue: 1.07,
          speed: 32,
          bounciness: 10,
          useNativeDriver: true,
        }),
        Animated.spring(tapY, {
          toValue: -8,
          speed: 28,
          bounciness: 12,
          useNativeDriver: true,
        }),
      ]),
      Animated.parallel([
        Animated.spring(tapScaleX, {
          toValue: 1,
          speed: 20,
          bounciness: 10,
          useNativeDriver: true,
        }),
        Animated.spring(tapScaleY, {
          toValue: 1,
          speed: 20,
          bounciness: 10,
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
      triggerChirpHop();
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
        : ['-1.2deg', '1.4deg'],
  });
  const shadowScale = idleAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 0.85],
  });
  const shadowOpacity = idleAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.14, 0.06],
  });

  const handlePress = () => {
    playTapPop();
    triggerHaptic('light');
    triggerChirpHop();
    setTapHappy(true);
    setTimeout(() => setTapHappy(false), 900);
    onPress?.();
  };

  if (isCompact) {
    return (
      <View style={styles.compactRow}>
        <Pressable
          onPress={handlePress}
          accessibilityRole="button"
          accessibilityLabel={`Slo the Sky-Bird mascot (${activeMood})`}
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
            <SloBirdVector
              mood={activeMood}
              isBlinking={isBlinking}
              sizePx={48}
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

  const vectorSize = isMedium ? 104 : 156;
  const shadowWidth = isMedium ? 54 : 78;

  return (
    <Pressable
      onPress={handlePress}
      accessibilityRole="button"
      accessibilityLabel={`Slo the Sky-Bird mascot (${activeMood})`}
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
        <SloBirdVector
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
    marginTop: -6,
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
