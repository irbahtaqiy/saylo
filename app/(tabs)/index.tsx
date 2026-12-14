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
import { GrammarGuideSheet } from '../../src/components/learn/GrammarGuideSheet';
import { LuminousBackdrop } from '../../src/components/ui/LuminousBackdrop';
import { ActionButton } from '../../src/components/ui/Primitives';
import { AudioWaveIcon, BookSearchIcon, CheckMarkIcon, ThemeToggleIcon } from '../../src/components/ui/SayloIcons';
import { FlameIcon, ShieldFreezeIcon, StreakGoalRing } from '../../src/components/ui/StreakIcons';
import { StreakModalSheet } from '../../src/components/ui/StreakModalSheet';
import { getExpressionOfTheDay } from '../../src/data/dailyPhrases';
import {
  getStepsForLevel,
  getStepSpeakSentence,
  getUnitsForLevel,
  LEVEL_TRACK_GOALS,
  MASTERY_STEPS,
} from '../../src/data/masteryPath';
import { computeStreakSnapshot } from '../../src/engine/streak';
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
  const updateProfile = useSayloStore((s) => s.updateProfile);
  const logPracticeActivity = useSayloStore((s) => s.logPracticeActivity);

  const palette = getPalette(profile.themeMode);
  const type = getTypography(profile.fontScale);

  const [activeLevel, setActiveLevel] = useState<CefrLevel>(profile.cefrLevel);
  const [sloTalking, setSloTalking] = useState(false);
  const [streakSheetOpen, setStreakSheetOpen] = useState(false);
  const [grammarOpen, setGrammarOpen] = useState(false);
  const [idiomClaimed, setIdiomClaimed] = useState(false);

  const totalCompletedAll = useMemo(
    () => MASTERY_STEPS.filter((st) => lessonProgress[st.id]?.status === 'completed').length,
    [lessonProgress]
  );

  const streakSnap = useMemo(
    () =>
      computeStreakSnapshot({
        profile,
        dailyActivity,
        completedLessonsCount: totalCompletedAll,
      }),
    [profile, dailyActivity, totalCompletedAll]
  );

  const todayIdiom = useMemo(() => getExpressionOfTheDay(), []);
  const questsDoneCount = streakSnap.dailyQuests.filter((q) => q.completed).length;

  const trackMeta = LEVEL_TRACK_GOALS[activeLevel];
  const steps = useMemo(() => getStepsForLevel(activeLevel), [activeLevel]);
  const units = useMemo(() => getUnitsForLevel(activeLevel), [activeLevel]);

  const completedCount = useMemo(
    () => steps.filter((st) => lessonProgress[st.id]?.status === 'completed').length,
    [steps, lessonProgress]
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
              <Pressable
                onPress={() => {
                  playTapPop();
                  triggerHaptic('light');
                  setStreakSheetOpen(true);
                }}
                accessibilityRole="button"
                accessibilityLabel={`Open daily streak: ${streakSnap.displayStreak} days`}
                style={({ pressed }) => [
                  styles.streakChip,
                  {
                    backgroundColor: palette.surfaceGlass,
                    borderColor: streakSnap.practicedToday
                      ? palette.accentPop
                      : palette.borderSubtle,
                    opacity: pressed ? 0.8 : 1,
                  },
                  Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
                ]}
              >
                <FlameIcon size={16} lit={streakSnap.practicedToday} />
                <Text
                  style={{
                    color: palette.ink,
                    fontSize: 12.5,
                    fontWeight: '800',
                    fontVariant: ['tabular-nums'],
                  }}
                >
                  {streakSnap.displayStreak}
                </Text>
                <Text
                  style={{
                    color: palette.inkMuted,
                    fontSize: 11.5,
                    fontWeight: '700',
                    fontVariant: ['tabular-nums'],
                  }}
                >
                  · {profile.totalXp} XP
                </Text>
              </Pressable>
              <Pressable
                onPress={() => {
                  playTapPop();
                  triggerHaptic('light');
                  setGrammarOpen(true);
                }}
                accessibilityRole="button"
                accessibilityLabel="Open offline Grammar Guide"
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
                <BookSearchIcon size={17} color={palette.primaryInk} />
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
          </View>

          {/* Minimal Borderless CEFR Level Rail (Pastel Sky Blue active line, zero black) */}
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
                      color: selected ? palette.primarySoftText : palette.inkMuted,
                      fontSize: 14,
                      fontWeight: selected ? '800' : '600',
                    }}
                  >
                    {lvl}
                  </Text>
                  <View
                    style={[
                      styles.levelUnderline,
                      { backgroundColor: selected ? palette.primaryBright : 'transparent' },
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
                      : '0 -10px 30px rgba(56, 189, 248, 0.10)',
                } as unknown as ViewStyle)
              : null,
          ]}
        >
          {/* 2026 Asymmetric 2-Tile Bento Strip: Connected Streak Chain + Live Daily Goal Ring */}
          <View style={styles.bentoTopRow}>
            <Pressable
              onPress={() => {
                playTapPop();
                triggerHaptic('light');
                setStreakSheetOpen(true);
              }}
              accessibilityRole="button"
              accessibilityLabel="View 28-day streak calendar and daily quests"
              style={({ pressed }) => [
                styles.bentoStreakTile,
                {
                  backgroundColor: palette.surfaceAlt,
                  borderColor: streakSnap.practicedToday ? palette.accentPop : palette.borderSubtle,
                  opacity: pressed ? 0.86 : 1,
                  transform: [{ scale: pressed ? 0.985 : 1 }],
                },
                Platform.OS === 'web'
                  ? ({
                      cursor: 'pointer',
                      transition: 'transform 120ms cubic-bezier(0.23, 1, 0.32, 1)',
                    } as unknown as ViewStyle)
                  : null,
              ]}
            >
              <View style={styles.weekHeaderRow}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
                  <FlameIcon size={16} lit={streakSnap.practicedToday} />
                  <Text style={{ color: palette.ink, fontSize: 13, fontWeight: '800' }}>
                    {streakSnap.displayStreak}d streak
                  </Text>
                </View>
                <View style={[styles.shieldMicroBadge, { backgroundColor: palette.primarySoft }]}>
                  <ShieldFreezeIcon size={11} color={palette.primaryInk} />
                  <Text
                    style={{
                      color: palette.primarySoftText,
                      fontSize: 10.5,
                      fontWeight: '800',
                      fontVariant: ['tabular-nums'],
                    }}
                  >
                    {streakSnap.freezesAvailable}
                  </Text>
                </View>
              </View>

              <View style={styles.weekChainWrap}>
                <View pointerEvents="none" style={styles.weekChainLayer}>
                  {streakSnap.weekCells.slice(1).map((cell, idx) => {
                    const prevLit = streakSnap.weekCells[idx].status === 'lit';
                    const isLit = cell.status === 'lit';
                    return (
                      <View
                        key={`wseg-${cell.dateKey}`}
                        style={[
                          styles.weekChainSeg,
                          {
                            backgroundColor:
                              isLit && prevLit ? palette.accentPop : palette.borderSubtle,
                          },
                        ]}
                      />
                    );
                  })}
                </View>
                <View style={styles.weekDotsRow}>
                  {streakSnap.weekCells.map((cell) => {
                    const isLit = cell.status === 'lit';
                    const isFrozen = cell.status === 'frozen';
                    return (
                      <View key={cell.dateKey} style={styles.weekDayCol}>
                        <View
                          style={[
                            styles.weekDot,
                            {
                              backgroundColor: isLit
                                ? palette.accentPop
                                : isFrozen
                                ? palette.primarySoft
                                : palette.surface,
                              borderColor: cell.isToday
                                ? palette.primaryBright
                                : isLit
                                ? palette.accentPop
                                : isFrozen
                                ? palette.primaryBright
                                : palette.borderSubtle,
                              borderWidth: cell.isToday ? 2 : 1.25,
                            },
                          ]}
                        >
                          {isLit ? (
                            <CheckMarkIcon size={9} color="#FFFFFF" />
                          ) : (
                            <Text
                              style={{
                                color: cell.isToday ? palette.primarySoftText : palette.inkMuted,
                                fontSize: 9.5,
                                fontWeight: '800',
                              }}
                            >
                              {cell.shortLabel}
                            </Text>
                          )}
                        </View>
                      </View>
                    );
                  })}
                </View>
              </View>
            </Pressable>

            {/* Right Asymmetric Bento Tile: Daily Goal Ring + Quests Counter */}
            <Pressable
              onPress={() => {
                playTapPop();
                triggerHaptic('light');
                setStreakSheetOpen(true);
              }}
              accessibilityRole="button"
              accessibilityLabel="View daily goal and quests"
              style={({ pressed }) => [
                styles.bentoGoalTile,
                {
                  backgroundColor: palette.surfaceAlt,
                  borderColor: palette.borderSubtle,
                  opacity: pressed ? 0.86 : 1,
                  transform: [{ scale: pressed ? 0.985 : 1 }],
                },
                Platform.OS === 'web'
                  ? ({
                      cursor: 'pointer',
                      transition: 'transform 120ms cubic-bezier(0.23, 1, 0.32, 1)',
                    } as unknown as ViewStyle)
                  : null,
              ]}
            >
              <StreakGoalRing
                size={44}
                progressPct={streakSnap.dailyGoalPercent}
                lit={streakSnap.practicedToday}
                trackColor={palette.surface}
                ringColor={streakSnap.practicedToday ? palette.accentPop : palette.primaryBright}
              />
              <Text
                style={{
                  color: palette.ink,
                  fontSize: 12,
                  fontWeight: '800',
                  marginTop: 4,
                  fontVariant: ['tabular-nums'],
                }}
              >
                {streakSnap.todayMinutes}/{streakSnap.dailyGoalMinutes}m
              </Text>
              <Text style={{ color: palette.primaryInk, fontSize: 10.5, fontWeight: '700' }}>
                {questsDoneCount}/3 quests ›
              </Text>
            </Pressable>
          </View>

          {/* Current Step Focus Card (Duolingo-Clean Framed Focus) */}
          <View
            style={[
              styles.focusCard,
              {
                backgroundColor: palette.surface,
                borderColor: palette.borderSubtle,
              },
              Platform.OS === 'web'
                ? ({
                    boxShadow:
                      palette.mode === 'dark'
                        ? '0 8px 24px rgba(0, 0, 0, 0.25)'
                        : '0 8px 24px rgba(56, 189, 248, 0.10)',
                  } as unknown as ViewStyle)
                : null,
            ]}
          >
            <View style={styles.focusHeaderRow}>
              <View style={[styles.focusLevelTag, { backgroundColor: palette.primarySoft }]}>
                <Text style={{ color: palette.primarySoftText, fontSize: 11.5, fontWeight: '800' }}>
                  {trackMeta.cambridgeExam}
                </Text>
              </View>
              <Text
                style={{
                  color: palette.primaryInk,
                  fontSize: 12,
                  fontWeight: '800',
                  fontVariant: ['tabular-nums'],
                }}
              >
                {completedCount}/{steps.length} done
              </Text>
            </View>

            <Text
              style={{
                color: palette.ink,
                fontSize: 23,
                fontWeight: '800',
                letterSpacing: -0.6,
                lineHeight: 28,
                fontFamily: DISPLAY_FONT,
                marginTop: 10,
              }}
            >
              {nextStep.title}
            </Text>
            <Text
              style={{
                color: palette.inkMuted,
                fontSize: 13.5,
                lineHeight: 19,
                marginTop: 4,
              }}
            >
              {nextStep.cefrCanDo}
            </Text>

            <View style={[styles.progressTrack, { backgroundColor: palette.surfaceAlt, marginTop: 12 }]}>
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
              style={{ marginTop: 14 }}
            />
          </View>

          {/* Clean Horizontal Unit Switcher (immediately visible right below Start CTA!) */}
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
                      backgroundColor: isSelected ? palette.primarySoft : palette.surface,
                      borderColor: isSelected ? palette.primaryBright : palette.borderSubtle,
                    },
                    Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
                  ]}
                >
                  <Text
                    style={{
                      color: isSelected ? palette.primarySoftText : palette.inkMuted,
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
                                ? palette.primaryDeep
                                : palette.borderSubtle,
                              borderWidth: isCurrent ? 2 : 1.5,
                            },
                          ]}
                        >
                          {done ? (
                            <CheckMarkIcon size={15} color="#072B47" />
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
                      </View>
                    </Pressable>
                  </View>
                );
              })}
            </View>
          ) : null}

          {/* Sleek Compact Daily Phrase Card below the unit path */}
          <Pressable
            onPress={() => {
              playTapPop();
              triggerHaptic('light');
              setSloTalking(true);
              void speakEnglish(todayIdiom.example, {
                onDone: () => setSloTalking(false),
              });
              if (!idiomClaimed) {
                setIdiomClaimed(true);
                void logPracticeActivity({ minutes: 1, xp: 10, reviewsDelta: 1 });
              }
            }}
            accessibilityRole="button"
            accessibilityLabel={`Hear phrase of the day: ${todayIdiom.phrase}`}
            style={({ pressed }) => [
              styles.idiomCard,
              {
                backgroundColor: palette.surfaceAlt,
                borderColor: idiomClaimed ? palette.primaryBright : palette.borderSubtle,
                opacity: pressed ? 0.86 : 1,
              },
              Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
            ]}
          >
            <View style={styles.idiomHead}>
              <Text style={{ color: palette.primaryInk, fontSize: 11.5, fontWeight: '800' }}>
                DAILY PHRASE · {todayIdiom.level}
              </Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                <AudioWaveIcon size={14} color={palette.primaryInk} />
                <Text style={{ color: palette.primaryInk, fontSize: 11.5, fontWeight: '800' }}>
                  {idiomClaimed ? 'Done' : '+10 XP'}
                </Text>
              </View>
            </View>
            <Text style={{ color: palette.ink, fontSize: 15.5, fontWeight: '800', marginTop: 4 }}>
              “{todayIdiom.phrase}”
            </Text>
            <Text style={{ color: palette.inkMuted, fontSize: 12.5, marginTop: 2 }}>
              {profile.nativeLanguage === 'id' ? todayIdiom.indoNote : todayIdiom.meaning}
            </Text>
          </Pressable>
        </View>
      </ScrollView>

      <StreakModalSheet
        visible={streakSheetOpen}
        onClose={() => setStreakSheetOpen(false)}
        streak={streakSnap}
        palette={palette}
        onQuickAction={() => {
          setStreakSheetOpen(false);
          router.push(`/step/${nextStep.id}`);
        }}
        onRepairStreak={() => {
          void logPracticeActivity({ minutes: 1, xp: 15, reviewsDelta: 1, repairStreak: true });
          setStreakSheetOpen(false);
        }}
      />

      <GrammarGuideSheet
        visible={grammarOpen}
        onClose={() => setGrammarOpen(false)}
        palette={palette}
        nativeLanguage={profile.nativeLanguage}
        initialLevel={activeLevel}
        onOpenStep={(stepId) => router.push(`/step/${stepId}`)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 112,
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
  streakChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
  },
  bentoTopRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 14,
  },
  bentoStreakTile: {
    flex: 1.75,
    borderRadius: 20,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 12,
    justifyContent: 'space-between',
    gap: 10,
  },
  bentoGoalTile: {
    flex: 1,
    borderRadius: 20,
    borderWidth: 1,
    paddingVertical: 10,
    paddingHorizontal: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  weekHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  weekDotsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 3,
  },
  weekChainWrap: {
    position: 'relative',
  },
  weekChainLayer: {
    position: 'absolute',
    top: 11,
    left: 14,
    right: 14,
    flexDirection: 'row',
    height: 2,
  },
  weekChainSeg: {
    flex: 1,
    height: 2,
  },
  weekDayCol: {
    flex: 1,
    alignItems: 'center',
  },
  weekDot: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  shieldMicroBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 999,
  },
  streakFooterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  streakGoalTrack: {
    flex: 1,
    height: 4,
    borderRadius: 2,
    overflow: 'hidden',
  },
  streakGoalFill: {
    height: '100%',
    borderRadius: 2,
  },
  idiomCard: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 14,
    marginTop: 10,
  },
  idiomHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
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
    paddingTop: 22,
    paddingBottom: 28,
  },
  focusCard: {
    borderRadius: 22,
    borderWidth: 1,
    padding: 16,
  },
  focusHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  focusLevelTag: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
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
