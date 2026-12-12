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
  Polygon,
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

// Iconic minimalist Electric Hot-Pink Origami Sky-Fox ("Slo"):
// Bold pointy ears, vivid #FF1E8E -> #D81470 gradient, crisp white cheek mask, and #38BDF8 sky-blue star collar.
export function SloCompanion({
  palette,
  mood = 'calm',
  size = 'hero',
  message,
  onPress,
}: SloCompanionProps) {
  const uid = useId().replace(/:/g, '');
  const furGradId = `sloFoxFur_${uid}`;
  const earGradId = `sloFoxEar_${uid}`;
  const haloGradId = `sloFoxHalo_${uid}`;

  const tapScale = useRef(new Animated.Value(1)).current;
  const prevMoodRef = useRef<SloMood>(mood);

  useEffect(() => {
    if (prevMoodRef.current !== mood) {
      prevMoodRef.current = mood;
      Animated.sequence([
        Animated.spring(tapScale, {
          toValue: 1.08,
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
  const svgDim = isCompact ? 54 : isMedium ? 106 : 162;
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
      accessibilityLabel={`Slo the Electric Pink Fox mascot (${mood})`}
    >
      <Defs>
        {/* Vivid electric hot pink body gradient */}
        <LinearGradient id={furGradId} x1="15%" y1="0%" x2="85%" y2="100%">
          <Stop offset="0%" stopColor="#FF3B9A" />
          <Stop offset="55%" stopColor="#FF1E8E" />
          <Stop offset="100%" stopColor="#C81167" />
        </LinearGradient>

        <LinearGradient id={earGradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <Stop offset="0%" stopColor="#FF52A8" />
          <Stop offset="100%" stopColor="#D81470" />
        </LinearGradient>

        {/* Bright electric pink + sky blue ambient glow */}
        <RadialGradient id={haloGradId} cx="50%" cy="54%" r="50%">
          <Stop offset="0%" stopColor="#FF1E8E" stopOpacity={isDark ? 0.42 : 0.30} />
          <Stop offset="55%" stopColor="#38BDF8" stopOpacity={isDark ? 0.22 : 0.20} />
          <Stop offset="100%" stopColor="#38BDF8" stopOpacity={0} />
        </RadialGradient>
      </Defs>

      {!isCompact ? <Circle cx={60} cy={62} r={54} fill={`url(#${haloGradId})`} /> : null}

      {/* Soft pink-tinted floating shadow */}
      <Ellipse
        cx={60}
        cy={109}
        rx={25}
        ry={4.5}
        fill={isDark ? '#000000' : '#D81470'}
        opacity={isDark ? 0.45 : 0.18}
      />

      {/* Perky Geometric Left & Right Ears */}
      <Path d="M26 52 L24 18 L52 34 Z" fill={`url(#${earGradId})`} strokeLinejoin="round" />
      <Path d="M94 52 L96 18 L68 34 Z" fill={`url(#${earGradId})`} strokeLinejoin="round" />

      {/* Crisp White Inner Ear Triangles */}
      <Polygon points="30,45 29,26 45,35" fill="#FFFFFF" opacity={0.92} />
      <Polygon points="90,45 91,26 75,35" fill="#FFFFFF" opacity={0.92} />

      {/* Sleek Rounded Fox Head Silhouette */}
      <Path
        d="M60 28 C84 28 100 44 100 66 C100 87 83 99 60 99 C37 99 20 87 20 66 C20 44 36 28 60 28 Z"
        fill={`url(#${furGradId})`}
      />

      {/* Crisp Pure White Fox Cheek Mask */}
      <Path
        d="M21 68 C25 57 38 56 48 66 C54 72 66 72 72 66 C82 56 95 57 99 68 C97 88 82 99 60 99 C38 99 23 88 21 68 Z"
        fill="#FFFFFF"
      />

      {/* Glossy Forehead Highlight */}
      <Path
        d="M44 38 C51 34 61 34 68 37"
        stroke="#FFFFFF"
        strokeWidth={3.4}
        strokeLinecap="round"
        opacity={0.55}
        fill="none"
      />

      {/* Bright Sky-Blue Bow/Spark Collar Accent at Chin */}
      <Polygon points="60,93 51,100 60,104 69,100" fill="#38BDF8" />
      <Circle cx={60} cy={99} r={2.2} fill="#FFFFFF" />

      {/* Expressive Minimalist Eyes + Cute Fox Nose */}
      {mood === 'celebrate' ? (
        <>
          <Path
            d="M38 64 Q44 56 50 64"
            stroke="#16091A"
            strokeWidth={3.8}
            strokeLinecap="round"
            fill="none"
          />
          <Path
            d="M70 64 Q76 56 82 64"
            stroke="#16091A"
            strokeWidth={3.8}
            strokeLinecap="round"
            fill="none"
          />
          <Path
            d="M53 79 Q60 87 67 79"
            stroke="#16091A"
            strokeWidth={3.2}
            strokeLinecap="round"
            fill="none"
          />
        </>
      ) : mood === 'curious' ? (
        <>
          <Rect x={40} y={56} width={7.5} height={13} rx={3.75} fill="#16091A" />
          <Circle cx={42.5} cy={59.5} r={1.8} fill="#FFFFFF" />
          <Circle cx={76} cy={63} r={5.4} fill="#16091A" />
          <Circle cx={74.2} cy={61} r={1.8} fill="#FFFFFF" />
          <Circle cx={60} cy={80} r={2.8} fill="#16091A" />
        </>
      ) : (
        <>
          <Rect x={40} y={56} width={7.5} height={13.5} rx={3.75} fill="#16091A" />
          <Circle cx={42.5} cy={59.5} r={1.8} fill="#FFFFFF" />
          <Rect x={72.5} y={56} width={7.5} height={13.5} rx={3.75} fill="#16091A" />
          <Circle cx={75} cy={59.5} r={1.8} fill="#FFFFFF" />
          <Path
            d="M54 79 Q60 84.5 66 79"
            stroke="#16091A"
            strokeWidth={3}
            strokeLinecap="round"
            fill="none"
          />
        </>
      )}

      {/* Tiny Geometric Fox Nose */}
      <Polygon points="57,72 63,72 60,76" fill="#FF1E8E" />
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
