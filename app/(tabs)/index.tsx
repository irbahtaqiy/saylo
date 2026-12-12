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
import { CheckMarkIcon, MicIcon, ThemeToggleIcon } from '../../src/components/ui/SayloIcons';
import { getStepsForLevel, LEVEL_TRACK_GOALS } from '../../src/data/masteryPath';
import { triggerHaptic } from '../../src/services/haptics';
import { playTapPop } from '../../src/services/sound';
import { useSayloStore } from '../../src/store/useSayloStore';
import { getPalette, getTypography } from '../../src/theme/tokens';
import type { CefrLevel } from '../../src/types/saylo';

const LEVELS: CefrLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1'];

export default function LearnHomeScreen() {
  const router = useRouter();
  const profile = useSayloStore((s) => s.profile);
  const lessonProgress = useSayloStore((s) => s.lessonProgress);
  const updateProfile = useSayloStore((s) => s.updateProfile);

  const palette = getPalette(profile.themeMode);
  const type = getTypography(profile.fontScale);

  const [activeLevel, setActiveLevel] = useState<CefrLevel>(profile.cefrLevel);

  const trackMeta = LEVEL_TRACK_GOALS[activeLevel];
  const steps = useMemo(() => getStepsForLevel(activeLevel), [activeLevel]);

  const completedCount = useMemo(
    () => steps.filter((st) => lessonProgress[st.id]?.status === 'completed').length,
    [steps, lessonProgress]
  );

  const nextStep =
    steps.find((st) => lessonProgress[st.id]?.status !== 'completed') ?? steps[0];

  const progressPct =
    steps.length > 0 ? Math.round((completedCount / steps.length) * 100) : 0;

  const stageBg = palette.mode === 'dark' ? '#102238' : '#0F172A';

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: palette.canvas }]}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Architectural Top Bar */}
        <View style={styles.topRow}>
          <Text style={{ color: palette.ink, fontSize: 22, fontWeight: '800', letterSpacing: -0.6 }}>
            Saylo<Text style={{ color: palette.accentPop, fontWeight: '900' }}>.</Text>
          </Text>

          <View style={styles.topActions}>
            <View style={[styles.levelRail, { backgroundColor: palette.surfaceAlt, borderColor: palette.borderSubtle }]}>
              {LEVELS.map((lvl) => {
                const selected = activeLevel === lvl;
                return (
                  <Pressable
                    key={lvl}
                    onPress={() => {
                      playTapPop();
                      triggerHaptic('light');
                      setActiveLevel(lvl);
                    }}
                    accessibilityRole="tab"
                    accessibilityState={{ selected }}
                    style={[
                      styles.levelPill,
                      { backgroundColor: selected ? palette.primary : 'transparent' },
                      Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
                    ]}
                  >
                    <Text
                      style={{
                        color: selected ? '#FFFFFF' : palette.inkMuted,
                        fontSize: 11.5,
                        fontWeight: selected ? '800' : '600',
                      }}
                    >
                      {lvl}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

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
                  backgroundColor: palette.surfaceAlt,
                  opacity: pressed ? 0.78 : 1,
                },
                Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
              ]}
            >
              <ThemeToggleIcon size={17} color={palette.ink} isDark={palette.mode === 'dark'} />
            </Pressable>
          </View>
        </View>

        {/* Signature Dark-Ink Active Stage Hero Card */}
        <View style={[styles.stageCard, { backgroundColor: stageBg }]}>
          <View style={styles.stageTopRow}>
            <View style={styles.stageCopy}>
              <View style={styles.stageTagRow}>
                <View style={[styles.pinkDot, { backgroundColor: '#FF2E93' }]} />
                <Text style={{ color: '#7DD3FC', fontSize: 11.5, fontWeight: '800', letterSpacing: 0.5 }}>
                  {activeLevel} · STEP {String(nextStep.stepNumber).padStart(2, '0')}
                </Text>
              </View>
              <Text
                style={{
                  color: '#FFFFFF',
                  fontSize: type.h1,
                  fontWeight: '800',
                  letterSpacing: -0.6,
                  lineHeight: 28,
                  marginTop: 8,
                }}
              >
                {nextStep.title}
              </Text>
              <Text
                style={{
                  color: '#94A3B8',
                  fontSize: 13,
                  lineHeight: 18,
                  marginTop: 4,
                }}
              >
                {trackMeta.goalTitle}
              </Text>
            </View>

            <View style={styles.stageMascot}>
              <SloCompanion
                palette={palette}
                size="medium"
                mood={completedCount === steps.length && steps.length > 0 ? 'celebrate' : 'calm'}
                onPress={() => router.push(`/step/${nextStep.id}`)}
              />
            </View>
          </View>

          {/* Crisp Progress Bar inside Stage */}
          <View style={styles.progressMeta}>
            <Text style={{ color: '#CBD5E1', fontSize: 12, fontWeight: '600' }}>
              {trackMeta.label}
            </Text>
            <Text style={{ color: '#38BDF8', fontSize: 12, fontWeight: '700', fontVariant: ['tabular-nums'] }}>
              {completedCount}/{steps.length} done
            </Text>
          </View>
          <View style={styles.progressTrack}>
            <View
              style={[
                styles.progressFill,
                { width: `${Math.max(8, progressPct)}%` },
              ]}
            />
            <View style={styles.progressPinkTip} />
          </View>

          {/* Dual Tactile Actions */}
          <View style={styles.stageActions}>
            <Pressable
              onPress={() => {
                playTapPop();
                triggerHaptic('light');
                router.push(`/step/${nextStep.id}`);
              }}
              accessibilityRole="button"
              style={({ pressed }) => [
                styles.stagePrimaryBtn,
                { opacity: pressed ? 0.88 : 1 },
                Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
              ]}
            >
              <Text style={{ color: '#FFFFFF', fontSize: 15, fontWeight: '800' }}>
                Start Step {nextStep.stepNumber}
              </Text>
            </Pressable>

            <Pressable
              onPress={() => {
                playTapPop();
                triggerHaptic('light');
                router.push('/(tabs)/practice');
              }}
              accessibilityRole="button"
              accessibilityLabel="Open Speak Lab"
              style={({ pressed }) => [
                styles.stageSpeakBtn,
                { opacity: pressed ? 0.85 : 1 },
                Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
              ]}
            >
              <MicIcon size={17} color="#FFFFFF" />
              <Text style={{ color: '#FFFFFF', fontSize: 13.5, fontWeight: '700' }}>
                Speak
              </Text>
            </Pressable>
          </View>
        </View>

        {/* 2-Column Bento Quick-Launch Grid */}
        <View style={styles.bentoGrid}>
          <Pressable
            onPress={() => {
              playTapPop();
              router.push('/(tabs)/practice');
            }}
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.bentoCard,
              {
                backgroundColor: palette.surfaceAlt,
                borderColor: palette.borderSubtle,
                opacity: pressed ? 0.88 : 1,
              },
              Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
            ]}
          >
            <Text style={{ color: palette.primaryInk, fontSize: 11.5, fontWeight: '800', letterSpacing: 0.4 }}>
              VOICE LAB
            </Text>
            <Text style={{ color: palette.ink, fontSize: 16, fontWeight: '800', marginTop: 4 }}>
              Shadow & Score
            </Text>
            <Text style={{ color: palette.inkMuted, fontSize: 12, marginTop: 3 }}>
              Pronunciation drills
            </Text>
          </Pressable>

          <Pressable
            onPress={() => {
              playTapPop();
              router.push('/(tabs)/practice');
            }}
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.bentoCard,
              {
                backgroundColor: palette.surface,
                borderColor: palette.borderSubtle,
                opacity: pressed ? 0.88 : 1,
              },
              Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
            ]}
          >
            <View style={styles.bentoHeader}>
              <Text style={{ color: palette.accentPop, fontSize: 11.5, fontWeight: '800', letterSpacing: 0.4 }}>
                LIVE SCENES
              </Text>
              <View style={[styles.pinkDot, { backgroundColor: palette.accentPop }]} />
            </View>
            <Text style={{ color: palette.ink, fontSize: 16, fontWeight: '800', marginTop: 4 }}>
              Real Dialogues
            </Text>
            <Text style={{ color: palette.inkMuted, fontSize: 12, marginTop: 3 }}>
              Cafe, airport & work
            </Text>
          </Pressable>
        </View>

        {/* Connected Milestone Path */}
        <View style={styles.pathHeader}>
          <Text style={{ color: palette.ink, fontSize: 16, fontWeight: '800', letterSpacing: -0.3 }}>
            {activeLevel} Mastery Path
          </Text>
          <Text style={{ color: palette.inkMuted, fontSize: 12.5, fontWeight: '600' }}>
            {steps.length} lessons
          </Text>
        </View>

        <View style={styles.listSection}>
          {steps.map((step, index) => {
            const done = lessonProgress[step.id]?.status === 'completed';
            const isCurrent = step.id === nextStep.id && !done;
            const isLast = index === steps.length - 1;

            return (
              <View key={step.id} style={styles.rowWrap}>
                <View style={styles.railCol}>
                  <View
                    style={[
                      styles.node,
                      {
                        backgroundColor: done
                          ? palette.primary
                          : isCurrent
                          ? palette.surface
                          : palette.surfaceAlt,
                        borderColor: done
                          ? palette.primary
                          : isCurrent
                          ? palette.accentPop
                          : palette.borderSubtle,
                        borderWidth: isCurrent ? 2.5 : 1.5,
                      },
                    ]}
                  >
                    {done ? (
                      <CheckMarkIcon size={14} color="#FFFFFF" />
                    ) : (
                      <Text
                        style={{
                          color: isCurrent ? palette.accentPop : palette.inkMuted,
                          fontSize: 12.5,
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
                        { backgroundColor: done ? palette.primary : palette.borderSubtle },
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
                  style={({ pressed }) => [
                    styles.stepCard,
                    {
                      backgroundColor: isCurrent ? palette.surfaceAlt : palette.surface,
                      borderColor: isCurrent ? palette.primary : palette.borderSubtle,
                      opacity: pressed ? 0.85 : 1,
                    },
                    Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
                  ]}
                >
                  <View style={{ flex: 1 }}>
                    <Text
                      style={{
                        color: palette.ink,
                        fontSize: type.body,
                        fontWeight: isCurrent ? '800' : '700',
                      }}
                    >
                      {step.title}
                    </Text>
                    <Text
                      style={{
                        color: palette.inkMuted,
                        fontSize: 12.5,
                        marginTop: 2,
                      }}
                      numberOfLines={1}
                    >
                      {step.subtitle}
                    </Text>
                  </View>
                  <View
                    style={[
                      styles.stepStatusPill,
                      {
                        backgroundColor: done
                          ? palette.surfaceAlt
                          : isCurrent
                          ? palette.accentPop
                          : palette.surfaceAlt,
                      },
                    ]}
                  >
                    <Text
                      style={{
                        color: done
                          ? palette.primaryInk
                          : isCurrent
                          ? '#FFFFFF'
                          : palette.inkMuted,
                        fontSize: 11.5,
                        fontWeight: '800',
                      }}
                    >
                      {done ? 'Done' : isCurrent ? 'Next' : 'Open'}
                    </Text>
                  </View>
                </Pressable>
              </View>
            );
          })}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 18,
    paddingTop: 10,
    paddingBottom: 116,
    gap: 16,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  topActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  levelRail: {
    flexDirection: 'row',
    padding: 3,
    borderRadius: 999,
    borderWidth: 1,
    gap: 2,
  },
  levelPill: {
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 999,
  },
  iconCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stageCard: {
    borderRadius: 26,
    padding: 18,
  },
  stageTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  stageCopy: {
    flex: 1,
  },
  stageTagRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  pinkDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  stageMascot: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 14,
  },
  progressTrack: {
    height: 7,
    borderRadius: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    marginTop: 6,
    overflow: 'hidden',
    flexDirection: 'row',
    alignItems: 'center',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#38BDF8',
    borderRadius: 4,
  },
  progressPinkTip: {
    width: 8,
    height: 7,
    backgroundColor: '#FF2E93',
    borderRadius: 4,
    marginLeft: -4,
  },
  stageActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 16,
  },
  stagePrimaryBtn: {
    flex: 1,
    minHeight: 48,
    borderRadius: 16,
    backgroundColor: '#0284C7',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  stageSpeakBtn: {
    minHeight: 48,
    borderRadius: 16,
    backgroundColor: '#FF2E93',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 16,
  },
  bentoGrid: {
    flexDirection: 'row',
    gap: 10,
  },
  bentoCard: {
    flex: 1,
    borderRadius: 20,
    borderWidth: 1,
    padding: 14,
  },
  bentoHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  pathHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  listSection: {
    gap: 2,
  },
  rowWrap: {
    flexDirection: 'row',
    alignItems: 'stretch',
    gap: 12,
  },
  railCol: {
    width: 30,
    alignItems: 'center',
  },
  node: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 14,
  },
  railLine: {
    width: 2,
    flex: 1,
    minHeight: 18,
    marginVertical: 3,
    borderRadius: 1,
  },
  stepCard: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderRadius: 18,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 13,
    marginBottom: 10,
  },
  stepStatusPill: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
});
