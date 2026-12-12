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
  Circle,
  ClipPath,
  Defs,
  Ellipse,
  G,
  LinearGradient,
  Path,
  RadialGradient,
  Stop,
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

const EYE_INK = '#0F172A';
const PINK_POP = '#FF2E93';
const SKY_ACCENT = '#38BDF8';

// Refined Golden-Ratio lineless songbird silhouette with livelier upturned tail & poised chest
const BIRD_BODY_PATH =
  'M 86 27 C 118 27, 136 49, 134 78 C 132 110, 108 133, 76 133 C 50 133, 30 116, 17 95 C 14 90, 19 83, 26 85 C 39 88, 48 82, 51 69 C 55 44, 66 27, 86 27 Z';

/**
 * Slo — Elevated lineless geometric Sky-Bird mascot.
 * Keeps the pure Alfrey Davilla / Headspace lineless aesthetic with luminous
 * layered Sky-Blue shading, playful double Hot-Pink crest plume, sculptural
 * 2-feather wing, and warm expressive eyes. Zero black outlines, zero AI noise.
 */
function SloBirdVector({
  mood,
  isBlinking,
  sizePx,
  showHalo,
}: {
  mood: SloMood;
  isBlinking: boolean;
  sizePx: number;
  showHalo: boolean;
}) {
  const isSinging = mood === 'happy' || mood === 'celebrate';
  const uid = `slo_${sizePx}`;

  return (
    <Svg
      width={sizePx}
      height={sizePx}
      viewBox="0 0 166 154"
      fill="none"
      accessibilityLabel={`Slo the Sky-Bird mascot (${mood})`}
    >
      <Defs>
        <ClipPath id={`${uid}_clip`}>
          <Path d={BIRD_BODY_PATH} />
        </ClipPath>

        {/* Subtle luminous Sky-Blue dimensional depth (keeps flat-modern clarity) */}
        <LinearGradient id={`${uid}_bodyGrad`} x1="20%" y1="10%" x2="88%" y2="95%">
          <Stop offset="0%" stopColor="#60D4FF" />
          <Stop offset="55%" stopColor="#38BDF8" />
          <Stop offset="100%" stopColor="#0EA5E9" />
        </LinearGradient>

        {/* Sculpted deep-sky wing gradient */}
        <LinearGradient id={`${uid}_wingGrad`} x1="15%" y1="10%" x2="90%" y2="95%">
          <Stop offset="0%" stopColor="#0EA5E9" />
          <Stop offset="100%" stopColor="#0369A1" />
        </LinearGradient>

        {/* Radiant Hot-Pink beak & crest gradient */}
        <LinearGradient id={`${uid}_pinkGrad`} x1="0%" y1="0%" x2="100%" y2="100%">
          <Stop offset="0%" stopColor="#FF4DA6" />
          <Stop offset="100%" stopColor="#E11D74" />
        </LinearGradient>

        {/* Soft luminous Hot-Pink + Sky aura right behind Slo */}
        <RadialGradient id={`${uid}_aura`} cx="56%" cy="48%" rx="48%" ry="46%">
          <Stop offset="0%" stopColor="#FF2E93" stopOpacity={0.22} />
          <Stop offset="55%" stopColor="#38BDF8" stopOpacity={0.14} />
          <Stop offset="100%" stopColor="#FF2E93" stopOpacity={0} />
        </RadialGradient>
      </Defs>

      {showHalo ? <Circle cx={88} cy={76} r={70} fill={`url(#${uid}_aura)`} /> : null}

      {/* Sleek minimal perched feet */}
      <Path
        d="M 72 129 L 72 140 M 67 140 L 78 140"
        stroke="#0284C7"
        strokeWidth={4}
        strokeLinecap="round"
      />
      <Path
        d="M 91 129 L 91 140 M 86 140 L 97 140"
        stroke="#0284C7"
        strokeWidth={4}
        strokeLinecap="round"
      />

      {/* Playful Double Hot-Pink Crest Plume (iconic silhouette signature!) */}
      <Path
        d="M 74 30 C 70 14, 82 7, 92 15 C 88 21, 84 26, 82 31 Z"
        fill={`url(#${uid}_pinkGrad)`}
      />
      <Path
        d="M 86 30 C 87 19, 97 16, 102 22 C 98 25, 94 28, 91 31 Z"
        fill="#FF6DB5"
      />

      {/* Main luminous Sky-Blue lineless songbird body */}
      <Path d={BIRD_BODY_PATH} fill={`url(#${uid}_bodyGrad)`} />

      {/* Seamless Clipped Internal Layers */}
      <G clipPath={`url(#${uid}_clip)`}>
        {/* Luminous crown highlight arc */}
        <Ellipse cx={86} cy={32} rx={32} ry={11} fill="#BAE6FD" opacity={0.55} />

        {/* Sculpted cool-white swept chest & face mask */}
        <Path
          d="M 140 62 C 110 62, 91 83, 89 113 C 88 127, 98 140, 128 140 L 148 140 Z"
          fill="#F2F9FF"
        />

        {/* Subtle tail tip feather light accent */}
        <Path
          d="M 14 90 C 26 94, 38 92, 46 84 C 36 101, 24 108, 15 100 Z"
          fill="#7DD3FC"
          opacity={0.7}
        />

        {/* Layered 2-Feather Sculpted Wing */}
        <Path
          d="M 50 77 C 53 68, 66 68, 78 76 C 95 88, 96 112, 77 121 C 58 129, 41 115, 46 92 C 47 85, 49 80, 50 77 Z"
          fill={`url(#${uid}_wingGrad)`}
        />
        {/* Crisp layered feather arcs inside wing */}
        <Path
          d="M 57 86 C 68 90, 75 99, 73 110"
          stroke="#7DD3FC"
          strokeWidth={3.2}
          strokeLinecap="round"
          opacity={0.75}
        />
        <Path
          d="M 53 98 C 61 101, 66 107, 65 114"
          stroke="#38BDF8"
          strokeWidth={2.8}
          strokeLinecap="round"
          opacity={0.65}
        />
      </G>

      {/* Luminous Hot-Pink Beak + live voice waves when singing */}
      {isSinging ? (
        <G>
          <Path
            d="M 129 56 C 139 50, 148 52, 149 58 C 145 62, 136 64, 129 63 Z"
            fill={`url(#${uid}_pinkGrad)`}
          />
          <Path
            d="M 129 63 C 136 66, 144 69, 145 74 C 138 76, 131 73, 127 68 Z"
            fill="#BE185D"
          />
          {/* Floating Hot-Pink + Sky voice sound arcs */}
          <Path
            d="M 153 50 C 157 56, 157 65, 153 71"
            stroke={PINK_POP}
            strokeWidth={3.2}
            strokeLinecap="round"
          />
          <Path
            d="M 160 45 C 165 54, 165 67, 160 76"
            stroke={SKY_ACCENT}
            strokeWidth={2.8}
            strokeLinecap="round"
            opacity={0.85}
          />
        </G>
      ) : (
        <Path
          d="M 129 57 C 139 55, 148 59, 147 64 C 145 69, 136 71, 128 68 Z"
          fill={`url(#${uid}_pinkGrad)`}
        />
      )}

      {/* Glowing soft Hot-Pink cheek blush */}
      <Ellipse cx={98} cy={70} rx={6.2} ry={3.5} fill={PINK_POP} opacity={0.34} />

      {/* Warm Expressive Minimal 3/4 Eyes (charismatic curve, zero AI anime clutter) */}
      {isBlinking ? (
        <G>
          <Path
            d="M 92 57 Q 97 59 103 57"
            stroke={EYE_INK}
            strokeWidth={3.6}
            strokeLinecap="round"
          />
          <Path
            d="M 113 57 Q 117 59 121 57"
            stroke={EYE_INK}
            strokeWidth={3.4}
            strokeLinecap="round"
          />
        </G>
      ) : isSinging ? (
        <G>
          <Path
            d="M 92 60 Q 98 51 104 60"
            stroke={EYE_INK}
            strokeWidth={3.8}
            strokeLinecap="round"
            fill="none"
          />
          <Path
            d="M 113 60 Q 117 52 121 60"
            stroke={EYE_INK}
            strokeWidth={3.5}
            strokeLinecap="round"
            fill="none"
          />
        </G>
      ) : mood === 'encourage' ? (
        <G>
          <Path
            d="M 93 53 L 102 57 L 93 61"
            stroke={EYE_INK}
            strokeWidth={3.6}
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
          <Ellipse cx={117} cy={57} rx={3.5} ry={4.8} fill={EYE_INK} />
        </G>
      ) : (
        <G>
          <Ellipse cx={98} cy={57} rx={4.5} ry={5.5} fill={EYE_INK} />
          {/* Tiny warm glint dot for living gaze (minimal single dot, not anime sparkles) */}
          <Circle cx={99.6} cy={55.1} r={1.4} fill="#FFFFFF" />
          <Ellipse cx={117} cy={57} rx={3.5} ry={4.8} fill={EYE_INK} />
          <Circle cx={118.2} cy={55.2} r={1.1} fill="#FFFFFF" />
          {mood === 'curious' ? (
            <Path
              d="M 92 46 Q 98 42 104 45"
              stroke={EYE_INK}
              strokeWidth={2.9}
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
  const rippleScale = useRef(new Animated.Value(0.6)).current;
  const rippleOpacity = useRef(new Animated.Value(0)).current;
  const prevMoodRef = useRef<SloMood>(mood);
  const [isBlinking, setIsBlinking] = useState(false);
  const [tapHappy, setTapHappy] = useState(false);

  // Natural rhythmic eye blink
  useEffect(() => {
    let blinkTimeout: ReturnType<typeof setTimeout> | null = null;
    let closeTimeout: ReturnType<typeof setTimeout> | null = null;
    let active = true;

    const scheduleBlink = () => {
      const delay = 2700 + Math.floor(Math.random() * 2200);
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

  // Gentle floating idle animation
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

    const cycleMs = mood === 'celebrate' ? 1600 : 2900;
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
    rippleScale.setValue(0.55);
    rippleOpacity.setValue(0.5);

    Animated.parallel([
      Animated.timing(rippleScale, {
        toValue: 1.55,
        duration: 460,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(rippleOpacity, {
        toValue: 0,
        duration: 460,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),
      Animated.sequence([
        Animated.parallel([
          Animated.timing(tapScaleX, {
            toValue: 1.09,
            duration: 75,
            easing: Easing.out(Easing.quad),
            useNativeDriver: true,
          }),
          Animated.timing(tapScaleY, {
            toValue: 0.91,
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
            toValue: 0.94,
            speed: 32,
            bounciness: 11,
            useNativeDriver: true,
          }),
          Animated.spring(tapScaleY, {
            toValue: 1.08,
            speed: 32,
            bounciness: 11,
            useNativeDriver: true,
          }),
          Animated.spring(tapY, {
            toValue: -9,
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

  const floatDistance = isCompact ? -2 : activeMood === 'celebrate' ? -7 : -4.5;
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
        ? ['-3.5deg', '3.5deg']
        : ['-1.4deg', '1.6deg'],
  });
  const shadowScale = idleAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 0.84],
  });
  const shadowOpacity = idleAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.16, 0.07],
  });

  const handlePress = () => {
    playTapPop();
    triggerHaptic('light');
    triggerChirpHop();
    setTapHappy(true);
    setTimeout(() => setTapHappy(false), 950);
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
              showHalo={false}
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

  const vectorSize = isMedium ? 112 : 168;
  const shadowWidth = isMedium ? 58 : 82;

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
      <View style={styles.stageBox}>
        {/* Expanding Hot-Pink sound-ring ripple on tap */}
        <Animated.View
          pointerEvents="none"
          style={[
            styles.tapRippleRing,
            {
              width: vectorSize * 0.78,
              height: vectorSize * 0.78,
              borderRadius: vectorSize,
              borderColor: PINK_POP,
              opacity: rippleOpacity,
              transform: [{ scale: rippleScale }],
            },
          ]}
        />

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
            showHalo
          />
        </Animated.View>
      </View>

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
  stageBox: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  tapRippleRing: {
    position: 'absolute',
    borderWidth: 2.5,
  },
  groundShadow: {
    height: 7,
    borderRadius: 999,
    marginTop: -8,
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
