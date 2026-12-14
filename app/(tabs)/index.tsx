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
import { SloCompanion } from '../../src/components/companion/SloCompanion';
import { LuminousBackdrop } from '../../src/components/ui/LuminousBackdrop';
import {
  AudioWaveIcon,
  BookSearchIcon,
  CheckMarkIcon,
  ChevronRightIcon,
  CloseIcon,
  LockIcon,
  PlayIcon,
  TrophyIcon,
} from '../../src/components/ui/SayloIcons';
import { FlameIcon } from '../../src/components/ui/StreakIcons';
import { StreakModalSheet } from '../../src/components/ui/StreakModalSheet';
import {
  COURSE_PHASES,
  getStepsForPhase,
  getStepSpeakSentence,
  getUnitsForPhase,
  isPhaseUnlocked,
  isStepUnlocked,
  MASTERY_STEPS,
  type MasteryUnitGroup,
} from '../../src/data/masteryPath';
import { computeStreakSnapshot } from '../../src/engine/streak';
import { triggerHaptic } from '../../src/services/haptics';
import { playGentleRetry, playSuccessChime, playTapPop } from '../../src/services/sound';
import { speakEnglish } from '../../src/services/speech';
import { useSayloStore } from '../../src/store/useSayloStore';
import { getPalette } from '../../src/theme/tokens';

const DISPLAY_FONT =
  Platform.OS === 'web'
    ? "'Bricolage Grotesque', 'Plus Jakarta Sans', sans-serif"
    : undefined;

// Gentle Duolingo-style horizontal S-curve offsets per node index
const S_CURVE_OFFSETS = [0, -48, 0, 48];

export default function LearnHomeScreen() {
  const router = useRouter();
  const profile = useSayloStore((s) => s.profile);
  const lessonProgress = useSayloStore((s) => s.lessonProgress);
  const dailyActivity = useSayloStore((s) => s.dailyActivity);
  const completeLesson = useSayloStore((s) => s.completeLesson);
  const logPracticeActivity = useSayloStore((s) => s.logPracticeActivity);

  const palette = getPalette(profile.themeMode);
  const isId = profile.nativeLanguage === 'id';

  // Pick initial Phase based on placement level (A1 -> Phase 1 literal zero!)
  const defaultPhase = useMemo(() => {
    if (profile.cefrLevel === 'C1') return 6;
    if (profile.cefrLevel === 'B2') return 5;
    if (profile.cefrLevel === 'B1') return 4;
    if (profile.cefrLevel === 'A2') return 3;
    return 1;
  }, [profile.cefrLevel]);

  const [activePhase, setActivePhase] = useState<number>(defaultPhase);
  const [phaseSheetOpen, setPhaseSheetOpen] = useState(false);
  const [guideUnit, setGuideUnit] = useState<MasteryUnitGroup | null>(null);
  const [streakSheetOpen, setStreakSheetOpen] = useState(false);
  const [sloTalking, setSloTalking] = useState(false);
  const [lockToast, setLockToast] = useState<string | null>(null);

  useEffect(() => {
    if (!lockToast) return;
    const t = setTimeout(() => setLockToast(null), 2200);
    return () => clearTimeout(t);
  }, [lockToast]);

  const phaseMeta = useMemo(
    () => COURSE_PHASES.find((p) => p.phaseNumber === activePhase) ?? COURSE_PHASES[0],
    [activePhase]
  );

  const phaseSteps = useMemo(() => getStepsForPhase(activePhase), [activePhase]);
  const phaseUnits = useMemo(() => getUnitsForPhase(activePhase), [activePhase]);

  const totalCompletedAll = useMemo(
    () => MASTERY_STEPS.filter((st) => lessonProgress[st.id]?.status === 'completed').length,
    [lessonProgress]
  );

  const phaseCompletedCount = useMemo(
    () => phaseSteps.filter((st) => lessonProgress[st.id]?.status === 'completed').length,
    [phaseSteps, lessonProgress]
  );

  // Active next stepping stone in this Phase
  const activeStep = useMemo(() => {
    return (
      phaseSteps.find(
        (st) =>
          lessonProgress[st.id]?.status !== 'completed' &&
          isStepUnlocked(st, lessonProgress, profile.cefrLevel)
      ) ?? phaseSteps[phaseSteps.length - 1]
    );
  }, [phaseSteps, lessonProgress, profile.cefrLevel]);

  const streakSnap = useMemo(
    () =>
      computeStreakSnapshot({
        profile,
        dailyActivity,
        completedLessonsCount: totalCompletedAll,
      }),
    [profile, dailyActivity, totalCompletedAll]
  );

  const handleTapSlo = () => {
    if (!activeStep) return;
    const sentence = getStepSpeakSentence(activeStep);
    setSloTalking(true);
    void speakEnglish(sentence, {
      onDone: () => setSloTalking(false),
    });
  };

  const handleUnlockPhase = async (phaseNumber: number) => {
    playSuccessChime();
    triggerHaptic('success');
    await completeLesson({
      lessonId: `phase-unlock-${phaseNumber}`,
      unitId: `phase-${phaseNumber}`,
      accuracy: 1,
      xpReward: 0,
      minutes: 0,
    });
    setActivePhase(phaseNumber);
    setPhaseSheetOpen(false);
  };

  const nextPhaseMeta = COURSE_PHASES.find((p) => p.phaseNumber === activePhase + 1) ?? null;

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: palette.canvas }]}>
      <LuminousBackdrop palette={palette} height={220} variant="subtle" />

      {/* UNIFIED CLEAN TOP BAR: Saylo. (left) | Phase Pill + Streak (right) */}
      <View style={[styles.topBar, { borderBottomColor: palette.borderSubtle }]}>
        <Text
          style={{
            color: palette.ink,
            fontSize: 22,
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
              setPhaseSheetOpen(true);
            }}
            accessibilityRole="button"
            accessibilityLabel="Switch learning phase"
            style={({ pressed }) => [
              styles.phasePill,
              {
                backgroundColor: palette.surface,
                borderColor: palette.borderSubtle,
                opacity: pressed ? 0.78 : 1,
              },
              Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
            ]}
          >
            <Text style={{ color: palette.primaryInk, fontSize: 12, fontWeight: '800' }}>
              Phase {phaseMeta.phaseNumber}
            </Text>
            <Text style={{ color: palette.inkMuted, fontSize: 12, fontWeight: '700' }}>
              · {phaseMeta.cefrBadge} ▾
            </Text>
          </Pressable>

          <Pressable
            onPress={() => {
              playTapPop();
              triggerHaptic('light');
              setStreakSheetOpen(true);
            }}
            accessibilityRole="button"
            accessibilityLabel={`Daily streak ${streakSnap.displayStreak} days`}
            style={({ pressed }) => [
              styles.streakChip,
              {
                backgroundColor: palette.surface,
                borderColor: streakSnap.practicedToday
                  ? palette.accentPop
                  : palette.borderSubtle,
                opacity: pressed ? 0.8 : 1,
              },
              Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
            ]}
          >
            <FlameIcon size={14} lit={streakSnap.practicedToday} />
            <Text
              style={{
                color: palette.ink,
                fontSize: 12.5,
                fontWeight: '800',
                fontVariant: ['tabular-nums'],
              }}
            >
              {streakSnap.displayStreak}d
            </Text>
          </Pressable>
        </View>
      </View>

      {/* LOCKED STEPPING-STONE WINDING PATH */}
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={styles.pathScroll}
        showsVerticalScrollIndicator={false}
      >
        {/* Minimal Phase Header Strip */}
        <View style={styles.phaseSummaryStrip}>
          <View style={{ flex: 1 }}>
            <Text
              style={{
                color: palette.ink,
                fontSize: 20,
                fontWeight: '800',
                letterSpacing: -0.4,
                fontFamily: DISPLAY_FONT,
              }}
            >
              {isId ? phaseMeta.titleId : phaseMeta.titleEn}
            </Text>
            <Text style={{ color: palette.inkMuted, fontSize: 12.5, marginTop: 2 }}>
              {phaseCompletedCount}/{phaseSteps.length}{' '}
              {isId ? 'tahap selesai' : 'stages complete'} ·{' '}
              {isId ? phaseMeta.targetWords : phaseMeta.targetWordsEn}
            </Text>
          </View>
          <View style={[styles.phaseCountBadge, { backgroundColor: palette.primarySoft }]}>
            <Text style={{ color: palette.primarySoftText, fontSize: 12, fontWeight: '800' }}>
              {Math.round((phaseCompletedCount / Math.max(1, phaseSteps.length)) * 100)}%
            </Text>
          </View>
        </View>

        {/* UNITS + DUOLINGO S-CURVE STEPPING STONES */}
        {phaseUnits.map((unit, uIdx) => {
          const firstStepUnlocked = isStepUnlocked(unit.steps[0], lessonProgress, profile.cefrLevel);
          const unitDoneCount = unit.steps.filter(
            (st) => lessonProgress[st.id]?.status === 'completed'
          ).length;

          return (
            <View key={unit.unitId} style={styles.unitSection}>
              {/* Sleek Unit Header Banner */}
              <View
                style={[
                  styles.unitBanner,
                  {
                    backgroundColor: firstStepUnlocked ? palette.primarySoft : palette.surfaceAlt,
                    borderColor: firstStepUnlocked ? palette.borderSubtle : 'transparent',
                  },
                ]}
              >
                <View style={{ flex: 1 }}>
                  <Text
                    style={{
                      color: firstStepUnlocked ? palette.primaryInk : palette.inkMuted,
                      fontSize: 11,
                      fontWeight: '800',
                      letterSpacing: 0.6,
                    }}
                  >
                    UNIT {uIdx + 1} · {unitDoneCount}/{unit.steps.length}
                  </Text>
                  <Text
                    style={{
                      color: firstStepUnlocked ? palette.ink : palette.inkMuted,
                      fontSize: 16,
                      fontWeight: '800',
                      letterSpacing: -0.2,
                      marginTop: 1,
                    }}
                  >
                    {isId ? unit.unitTitleId : unit.unitTitle}
                  </Text>
                </View>

                <Pressable
                  onPress={() => {
                    playTapPop();
                    triggerHaptic('light');
                    setGuideUnit(unit);
                  }}
                  accessibilityRole="button"
                  accessibilityLabel={`Open guide for Unit ${uIdx + 1}`}
                  style={({ pressed }) => [
                    styles.guideBtn,
                    {
                      backgroundColor: palette.surface,
                      borderColor: palette.borderSubtle,
                      opacity: pressed ? 0.78 : 1,
                    },
                    Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
                  ]}
                >
                  <BookSearchIcon size={16} color={palette.primaryInk} />
                </Pressable>
              </View>

              {/* S-Curve Stepping Stones */}
              <View style={styles.stonesColumn}>
                {unit.steps.map((st, sIdx) => {
                  const done = lessonProgress[st.id]?.status === 'completed';
                  const unlocked = isStepUnlocked(st, lessonProgress, profile.cefrLevel);
                  const isCurrent = activeStep?.id === st.id && !done && unlocked;
                  const offset = S_CURVE_OFFSETS[sIdx % S_CURVE_OFFSETS.length];
                  // Place Living Slo beside the active stone on the open side!
                  const sloOnRight = offset <= 0;

                  return (
                    <View key={st.id} style={styles.stoneRowWrap}>
                      {/* Subtle connector dot between stones */}
                      {sIdx > 0 ? (
                        <View
                          style={[
                            styles.connectorDot,
                            {
                              backgroundColor: unlocked
                                ? palette.primaryBright
                                : palette.borderSubtle,
                            },
                          ]}
                        />
                      ) : null}

                      <View style={styles.stoneRow}>
                        {/* Living Slo stands right beside the active node! */}
                        {isCurrent && !sloOnRight ? (
                          <View style={styles.sloSideLeft}>
                            <SloCompanion
                              palette={palette}
                              size="stage"
                              mood={sloTalking ? 'happy' : 'calm'}
                              isSpeaking={sloTalking}
                              onPress={handleTapSlo}
                            />
                          </View>
                        ) : null}

                        <View style={[styles.stoneCenterCol, { transform: [{ translateX: offset }] }]}>
                          {isCurrent ? (
                            <View
                              style={[
                                styles.startFloatPill,
                                {
                                  backgroundColor: palette.surface,
                                  borderColor: palette.borderSubtle,
                                },
                                Platform.OS === 'web'
                                  ? ({ boxShadow: '0 4px 12px rgba(14, 116, 178, 0.14)' } as unknown as ViewStyle)
                                  : null,
                              ]}
                            >
                              <Text
                                style={{
                                  color: st.isBoss ? palette.accentPop : palette.primaryInk,
                                  fontSize: 11,
                                  fontWeight: '900',
                                  letterSpacing: 0.6,
                                }}
                              >
                                {isId ? 'MULAI' : 'START'}
                              </Text>
                            </View>
                          ) : null}

                          <View
                            style={[
                              styles.stoneOuterRing,
                              isCurrent
                                ? {
                                    borderColor: st.isBoss
                                      ? palette.accentPop
                                      : palette.primaryBright,
                                    borderWidth: 2.5,
                                  }
                                : { borderColor: 'transparent', borderWidth: 2.5 },
                            ]}
                          >
                            <Pressable
                              onPress={() => {
                                if (!unlocked) {
                                  playGentleRetry();
                                  triggerHaptic('error');
                                  setLockToast(
                                    isId
                                      ? 'Selesaikan tahap sebelumnya dulu ya!'
                                      : 'Finish the previous stage to unlock this!'
                                  );
                                  return;
                                }
                                playTapPop();
                                triggerHaptic('light');
                                router.push(`/step/${st.id}`);
                              }}
                              accessibilityRole="button"
                              accessibilityLabel={`${st.shortLabel} (${
                                done ? 'completed' : unlocked ? 'ready' : 'locked'
                              })`}
                              style={({ pressed }) => [
                                styles.stoneCircle,
                                {
                                  backgroundColor: done
                                    ? palette.primary
                                    : isCurrent
                                    ? st.isBoss
                                      ? palette.accentPop
                                      : palette.primary
                                    : unlocked
                                    ? palette.primarySoft
                                    : palette.surfaceAlt,
                                  borderBottomColor: done
                                    ? palette.primaryDeep
                                    : isCurrent
                                    ? st.isBoss
                                      ? '#B81463'
                                      : palette.primaryDeep
                                    : unlocked
                                    ? palette.primaryBright
                                    : palette.borderSubtle,
                                  borderBottomWidth: pressed && unlocked ? 2 : 5,
                                  transform: [{ translateY: pressed && unlocked ? 2 : 0 }],
                                },
                                Platform.OS === 'web'
                                  ? ({ cursor: unlocked ? 'pointer' : 'not-allowed' } as ViewStyle)
                                  : null,
                              ]}
                            >
                              {done ? (
                                st.isBoss ? (
                                  <TrophyIcon size={24} color="#FFFFFF" />
                                ) : (
                                  <CheckMarkIcon size={24} color="#FFFFFF" />
                                )
                              ) : unlocked ? (
                                st.isBoss ? (
                                  <TrophyIcon
                                    size={24}
                                    color={isCurrent ? '#FFFFFF' : palette.primaryInk}
                                  />
                                ) : (
                                  <PlayIcon
                                    size={22}
                                    color={isCurrent ? '#FFFFFF' : palette.primaryInk}
                                  />
                                )
                              ) : st.isBoss ? (
                                <TrophyIcon size={21} color={palette.inkMuted} />
                              ) : (
                                <LockIcon size={20} color={palette.inkMuted} />
                              )}
                            </Pressable>
                          </View>

                          <Text
                            numberOfLines={1}
                            style={{
                              color: unlocked ? palette.ink : palette.inkMuted,
                              fontSize: 12,
                              fontWeight: isCurrent ? '800' : unlocked ? '700' : '600',
                              marginTop: 5,
                              textAlign: 'center',
                              maxWidth: 118,
                            }}
                          >
                            {st.shortLabel}
                          </Text>
                        </View>

                        {isCurrent && sloOnRight ? (
                          <View style={styles.sloSideRight}>
                            <SloCompanion
                              palette={palette}
                              size="stage"
                              mood={sloTalking ? 'happy' : 'calm'}
                              isSpeaking={sloTalking}
                              onPress={handleTapSlo}
                            />
                          </View>
                        ) : null}
                      </View>
                    </View>
                  );
                })}
              </View>
            </View>
          );
        })}

        {/* Next Phase Bridge Card */}
        {nextPhaseMeta ? (
          <Pressable
            onPress={() => {
              playTapPop();
              if (isPhaseUnlocked(nextPhaseMeta.phaseNumber, lessonProgress, profile.cefrLevel)) {
                setActivePhase(nextPhaseMeta.phaseNumber);
              } else {
                setPhaseSheetOpen(true);
              }
            }}
            style={({ pressed }) => [
              styles.nextPhaseCard,
              {
                backgroundColor: palette.surface,
                borderColor: palette.borderSubtle,
                opacity: pressed ? 0.8 : 1,
              },
              Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
            ]}
          >
            <View style={{ flex: 1 }}>
              <Text style={{ color: palette.primaryInk, fontSize: 11, fontWeight: '800', letterSpacing: 0.6 }}>
                NEXT · PHASE {nextPhaseMeta.phaseNumber} ({nextPhaseMeta.cefrBadge})
              </Text>
              <Text style={{ color: palette.ink, fontSize: 16, fontWeight: '800', marginTop: 2 }}>
                {isId ? nextPhaseMeta.titleId : nextPhaseMeta.titleEn}
              </Text>
              <Text style={{ color: palette.inkMuted, fontSize: 12.5, marginTop: 2 }}>
                {isId ? nextPhaseMeta.subtitleId : nextPhaseMeta.subtitleEn}
              </Text>
            </View>
            {isPhaseUnlocked(nextPhaseMeta.phaseNumber, lessonProgress, profile.cefrLevel) ? (
              <ChevronRightIcon size={18} color={palette.primaryInk} />
            ) : (
              <LockIcon size={18} color={palette.inkMuted} />
            )}
          </Pressable>
        ) : null}
      </ScrollView>

      {/* Whisper Lock Toast */}
      {lockToast ? (
        <View
          pointerEvents="none"
          style={[
            styles.lockToast,
            { backgroundColor: palette.ink },
          ]}
        >
          <Text style={{ color: palette.canvas, fontSize: 12.5, fontWeight: '700' }}>
            {lockToast}
          </Text>
        </View>
      ) : null}

      {/* IN-FRAME 6-PHASE ROADMAP SHEET (100% locked inside mobile frame) */}
      {phaseSheetOpen ? (
        <View style={styles.inFrameOverlay}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Close phase selector"
            style={StyleSheet.absoluteFill}
            onPress={() => setPhaseSheetOpen(false)}
          />
          <View
            style={[
              styles.sheetCard,
              { backgroundColor: palette.surface, borderColor: palette.borderSubtle },
            ]}
          >
            <View style={[styles.sheetHandle, { backgroundColor: palette.borderControl }]} />
            <View style={styles.sheetHead}>
              <View>
                <Text style={{ color: palette.ink, fontSize: 17, fontWeight: '800', fontFamily: DISPLAY_FONT }}>
                  {isId ? '6 Phase Menuju Fasih' : '6 Phases to Fluency'}
                </Text>
                <Text style={{ color: palette.inkMuted, fontSize: 12, marginTop: 1 }}>
                  {totalCompletedAll}/{MASTERY_STEPS.length}{' '}
                  {isId ? 'tahap selesai · Pre-A1 hingga C1' : 'stages done · Pre-A1 to C1'}
                </Text>
              </View>
              <Pressable
                onPress={() => setPhaseSheetOpen(false)}
                accessibilityRole="button"
                accessibilityLabel="Close roadmap"
                style={[styles.sheetCloseBtn, { backgroundColor: palette.surfaceAlt }]}
              >
                <CloseIcon size={16} color={palette.ink} />
              </Pressable>
            </View>

            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ gap: 10, paddingBottom: 16 }}
            >
              {COURSE_PHASES.map((p) => {
                const steps = getStepsForPhase(p.phaseNumber);
                const done = steps.filter((s) => lessonProgress[s.id]?.status === 'completed').length;
                const unlocked = isPhaseUnlocked(p.phaseNumber, lessonProgress, profile.cefrLevel);
                const selected = activePhase === p.phaseNumber;
                const pct = steps.length > 0 ? Math.round((done / steps.length) * 100) : 0;

                return (
                  <View
                    key={p.phaseNumber}
                    style={[
                      styles.phaseRowCard,
                      {
                        backgroundColor: selected ? palette.primarySoft : palette.surfaceAlt,
                        borderColor: selected ? palette.primaryBright : 'transparent',
                      },
                    ]}
                  >
                    <Pressable
                      onPress={() => {
                        if (!unlocked) return;
                        playTapPop();
                        setActivePhase(p.phaseNumber);
                        setPhaseSheetOpen(false);
                      }}
                      style={[
                        { flex: 1 },
                        Platform.OS === 'web'
                          ? ({ cursor: unlocked ? 'pointer' : 'default' } as ViewStyle)
                          : null,
                      ]}
                    >
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                        <Text
                          style={{
                            color: unlocked ? palette.primaryInk : palette.inkMuted,
                            fontSize: 11,
                            fontWeight: '800',
                          }}
                        >
                          PHASE {p.phaseNumber} · {p.cefrBadge}
                        </Text>
                        <Text style={{ color: palette.inkMuted, fontSize: 11, fontWeight: '600' }}>
                          · {isId ? p.targetWords : p.targetWordsEn}
                        </Text>
                      </View>
                      <Text
                        style={{
                          color: unlocked ? palette.ink : palette.inkMuted,
                          fontSize: 15,
                          fontWeight: '800',
                          marginTop: 2,
                        }}
                      >
                        {isId ? p.titleId : p.titleEn}
                      </Text>
                      <Text style={{ color: palette.inkMuted, fontSize: 12, marginTop: 2 }}>
                        {done}/{steps.length} {isId ? 'tahap' : 'stages'} · {p.guidedHours}
                      </Text>
                      <View style={[styles.miniTrack, { backgroundColor: palette.surface }]}>
                        <View
                          style={[
                            styles.miniFill,
                            { backgroundColor: palette.primaryBright, width: `${Math.max(pct, done > 0 ? 6 : 0)}%` },
                          ]}
                        />
                      </View>
                    </Pressable>

                    {unlocked ? (
                      selected ? (
                        <CheckMarkIcon size={17} color={palette.primaryInk} />
                      ) : (
                        <ChevronRightIcon size={17} color={palette.inkMuted} />
                      )
                    ) : (
                      <Pressable
                        onPress={() => void handleUnlockPhase(p.phaseNumber)}
                        style={({ pressed }) => [
                          styles.unlockBtn,
                          {
                            backgroundColor: palette.surface,
                            borderColor: palette.borderSubtle,
                            opacity: pressed ? 0.75 : 1,
                          },
                          Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
                        ]}
                      >
                        <Text style={{ color: palette.primaryInk, fontSize: 11.5, fontWeight: '800' }}>
                          {isId ? 'Loncat' : 'Jump'}
                        </Text>
                      </Pressable>
                    )}
                  </View>
                );
              })}
            </ScrollView>
          </View>
        </View>
      ) : null}

      {/* IN-FRAME UNIT VOCAB GUIDE SHEET (Concise tap-to-hear preview, zero essay!) */}
      {guideUnit ? (
        <View style={styles.inFrameOverlay}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Close unit guide"
            style={StyleSheet.absoluteFill}
            onPress={() => setGuideUnit(null)}
          />
          <View
            style={[
              styles.sheetCard,
              { backgroundColor: palette.surface, borderColor: palette.borderSubtle },
            ]}
          >
            <View style={[styles.sheetHandle, { backgroundColor: palette.borderControl }]} />
            <View style={styles.sheetHead}>
              <View style={{ flex: 1 }}>
                <Text style={{ color: palette.primaryInk, fontSize: 11, fontWeight: '800' }}>
                  UNIT GUIDE · PHASE {guideUnit.phaseNumber}
                </Text>
                <Text style={{ color: palette.ink, fontSize: 17, fontWeight: '800', fontFamily: DISPLAY_FONT }}>
                  {isId ? guideUnit.unitTitleId : guideUnit.unitTitle}
                </Text>
              </View>
              <Pressable
                onPress={() => setGuideUnit(null)}
                style={[styles.sheetCloseBtn, { backgroundColor: palette.surfaceAlt }]}
              >
                <CloseIcon size={16} color={palette.ink} />
              </Pressable>
            </View>

            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ gap: 8, paddingBottom: 16 }}
            >
              {guideUnit.steps.map((st) => (
                <Pressable
                  key={st.id}
                  onPress={() => {
                    playTapPop();
                    void speakEnglish(getStepSpeakSentence(st));
                  }}
                  style={[
                    styles.guidePhraseRow,
                    { backgroundColor: palette.surfaceAlt },
                    Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
                  ]}
                >
                  <View style={{ flex: 1 }}>
                    <Text style={{ color: palette.ink, fontSize: 14.5, fontWeight: '700' }}>
                      {getStepSpeakSentence(st)}
                    </Text>
                    <Text style={{ color: palette.inkMuted, fontSize: 12, marginTop: 2 }}>
                      {st.shortLabel} · {st.subtitle}
                    </Text>
                  </View>
                  <AudioWaveIcon size={16} color={palette.primaryInk} />
                </Pressable>
              ))}
            </ScrollView>
          </View>
        </View>
      ) : null}

      <StreakModalSheet
        visible={streakSheetOpen}
        onClose={() => setStreakSheetOpen(false)}
        streak={streakSnap}
        palette={palette}
        onQuickAction={() => {
          setStreakSheetOpen(false);
          if (activeStep) router.push(`/step/${activeStep.id}`);
        }}
        onRepairStreak={() => {
          void logPracticeActivity({ repairStreak: true, minutes: 1, xp: 10 });
          setStreakSheetOpen(false);
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 14,
    paddingBottom: 10,
    borderBottomWidth: 1,
  },
  topRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  phasePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
  },
  streakChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
  },
  pathScroll: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 120,
    gap: 24,
  },
  phaseSummaryStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  phaseCountBadge: {
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 999,
  },
  unitSection: {
    gap: 16,
  },
  unitBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 18,
    borderWidth: 1,
    paddingHorizontal: 15,
    paddingVertical: 13,
  },
  guideBtn: {
    width: 38,
    height: 38,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stonesColumn: {
    alignItems: 'center',
    gap: 10,
    paddingVertical: 4,
  },
  stoneRowWrap: {
    width: '100%',
    alignItems: 'center',
    gap: 8,
  },
  connectorDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    opacity: 0.55,
  },
  stoneRow: {
    width: '100%',
    minHeight: 96,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  stoneCenterCol: {
    alignItems: 'center',
    zIndex: 2,
  },
  startFloatPill: {
    paddingHorizontal: 10,
    paddingVertical: 3.5,
    borderRadius: 999,
    borderWidth: 1,
    marginBottom: 6,
  },
  stoneOuterRing: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stoneCircle: {
    width: 68,
    height: 68,
    borderRadius: 34,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sloSideRight: {
    position: 'absolute',
    right: 6,
    top: 4,
    zIndex: 1,
  },
  sloSideLeft: {
    position: 'absolute',
    left: 6,
    top: 4,
    zIndex: 1,
  },
  nextPhaseCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 18,
    borderWidth: 1,
    padding: 16,
  },
  lockToast: {
    position: 'absolute',
    left: 24,
    right: 24,
    bottom: 92,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 11,
    alignItems: 'center',
    zIndex: 90,
  },
  inFrameOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 120,
    backgroundColor: 'rgba(7, 43, 71, 0.28)',
    justifyContent: 'flex-end',
    paddingHorizontal: 12,
    paddingBottom: Platform.OS === 'ios' ? 96 : 86,
  },
  sheetCard: {
    maxHeight: '78%',
    width: '100%',
    borderRadius: 26,
    borderWidth: 1,
    paddingHorizontal: 18,
    paddingTop: 10,
    paddingBottom: 6,
    ...(Platform.OS === 'web'
      ? ({ boxShadow: '0 18px 44px rgba(7, 43, 71, 0.16)' } as unknown as ViewStyle)
      : {}),
  },
  sheetHandle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 10,
  },
  sheetHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  sheetCloseBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  phaseRowCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 16,
    borderWidth: 1.5,
    padding: 13,
  },
  miniTrack: {
    height: 5,
    borderRadius: 3,
    overflow: 'hidden',
    marginTop: 7,
  },
  miniFill: {
    height: '100%',
    borderRadius: 3,
  },
  unlockBtn: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
  },
  guidePhraseRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
});
