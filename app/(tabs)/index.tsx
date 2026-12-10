import React, { useMemo, useState } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type ViewStyle,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { SloCompanion, type SloMood } from '../../src/components/companion/SloCompanion';
import { AmbientAuraBackground } from '../../src/components/ui/AmbientAuraBackground';
import { LiveWaveform } from '../../src/components/ui/LiveWaveform';
import { CalmRhythmStrip, MasteryRing } from '../../src/components/ui/MasteryRing';
import { MotionReveal } from '../../src/components/ui/MotionPrimitives';
import { ActionButton } from '../../src/components/ui/Primitives';
import {
  CheckMarkIcon,
  SlowPaceIcon,
  SoundToggleIcon,
  SparkStarIcon,
  ThemeToggleIcon,
} from '../../src/components/ui/SayloIcons';
import {
  getStepsForLevel,
  LEVEL_TRACK_GOALS,
  MASTERY_STEPS,
} from '../../src/data/masteryPath';
import { triggerHaptic } from '../../src/services/haptics';
import { isSoundMuted, playTapPop, setSoundMuted } from '../../src/services/sound';
import { speakEnglish } from '../../src/services/speech';
import { useSayloStore } from '../../src/store/useSayloStore';
import { getPalette, getTypography, RADII } from '../../src/theme/tokens';
import type { CefrLevel } from '../../src/types/saylo';

const TRACK_LEVELS: CefrLevel[] = ['A1', 'A2', 'B1'];

const SLO_QUICK_TIPS: { quote: string; spoken: string; note: string; mood: SloMood }[] = [
  {
    quote: 'Could I have an iced coffee, please?',
    spoken: 'Could I have an iced coffee, please?',
    note: 'Polite request with "an" before a vowel sound.',
    mood: 'curious',
  },
  {
    quote: 'The coffee is hot today.',
    spoken: 'The coffee is hot today.',
    note: 'Always link subject and adjective with am, is, or are.',
    mood: 'curious',
  },
  {
    quote: 'I went to the cafe yesterday.',
    spoken: 'I went to the cafe yesterday.',
    note: 'Use irregular past "went" instead of "goed".',
    mood: 'celebrate',
  },
  {
    quote: 'She works near the station.',
    spoken: 'She works near the station.',
    note: 'Remember -s on verbs after he, she, or it.',
    mood: 'happy',
  },
];

export default function MasteryPathHomeScreen() {
  const router = useRouter();
  const profile = useSayloStore((s) => s.profile);
  const lessonProgress = useSayloStore((s) => s.lessonProgress);
  const srsCards = useSayloStore((s) => s.srsCards);
  const updateProfile = useSayloStore((s) => s.updateProfile);

  const palette = getPalette(profile.themeMode);
  const type = getTypography(profile.fontScale);

  const [activeTrack, setActiveTrack] = useState<CefrLevel>(profile.cefrLevel);
  const [soundMuted, setSoundMutedState] = useState(isSoundMuted());
  const [tipIndex, setTipIndex] = useState<number | null>(null);
  const [speakingTip, setSpeakingTip] = useState(false);
  const [speakingWarmup, setSpeakingWarmup] = useState(false);
  const [peekWarmupHint, setPeekWarmupHint] = useState(false);

  const trackMeta = LEVEL_TRACK_GOALS[activeTrack];
  const steps = useMemo(() => getStepsForLevel(activeTrack), [activeTrack]);

  const completedInTrack = useMemo(
    () => steps.filter((st) => lessonProgress[st.id]?.status === 'completed').length,
    [steps, lessonProgress]
  );

  const totalAchievements = useMemo(
    () =>
      MASTERY_STEPS.filter((st) => lessonProgress[st.id]?.status === 'completed')
        .length,
    [lessonProgress]
  );

  const nextStep =
    steps.find((st) => lessonProgress[st.id]?.status !== 'completed') ?? steps[0];

  const progressPct =
    steps.length > 0 ? Math.round((completedInTrack / steps.length) * 100) : 0;

  const warmupItem = nextStep.practiceItems[0];
  const activeSloTip = tipIndex !== null ? SLO_QUICK_TIPS[tipIndex] : null;

  const activeSloMood: SloMood = activeSloTip
    ? activeSloTip.mood
    : completedInTrack === steps.length && steps.length > 0
    ? 'celebrate'
    : completedInTrack > 0
    ? 'happy'
    : 'calm';

  const handleToggleSound = () => {
    const nextMuted = !soundMuted;
    setSoundMuted(nextMuted);
    setSoundMutedState(nextMuted);
    triggerHaptic('light');
    if (!nextMuted) playTapPop();
  };

  const handleTapSlo = () => {
    const nextIdx = tipIndex === null ? 0 : (tipIndex + 1) % SLO_QUICK_TIPS.length;
    setTipIndex(nextIdx);
    setSpeakingTip(true);
    void speakEnglish(SLO_QUICK_TIPS[nextIdx].spoken, {
      onDone: () => setSpeakingTip(false),
    });
  };

  const handlePlayWarmup = (slow: boolean) => {
    if (!warmupItem) return;
    playTapPop();
    triggerHaptic('light');
    setSpeakingWarmup(true);
    void speakEnglish(warmupItem.spokenText, {
      slow,
      onDone: () => setSpeakingWarmup(false),
    });
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: palette.canvas }]}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Pure White Canvas bathed in Sky Blue & #D63694 Hot Pink blurred ambient aura */}
        <View style={styles.heroWrap}>
          <AmbientAuraBackground palette={palette} height={460} />

          {/* Clean Top Bar: Wordmark + Achievement Pill + Sound & Theme Controls */}
          <View style={styles.topRow}>
            <Text
              style={{
                color: palette.ink,
                fontSize: 22,
                fontWeight: '800',
                letterSpacing: -0.6,
              }}
            >
              Saylo<Text style={{ color: palette.accentPop, fontWeight: '900' }}>.</Text>
            </Text>

            <View style={styles.topRight}>
              <Pressable
                onPress={() => {
                  playTapPop();
                  router.push('/(tabs)/profile');
                }}
                accessibilityRole="button"
                accessibilityLabel={`${totalAchievements} of ${MASTERY_STEPS.length} milestones achieved`}
                style={({ pressed }) => [
                  styles.milestonePill,
                  {
                    backgroundColor: palette.surfaceGlass,
                    borderColor: palette.borderSubtle,
                    opacity: pressed ? 0.8 : 1,
                  },
                  Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
                ]}
              >
                <SparkStarIcon size={13} color={palette.accentPop} />
                <Text style={{ color: palette.ink, fontSize: 12.5, fontWeight: '700', fontVariant: ['tabular-nums'] }}>
                  {totalAchievements}/{MASTERY_STEPS.length}
                </Text>
              </Pressable>

              <Pressable
                onPress={handleToggleSound}
                accessibilityRole="button"
                accessibilityLabel={soundMuted ? 'Unmute sound effects' : 'Mute sound effects'}
                style={({ pressed }) => [
                  styles.iconCircle,
                  {
                    backgroundColor: palette.surfaceGlass,
                    borderColor: palette.borderSubtle,
                    opacity: pressed ? 0.78 : 1,
                  },
                  Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
                ]}
              >
                <SoundToggleIcon size={17} color={palette.ink} muted={soundMuted} />
              </Pressable>

              <Pressable
                onPress={() => {
                  playTapPop();
                  triggerHaptic('light');
                  void updateProfile({
                    themeMode: palette.mode === 'dark' ? 'light' : 'dark',
                  });
                }}
                accessibilityRole="button"
                accessibilityLabel={`Switch to ${palette.mode === 'dark' ? 'light' : 'dark'} theme`}
                style={({ pressed }) => [
                  styles.iconCircle,
                  {
                    backgroundColor: palette.surfaceGlass,
                    borderColor: palette.borderSubtle,
                    opacity: pressed ? 0.78 : 1,
                  },
                  Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
                ]}
              >
                <ThemeToggleIcon
                  size={17}
                  color={palette.ink}
                  isDark={palette.mode === 'dark'}
                />
              </Pressable>
            </View>
          </View>

          {/* Interactive 3-Pose 3D Slo the Sky-Axolotl Centerpiece */}
          <View style={styles.sloSpotlight}>
            <SloCompanion
              cards={srsCards}
              palette={palette}
              size="hero"
              mood={activeSloMood}
              showOrbit
              onPress={handleTapSlo}
            />

            {activeSloTip ? (
              <MotionReveal key={`tip-${tipIndex}`} durationMs={200} distance={6} style={{ width: '100%' }}>
                <View
                  style={[
                    styles.sloSpeechCard,
                    {
                      backgroundColor: palette.surfaceGlass,
                      borderColor: palette.borderSubtle,
                    },
                    Platform.OS === 'web'
                      ? ({
                          backdropFilter: 'blur(14px)',
                          WebkitBackdropFilter: 'blur(14px)',
                          boxShadow: '0 8px 24px rgba(2, 119, 189, 0.10)',
                        } as unknown as ViewStyle)
                      : null,
                  ]}
                >
                  <View style={{ flex: 1 }}>
                    <Text style={{ color: palette.ink, fontSize: 13.5, fontWeight: '700' }}>
                      "{activeSloTip.quote}"
                    </Text>
                    <Text style={{ color: palette.inkMuted, fontSize: 12, marginTop: 2 }}>
                      {activeSloTip.note}
                    </Text>
                  </View>
                  <Pressable
                    onPress={() => {
                      playTapPop();
                      setSpeakingTip(true);
                      void speakEnglish(activeSloTip.spoken, {
                        onDone: () => setSpeakingTip(false),
                      });
                    }}
                    accessibilityRole="button"
                    accessibilityLabel="Hear Slo phrase again"
                    style={[styles.tinyHearBtn, { backgroundColor: palette.primarySoft }]}
                  >
                    <LiveWaveform active={speakingTip} palette={palette} barCount={5} height={14} />
                  </Pressable>
                </View>
              </MotionReveal>
            ) : (
              <Pressable
                onPress={handleTapSlo}
                accessibilityRole="button"
                style={({ pressed }) => [
                  styles.tapSloHint,
                  {
                    backgroundColor: palette.surfaceGlass,
                    borderColor: palette.borderSubtle,
                    opacity: pressed ? 0.78 : 1,
                  },
                  Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
                ]}
              >
                <LiveWaveform active={false} palette={palette} barCount={5} height={12} />
                <Text style={{ color: palette.primaryInk, fontSize: 12, fontWeight: '700' }}>
                  Tap Slo for a spoken English tip
                </Text>
              </Pressable>
            )}
          </View>

          {/* Frosted Glass Goal Card with Mastery Ring + Gentler-Streak Calm Rhythm */}
          <View style={styles.padded}>
            <View
              style={[
                styles.goalCard,
                {
                  backgroundColor: palette.surfaceGlass,
                  borderColor: palette.borderSubtle,
                },
                Platform.OS === 'web'
                  ? ({
                      backdropFilter: 'blur(18px)',
                      WebkitBackdropFilter: 'blur(18px)',
                      boxShadow:
                        palette.mode === 'dark'
                          ? '0 18px 40px rgba(0, 0, 0, 0.36)'
                          : '0 18px 40px rgba(2, 119, 189, 0.10)',
                    } as unknown as ViewStyle)
                  : styles.nativeShadow,
              ]}
            >
              {/* Level Track Selector */}
              <View style={[styles.levelTrackRow, { backgroundColor: palette.surfaceAlt }]}>
                {TRACK_LEVELS.map((lvl) => {
                  const selected = activeTrack === lvl;
                  return (
                    <Pressable
                      key={lvl}
                      onPress={() => {
                        playTapPop();
                        triggerHaptic('light');
                        setActiveTrack(lvl);
                        setPeekWarmupHint(false);
                      }}
                      accessibilityRole="tab"
                      accessibilityState={{ selected }}
                      style={[
                        styles.levelBtn,
                        {
                          backgroundColor: selected ? palette.surface : 'transparent',
                        },
                        selected && Platform.OS === 'web'
                          ? ({ boxShadow: '0 2px 8px rgba(2, 119, 189, 0.10)' } as unknown as ViewStyle)
                          : null,
                        Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
                      ]}
                    >
                      <Text
                        style={{
                          color: selected ? palette.primaryInk : palette.inkMuted,
                          fontSize: 12.5,
                          fontWeight: selected ? '800' : '600',
                        }}
                      >
                        {lvl === 'A1' ? 'Beginner A1' : lvl === 'A2' ? 'Builder A2' : 'Fluent B1'}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              {/* Editorial Goal Title + Circular Mastery Ring */}
              <View style={styles.goalSummaryRow}>
                <View style={{ flex: 1 }}>
                  <Text
                    style={{
                      color: palette.ink,
                      fontSize: type.h1 - 2,
                      fontWeight: '800',
                      letterSpacing: -0.5,
                      lineHeight: (type.h1 - 2) * 1.22,
                    }}
                  >
                    {trackMeta.goalTitle}
                  </Text>
                  <Text
                    style={{
                      color: palette.primaryInk,
                      fontSize: 12.5,
                      fontWeight: '700',
                      marginTop: 5,
                    }}
                  >
                    {completedInTrack} of {steps.length} milestones achieved
                  </Text>
                </View>

                <MasteryRing percent={progressPct} size={64} strokeWidth={6} palette={palette} />
              </View>

              <Text
                style={{
                  color: palette.inkMuted,
                  fontSize: type.bodySmall,
                  lineHeight: type.lineHeightBody - 2,
                  marginTop: 8,
                }}
              >
                {trackMeta.goalDescription}
              </Text>

              <CalmRhythmStrip
                currentStreak={profile.currentStreak}
                dailyMinutes={profile.dailyMinutes}
                palette={palette}
              />

              {/* Harmonious Luminous Azure-Sky CTA */}
              <ActionButton
                label={
                  completedInTrack === steps.length
                    ? `Review Step ${nextStep.stepNumber}: ${nextStep.title}`
                    : `Start Step ${nextStep.stepNumber}: ${nextStep.title}`
                }
                onPress={() => router.push(`/step/${nextStep.id}`)}
                palette={palette}
                variant="primary"
                fontSize={type.body - 0.5}
                style={{ marginTop: 16 }}
              />
            </View>
          </View>
        </View>

        {/* Instant 1-Tap Listen & Peek Warm-Up Card with Live Waveform */}
        {warmupItem ? (
          <View style={styles.warmupWrap}>
            <View
              style={[
                styles.warmupCard,
                {
                  backgroundColor: palette.surfaceAlt,
                  borderColor: palette.borderSubtle,
                },
              ]}
            >
              <View style={styles.warmupTop}>
                <View style={styles.warmupTitleRow}>
                  <LiveWaveform active={speakingWarmup} palette={palette} barCount={5} height={14} />
                  <Text style={{ color: palette.primaryInk, fontSize: 12.5, fontWeight: '700' }}>
                    Quick listen warm-up
                  </Text>
                </View>
                <Text style={{ color: palette.inkMuted, fontSize: 12, fontWeight: '600' }}>
                  Step {nextStep.stepNumber}
                </Text>
              </View>

              <Text
                style={{
                  color: palette.ink,
                  fontSize: type.body + 0.5,
                  fontWeight: '700',
                  marginTop: 7,
                }}
              >
                "{warmupItem.spokenText}"
              </Text>

              {peekWarmupHint ? (
                <MotionReveal durationMs={180} distance={4}>
                  <Text style={{ color: palette.primaryInk, fontSize: 12.5, fontWeight: '600', marginTop: 5 }}>
                    Tip: {warmupItem.hint}
                  </Text>
                </MotionReveal>
              ) : null}

              <View style={styles.warmupBtns}>
                <Pressable
                  onPress={() => handlePlayWarmup(false)}
                  accessibilityRole="button"
                  style={({ pressed }) => [
                    styles.warmupPill,
                    { backgroundColor: palette.surface, opacity: pressed ? 0.78 : 1 },
                    Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
                  ]}
                >
                  <Text style={{ color: palette.primaryInk, fontSize: 13, fontWeight: '700' }}>
                    {speakingWarmup ? 'Playing...' : 'Hear 1x'}
                  </Text>
                </Pressable>
                <Pressable
                  onPress={() => handlePlayWarmup(true)}
                  accessibilityRole="button"
                  style={({ pressed }) => [
                    styles.warmupPill,
                    { backgroundColor: palette.surface, opacity: pressed ? 0.78 : 1 },
                    Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
                  ]}
                >
                  <SlowPaceIcon size={14} color={palette.inkMuted} />
                  <Text style={{ color: palette.inkMuted, fontSize: 13, fontWeight: '700' }}>
                    0.7x
                  </Text>
                </Pressable>
                <Pressable
                  onPress={() => {
                    playTapPop();
                    setPeekWarmupHint((v) => !v);
                  }}
                  accessibilityRole="button"
                  style={({ pressed }) => [
                    styles.warmupPill,
                    { backgroundColor: palette.surface, opacity: pressed ? 0.78 : 1 },
                    Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
                  ]}
                >
                  <Text style={{ color: palette.ink, fontSize: 13, fontWeight: '600' }}>
                    {peekWarmupHint ? 'Hide tip' : 'Peek tip'}
                  </Text>
                </Pressable>
                <Pressable
                  onPress={() => {
                    playTapPop();
                    router.push(`/step/${nextStep.id}`);
                  }}
                  accessibilityRole="button"
                  style={({ pressed }) => [
                    styles.warmupPill,
                    { backgroundColor: palette.primarySoft, opacity: pressed ? 0.78 : 1 },
                    Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
                  ]}
                >
                  <Text style={{ color: palette.primarySoftText, fontSize: 13, fontWeight: '700' }}>
                    Practice →
                  </Text>
                </Pressable>
              </View>
            </View>
          </View>
        ) : null}

        {/* Step-by-Step Vertical Learning Roadmap */}
        <View style={styles.roadmapSection}>
          <View style={styles.roadmapHeader}>
            <Text style={{ color: palette.ink, fontSize: type.h2, fontWeight: '800', letterSpacing: -0.3 }}>
              Step-by-step path
            </Text>
            <Pressable
              onPress={() => {
                playTapPop();
                router.push('/(tabs)/scenes');
              }}
              accessibilityRole="button"
              style={({ pressed }) => [
                { opacity: pressed ? 0.65 : 1, paddingVertical: 4 },
                Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
              ]}
            >
              <Text style={{ color: palette.primaryInk, fontSize: 13.5, fontWeight: '700' }}>
                Live scenes →
              </Text>
            </Pressable>
          </View>

          <View style={styles.timeline}>
            {steps.map((step, index) => {
              const done = lessonProgress[step.id]?.status === 'completed';
              const isCurrent = step.id === nextStep.id && !done;
              const isLast = index === steps.length - 1;
              const previewRule = step.keyTakeaways[0];

              return (
                <View key={step.id} style={styles.timelineRow}>
                  <View style={styles.railCol}>
                    <View
                      style={[
                        styles.stepNode,
                        {
                          backgroundColor: done
                            ? palette.primaryBright
                            : isCurrent
                            ? palette.surface
                            : palette.surfaceAlt,
                          borderColor: done
                            ? palette.primaryBright
                            : isCurrent
                            ? palette.accentPop
                            : palette.borderSubtle,
                          borderWidth: isCurrent ? 2.5 : 1.5,
                        },
                      ]}
                    >
                      {done ? (
                        <CheckMarkIcon size={15} color="#051928" />
                      ) : (
                        <Text
                          style={{
                            color: isCurrent ? palette.accent : palette.inkMuted,
                            fontSize: 13,
                            fontWeight: '800',
                          }}
                        >
                          {step.stepNumber}
                        </Text>
                      )}
                    </View>
                    {!isLast ? (
                      <View
                        style={[
                          styles.railLine,
                          {
                            backgroundColor: done
                              ? palette.primaryBright
                              : palette.borderSubtle,
                          },
                        ]}
                      />
                    ) : null}
                  </View>

                  <Pressable
                    onPress={() => {
                      playTapPop();
                      triggerHaptic('light');
                      router.push(`/step/${step.id}`);
                    }}
                    accessibilityRole="button"
                    accessibilityLabel={`Step ${step.stepNumber}: ${step.title}`}
                    style={({ pressed }) => [
                      styles.stepCard,
                      {
                        backgroundColor: palette.surface,
                        borderColor: isCurrent
                          ? palette.primaryBright
                          : palette.borderSubtle,
                        borderWidth: isCurrent ? 1.75 : 1,
                        opacity: pressed ? 0.88 : 1,
                        transform: [{ scale: pressed ? 0.985 : 1 }],
                      },
                      Platform.OS === 'web'
                        ? ({
                            cursor: 'pointer',
                            transition:
                              'transform 140ms cubic-bezier(0.23, 1, 0.32, 1), box-shadow 150ms ease',
                            boxShadow: isCurrent
                              ? '0 10px 26px rgba(56, 189, 248, 0.16)'
                              : '0 4px 14px rgba(2, 119, 189, 0.05)',
                          } as unknown as ViewStyle)
                        : null,
                    ]}
                  >
                    <View style={styles.stepTopLine}>
                      <Text
                        style={{
                          color: done
                            ? palette.primaryInk
                            : isCurrent
                            ? palette.accent
                            : palette.inkMuted,
                          fontSize: 12,
                          fontWeight: '700',
                        }}
                      >
                        {done
                          ? `Achieved: ${step.achievementName}`
                          : `Unlocks: ${step.achievementName}`}
                      </Text>
                      <Text style={{ color: palette.inkMuted, fontSize: 12, fontWeight: '600' }}>
                        {step.estimatedMinutes}m
                      </Text>
                    </View>

                    <Text
                      style={{
                        color: palette.ink,
                        fontSize: type.body + 0.5,
                        fontWeight: '700',
                        marginTop: 4,
                      }}
                    >
                      {step.title}
                    </Text>
                    <Text
                      style={{
                        color: palette.inkMuted,
                        fontSize: type.bodySmall - 0.5,
                        lineHeight: (type.bodySmall - 0.5) * 1.4,
                        marginTop: 3,
                      }}
                    >
                      {step.subtitle}
                    </Text>

                    {previewRule ? (
                      <View style={[styles.ruleChip, { backgroundColor: palette.surfaceAlt }]}>
                        <Text
                          numberOfLines={1}
                          style={{
                            color: palette.primaryInk,
                            fontSize: 12,
                            fontWeight: '600',
                          }}
                        >
                          {previewRule}
                        </Text>
                      </View>
                    ) : null}
                  </Pressable>
                </View>
              );
            })}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scrollContent: {
    paddingBottom: 112,
  },
  heroWrap: {
    position: 'relative',
    paddingBottom: 8,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 22,
    paddingTop: 14,
    paddingBottom: 2,
  },
  topRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  milestonePill: {
    minHeight: 38,
    paddingHorizontal: 12,
    borderRadius: 19,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sloSpotlight: {
    marginTop: 4,
    marginBottom: 12,
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  tapSloHint: {
    marginTop: 4,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: 15,
    borderWidth: 1,
  },
  sloSpeechCard: {
    marginTop: 6,
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderRadius: 16,
    borderWidth: 1,
  },
  tinyHearBtn: {
    minWidth: 42,
    height: 36,
    paddingHorizontal: 9,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  padded: {
    paddingHorizontal: 20,
  },
  goalCard: {
    borderRadius: RADII.card,
    borderWidth: 1,
    padding: 18,
  },
  levelTrackRow: {
    flexDirection: 'row',
    borderRadius: 14,
    padding: 4,
    gap: 4,
  },
  levelBtn: {
    flex: 1,
    minHeight: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  goalSummaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginTop: 15,
  },
  warmupWrap: {
    paddingHorizontal: 20,
    marginTop: 14,
  },
  warmupCard: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 15,
  },
  warmupTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  warmupTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  warmupBtns: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 12,
  },
  warmupPill: {
    minHeight: 38,
    paddingHorizontal: 12,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  roadmapSection: {
    paddingHorizontal: 20,
    marginTop: 22,
  },
  roadmapHeader: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  timeline: {
    gap: 0,
  },
  timelineRow: {
    flexDirection: 'row',
    gap: 12,
  },
  railCol: {
    width: 32,
    alignItems: 'center',
  },
  stepNode: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 14,
  },
  railLine: {
    width: 2,
    flex: 1,
    marginVertical: 4,
  },
  stepCard: {
    flex: 1,
    borderRadius: 20,
    padding: 15,
    marginBottom: 12,
  },
  stepTopLine: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  ruleChip: {
    marginTop: 9,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
  },
  nativeShadow: {
    shadowColor: '#0277BD',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 4,
  },
});
