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
import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';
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

const INK = '#0F172A';
const SKY = '#38BDF8';
const SKY_SHADE = '#0EA5E9';
const PINK = '#FF2E93';
const BODY_FILL = '#FFFFFF';
const BODY_TINT = '#F0F9FF';

function SloVectorCharacter({
  mood,
  isBlinking,
  sizePx,
}: {
  mood: SloMood;
  isBlinking: boolean;
  sizePx: number;
}) {
  const showSparkles = mood === 'celebrate';

  return (
    <Svg
      width={sizePx}
      height={sizePx}
      viewBox="0 0 160 164"
      fill="none"
      accessibilityLabel={`Slo mascot (${mood})`}
    >
      {/* Celebrate minimal geometric sparks */}
      {showSparkles ? (
        <G>
          <Circle cx={22} cy={36} r={4.5} fill={PINK} />
          <Circle cx={140} cy={42} r={4} fill={SKY} />
          <Path
            d="M134 22 L134 30 M130 26 L138 26"
            stroke={PINK}
            strokeWidth={3.2}
            strokeLinecap="round"
          />
          <Path
            d="M28 54 L28 60 M25 57 L31 57"
            stroke={SKY}
            strokeWidth={3}
            strokeLinecap="round"
          />
        </G>
      ) : null}

      {/* Tiny stubby feet */}
      <Ellipse
        cx={61}
        cy={146}
        rx={11}
        ry={7.5}
        fill={BODY_FILL}
        stroke={INK}
        strokeWidth={4.2}
      />
      <Ellipse
        cx={99}
        cy={146}
        rx={11}
        ry={7.5}
        fill={BODY_FILL}
        stroke={INK}
        strokeWidth={4.2}
      />

      {/* Left waving nub arm */}
      <Path
        d="M34 98 C20 93, 15 81, 22 74 C28 69, 36 75, 36 85"
        fill={BODY_FILL}
        stroke={INK}
        strokeWidth={4.2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Right resting nub arm */}
      <Path
        d="M126 100 C138 103, 141 114, 134 119 C128 123, 122 117, 123 108"
        fill={BODY_FILL}
        stroke={INK}
        strokeWidth={4.2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Small soft round ears (left ear visible, right ear peeks under beanie) */}
      <Circle
        cx={46}
        cy={52}
        r={12.5}
        fill={BODY_FILL}
        stroke={INK}
        strokeWidth={4.2}
      />
      <Circle cx={46} cy={53} r={5.2} fill={PINK} opacity={0.45} />
      <Circle
        cx={114}
        cy={52}
        r={12.5}
        fill={BODY_FILL}
        stroke={INK}
        strokeWidth={4.2}
      />

      {/* Main iconic mochi-bean body (Sumikko / Miffy / LINE Friends proportions) */}
      <Path
        d="M80 42 C115 42, 132 64, 132 96 C132 128, 113 146, 80 146 C47 146, 28 128, 28 96 C28 64, 45 42, 80 42 Z"
        fill={BODY_FILL}
      />
      {/* Subtle cool-sky lower belly tint (flat, zero AI gradient) */}
      <Path
        d="M35 112 C44 134, 60 144, 80 144 C100 144, 116 134, 125 112 C113 124, 98 130, 80 130 C62 130, 47 124, 35 112 Z"
        fill={BODY_TINT}
      />
      {/* Crisp uniform outer ink line */}
      <Path
        d="M80 42 C115 42, 132 64, 132 96 C132 128, 113 146, 80 146 C47 146, 28 128, 28 96 C28 64, 45 42, 80 42 Z"
        fill="none"
        stroke={INK}
        strokeWidth={4.2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Signature Sky-Blue Beanie + Hot-Pink Pom-Pom (tilted for lively charm) */}
      <G transform="rotate(10 84 44)">
        {/* Hot-pink pom-pom */}
        <Circle
          cx={84}
          cy={18}
          r={9}
          fill={PINK}
          stroke={INK}
          strokeWidth={4}
        />
        {/* Sky-blue beanie dome */}
        <Path
          d="M52 46 C53 27, 67 21, 84 21 C101 21, 115 27, 116 46 Z"
          fill={SKY}
          stroke={INK}
          strokeWidth={4.2}
          strokeLinejoin="round"
        />
        {/* Beanie folded cuff */}
        <Rect
          x={48}
          y={41}
          width={72}
          height={14}
          rx={7}
          fill={SKY}
          stroke={INK}
          strokeWidth={4.2}
        />
        {/* Subtle cuff shadow line + minimal stitch ticks */}
        <Path
          d="M64 43 L64 53 M84 43 L84 53 M104 43 L104 53"
          stroke={SKY_SHADE}
          strokeWidth={2.6}
          strokeLinecap="round"
        />
      </G>

      {/* Soft hot-pink minimal pill cheeks */}
      <Ellipse cx={46} cy={97} rx={7} ry={3.8} fill={PINK} opacity={0.32} />
      <Ellipse cx={114} cy={97} rx={7} ry={3.8} fill={PINK} opacity={0.32} />

      {/* EYES: crisp minimal dots (zero anime sparkles), live blinking & moods */}
      {isBlinking ? (
        <G>
          <Path
            d="M55 88 L67 88"
            stroke={INK}
            strokeWidth={4.2}
            strokeLinecap="round"
          />
          <Path
            d="M93 88 L105 88"
            stroke={INK}
            strokeWidth={4.2}
            strokeLinecap="round"
          />
        </G>
      ) : mood === 'celebrate' || mood === 'happy' ? (
        <G>
          <Path
            d="M55 90 Q61 81 67 90"
            stroke={INK}
            strokeWidth={4.2}
            strokeLinecap="round"
            fill="none"
          />
          <Path
            d="M93 90 Q99 81 105 90"
            stroke={INK}
            strokeWidth={4.2}
            strokeLinecap="round"
            fill="none"
          />
        </G>
      ) : mood === 'encourage' ? (
        <G>
          <Path
            d="M56 84 L65 88 L56 92"
            stroke={INK}
            strokeWidth={4}
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
          <Circle cx={99} cy={88} r={4.8} fill={INK} />
        </G>
      ) : (
        <G>
          <Circle cx={61} cy={88} r={4.8} fill={INK} />
          <Circle cx={99} cy={88} r={4.8} fill={INK} />
          {mood === 'curious' ? (
            <Path
              d="M93 77 Q99 73 105 76"
              stroke={INK}
              strokeWidth={3.2}
              strokeLinecap="round"
              fill="none"
            />
          ) : null}
        </G>
      )}

      {/* MOUTH: high-placed between eyes (Miffy / LINE Friends charm) */}
      {mood === 'happy' || mood === 'celebrate' ? (
        <Path
          d="M73 93 Q80 105 87 93 Z"
          fill={PINK}
          stroke={INK}
          strokeWidth={3.6}
          strokeLinejoin="round"
        />
      ) : mood === 'curious' ? (
        <Circle
          cx={80}
          cy={97}
          r={4}
          fill={PINK}
          fillOpacity={0.35}
          stroke={INK}
          strokeWidth={3.4}
        />
      ) : (
        <Path
          d="M74 94 Q80 100 86 94"
          stroke={INK}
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

  // Natural organic eye blink every 3.0–4.8 seconds
  useEffect(() => {
    let blinkTimeout: ReturnType<typeof setTimeout> | null = null;
    let closeTimeout: ReturnType<typeof setTimeout> | null = null;
    let active = true;

    const scheduleBlink = () => {
      const delay = 2800 + Math.floor(Math.random() * 2000);
      blinkTimeout = setTimeout(() => {
        if (!active) return;
        setIsBlinking(true);
        closeTimeout = setTimeout(() => {
          if (!active) return;
          setIsBlinking(false);
          scheduleBlink();
        }, 135);
      }, delay);
    };

    scheduleBlink();
    return () => {
      active = false;
      if (blinkTimeout) clearTimeout(blinkTimeout);
      if (closeTimeout) clearTimeout(closeTimeout);
    };
  }, []);

  // Gentle idle breathing & float (pauses for prefers-reduced-motion)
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

    const cycleMs = mood === 'celebrate' ? 1500 : mood === 'happy' ? 2200 : 2900;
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
      Animated.parallel([
        Animated.timing(tapScaleX, {
          toValue: 1.09,
          duration: 80,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(tapScaleY, {
          toValue: 0.91,
          duration: 80,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(tapY, {
          toValue: 3,
          duration: 80,
          useNativeDriver: true,
        }),
      ]),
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
        ? ['-5deg', '-1.5deg']
        : activeMood === 'celebrate'
        ? ['-3deg', '3.5deg']
        : ['-1.2deg', '1.6deg'],
  });
  const idleBreatheY = idleAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.022],
  });
  const shadowScale = idleAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 0.85],
  });
  const shadowOpacity = idleAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.14, 0.07],
  });

  const handlePress = () => {
    playTapPop();
    triggerHaptic('light');
    triggerPlayfulHop();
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
            <SloVectorCharacter
              mood={activeMood}
              isBlinking={isBlinking}
              sizePx={52}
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

  const vectorSize = isMedium ? 124 : 176;
  const shadowWidth = isMedium ? 64 : 88;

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
            { scaleY: idleBreatheY },
          ],
        }}
      >
        <SloVectorCharacter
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
    height: 9,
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
  compactBubble: {
    flex: 1,
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 11,
  },
});
