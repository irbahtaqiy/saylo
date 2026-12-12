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
import Svg, { Circle, Ellipse, G, Path } from 'react-native-svg';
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

// Pure solid opaque brand palette — ZERO url(#) SVG references so Slo can NEVER turn transparent across routes!
const SKY_MAIN = '#38BDF8';
const SKY_LIGHT = '#7DD3FC';
const SKY_WING = '#0284C7';
const BELLY_CREAM = '#F4FAFF';
const PINK_MAIN = '#FF2E93';
const PINK_SOFT = '#FF6DB5';
const PINK_DEEP = '#DB1C76';
const OBSIDIAN = '#0B1220';

/**
 * Slo — 100% Solid-Opaque Lineless Geometric Sky-Bird Mascot.
 * Built purely from smooth Golden-Ratio Bezier shapes with solid hex fills
 * (no <ClipPath> or <LinearGradient> IDs that can collide in hidden router stacks).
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

  return (
    <Svg
      width={sizePx}
      height={sizePx}
      viewBox="0 0 166 154"
      fill="none"
      accessibilityLabel={`Slo the Sky-Bird mascot (${mood})`}
    >
      {/* Sleek Obsidian perched feet — ties seamlessly to Saylo typography & CTA ink */}
      <Path
        d="M 72 128 L 72 140 M 67 140 L 78 140"
        stroke={OBSIDIAN}
        strokeWidth={3.8}
        strokeLinecap="round"
      />
      <Path
        d="M 91 128 L 91 140 M 86 140 L 97 140"
        stroke={OBSIDIAN}
        strokeWidth={3.8}
        strokeLinecap="round"
      />

      {/* Playful Double Hot-Pink Crest Plume */}
      <Path
        d="M 74 30 C 70 13, 83 6, 93 15 C 89 21, 85 26, 82 31 Z"
        fill={PINK_MAIN}
      />
      <Path
        d="M 86 30 C 88 18, 98 15, 103 22 C 99 25, 95 28, 91 31 Z"
        fill={PINK_SOFT}
      />

      {/* Main Solid Opaque Sky-Blue Songbird Silhouette */}
      <Path
        d="M 86 27 C 118 27, 136 49, 134 78 C 132 110, 108 133, 76 133 C 50 133, 30 116, 17 95 C 14 90, 19 83, 26 85 C 39 88, 48 82, 51 69 C 55 44, 66 27, 86 27 Z"
        fill={SKY_MAIN}
      />

      {/* Clean Luminous Crown Highlight Arc (fitted cleanly inside crown) */}
      <Path
        d="M 67 36 C 78 30, 96 30, 107 37"
        stroke={SKY_LIGHT}
        strokeWidth={6}
        strokeLinecap="round"
      />

      {/* Hand-Fitted Pure Ice-White Sculpted Chest & Belly (strictly inside body curve — zero clipPath!) */}
      <Path
        d="M 131 68 C 107 68, 92 85, 90 110 C 89 121, 94 126, 100 126 C 117 120, 130 101, 132 78 C 132 74, 132 71, 131 68 Z"
        fill={BELLY_CREAM}
      />

      {/* Sculpted Deep-Sky Folded Wing with Layered Feather Highlight */}
      <Path
        d="M 49 78 C 52 69, 65 69, 77 77 C 94 89, 95 112, 76 121 C 58 128, 42 115, 46 93 C 47 86, 48 81, 49 78 Z"
        fill={SKY_WING}
      />
      <Path
        d="M 56 87 C 67 91, 74 100, 72 110"
        stroke={SKY_LIGHT}
        strokeWidth={3.2}
        strokeLinecap="round"
      />
      <Path
        d="M 52 99 C 60 102, 65 107, 64 114"
        stroke={SKY_MAIN}
        strokeWidth={2.8}
        strokeLinecap="round"
      />

      {/* Signature Electric Hot-Pink Beak + Singing Voice Arcs */}
      {isSinging ? (
        <G>
          <Path
            d="M 129 56 C 139 50, 148 52, 149 58 C 145 62, 136 64, 129 63 Z"
            fill={PINK_MAIN}
          />
          <Path
            d="M 129 63 C 136 66, 144 69, 145 74 C 138 76, 131 73, 127 68 Z"
            fill={PINK_DEEP}
          />
          <Path
            d="M 153 50 C 157 56, 157 65, 153 71"
            stroke={PINK_MAIN}
            strokeWidth={3.2}
            strokeLinecap="round"
          />
          <Path
            d="M 160 45 C 165 54, 165 67, 160 76"
            stroke={SKY_MAIN}
            strokeWidth={2.8}
            strokeLinecap="round"
          />
        </G>
      ) : (
        <Path
          d="M 129 57 C 139 55, 148 59, 147 64 C 145 69, 136 71, 128 68 Z"
          fill={PINK_MAIN}
        />
      )}

      {/* Soft Rosy Hot-Pink Cheek Blush */}
      <Ellipse cx={98} cy={70} rx={6.2} ry={3.4} fill={PINK_SOFT} opacity={0.45} />

      {/* Warm Expressive Minimal 3/4 Eyes */}
      {isBlinking ? (
        <G>
          <Path
            d="M 92 57 Q 97 59 103 57"
            stroke={OBSIDIAN}
            strokeWidth={3.6}
            strokeLinecap="round"
          />
          <Path
            d="M 113 57 Q 117 59 121 57"
            stroke={OBSIDIAN}
            strokeWidth={3.4}
            strokeLinecap="round"
          />
        </G>
      ) : isSinging ? (
        <G>
          <Path
            d="M 92 60 Q 98 51 104 60"
            stroke={OBSIDIAN}
            strokeWidth={3.8}
            strokeLinecap="round"
            fill="none"
          />
          <Path
            d="M 113 60 Q 117 52 121 60"
            stroke={OBSIDIAN}
            strokeWidth={3.5}
            strokeLinecap="round"
            fill="none"
          />
        </G>
      ) : mood === 'encourage' ? (
        <G>
          <Path
            d="M 93 53 L 102 57 L 93 61"
            stroke={OBSIDIAN}
            strokeWidth={3.6}
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
          <Ellipse cx={117} cy={57} rx={3.5} ry={4.8} fill={OBSIDIAN} />
          <Circle cx={118.2} cy={55.2} r={1.1} fill="#FFFFFF" />
        </G>
      ) : (
        <G>
          <Ellipse cx={98} cy={57} rx={4.5} ry={5.5} fill={OBSIDIAN} />
          <Circle cx={99.6} cy={55.1} r={1.4} fill="#FFFFFF" />
          <Ellipse cx={117} cy={57} rx={3.5} ry={4.8} fill={OBSIDIAN} />
          <Circle cx={118.2} cy={55.2} r={1.1} fill="#FFFFFF" />
          {mood === 'curious' ? (
            <Path
              d="M 92 46 Q 98 42 104 45"
              stroke={OBSIDIAN}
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

  // Rhythmic natural blink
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

  // Gentle floating idle motion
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
    rippleOpacity.setValue(0.55);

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
    outputRange: [0.14, 0.06],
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

  const vectorSize = isMedium ? 108 : 162;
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
      <View style={styles.stageBox}>
        <Animated.View
          pointerEvents="none"
          style={[
            styles.tapRippleRing,
            {
              width: vectorSize * 0.78,
              height: vectorSize * 0.78,
              borderRadius: vectorSize,
              borderColor: PINK_MAIN,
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
          />
        </Animated.View>
      </View>

      <Animated.View
        pointerEvents="none"
        style={[
          styles.groundShadow,
          {
            width: shadowWidth,
            backgroundColor: palette.ink,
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
