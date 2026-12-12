import React, { useEffect, useRef } from 'react';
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

const SLO_CAT_ASSET = require('../../../assets/mascot/slo-cat.png');

export function SloCompanion({
  palette,
  mood = 'calm',
  size = 'hero',
  message,
  onPress,
}: SloCompanionProps) {
  const tapScale = useRef(new Animated.Value(1)).current;
  const prevMoodRef = useRef<SloMood>(mood);

  useEffect(() => {
    if (prevMoodRef.current !== mood) {
      prevMoodRef.current = mood;
      Animated.sequence([
        Animated.spring(tapScale, {
          toValue: 1.08,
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

  const moodRotation =
    mood === 'curious' ? '-5deg' : mood === 'celebrate' ? '4deg' : '0deg';
  const moodBoost = mood === 'celebrate' ? 1.05 : 1;

  const handlePress = () => {
    if (!onPress) return;
    playTapPop();
    triggerHaptic('light');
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
    onPress();
  };

  if (isCompact) {
    return (
      <View style={styles.compactRow}>
        <Animated.View
          style={[
            styles.compactAvatar,
            {
              backgroundColor: palette.surfaceAlt,
              borderColor: palette.borderSubtle,
              transform: [{ scale: tapScale }, { rotate: moodRotation }],
            },
          ]}
        >
          <Image
            source={SLO_CAT_ASSET}
            resizeMode="contain"
            accessibilityLabel={`Slo the Sky-Cat mascot (${mood})`}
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

  const imgSize = isMedium ? 120 : 178;

  return (
    <Pressable
      onPress={handlePress}
      disabled={!onPress}
      accessibilityRole={onPress ? 'button' : undefined}
      accessibilityLabel={`Slo the Sky-Cat mascot (${mood})`}
      style={({ pressed }) => [
        styles.centerWrap,
        { opacity: pressed && onPress ? 0.92 : 1 },
        Platform.OS === 'web' && onPress ? ({ cursor: 'pointer' } as ViewStyle) : null,
      ]}
    >
      <Animated.View
        style={{
          transform: [
            { scale: tapScale },
            { rotate: moodRotation },
            { scale: moodBoost },
          ],
        }}
      >
        <Image
          source={SLO_CAT_ASSET}
          resizeMode="contain"
          accessibilityLabel={`Slo the Sky-Cat mascot (${mood})`}
          style={{ width: imgSize, height: imgSize }}
        />
      </Animated.View>

      {message ? (
        <Text
          style={{
            color: palette.inkMuted,
            fontSize: 13.5,
            fontWeight: '600',
            textAlign: 'center',
            marginTop: 4,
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
    width: 50,
    height: 50,
  },
  compactBubble: {
    flex: 1,
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 11,
  },
});
