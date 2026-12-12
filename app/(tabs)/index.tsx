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
import { getStepsForLevel, LEVEL_TRACK_GOALS } from '../../src/data/masteryPath';
import { triggerHaptic } from '../../src/services/haptics';
import { playTapPop } from '../../src/services/sound';
import { useSayloStore } from '../../src/store/useSayloStore';
import { getPalette, getTypography, RADII } from '../../src/theme/tokens';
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

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: palette.canvas }]}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.heroWrap}>
          <AmbientAuraBackground palette={palette} height={380} />

          {/* Clean Top Bar */}
          <View style={styles.topRow}>
            <Text style={{ color: palette.ink, fontSize: 22, fontWeight: '800', letterSpacing: -0.6 }}>
              Saylo<Text style={{ color: palette.accentPop, fontWeight: '900' }}>.</Text>
            </Text>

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
              <ThemeToggleIcon size={17} color={palette.ink} isDark={palette.mode === 'dark'} />
            </Pressable>
          </View>

          {/* Simple Iconic Slo Centerpiece */}
          <View style={styles.sloStage}>
            <SloCompanion
              palette={palette}
              size="hero"
              mood={completedCount === steps.length && steps.length > 0 ? 'celebrate' : 'calm'}
              onPress={() => router.push(`/step/${nextStep.id}`)}
            />
          </View>

          {/* ONE Focused Frosted Goal Card */}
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
                          ? '0 16px 36px rgba(0, 0, 0, 0.34)'
                          : '0 16px 36px rgba(2, 119, 189, 0.09)',
                    } as unknown as ViewStyle)
                  : styles.nativeShadow,
              ]}
            >
              {/* Compact A1 -> C1 Level Switch */}
              <View style={[styles.levelRow, { backgroundColor: palette.surfaceAlt }]}>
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
                        styles.levelBtn,
                        { backgroundColor: selected ? palette.surface : 'transparent' },
                        Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
                      ]}
                    >
                      <Text
                        style={{
                          color: selected ? palette.primaryInk : palette.inkMuted,
                          fontSize: 13,
                          fontWeight: selected ? '800' : '600',
                        }}
                      >
                        {lvl}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              <Text
                style={{
                  color: palette.ink,
                  fontSize: type.h1 - 2,
                  fontWeight: '800',
                  letterSpacing: -0.5,
                  marginTop: 14,
                }}
              >
                {trackMeta.goalTitle}
              </Text>

              {/* Clean Single Progress Bar */}
              <View style={styles.progressMeta}>
                <Text style={{ color: palette.inkMuted, fontSize: 12.5, fontWeight: '600' }}>
                  {trackMeta.label}
                </Text>
                <Text style={{ color: palette.primaryInk, fontSize: 12.5, fontWeight: '700', fontVariant: ['tabular-nums'] }}>
                  {completedCount}/{steps.length} done
                </Text>
              </View>
              <View style={[styles.progressTrack, { backgroundColor: palette.surfaceAlt }]}>
                <View
                  style={[
                    styles.progressFill,
                    {
                      backgroundColor: palette.primaryBright,
                      width: `${Math.max(8, progressPct)}%`,
                    },
                  ]}
                />
                <View
                  style={[
                    styles.progressPinkTip,
                    {
                      backgroundColor: palette.accentPop,
                    },
                  ]}
                />
              </View>

              {/* ONE Single Primary Action */}
              <ActionButton
                label={`Step ${nextStep.stepNumber}: ${nextStep.title}`}
                onPress={() => router.push(`/step/${nextStep.id}`)}
                palette={palette}
                variant="primary"
                fontSize={type.body - 0.5}
                style={{ marginTop: 16 }}
              />
            </View>
          </View>
        </View>

        {/* Clean Airy Step-by-Step Path */}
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
                      <CheckMarkIcon size={14} color="#051928" />
                    ) : (
                      <Text
                        style={{
                          color: isCurrent ? palette.accent : palette.inkMuted,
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
                        { backgroundColor: done ? palette.primaryBright : palette.borderSubtle },
                      ]}
                    />
                  ) : null}
                </View>

                <Pressable
                  onPress={() => {
                    playTapPop();
                    router.push(`/step/${step.id}`);
                  }}
                  accessibilityRole="button"
                  accessibilityLabel={`Step ${step.stepNumber}: ${step.title}`}
                  style={({ pressed }) => [
                    styles.stepRow,
                    {
                      backgroundColor: palette.surface,
                      borderColor: isCurrent ? palette.primaryBright : palette.borderSubtle,
                      borderWidth: isCurrent ? 1.5 : 1,
                      opacity: pressed ? 0.85 : 1,
                    },
                    Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
                  ]}
                >
                  <View style={{ flex: 1 }}>
                    <Text style={{ color: palette.ink, fontSize: type.body, fontWeight: '700' }}>
                      {step.title}
                    </Text>
                    <Text
                      numberOfLines={1}
                      style={{ color: palette.inkMuted, fontSize: 12.5, marginTop: 2 }}
                    >
                      Learn · Practice · Speak
                    </Text>
                  </View>
                  <Text style={{ color: palette.inkMuted, fontSize: 12, fontWeight: '600' }}>
                    {step.estimatedMinutes}m
                  </Text>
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
  safe: { flex: 1 },
  scrollContent: {
    paddingBottom: 110,
  },
  heroWrap: {
    position: 'relative',
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 22,
    paddingTop: 14,
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sloStage: {
    marginTop: 4,
    marginBottom: 8,
    alignItems: 'center',
  },
  padded: {
    paddingHorizontal: 20,
  },
  goalCard: {
    borderRadius: RADII.card,
    borderWidth: 1,
    padding: 18,
  },
  levelRow: {
    flexDirection: 'row',
    borderRadius: 12,
    padding: 3,
    gap: 3,
  },
  levelBtn: {
    flex: 1,
    minHeight: 36,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 12,
    marginBottom: 6,
  },
  progressTrack: {
    height: 7,
    borderRadius: 4,
    overflow: 'hidden',
    flexDirection: 'row',
    alignItems: 'center',
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
  },
  progressPinkTip: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    marginLeft: -4,
  },
  listSection: {
    paddingHorizontal: 20,
    marginTop: 20,
  },
  rowWrap: {
    flexDirection: 'row',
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
    marginVertical: 4,
  },
  stepRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderRadius: 18,
    paddingHorizontal: 15,
    paddingVertical: 14,
    marginBottom: 10,
  },
  nativeShadow: {
    shadowColor: '#0277BD',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 4,
  },
});
