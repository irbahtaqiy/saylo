import React, { useEffect, useId, useRef } from 'react';
import {
  Animated,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
  type ViewStyle,
} from 'react-native';
import Svg, {
  Circle,
  Defs,
  Ellipse,
  LinearGradient,
  Path,
  RadialGradient,
  Rect,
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

// Simple, unmistakable 3-element brand mascot:
// 1) Rounded sky-white speech-pebble silhouette ("Saylo" = Say + Sail)
// 2) Signature #D63694 Hot Pink spark-fin crest on top (instant recall at any size)
// 3) Minimal expressive pill eyes + warm smile adapting cleanly per mood
export function SloCompanion({
  palette,
  mood = 'calm',
  size = 'hero',
  message,
  onPress,
}: SloCompanionProps) {
  const uid = useId().replace(/:/g, '');
  const bodyGradId = `sloMinBody_${uid}`;
  const crestGradId = `sloMinCrest_${uid}`;
  const haloGradId = `sloMinHalo_${uid}`;

  const tapScale = useRef(new Animated.Value(1)).current;
  const prevMoodRef = useRef<SloMood>(mood);

  useEffect(() => {
    if (prevMoodRef.current !== mood) {
      prevMoodRef.current = mood;
      Animated.sequence([
        Animated.spring(tapScale, {
          toValue: 1.07,
          speed: 30,
          bounciness: 12,
          useNativeDriver: true,
        }),
        Animated.spring(tapScale, {
          toValue: 1,
          speed: 22,
          bounciness: 10,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [mood, tapScale]);

  const isCompact = size === 'compact';
  const isMedium = size === 'medium';
  const svgDim = isCompact ? 54 : isMedium ? 104 : 156;
  const isDark = palette.mode === 'dark';

  const handlePress = () => {
    if (!onPress) return;
    playTapPop();
    triggerHaptic('light');
    Animated.sequence([
      Animated.spring(tapScale, {
        toValue: 1.1,
        speed: 30,
        bounciness: 14,
        useNativeDriver: true,
      }),
      Animated.spring(tapScale, {
        toValue: 1,
        speed: 22,
        bounciness: 10,
        useNativeDriver: true,
      }),
    ]).start();
    onPress();
  };

  const mascotSvg = (
    <Svg
      width={svgDim}
      height={svgDim}
      viewBox="0 0 120 120"
      accessibilityLabel={`Slo mascot (${mood})`}
    >
      <Defs>
        {/* Clean porcelain-white body with subtle sky-blue lower glow */}
        <LinearGradient id={bodyGradId} x1="20%" y1="0%" x2="80%" y2="100%">
          <Stop offset="0%" stopColor={isDark ? '#F8FAFC' : '#FFFFFF'} />
          <Stop offset="72%" stopColor={isDark ? '#E2F1FC' : '#F3FAFF'} />
          <Stop offset="100%" stopColor={isDark ? '#B9E2FE' : '#D6EEFF'} />
        </LinearGradient>

        {/* Signature #D63694 Hot Pink top sail-spark crest */}
        <LinearGradient id={crestGradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <Stop offset="0%" stopColor="#FF5BB7" />
          <Stop offset="100%" stopColor="#D63694" />
        </LinearGradient>

        {/* Soft ambient sky-pink backdrop glow */}
        <RadialGradient id={haloGradId} cx="50%" cy="52%" r="50%">
          <Stop offset="0%" stopColor="#38BDF8" stopOpacity={isDark ? 0.30 : 0.24} />
          <Stop offset="60%" stopColor="#D63694" stopOpacity={isDark ? 0.18 : 0.14} />
          <Stop offset="100%" stopColor="#D63694" stopOpacity={0} />
        </RadialGradient>
      </Defs>

      {!isCompact ? <Circle cx={60} cy={62} r={52} fill={`url(#${haloGradId})`} /> : null}

      {/* Soft ground shadow */}
      <Ellipse
        cx={60}
        cy={108}
        rx={26}
        ry={4.5}
        fill={isDark ? '#000000' : '#026AA2'}
        opacity={isDark ? 0.45 : 0.13}
      />

      {/* Signature Hot Pink Sail-Spark Crest perched cleanly on top */}
      <Path
        d="M57 25 C55 12 66 8 73 16 C77 20 74 28 65 29 Z"
        fill={`url(#${crestGradId})`}
      />

      {/* Minimalist Iconic Speech-Pebble Body (clean silhouette with tiny speech-tail bottom-left) */}
      <Path
        d="M60 25 C84 25 99 41 99 63 C99 84 84 98 60 98 C50 98 42 96 35 92 L22 97 L27 84 C23 78 21 71 21 63 C21 41 36 25 60 25 Z"
        fill={`url(#${bodyGradId})`}
        stroke={isDark ? 'rgba(125, 211, 252, 0.35)' : '#CFE9FC'}
        strokeWidth={2}
      />

      {/* Crisp Sky-Blue Accent Dot (little blush cheeks) */}
      <Ellipse cx={38} cy={70} rx={5.5} ry={3.2} fill="#FF8AD0" opacity={0.48} />
      <Ellipse cx={82} cy={70} rx={5.5} ry={3.2} fill="#FF8AD0" opacity={0.48} />

      {/* Expressive Minimalist Face (instant mood clarity, zero clutter) */}
      {mood === 'celebrate' ? (
        <>
          <Path
            d="M41 59 Q47 51 53 59"
            stroke="#0B1F33"
            strokeWidth={4}
            strokeLinecap="round"
            fill="none"
          />
          <Path
            d="M67 59 Q73 51 79 59"
            stroke="#0B1F33"
            strokeWidth={4}
            strokeLinecap="round"
            fill="none"
          />
          <Path
            d="M52 70 Q60 79 68 70"
            stroke="#0B1F33"
            strokeWidth={3.5}
            strokeLinecap="round"
            fill="none"
          />
        </>
      ) : mood === 'curious' ? (
        <>
          <Rect x={43} y={51} width={7.5} height={13} rx={3.75} fill="#0B1F33" />
          <Circle cx={45.5} cy={54.5} r={1.8} fill="#FFFFFF" />
          <Circle cx={73} cy={58} r={5.4} fill="#0B1F33" />
          <Circle cx={71.2} cy={56} r={1.8} fill="#FFFFFF" />
          <Circle cx={60} cy={73} r={2.8} fill="#0B1F33" />
        </>
      ) : (
        <>
          <Rect x={43} y={51} width={7.5} height={13.5} rx={3.75} fill="#0B1F33" />
          <Circle cx={45.5} cy={54.5} r={1.8} fill="#FFFFFF" />
          <Rect x={69.5} y={51} width={7.5} height={13.5} rx={3.75} fill="#0B1F33" />
          <Circle cx={72} cy={54.5} r={1.8} fill="#FFFFFF" />
          <Path
            d="M53.5 71 Q60 76.5 66.5 71"
            stroke="#0B1F33"
            strokeWidth={3.2}
            strokeLinecap="round"
            fill="none"
          />
        </>
      )}
    </Svg>
  );

  if (isCompact) {
    return (
      <View style={styles.compactRow}>
        <Animated.View style={{ transform: [{ scale: tapScale }] }}>
          {mascotSvg}
        </Animated.View>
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

  return (
    <Pressable
      onPress={handlePress}
      disabled={!onPress}
      accessibilityRole={onPress ? 'button' : undefined}
      accessibilityLabel={`Slo mascot (${mood})`}
      style={({ pressed }) => [
        styles.centerWrap,
        { opacity: pressed && onPress ? 0.92 : 1 },
        Platform.OS === 'web' && onPress ? ({ cursor: 'pointer' } as ViewStyle) : null,
      ]}
    >
      <Animated.View
        style={[
          { transform: [{ scale: tapScale }] },
          Platform.OS === 'web'
            ? ({ animation: 'sloFloat 4.2s ease-in-out infinite' } as unknown as ViewStyle)
            : null,
        ]}
      >
        {mascotSvg}
      </Animated.View>
      {message ? (
        <Text
          style={{
            color: palette.inkMuted,
            fontSize: 13.5,
            fontWeight: '600',
            textAlign: 'center',
            marginTop: 2,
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
  compactRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  compactBubble: {
    flex: 1,
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 11,
  },
});
