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
import { SloCompanion } from '../../src/components/companion/SloCompanion';
import { AmbientAuraBackground } from '../../src/components/ui/AmbientAuraBackground';
import { ActionButton } from '../../src/components/ui/Primitives';
import { CheckMarkIcon, ThemeToggleIcon } from '../../src/components/ui/SayloIcons';
import {
  getStepsForLevel,
  LEVEL_TRACK_GOALS,
  MASTERY_STEPS,
} from '../../src/data/masteryPath';
import { useSayloStore } from '../../src/store/useSayloStore';
import { getPalette, getTypography, RADII } from '../../src/theme/tokens';
import type { CefrLevel } from '../../src/types/saylo';

const TRACK_LEVELS: CefrLevel[] = ['A1', 'A2', 'B1'];

export default function MasteryPathHomeScreen() {
  const router = useRouter();
  const profile = useSayloStore((s) => s.profile);
  const lessonProgress = useSayloStore((s) => s.lessonProgress);
  const srsCards = useSayloStore((s) => s.srsCards);
  const updateProfile = useSayloStore((s) => s.updateProfile);

  const palette = getPalette(profile.themeMode);
  const type = getTypography(profile.fontScale);

  const [activeTrack, setActiveTrack] = useState<CefrLevel>(profile.cefrLevel);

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

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: palette.canvas }]}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Ethereal Pure White + Blurred #D63694 Hot Pink & Sky Blue Atmosphere */}
        <View style={styles.heroWrap}>
          <AmbientAuraBackground palette={palette} height={410} />

          {/* Minimal Top Bar */}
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
              <View
                style={[
                  styles.milestonePill,
                  {
                    backgroundColor: palette.surfaceGlass,
                    borderColor: palette.borderSubtle,
                  },
                ]}
              >
                <View style={[styles.pinkSparkDot, { backgroundColor: palette.accentPop }]} />
                <Text style={{ color: palette.ink, fontSize: 12.5, fontWeight: '700' }}>
                  {totalAchievements}/{MASTERY_STEPS.length} achieved
                </Text>
              </View>

              <Pressable
                onPress={() =>
                  void updateProfile({
                    themeMode: palette.mode === 'dark' ? 'light' : 'dark',
                  })
                }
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

          {/* BIG Prominent Floating Hot Pink Slo Centerpiece */}
          <View style={styles.sloSpotlight}>
            <SloCompanion
              cards={srsCards}
              palette={palette}
              size="hero"
              mood={completedInTrack > 0 ? 'happy' : 'encourage'}
              showOrbit
              onPress={() => router.push(`/step/${nextStep.id}`)}
            />
          </View>

          {/* Frosted Glass Goal Card letting the #D63694 Pink + Sky Blue Aura breathe behind it */}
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
                      backdropFilter: 'blur(16px)',
                      WebkitBackdropFilter: 'blur(16px)',
                      boxShadow:
                        palette.mode === 'dark'
                          ? '0 16px 38px rgba(0,0,0,0.34)'
                          : '0 16px 38px rgba(10, 25, 41, 0.08)',
                    } as unknown as ViewStyle)
                  : styles.nativeShadow,
              ]}
            >
              {/* Level Track Selector (Beginner A1 / Elementary A2 / Intermediate B1) */}
              <View style={[styles.levelTrackRow, { backgroundColor: palette.surfaceAlt }]}>
                {TRACK_LEVELS.map((lvl) => {
                  const selected = activeTrack === lvl;
                  return (
                    <Pressable
                      key={lvl}
                      onPress={() => setActiveTrack(lvl)}
                      accessibilityRole="tab"
                      accessibilityState={{ selected }}
                      style={[
                        styles.levelBtn,
                        {
                          backgroundColor: selected ? palette.surface : 'transparent',
                        },
                        Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
                      ]}
                    >
                      <Text
                        style={{
                          color: selected ? palette.ink : palette.inkMuted,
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

              <Text
                style={{
                  color: palette.ink,
                  fontSize: type.h1 - 1,
                  fontWeight: '800',
                  letterSpacing: -0.5,
                  marginTop: 14,
                }}
              >
                {trackMeta.goalTitle}
              </Text>
              <Text
                style={{
                  color: palette.inkMuted,
                  fontSize: type.bodySmall,
                  lineHeight: type.lineHeightBody - 2,
                  marginTop: 4,
                }}
              >
                {trackMeta.goalDescription}
              </Text>

              {/* Track Progress Bar */}
              <View style={styles.progressHeader}>
                <Text style={{ color: palette.primaryInk, fontSize: 12.5, fontWeight: '700' }}>
                  {completedInTrack} of {steps.length} milestones achieved
                </Text>
                <Text style={{ color: palette.inkMuted, fontSize: 12.5, fontWeight: '700' }}>
                  {progressPct}%
                </Text>
              </View>
              <View style={[styles.progressTrack, { backgroundColor: palette.surfaceAlt }]}>
                <View
                  style={[
                    styles.progressFill,
                    {
                      backgroundColor: palette.primaryBright,
                      width: `${Math.max(6, progressPct)}%`,
                    },
                  ]}
                />
              </View>

              {/* Crisp Midnight-Ink / Sky CTA (Not Hot Pink — Pink lives in Slo & the Aura!) */}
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

        {/* Step-by-Step Vertical Learning Roadmap */}
        <View style={styles.roadmapSection}>
          <View style={styles.roadmapHeader}>
            <Text style={{ color: palette.ink, fontSize: type.h2, fontWeight: '800', letterSpacing: -0.3 }}>
              Step-by-step path
            </Text>
            <Pressable
              onPress={() => router.push('/(tabs)/scenes')}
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

              return (
                <View key={step.id} style={styles.timelineRow}>
                  {/* Vertical connecting spine + milestone node */}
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
                        <CheckMarkIcon size={15} color="#082032" />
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

                  {/* Step Card */}
                  <Pressable
                    onPress={() => router.push(`/step/${step.id}`)}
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
                        opacity: pressed ? 0.86 : 1,
                      },
                      Platform.OS === 'web'
                        ? ({
                            cursor: 'pointer',
                            boxShadow: isCurrent
                              ? '0 10px 26px rgba(56, 189, 248, 0.14)'
                              : '0 4px 14px rgba(10, 25, 41, 0.04)',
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
  pinkSparkDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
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
    marginTop: 2,
    marginBottom: -10,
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
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 14,
    marginBottom: 6,
  },
  progressTrack: {
    height: 6,
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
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
  nativeShadow: {
    shadowColor: '#0A2A4A',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.08,
    shadowRadius: 20,
    elevation: 4,
  },
});
