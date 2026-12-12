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
import Svg, { Path } from 'react-native-svg';
import { SloCompanion } from '../../src/components/companion/SloCompanion';
import { ActionButton } from '../../src/components/ui/Primitives';
import { CheckMarkIcon, MicIcon, ThemeToggleIcon } from '../../src/components/ui/SayloIcons';
import { getStepsForLevel, LEVEL_TRACK_GOALS } from '../../src/data/masteryPath';
import { triggerHaptic } from '../../src/services/haptics';
import { playTapPop } from '../../src/services/sound';
import { useSayloStore } from '../../src/store/useSayloStore';
import { getPalette, getTypography } from '../../src/theme/tokens';
import type { CefrLevel } from '../../src/types/saylo';

const LEVELS: CefrLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1'];

const DISPLAY_FONT =
  Platform.OS === 'web'
    ? "'Bricolage Grotesque', 'Plus Jakarta Sans', sans-serif"
    : undefined;

// Gentle organic horizontal sway offsets for the winding path (Gentler Streak × Headspace)
const PATH_OFFSETS = [0, 26, 38, 16, -6, 12];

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
        {/* Minimal Architectural Sky Sweep */}
        <View pointerEvents="none" style={styles.topSweep}>
          <Svg width="100%" height={190} viewBox="0 0 390 190" preserveAspectRatio="none">
            <Path
              d="M 190 0 L 390 0 L 390 156 C 325 168, 250 132, 214 68 C 198 40, 192 18, 190 0 Z"
              fill={palette.mode === 'dark' ? '#0D1E33' : '#F0F9FF'}
            />
          </Svg>
        </View>

        {/* Breathing Header */}
        <View style={styles.topRow}>
          <Text
            style={{
              color: palette.ink,
              fontSize: 23,
              fontWeight: '800',
              letterSpacing: -0.7,
              fontFamily: DISPLAY_FONT,
            }}
          >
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
                backgroundColor: palette.surface,
                borderColor: palette.borderSubtle,
                opacity: pressed ? 0.78 : 1,
              },
              Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
            ]}
          >
            <ThemeToggleIcon size={17} color={palette.ink} isDark={palette.mode === 'dark'} />
          </Pressable>
        </View>

        {/* Borderless Typographic CEFR Rail with sharp Hot-Pink underline */}
        <View style={[styles.levelRail, { borderBottomColor: palette.borderSubtle }]}>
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
                  styles.levelTab,
                  Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
                ]}
              >
                <Text
                  style={{
                    color: selected ? palette.ink : palette.inkMuted,
                    fontSize: 14,
                    fontWeight: selected ? '800' : '600',
                  }}
                >
                  {lvl}
                </Text>
                <View
                  style={[
                    styles.levelUnderline,
                    { backgroundColor: selected ? palette.accentPop : 'transparent' },
                  ]}
                />
              </Pressable>
            );
          })}
        </View>

        {/* Cardless Editorial Focal Anchor (Slo perched freely on open canvas) */}
        <View style={styles.heroSection}>
          <View style={styles.heroSplit}>
            <View style={{ flex: 1 }}>
              <Text
                style={{
                  color: palette.ink,
                  fontSize: 30,
                  fontWeight: '800',
                  letterSpacing: -0.9,
                  lineHeight: 35,
                  fontFamily: DISPLAY_FONT,
                }}
              >
                {nextStep.title}
              </Text>
              <Text
                style={{
                  color: palette.inkMuted,
                  fontSize: 14.5,
                  lineHeight: 21,
                  marginTop: 6,
                }}
              >
                {trackMeta.goalTitle}
              </Text>
            </View>

            <View style={styles.heroMascot}>
              <SloCompanion
                palette={palette}
                size="medium"
                mood={completedCount === steps.length && steps.length > 0 ? 'celebrate' : 'calm'}
                onPress={() => router.push(`/step/${nextStep.id}`)}
              />
            </View>
          </View>

          {/* Whisper-clean Progress River with sharp Hot-Pink Tip */}
          <View style={styles.progressHeader}>
            <Text style={{ color: palette.inkMuted, fontSize: 12.5, fontWeight: '600' }}>
              {trackMeta.label}
            </Text>
            <Text
              style={{
                color: palette.primaryInk,
                fontSize: 12.5,
                fontWeight: '700',
                fontVariant: ['tabular-nums'],
              }}
            >
              {completedCount} of {steps.length}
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
                styles.progressTip,
                { backgroundColor: palette.accentPop },
              ]}
            />
          </View>

          {/* One Clear Primary Pill + Quiet Inline Voice Trigger */}
          <View style={styles.heroActions}>
            <ActionButton
              label={`Continue Step ${nextStep.stepNumber}`}
              onPress={() => router.push(`/step/${nextStep.id}`)}
              palette={palette}
              variant="primary"
              fontSize={15.5}
              style={{ flex: 1 }}
            />
            <Pressable
              onPress={() => {
                playTapPop();
                triggerHaptic('light');
                router.push('/(tabs)/practice');
              }}
              accessibilityRole="button"
              accessibilityLabel="Practice speaking"
              style={({ pressed }) => [
                styles.speakCircleBtn,
                {
                  backgroundColor: palette.surfaceAlt,
                  borderColor: palette.borderSubtle,
                  opacity: pressed ? 0.8 : 1,
                },
                Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
              ]}
            >
              <MicIcon size={19} color={palette.accentPop} />
            </Pressable>
          </View>
        </View>

        {/* Subtle Hairline Divider separating Hero from Organic Path */}
        <View style={[styles.divider, { backgroundColor: palette.borderSubtle }]} />

        {/* Signature Cardless Organic Winding Path (ZERO stacked rectangle boxes!) */}
        <View style={styles.organicPathWrap}>
          {steps.map((step, index) => {
            const done = lessonProgress[step.id]?.status === 'completed';
            const isCurrent = step.id === nextStep.id && !done;
            const isLast = index === steps.length - 1;
            const offset = PATH_OFFSETS[index % PATH_OFFSETS.length];
            const nextOffset = PATH_OFFSETS[(index + 1) % PATH_OFFSETS.length];

            return (
              <View key={step.id} style={styles.organicRowWrap}>
                {/* Curved SVG connector flowing smoothly to next node */}
                {!isLast ? (
                  <View pointerEvents="none" style={styles.curveSvgWrap}>
                    <Svg width={110} height={84} viewBox="0 0 110 84" fill="none">
                      <Path
                        d={`M ${28 + offset} 24 C ${28 + offset} 54, ${28 + nextOffset} 34, ${28 + nextOffset} 76`}
                        stroke={done ? palette.primaryBright : palette.borderSubtle}
                        strokeWidth={2.5}
                        strokeDasharray={done ? undefined : '5 6'}
                        strokeLinecap="round"
                      />
                    </Svg>
                  </View>
                ) : null}

                <Pressable
                  onPress={() => {
                    playTapPop();
                    triggerHaptic('light');
                    router.push(`/step/${step.id}`);
                  }}
                  accessibilityRole="button"
                  style={({ pressed }) => [
                    styles.organicItem,
                    {
                      paddingLeft: Math.max(0, offset),
                      opacity: pressed ? 0.72 : 1,
                    },
                    Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
                  ]}
                >
                  {/* Node */}
                  <View
                    style={[
                      styles.nodeOuter,
                      isCurrent
                        ? {
                            backgroundColor: palette.mode === 'dark' ? 'rgba(255,46,147,0.16)' : '#FFF0F7',
                            padding: 5,
                          }
                        : { padding: 5 },
                    ]}
                  >
                    <View
                      style={[
                        styles.nodeCircle,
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
                        <CheckMarkIcon size={15} color="#FFFFFF" />
                      ) : (
                        <Text
                          style={{
                            color: isCurrent ? palette.accentPop : palette.inkMuted,
                            fontSize: 13.5,
                            fontWeight: '800',
                            fontVariant: ['tabular-nums'],
                          }}
                        >
                          {step.stepNumber}
                        </Text>
                      )}
                    </View>
                  </View>

                  {/* Cardless Flowing Copy beside Node */}
                  <View style={styles.organicCopy}>
                    <Text
                      style={{
                        color: isCurrent || done ? palette.ink : palette.inkMuted,
                        fontSize: type.body + (isCurrent ? 1 : 0),
                        fontWeight: isCurrent ? '800' : '700',
                        letterSpacing: -0.2,
                      }}
                    >
                      {step.title}
                    </Text>
                    <Text
                      style={{
                        color: palette.inkMuted,
                        fontSize: 13,
                        marginTop: 2,
                      }}
                      numberOfLines={1}
                    >
                      {step.subtitle}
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
    paddingHorizontal: 22,
    paddingTop: 12,
    paddingBottom: 120,
    position: 'relative',
  },
  topSweep: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 190,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  levelRail: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 22,
    marginTop: 18,
    borderBottomWidth: 1,
  },
  levelTab: {
    paddingVertical: 10,
    alignItems: 'center',
    position: 'relative',
  },
  levelUnderline: {
    position: 'absolute',
    bottom: -1,
    left: 0,
    right: 0,
    height: 2.5,
    borderRadius: 2,
  },
  heroSection: {
    marginTop: 24,
  },
  heroSplit: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  heroMascot: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
  },
  progressTrack: {
    height: 6,
    borderRadius: 4,
    marginTop: 7,
    overflow: 'hidden',
    flexDirection: 'row',
    alignItems: 'center',
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
  },
  progressTip: {
    width: 8,
    height: 6,
    borderRadius: 4,
    marginLeft: -4,
  },
  heroActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 18,
  },
  speakCircleBtn: {
    width: 52,
    height: 52,
    borderRadius: 26,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  divider: {
    height: 1,
    marginTop: 28,
    marginBottom: 20,
  },
  organicPathWrap: {
    paddingTop: 4,
  },
  organicRowWrap: {
    position: 'relative',
    minHeight: 78,
  },
  curveSvgWrap: {
    position: 'absolute',
    top: 22,
    left: 0,
  },
  organicItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingVertical: 6,
  },
  nodeOuter: {
    borderRadius: 999,
  },
  nodeCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  organicCopy: {
    flex: 1,
  },
});
