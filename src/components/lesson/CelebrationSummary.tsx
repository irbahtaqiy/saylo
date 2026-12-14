import React, { useEffect, useState } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type ViewStyle,
} from 'react-native';
import { SloCompanion } from '../companion/SloCompanion';
import { LuminousBackdrop } from '../ui/LuminousBackdrop';
import { MotionReveal } from '../ui/MotionPrimitives';
import { ActionButton } from '../ui/Primitives';
import { AudioWaveIcon, AwardMedalIcon } from '../ui/SayloIcons';
import { SparkBurst } from '../ui/SparkBurst';
import { FlameIcon } from '../ui/StreakIcons';
import { TappableSentence } from './TappableSentence';
import { playTapPop } from '../../services/sound';
import { speakEnglish } from '../../services/speech';
import type { SayloPalette } from '../../theme/tokens';
import type { NativeLanguage, SrsCard } from '../../types/saylo';

interface CelebrationSummaryProps {
  stepNumber: number;
  achievementName: string;
  accuracyPct: number;
  xpReward: number;
  streakDays: number;
  keySentence: string;
  nextStepTitle: string | null;
  nextStepNumber: number | null;
  nativeLanguage: NativeLanguage;
  srsCards: SrsCard[];
  palette: SayloPalette;
  onNextStep?: () => void;
  onBackHome: () => void;
}

const DISPLAY_FONT =
  Platform.OS === 'web'
    ? "'Bricolage Grotesque', 'Plus Jakarta Sans', sans-serif"
    : undefined;

/**
 * Duolingo + ELSA Speak-Inspired Animated Completion Screen:
 * - Dynamic ticking counters (XP + Accuracy) in 420ms (never blocks fast learners!)
 * - Live Streak Flame Ignition badge
 * - Key Phrase Unlocked with 1-tap audio & Bahasa Indonesia translation
 */
export function CelebrationSummary({
  stepNumber,
  achievementName,
  accuracyPct,
  xpReward,
  streakDays,
  keySentence,
  nextStepTitle,
  nextStepNumber,
  nativeLanguage,
  srsCards,
  palette,
  onNextStep,
  onBackHome,
}: CelebrationSummaryProps) {
  const [shownXp, setShownXp] = useState(0);
  const [shownAcc, setShownAcc] = useState(0);
  const [speaking, setSpeaking] = useState(false);

  useEffect(() => {
    const start = Date.now();
    const duration = 480;
    const id = setInterval(() => {
      const t = Math.min(1, (Date.now() - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setShownXp(Math.round(xpReward * eased));
      setShownAcc(Math.round(accuracyPct * eased));
      if (t >= 1) clearInterval(id);
    }, 24);
    return () => clearInterval(id);
  }, [xpReward, accuracyPct]);

  return (
    <ScrollView
      contentContainerStyle={styles.scroll}
      showsVerticalScrollIndicator={false}
    >
      <LuminousBackdrop palette={palette} height={340} variant="hero" />

      {/* Milestone Badge */}
      <MotionReveal delayMs={20} distance={8} durationMs={220}>
        <View
          style={[
            styles.badgePill,
            { backgroundColor: palette.accentSoft, borderColor: palette.accentPop },
          ]}
        >
          <AwardMedalIcon size={15} color={palette.accentPop} />
          <Text style={{ color: palette.accentSoftText, fontSize: 12, fontWeight: '800' }}>
            {achievementName}
          </Text>
        </View>
      </MotionReveal>

      <MotionReveal delayMs={50} distance={8} durationMs={220} style={{ alignItems: 'center' }}>
        <Text
          style={{
            color: palette.ink,
            fontSize: 30,
            fontWeight: '800',
            letterSpacing: -0.7,
            fontFamily: DISPLAY_FONT,
            textAlign: 'center',
            marginTop: 10,
          }}
        >
          Step {stepNumber} complete<Text style={{ color: palette.accentPop }}>!</Text>
        </Text>
      </MotionReveal>

      {/* Hero Celebrating Slo + Spark Burst */}
      <MotionReveal delayMs={80} distance={8} durationMs={240} style={{ width: '100%', alignItems: 'center' }}>
        <View style={styles.sloWrap}>
          <SparkBurst active />
          <SloCompanion
            cards={srsCards}
            palette={palette}
            size="hero"
            mood="celebrate"
            isSpeaking={speaking}
            onPress={() => {
              setSpeaking(true);
              void speakEnglish(keySentence, { onDone: () => setSpeaking(false) });
            }}
          />
        </View>
      </MotionReveal>

      {/* 3-Metric Animated Reward Row */}
      <MotionReveal delayMs={120} distance={8} durationMs={240} style={{ width: '100%' }}>
        <View style={styles.rewardRow}>
          <View
            style={[
              styles.rewardCard,
              { backgroundColor: palette.surfaceAlt, borderColor: palette.borderSubtle },
            ]}
          >
            <Text style={[styles.rewardVal, { color: palette.primaryInk }]}>+{shownXp}</Text>
            <Text style={[styles.rewardLabel, { color: palette.inkMuted }]}>XP Earned</Text>
          </View>

          <View
            style={[
              styles.rewardCard,
              { backgroundColor: palette.surfaceAlt, borderColor: palette.borderSubtle },
            ]}
          >
            <Text style={[styles.rewardVal, { color: palette.ink }]}>{shownAcc}%</Text>
            <Text style={[styles.rewardLabel, { color: palette.inkMuted }]}>Accuracy</Text>
          </View>

          <View
            style={[
              styles.rewardCard,
              { backgroundColor: palette.accentSoft, borderColor: palette.accentPop },
            ]}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
              <FlameIcon size={16} lit />
              <Text style={[styles.rewardVal, { color: palette.accentPop }]}>
                {Math.max(1, streakDays)}d
              </Text>
            </View>
            <Text style={[styles.rewardLabel, { color: palette.accentSoftText }]}>
              Flame Lit
            </Text>
          </View>
        </View>
      </MotionReveal>

      {/* Key Phrase Mastered Card */}
      <MotionReveal delayMs={160} distance={8} durationMs={240} style={{ width: '100%' }}>
        <View
          style={[
            styles.phraseCard,
            { backgroundColor: palette.surface, borderColor: palette.borderSubtle },
          ]}
        >
          <View style={styles.phraseHead}>
            <Text style={{ color: palette.primaryInk, fontSize: 11.5, fontWeight: '800' }}>
              PHRASE MASTERED
            </Text>
            <Pressable
              onPress={() => {
                playTapPop();
                setSpeaking(true);
                void speakEnglish(keySentence, { onDone: () => setSpeaking(false) });
              }}
              style={[
                styles.listenMini,
                { backgroundColor: palette.primarySoft },
                Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
              ]}
            >
              <AudioWaveIcon size={13} color={palette.primaryInk} />
              <Text style={{ color: palette.primarySoftText, fontSize: 11.5, fontWeight: '800' }}>
                Listen
              </Text>
            </Pressable>
          </View>

          <TappableSentence
            sentence={keySentence}
            palette={palette}
            nativeLanguage={nativeLanguage}
            fontSize={16.5}
            defaultTranslated={nativeLanguage === 'id'}
          />
        </View>
      </MotionReveal>

      {/* Zero-Friction CTAs (always immediately tappable!) */}
      <View style={styles.ctaStack}>
        {onNextStep && nextStepNumber && nextStepTitle ? (
          <ActionButton
            label={`Next: Step ${nextStepNumber} · ${nextStepTitle}`}
            onPress={onNextStep}
            palette={palette}
            variant="primary"
            fontSize={15}
          />
        ) : null}
        <ActionButton
          label="Back to Path"
          onPress={onBackHome}
          palette={palette}
          variant={onNextStep ? 'outline' : 'primary'}
          fontSize={15}
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    paddingHorizontal: 22,
    paddingTop: 22,
    paddingBottom: 36,
    alignItems: 'center',
    position: 'relative',
  },
  badgePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 13,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
  },
  sloWrap: {
    marginVertical: 8,
    width: '100%',
    alignItems: 'center',
    position: 'relative',
  },
  rewardRow: {
    flexDirection: 'row',
    gap: 8,
    width: '100%',
    marginTop: 6,
  },
  rewardCard: {
    flex: 1,
    borderRadius: 18,
    borderWidth: 1,
    paddingVertical: 12,
    paddingHorizontal: 8,
    alignItems: 'center',
  },
  rewardVal: {
    fontSize: 19,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  rewardLabel: {
    fontSize: 11,
    fontWeight: '700',
    marginTop: 2,
  },
  phraseCard: {
    width: '100%',
    borderRadius: 20,
    borderWidth: 1,
    padding: 15,
    marginTop: 12,
  },
  phraseHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  listenMini: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  ctaStack: {
    width: '100%',
    gap: 10,
    marginTop: 18,
  },
});
