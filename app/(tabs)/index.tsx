import React, { useEffect, useMemo, useState } from 'react';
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
import { LuminousBackdrop } from '../../src/components/ui/LuminousBackdrop';
import { ActionButton } from '../../src/components/ui/Primitives';
import { AudioWaveIcon, CheckMarkIcon, MicIcon, ThemeToggleIcon } from '../../src/components/ui/SayloIcons';
import {
  getStepsForLevel,
  getStepSpeakSentence,
  getUnitsForLevel,
  LEVEL_TRACK_GOALS,
  MASTERY_STEPS,
} from '../../src/data/masteryPath';
import { isCardDue } from '../../src/engine/fsrs';
import { triggerHaptic } from '../../src/services/haptics';
import { playTapPop } from '../../src/services/sound';
import { speakEnglish } from '../../src/services/speech';
import { useSayloStore } from '../../src/store/useSayloStore';
import { getPalette, getTypography } from '../../src/theme/tokens';
import type { CefrLevel } from '../../src/types/saylo';

const LEVELS: CefrLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1'];

const DISPLAY_FONT =
  Platform.OS === 'web'
    ? "'Bricolage Grotesque', 'Plus Jakarta Sans', sans-serif"
    : undefined;

const PATH_OFFSETS = [0, 22, 30, 10];

export default function LearnHomeScreen() {
  const router = useRouter();
  const profile = useSayloStore((s) => s.profile);
  const lessonProgress = useSayloStore((s) => s.lessonProgress);
  const dailyActivity = useSayloStore((s) => s.dailyActivity);
  const srsCards = useSayloStore((s) => s.srsCards);
  const updateProfile = useSayloStore((s) => s.updateProfile);

  const palette = getPalette(profile.themeMode);
  const type = getTypography(profile.fontScale);

  const [activeLevel, setActiveLevel] = useState<CefrLevel>(profile.cefrLevel);
  const [sloTalking, setSloTalking] = useState(false);
  const [slowAudio, setSlowAudio] = useState(false);

  const todayKey = useMemo(() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }, []);
  const todayMins = dailyActivity[todayKey]?.minutesStudied ?? 0;
  const dueReviewCount = useMemo(() => {
    const now = Date.now();
    return srsCards.filter((c) => isCardDue(c, now)).length;
  }, [srsCards]);

  const trackMeta = LEVEL_TRACK_GOALS[activeLevel];
  const steps = useMemo(() => getStepsForLevel(activeLevel), [activeLevel]);
  const units = useMemo(() => getUnitsForLevel(activeLevel), [activeLevel]);

  const completedCount = useMemo(
    () => steps.filter((st) => lessonProgress[st.id]?.status === 'completed').length,
    [steps, lessonProgress]
  );

  const totalCompletedAll = useMemo(
    () => MASTERY_STEPS.filter((st) => lessonProgress[st.id]?.status === 'completed').length,
    [lessonProgress]
  );

  const nextStep =
    steps.find((st) => lessonProgress[st.id]?.status !== 'completed') ?? steps[0];

  const [selectedUnitId, setSelectedUnitId] = useState<string>(
    nextStep?.unitId ?? units[0]?.unitId ?? 'u1'
  );

  useEffect(() => {
    if (nextStep?.unitId) {
      setSelectedUnitId(nextStep.unitId);
    } else if (units[0]?.unitId) {
      setSelectedUnitId(units[0].unitId);
    }
  }, [activeLevel, nextStep?.unitId, units]);

  const activeUnit =
    units.find((u) => u.unitId === selectedUnitId) ?? units[0];

  const progressPct =
    steps.length > 0 ? Math.round((completedCount / steps.length) * 100) : 0;

  const nextSentence = useMemo(() => getStepSpeakSentence(nextStep), [nextStep]);

  const handleTapSlo = () => {
    setSloTalking(true);
    void speakEnglish(nextSentence, {
      slow: slowAudio,
      onDone: () => setSloTalking(false),
    });
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: palette.canvas }]}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* UPPER LIVING MASCOT SKY — Slo is the Hero Centerpiece Object */}
        <View style={styles.skyStage}>
          <LuminousBackdrop palette={palette} height={380} variant="hero" />

          {/* Ultra-Clean Top Header */}
          <View style={styles.topRow}>
            <Text
              style={{
                color: palette.ink,
                fontSize: 24,
                fontWeight: '800',
                letterSpacing: -0.7,
                fontFamily: DISPLAY_FONT,
              }}
            >
              Saylo<Text style={{ color: palette.accentPop, fontWeight: '900' }}>.</Text>
            </Text>

            <View style={styles.topRight}>
              <View
                style={[
                  styles.statsChip,
                  {
                    backgroundColor: palette.surfaceGlass,
                    borderColor: palette.borderSubtle,
                  },
                ]}
              >
                <Text
                  style={{
                    color: palette.ink,
                    fontSize: 11.5,
                    fontWeight: '800',
                    fontVariant: ['tabular-nums'],
                  }}
                >
                  {profile.currentStreak}d · {todayMins}/{profile.dailyMinutes}m · {profile.totalXp} XP
                </Text>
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
          </View>

          {/* BIG LIVING ARTICULATED SLO IN THE CENTER */}
          <View style={styles.sloCenterStage}>
            <SloCompanion
              palette={palette}
              size="hero"
              mood={
                completedCount === steps.length && steps.length > 0
                  ? 'celebrate'
                  : sloTalking
                  ? 'happy'
                  : 'calm'
              }
              isSpeaking={sloTalking}
              speechBubble={
                sloTalking
                  ? `“${nextSentence}”`
                  : `Step ${nextStep.stepNumber} is ready. Tap me to listen!`
              }
              onPress={handleTapSlo}
            />

            {/* Quick Voice Controls right below Hero Slo */}
            <View style={styles.sloQuickRow}>
              <Pressable
                onPress={handleTapSlo}
                accessibilityRole="button"
                style={({ pressed }) => [
                  styles.sloControlBtn,
                  {
                    backgroundColor: palette.surfaceGlass,
                    borderColor: palette.borderSubtle,
                    opacity: pressed ? 0.78 : 1,
                  },
                  Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
                ]}
              >
                <AudioWaveIcon size={14} color={palette.primaryInk} />
                <Text style={{ color: palette.ink, fontSize: 12, fontWeight: '700' }}>
                  Listen
                </Text>
              </Pressable>

              <Pressable
                onPress={() => {
                  playTapPop();
                  setSlowAudio((s) => !s);
                }}
                accessibilityRole="button"
                accessibilityState={{ selected: slowAudio }}
                style={({ pressed }) => [
                  styles.sloControlBtn,
                  {
                    backgroundColor: slowAudio ? palette.primary : palette.surfaceGlass,
                    borderColor: slowAudio ? palette.primary : palette.borderSubtle,
                    opacity: pressed ? 0.78 : 1,
                  },
                  Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
                ]}
              >
                <Text
                  style={{
                    color: slowAudio ? palette.primaryText : palette.inkMuted,
                    fontSize: 12,
                    fontWeight: '800',
                    fontVariant: ['tabular-nums'],
                  }}
                >
                  {slowAudio ? '0.7x Slow' : '1.0x Normal'}
                </Text>
              </Pressable>
            </View>
          </View>

          {/* Minimal Borderless CEFR Level Rail (Zero pink pills) */}
          <View style={styles.levelRail}>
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
                      { backgroundColor: selected ? palette.ink : 'transparent' },
                    ]}
                  />
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* CRISP ELEVATED PURE-WHITE WORKSPACE SHEET */}
        <View
          style={[
            styles.studySheet,
            {
              backgroundColor: palette.surface,
              borderTopColor: palette.borderSubtle,
            },
            Platform.OS === 'web'
              ? ({
                  boxShadow:
                    palette.mode === 'dark'
                      ? '0 -10px 32px rgba(0, 0, 0, 0.34)'
                      : '0 -10px 32px rgba(11, 18, 32, 0.05)',
                } as unknown as ViewStyle)
              : null,
          ]}
        >
          {/* Current Step Editorial Focus */}
          <Text style={{ color: palette.primaryInk, fontSize: 12.5, fontWeight: '700' }}>
            {trackMeta.cambridgeExam} · {steps.length} lessons · {trackMeta.guidedHours}
          </Text>
          <Text
            style={{
              color: palette.ink,
              fontSize: 27,
              fontWeight: '800',
              letterSpacing: -0.8,
              lineHeight: 32,
              fontFamily: DISPLAY_FONT,
              marginTop: 6,
            }}
          >
            {nextStep.title}
          </Text>
          <Text
            style={{
              color: palette.inkMuted,
              fontSize: 14,
              lineHeight: 20,
              marginTop: 5,
            }}
          >
            {nextStep.cefrCanDo}
          </Text>

          {/* Clean Sky-Blue Progress Line */}
          <View style={styles.progressHeader}>
            <Text style={{ color: palette.inkMuted, fontSize: 12, fontWeight: '600' }}>
              Unit {nextStep.unitNumber} · {nextStep.unitTitle}
            </Text>
            <Text
              style={{
                color: palette.ink,
                fontSize: 12,
                fontWeight: '800',
                fontVariant: ['tabular-nums'],
              }}
            >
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
          </View>

          <ActionButton
            label={`Start Step ${nextStep.stepNumber}`}
            onPress={() => router.push(`/step/${nextStep.id}`)}
            palette={palette}
            variant="primary"
            fontSize={15.5}
            style={{ marginTop: 16 }}
          />

          {/* 1-Tap Talk with Slo Coach & Due Review Strip */}
          <Pressable
            onPress={() => {
              playTapPop();
              triggerHaptic('light');
              router.push('/(tabs)/practice');
            }}
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.talkStrip,
              {
                backgroundColor: palette.surfaceAlt,
                borderColor: palette.borderSubtle,
                opacity: pressed ? 0.84 : 1,
              },
              Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
            ]}
          >
            <View style={[styles.talkIconCircle, { backgroundColor: palette.surface }]}>
              <MicIcon size={17} color={palette.primaryInk} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ color: palette.ink, fontSize: 14, fontWeight: '800' }}>
                Talk with Slo live
              </Text>
              <Text style={{ color: palette.inkMuted, fontSize: 12, marginTop: 1 }}>
                {dueReviewCount > 0
                  ? `Free voice chat + ${dueReviewCount} due phrase reviews`
                  : `Free offline voice chat · ${totalCompletedAll}/${MASTERY_STEPS.length} CEFR steps`}
              </Text>
            </View>
            <Text style={{ color: palette.primaryInk, fontSize: 12.5, fontWeight: '800' }}>
              Open
            </Text>
          </Pressable>

          {/* Clean Horizontal Unit Switcher (Sky + Obsidian, zero pink) */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.unitTabsRow}
          >
            {units.map((unit) => {
              const isSelected = activeUnit?.unitId === unit.unitId;
              const unitDone = unit.steps.filter(
                (s) => lessonProgress[s.id]?.status === 'completed'
              ).length;
              return (
                <Pressable
                  key={unit.unitId}
                  onPress={() => {
                    playTapPop();
                    triggerHaptic('light');
                    setSelectedUnitId(unit.unitId);
                  }}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: isSelected }}
                  style={[
                    styles.unitTabChip,
                    {
                      backgroundColor: isSelected ? palette.surfaceAlt : 'transparent',
                      borderColor: isSelected ? palette.primaryBright : palette.borderSubtle,
                    },
                    Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
                  ]}
                >
                  <Text
                    style={{
                      color: isSelected ? palette.ink : palette.inkMuted,
                      fontSize: 13,
                      fontWeight: isSelected ? '800' : '600',
                    }}
                  >
                    Unit {unit.unitNumber}: {unit.unitTitle}
                  </Text>
                  <Text
                    style={{
                      color: isSelected ? palette.primaryInk : palette.inkMuted,
                      fontSize: 11.5,
                      fontWeight: '800',
                      fontVariant: ['tabular-nums'],
                    }}
                  >
                    {unitDone}/{unit.steps.length}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>

          {/* Cardless Organic Winding Path for Selected Unit */}
          {activeUnit ? (
            <View style={styles.organicPathWrap}>
              {activeUnit.steps.map((step, index) => {
                const done = lessonProgress[step.id]?.status === 'completed';
                const isCurrent = step.id === nextStep.id && !done;
                const isLast = index === activeUnit.steps.length - 1;
                const offset = PATH_OFFSETS[index % PATH_OFFSETS.length];
                const nextOffset = PATH_OFFSETS[(index + 1) % PATH_OFFSETS.length];

                return (
                  <View key={step.id} style={styles.organicRowWrap}>
                    {!isLast ? (
                      <View pointerEvents="none" style={styles.curveSvgWrap}>
                        <Svg width={104} height={82} viewBox="0 0 104 82" fill="none">
                          <Path
                            d={`M ${26 + offset} 24 C ${26 + offset} 52, ${26 + nextOffset} 34, ${26 + nextOffset} 74`}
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
                      <View
                        style={[
                          styles.nodeOuter,
                          isCurrent
                            ? {
                                backgroundColor: palette.primarySoft,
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
                                ? palette.primaryBright
                                : isCurrent
                                ? palette.primary
                                : palette.surfaceAlt,
                              borderColor: done
                                ? palette.primaryBright
                                : isCurrent
                                ? palette.primaryBright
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
                                color: isCurrent ? palette.primaryText : palette.inkMuted,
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

                      <View style={styles.organicCopy}>
                        <Text
                          style={{
                            color: isCurrent || done ? palette.ink : palette.inkMuted,
                            fontSize: type.body + (isCurrent ? 0.5 : 0),
                            fontWeight: isCurrent ? '800' : '700',
                            letterSpacing: -0.2,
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
                        <Text
                          style={{
                            color: palette.primaryInk,
                            fontSize: 11.5,
                            fontWeight: '700',
                            marginTop: 3,
                            fontVariant: ['tabular-nums'],
                          }}
                        >
                          {step.estimatedMinutes} min · +{step.xpReward} XP
                        </Text>
                      </View>
                    </Pressable>
                  </View>
                );
              })}
            </View>
          ) : null}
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
    paddingBottom: 96,
  },
  skyStage: {
    position: 'relative',
    paddingHorizontal: 22,
    paddingTop: 12,
    paddingBottom: 12,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    zIndex: 2,
  },
  topRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  statsChip: {
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
  },
  iconCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sloCenterStage: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
    marginBottom: 4,
  },
  sloQuickRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 4,
  },
  sloControlBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
  },
  talkStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 18,
    borderWidth: 1,
    paddingHorizontal: 13,
    paddingVertical: 12,
    marginTop: 12,
  },
  talkIconCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  levelRail: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 24,
    marginTop: 4,
  },
  levelTab: {
    paddingVertical: 8,
    alignItems: 'center',
    position: 'relative',
  },
  levelUnderline: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 2.5,
    borderRadius: 2,
  },
  studySheet: {
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    borderTopWidth: 1,
    paddingHorizontal: 22,
    paddingTop: 24,
    paddingBottom: 28,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 16,
  },
  progressTrack: {
    height: 6,
    borderRadius: 4,
    marginTop: 6,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
  },
  unitTabsRow: {
    gap: 8,
    paddingTop: 22,
    paddingBottom: 12,
  },
  unitTabChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 999,
    borderWidth: 1,
  },
  organicPathWrap: {
    paddingTop: 4,
  },
  organicRowWrap: {
    position: 'relative',
    minHeight: 76,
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
    paddingVertical: 5,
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
