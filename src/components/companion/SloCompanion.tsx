import React, { useEffect, useId, useRef } from 'react';
import {
  Animated,
  Image,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
  type ViewStyle,
} from 'react-native';
import Svg, { Circle, Defs, Ellipse, RadialGradient, Stop } from 'react-native-svg';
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

const SLO_ICONIC_ASSET = require('../../../assets/mascot/slo-iconic.png');

export function SloCompanion({
  palette,
  mood = 'calm',
  size = 'hero',
  message,
  onPress,
}: SloCompanionProps) {
  const uid = useId().replace(/:/g, '');
  const haloGradId = `sloIconicHalo_${uid}`;

  const tapScale = useRef(new Animated.Value(1)).current;
  const prevMoodRef = useRef<SloMood>(mood);

  useEffect(() => {
    if (prevMoodRef.current !== mood) {
      prevMoodRef.current = mood;
      Animated.sequence([
        Animated.spring(tapScale, {
          toValue: 1.09,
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
    }
  }, [mood, tapScale]);

  const isCompact = size === 'compact';
  const isMedium = size === 'medium';
  const isDark = palette.mode === 'dark';

  const moodRotation =
    mood === 'curious' ? '-6deg' : mood === 'celebrate' ? '4deg' : '0deg';
  const moodBoost = mood === 'celebrate' ? 1.06 : 1;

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

  if (isCompact) {
    return (
      <View style={styles.compactRow}>
        <Animated.View
          style={[
            styles.compactAvatar,
            {
              backgroundColor: isDark ? 'rgba(255, 46, 147, 0.14)' : '#FFF0F7',
              borderColor: isDark ? 'rgba(255, 46, 147, 0.30)' : '#FBCFE8',
              transform: [{ scale: tapScale }, { rotate: moodRotation }],
            },
          ]}
        >
          <Image
            source={SLO_ICONIC_ASSET}
            resizeMode="contain"
            accessibilityLabel={`Slo mascot (${mood})`}
            style={styles.compactImg}
          />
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

  const stageSize = isMedium ? 132 : 196;
  const imgSize = isMedium ? 118 : 178;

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
      <View style={[styles.stageBox, { width: stageSize, height: stageSize }]}>
        <Svg
          width={stageSize}
          height={stageSize}
          viewBox={`0 0 ${stageSize} ${stageSize}`}
          style={styles.haloSvg}
        >
          <Defs>
            <RadialGradient id={haloGradId} cx="50%" cy="48%" r="50%">
              <Stop offset="0%" stopColor="#38BDF8" stopOpacity={isDark ? 0.32 : 0.28} />
              <Stop offset="55%" stopColor="#FF2E93" stopOpacity={isDark ? 0.22 : 0.16} />
              <Stop offset="100%" stopColor="#FF2E93" stopOpacity={0} />
            </RadialGradient>
          </Defs>
          <Circle
            cx={stageSize / 2}
            cy={stageSize * 0.48}
            r={stageSize * 0.48}
            fill={`url(#${haloGradId})`}
          />
          <Ellipse
            cx={stageSize / 2}
            cy={stageSize - 7}
            rx={stageSize * 0.22}
            ry={5}
            fill={isDark ? '#000000' : '#0369A1'}
            opacity={isDark ? 0.45 : 0.14}
          />
        </Svg>

        <Animated.View
          style={[
            {
              transform: [
                { scale: tapScale },
                { rotate: moodRotation },
                { scale: moodBoost },
              ],
            },
            Platform.OS === 'web'
              ? ({ animation: 'sloFloat 4.2s ease-in-out infinite' } as unknown as ViewStyle)
              : null,
          ]}
        >
          <Image
            source={SLO_ICONIC_ASSET}
            resizeMode="contain"
            accessibilityLabel={`Slo the Sky-Puffin mascot (${mood})`}
            style={{ width: imgSize, height: imgSize }}
          />
        </Animated.View>
      </View>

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
  stageBox: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  haloSvg: {
    position: 'absolute',
  },
  compactRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  compactAvatar: {
    width: 58,
    height: 58,
    borderRadius: 18,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  compactImg: {
    width: 52,
    height: 52,
  },
  compactBubble: {
    flex: 1,
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 11,
  },
});
