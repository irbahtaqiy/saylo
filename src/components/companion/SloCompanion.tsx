import React, { useEffect, useId, useMemo, useRef } from 'react';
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
import { getCardRetrievability, isCardDue } from '../../engine/fsrs';
import { getSloEvolutionStage } from '../../engine/personalizer';
import { triggerHaptic } from '../../services/haptics';
import { playTapPop } from '../../services/sound';
import type { SayloPalette } from '../../theme/tokens';
import type { SrsCard } from '../../types/saylo';

export type SloMood = 'calm' | 'happy' | 'curious' | 'encourage' | 'celebrate';

interface SloCompanionProps {
  cards: SrsCard[];
  palette: SayloPalette;
  mood?: SloMood;
  size?: 'hero' | 'medium' | 'compact';
  showOrbit?: boolean;
  message?: string;
  onPress?: () => void;
}

const SLO_ASSETS = {
  wave: require('../../../assets/mascot/slo.png'),
  curious: require('../../../assets/mascot/slo-curious.png'),
  celebrate: require('../../../assets/mascot/slo-celebrate.png'),
} as const;

const STAGE_TITLES: Record<1 | 2 | 3 | 4, string> = {
  1: 'Drift',
  2: 'Breeze',
  3: 'Voyager',
  4: 'Sky Master',
};

const ORBIT_SLOTS = [
  { left: 6, top: 24 },
  { right: 6, top: 18 },
  { left: 4, bottom: 32 },
  { right: 4, bottom: 26 },
] as const;

function resolveMascotAsset(mood: SloMood) {
  if (mood === 'curious') return SLO_ASSETS.curious;
  if (mood === 'celebrate') return SLO_ASSETS.celebrate;
  return SLO_ASSETS.wave;
}

export function SloCompanion({
  cards,
  palette,
  mood = 'calm',
  size = 'hero',
  showOrbit = true,
  message,
  onPress,
}: SloCompanionProps) {
  const uid = useId().replace(/:/g, '');
  const auraGradId = `slo3dAura_${uid}`;
  const tapScale = useRef(new Animated.Value(1)).current;
  const prevMoodRef = useRef<SloMood>(mood);

  useEffect(() => {
    if (prevMoodRef.current !== mood) {
      prevMoodRef.current = mood;
      Animated.sequence([
        Animated.spring(tapScale, {
          toValue: 1.06,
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

  const nowMs = Date.now();
  const practicedCount = useMemo(
    () => cards.filter((c) => c.reps > 0).length,
    [cards]
  );
  const evolution = useMemo(
    () => getSloEvolutionStage(practicedCount),
    [practicedCount]
  );
  const stageName = STAGE_TITLES[evolution.stage];
  const activeAsset = resolveMascotAsset(mood);

  const isCompact = size === 'compact';
  const isMedium = size === 'medium';

  const floatingWords = useMemo(() => {
    if (!showOrbit || isCompact) return [];
    const learned = cards
      .filter((c) => c.reps > 0)
      .sort((a, b) => getCardRetrievability(a, nowMs) - getCardRetrievability(b, nowMs))
      .slice(0, isMedium ? 2 : 4)
      .map((c) => ({
        id: c.cardId,
        term: c.term.length > 12 ? `${c.term.slice(0, 11)}..` : c.term,
        fading: isCardDue(c, nowMs),
      }));

    if (learned.length > 0) return learned;

    const starterSeeds = [
      { id: 'seed-1', term: 'a / an / the', fading: false },
      { id: 'seed-2', term: 'could I', fading: false },
      { id: 'seed-3', term: 'is hot', fading: false },
      { id: 'seed-4', term: 'went', fading: false },
    ];
    return isMedium ? starterSeeds.slice(0, 2) : starterSeeds;
  }, [cards, nowMs, showOrbit, isCompact, isMedium]);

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
            styles.compactAvatarWrap,
            {
              backgroundColor:
                palette.mode === 'dark' ? 'rgba(214, 54, 148, 0.16)' : '#FDF2F8',
              borderColor:
                palette.mode === 'dark'
                  ? 'rgba(240, 98, 181, 0.34)'
                  : 'rgba(214, 54, 148, 0.22)',
              transform: [{ scale: tapScale }],
            },
          ]}
        >
          <Image
            source={activeAsset}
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

  const stageHeight = isMedium ? 164 : 226;
  const imgSize = isMedium ? 144 : 206;
  const haloRadius = isMedium ? 75 : 104;

  return (
    <Pressable
      onPress={handlePress}
      disabled={!onPress}
      accessibilityRole={onPress ? 'button' : undefined}
      accessibilityLabel={`Slo mascot (${mood}) at ${stageName} stage with ${practicedCount} practiced words`}
      style={({ pressed }) => [
        styles.heroWrap,
        { opacity: pressed && onPress ? 0.94 : 1 },
        Platform.OS === 'web' && onPress ? ({ cursor: 'pointer' } as ViewStyle) : null,
      ]}
    >
      <View style={[styles.stageBox, { height: stageHeight }]}>
        <Svg
          width={stageHeight + 60}
          height={stageHeight}
          viewBox={`0 0 ${stageHeight + 60} ${stageHeight}`}
          style={styles.haloSvg}
        >
          <Defs>
            <RadialGradient id={auraGradId} cx="50%" cy="46%" r="50%">
              <Stop
                offset="0%"
                stopColor="#D63694"
                stopOpacity={
                  mood === 'celebrate'
                    ? palette.mode === 'dark'
                      ? 0.42
                      : 0.30
                    : palette.mode === 'dark'
                    ? 0.34
                    : 0.24
                }
              />
              <Stop
                offset="52%"
                stopColor="#38BDF8"
                stopOpacity={palette.mode === 'dark' ? 0.22 : 0.20}
              />
              <Stop offset="100%" stopColor="#38BDF8" stopOpacity={0} />
            </RadialGradient>
          </Defs>
          <Circle
            cx={(stageHeight + 60) / 2}
            cy={stageHeight * 0.46}
            r={haloRadius}
            fill={`url(#${auraGradId})`}
          />
          <Ellipse
            cx={(stageHeight + 60) / 2}
            cy={stageHeight - 9}
            rx={mood === 'celebrate' ? (isMedium ? 28 : 38) : isMedium ? 36 : 48}
            ry={isMedium ? 5.5 : 7}
            fill={palette.mode === 'dark' ? '#000000' : '#026AA2'}
            opacity={palette.mode === 'dark' ? 0.44 : 0.14}
          />
        </Svg>

        {floatingWords.map((word, idx) => {
          const slot = ORBIT_SLOTS[idx % ORBIT_SLOTS.length];
          return (
            <View
              key={word.id}
              pointerEvents="none"
              style={[
                styles.orbitPill,
                slot,
                {
                  backgroundColor: palette.surfaceGlass,
                  borderColor: word.fading ? palette.accentPop : palette.borderSubtle,
                },
                Platform.OS === 'web'
                  ? ({
                      backdropFilter: 'blur(10px)',
                      WebkitBackdropFilter: 'blur(10px)',
                      boxShadow: '0 4px 14px rgba(2, 119, 189, 0.08)',
                    } as unknown as ViewStyle)
                  : null,
              ]}
            >
              {word.fading ? (
                <View style={[styles.orbitDot, { backgroundColor: palette.accentPop }]} />
              ) : null}
              <Text
                style={{
                  color: word.fading ? palette.accent : palette.inkMuted,
                  fontSize: 11,
                  fontWeight: '700',
                }}
              >
                {word.term}
              </Text>
            </View>
          );
        })}

        <Animated.View
          style={[
            { transform: [{ scale: tapScale }] },
            Platform.OS === 'web'
              ? ({ animation: 'sloFloat 4.2s ease-in-out infinite' } as unknown as ViewStyle)
              : null,
          ]}
        >
          <Image
            source={activeAsset}
            resizeMode="contain"
            accessibilityLabel={`3D Slo the Sky-Axolotl mascot (${mood})`}
            style={{ width: imgSize, height: imgSize }}
          />
        </Animated.View>
      </View>

      {message ? (
        <View
          style={[
            styles.heroMessagePill,
            {
              backgroundColor: palette.surfaceGlass,
              borderColor: palette.borderSubtle,
            },
          ]}
        >
          <Text
            style={{
              color: palette.ink,
              fontSize: 13.5,
              fontWeight: '600',
              textAlign: 'center',
              lineHeight: 19,
            }}
          >
            {message}
          </Text>
        </View>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  heroWrap: {
    width: '100%',
    alignItems: 'center',
  },
  stageBox: {
    width: '100%',
    maxWidth: 356,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  haloSvg: {
    position: 'absolute',
  },
  orbitPill: {
    position: 'absolute',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    borderWidth: 1,
    zIndex: 5,
  },
  orbitDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  heroMessagePill: {
    marginTop: 2,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 16,
    borderWidth: 1,
    maxWidth: 320,
  },
  compactRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  compactAvatarWrap: {
    width: 66,
    height: 66,
    borderRadius: 20,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  compactImg: {
    width: 62,
    height: 62,
  },
  compactBubble: {
    flex: 1,
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 11,
  },
});
