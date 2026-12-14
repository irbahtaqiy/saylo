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
import { ActionButton } from '../../src/components/ui/Primitives';
import {
  AudioWaveIcon,
  BookSearchIcon,
  CheckMarkIcon,
  ChevronRightIcon,
  CloseIcon,
  LockIcon,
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

/**
 * 100% Original Saylo Horizon Layout (Zero Duolingo S-curve copy):
 * 1. Living Slo Focus Hero ("Next Mission") over a luminous pearl-sky + hot-pink atmosphere
 * 2. Horizontal Editorial Chapter Deck (Units 1..4)
 * 3. Clean Connected Timeline Rail with strict sequential unlocking & Unit Boss Trophy
 */
export default function LearnHomeScreen() {
  const router = useRouter();
  const profile = useSayloStore((s) => s.profile);
  const lessonProgress = useSayloStore((s) => s.lessonProgress);
  const dailyActivity = useSayloStore((s) => s.dailyActivity);
  const completeLesson = useSayloStore((s) => s.completeLesson);
  const logPracticeActivity = useSayloStore((s) => s.logPracticeActivity);

  const palette = getPalette(profile.themeMode);
  const isId = profile.nativeLanguage === 'id';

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

  const activeStep = useMemo(() => {
    return (
      phaseSteps.find(
        (st) =>
          lessonProgress[st.id]?.status !== 'completed' &&
          isStepUnlocked(st, lessonProgress, profile.cefrLevel)
      ) ?? phaseSteps[phaseSteps.length - 1]
    );
  }, [phaseSteps, lessonProgress, profile.cefrLevel]);

  const [selectedUnitId, setSelectedUnitId] = useState<string>(
    activeStep?.unitId ?? phaseUnits[0]?.unitId ?? 'p1-u1'
  );

  useEffect(() => {
    if (activeStep?.unitId) {
      setSelectedUnitId(activeStep.unitId);
    } else if (phaseUnits[0]?.unitId) {
      setSelectedUnitId(phaseUnits[0].unitId);
    }
  }, [activePhase, activeStep?.unitId, phaseUnits]);

  const selectedUnit =
    phaseUnits.find((u) => u.unitId === selectedUnitId) ?? phaseUnits[0];
  const selectedUnitIndex = Math.max(
    0,
    phaseUnits.findIndex((u) => u.unitId === selectedUnit?.unitId)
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

  const phasePct = Math.round((phaseCompletedCount / Math.max(1, phaseSteps.length)) * 100);
  const nextSentence = activeStep ? getStepSpeakSentence(activeStep) : 'Hello, good morning!';

  const handleTapSlo = () => {
    setSloTalking(true);
    void speakEnglish(nextSentence, {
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
      <LuminousBackdrop palette={palette} variant="ambient" fullScreen />

      {/* UNIFIED CLEAN TOP BAR: Saylo. (left) | Phase Pill + Streak (right) */}
      <View style={styles.topBar}>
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

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={styles.mainScroll}
        showsVerticalScrollIndicator={false}
      >
        {/* 1. SIGNATURE SAYLO LIVING MASCOT MISSION CARD */}
        {activeStep ? (
          <View
            style={[
              styles.missionHeroCard,
              {
                backgroundColor: palette.surface,
                borderColor: palette.borderSubtle,
              },
              Platform.OS === 'web'
                ? ({
                    boxShadow:
                      palette.mode === 'dark'
                        ? '0 14px 36px rgba(0, 0, 0, 0.32)'
                        : '0 14px 34px rgba(14, 116, 178, 0.09)',
                  } as unknown as ViewStyle)
                : null,
            ]}
          >
            <View style={styles.missionTopMeta}>
              <Text style={{ color: palette.primaryInk, fontSize: 11, fontWeight: '800', letterSpacing: 0.6 }}>
                PHASE {phaseMeta.phaseNumber} · {isId ? phaseMeta.titleId.toUpperCase() : phaseMeta.titleEn.toUpperCase()}
              </Text>
              <Text style={{ color: palette.inkMuted, fontSize: 11.5, fontWeight: '800', fontVariant: ['tabular-nums'] }}>
                {phaseCompletedCount}/{phaseSteps.length} · {phasePct}%
              </Text>
            </View>

            <View style={styles.missionMainRow}>
              <SloCompanion
                palette={palette}
                size="stage"
                mood={sloTalking ? 'happy' : phaseCompletedCount > 0 ? 'celebrate' : 'calm'}
                isSpeaking={sloTalking}
                onPress={handleTapSlo}
              />

              <View style={{ flex: 1, gap: 4 }}>
                <Text
                  style={{
                    color: palette.ink,
                    fontSize: 18,
                    fontWeight: '800',
                    letterSpacing: -0.4,
                    lineHeight: 23,
                    fontFamily: DISPLAY_FONT,
                  }}
                >
                  {activeStep.title}
                </Text>

                <Pressable
                  onPress={handleTapSlo}
                  style={[styles.heroAudioMini, { backgroundColor: palette.surfaceAlt }]}
                >
                  <AudioWaveIcon size={12.5} color={palette.primaryInk} />
                  <Text
                    numberOfLines={1}
                    style={{ color: palette.primarySoftText, fontSize: 12, fontWeight: '700', flexShrink: 1 }}
                  >
                    “{nextSentence}”
                  </Text>
                </Pressable>
              </View>
            </View>

            {/* Clean Phase Progress Hairline with Hot-Pink Spark Tip */}
            <View style={[styles.phaseBarTrack, { backgroundColor: palette.surfaceAlt }]}>
              <View
                style={[
                  styles.phaseBarFill,
                  {
                    backgroundColor: palette.primaryBright,
                    width: `${Math.max(phasePct, 6)}%`,
                  },
                ]}
              >
                <View style={[styles.phaseBarPinkTip, { backgroundColor: palette.accentPop }]} />
              </View>
            </View>

            <ActionButton
              label={
                isId
                  ? `Mulai Tahap ${activeStep.stepNumber} · ${activeStep.estimatedMinutes} mnt`
                  : `Start Stage ${activeStep.stepNumber} · ${activeStep.estimatedMinutes} min`
              }
              onPress={() => {
                playTapPop();
                triggerHaptic('light');
                router.push(`/step/${activeStep.id}`);
              }}
              palette={palette}
              variant="primary"
              fontSize={15}
            />
          </View>
        ) : null}

        {/* 2. ORIGINAL HORIZONTAL CHAPTER DECK (Units 1..4) */}
        <View style={styles.sectionBlock}>
          <View style={styles.sectionHeadRow}>
            <Text style={{ color: palette.inkMuted, fontSize: 11.5, fontWeight: '800', letterSpacing: 0.7 }}>
              {isId ? 'BAB PEMBELAJARAN' : 'CHAPTERS'}
            </Text>
            <Text style={{ color: palette.inkMuted, fontSize: 11.5, fontWeight: '600' }}>
              {isId ? phaseMeta.targetWords : phaseMeta.targetWordsEn}
            </Text>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.chapterStrip}
          >
            {phaseUnits.map((unit, idx) => {
              const selected = selectedUnit?.unitId === unit.unitId;
              const unlocked = isStepUnlocked(unit.steps[0], lessonProgress, profile.cefrLevel);
              const doneCnt = unit.steps.filter(
                (st) => lessonProgress[st.id]?.status === 'completed'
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
                  accessibilityState={{ selected }}
                  style={({ pressed }) => [
                    styles.chapterCard,
                    {
                      backgroundColor: selected ? palette.surface : palette.surfaceGlass,
                      borderColor: selected ? palette.primaryBright : palette.borderSubtle,
                      opacity: pressed ? 0.85 : unlocked || selected ? 1 : 0.72,
                    },
                    selected && Platform.OS === 'web'
                      ? ({ boxShadow: '0 8px 22px rgba(56, 189, 248, 0.14)' } as unknown as ViewStyle)
                      : null,
                    Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
                  ]}
                >
                  <View style={styles.chapterTopRow}>
                    <Text
                      style={{
                        color: selected ? palette.primaryInk : palette.inkMuted,
                        fontSize: 11,
                        fontWeight: '800',
                        letterSpacing: 0.5,
                      }}
                    >
                      {String(idx + 1).padStart(2, '0')}
                    </Text>
                    {doneCnt === unit.steps.length ? (
                      <CheckMarkIcon size={13} color={palette.primaryInk} />
                    ) : !unlocked ? (
                      <LockIcon size={12.5} color={palette.inkMuted} />
                    ) : (
                      <Text style={{ color: palette.inkMuted, fontSize: 11, fontWeight: '700' }}>
                        {doneCnt}/{unit.steps.length}
                      </Text>
                    )}
                  </View>

                  <Text
                    numberOfLines={2}
                    style={{
                      color: palette.ink,
                      fontSize: 13.5,
                      fontWeight: selected ? '800' : '700',
                      lineHeight: 17,
                      marginTop: 4,
                    }}
                  >
                    {isId ? unit.unitTitleId : unit.unitTitle}
                  </Text>

                  <View style={[styles.chapterMiniTrack, { backgroundColor: palette.surfaceAlt }]}>
                    <View
                      style={[
                        styles.chapterMiniFill,
                        {
                          backgroundColor: selected ? palette.primaryBright : palette.inkMuted,
                          width: `${Math.round((doneCnt / Math.max(1, unit.steps.length)) * 100)}%`,
                        },
                      ]}
                    />
                  </View>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>

        {/* 3. ORIGINAL SAYLO EDITORIAL CONNECTED TIMELINE RAIL */}
        {selectedUnit ? (
          <View style={styles.sectionBlock}>
            <View style={styles.sectionHeadRow}>
              <Text style={{ color: palette.ink, fontSize: 16, fontWeight: '800', letterSpacing: -0.2, fontFamily: DISPLAY_FONT }}>
                {String(selectedUnitIndex + 1).padStart(2, '0')} · {isId ? selectedUnit.unitTitleId : selectedUnit.unitTitle}
              </Text>
              <Pressable
                onPress={() => {
                  playTapPop();
                  setGuideUnit(selectedUnit);
                }}
                accessibilityRole="button"
                accessibilityLabel="Open chapter vocabulary preview"
                style={({ pressed }) => [
                  styles.previewWordsBtn,
                  {
                    backgroundColor: palette.surface,
                    borderColor: palette.borderSubtle,
                    opacity: pressed ? 0.75 : 1,
                  },
                  Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
                ]}
              >
                <BookSearchIcon size={13.5} color={palette.primaryInk} />
                <Text style={{ color: palette.primaryInk, fontSize: 12, fontWeight: '700' }}>
                  {isId ? 'Kata Bab' : 'Words'}
                </Text>
              </Pressable>
            </View>

            <View style={styles.railList}>
              {selectedUnit.steps.map((st, idx) => {
                const done = lessonProgress[st.id]?.status === 'completed';
                const unlocked = isStepUnlocked(st, lessonProgress, profile.cefrLevel);
                const isCurrent = activeStep?.id === st.id && !done && unlocked;
                const isLast = idx === selectedUnit.steps.length - 1;
                const vocabPreview = st.vocabCards
                  .slice(0, 3)
                  .map((v) => v.english)
                  .join(' · ');

                return (
                  <View key={st.id} style={styles.railRow}>
                    {/* Left Vertical Spine & Status Beacon */}
                    <View style={styles.railTrackCol}>
                      <View
                        style={[
                          styles.railNode,
                          done
                            ? { backgroundColor: palette.primary, borderColor: palette.primary }
                            : isCurrent
                            ? {
                                backgroundColor: palette.surface,
                                borderColor: st.isBoss ? palette.accentPop : palette.primaryBright,
                                borderWidth: 2.5,
                              }
                            : {
                                backgroundColor: palette.surface,
                                borderColor: palette.borderSubtle,
                                borderWidth: 1.5,
                              },
                        ]}
                      >
                        {done ? (
                          <CheckMarkIcon size={13} color="#FFFFFF" />
                        ) : isCurrent ? (
                          <View
                            style={[
                              styles.railPulseInner,
                              { backgroundColor: st.isBoss ? palette.accentPop : palette.accentPop },
                            ]}
                          />
                        ) : st.isBoss ? (
                          <TrophyIcon size={13} color={unlocked ? palette.primaryInk : palette.inkMuted} />
                        ) : (
                          <LockIcon size={12} color={palette.inkMuted} />
                        )}
                      </View>
                      {!isLast ? (
                        <View
                          style={[
                            styles.railSpine,
                            {
                              backgroundColor: done ? palette.primaryBright : palette.borderSubtle,
                            },
                          ]}
                        />
                      ) : null}
                    </View>

                    {/* Right Clean Stage Card */}
                    <Pressable
                      onPress={() => {
                        if (!unlocked) {
                          playGentleRetry();
                          triggerHaptic('error');
                          setLockToast(
                            isId
                              ? 'Selesaikan tahap sebelumnya dulu ya!'
                              : 'Finish the previous stage first!'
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
                        styles.stageCard,
                        {
                          backgroundColor: unlocked ? palette.surface : palette.surfaceGlass,
                          borderColor: isCurrent
                            ? st.isBoss
                              ? palette.accentPop
                              : palette.primaryBright
                            : palette.borderSubtle,
                          opacity: pressed && unlocked ? 0.85 : unlocked ? 1 : 0.68,
                        },
                        isCurrent && Platform.OS === 'web'
                          ? ({ boxShadow: '0 8px 22px rgba(14, 116, 178, 0.10)' } as unknown as ViewStyle)
                          : null,
                        Platform.OS === 'web'
                          ? ({ cursor: unlocked ? 'pointer' : 'not-allowed' } as ViewStyle)
                          : null,
                      ]}
                    >
                      <View style={{ flex: 1 }}>
                        <View style={styles.stageTagRow}>
                          <Text
                            style={{
                              color: st.isBoss
                                ? palette.accentPop
                                : isCurrent
                                ? palette.primaryInk
                                : palette.inkMuted,
                              fontSize: 11,
                              fontWeight: '800',
                              letterSpacing: 0.5,
                            }}
                          >
                            {st.isBoss
                              ? isId
                                ? 'UJIAN BAB · BOSS'
                                : 'CHAPTER BOSS'
                              : `${String(st.stepNumber).padStart(2, '0')} · ${
                                  done
                                    ? isId
                                      ? 'SELESAI'
                                      : 'DONE'
                                    : isCurrent
                                    ? isId
                                      ? 'SIAP MULAI'
                                      : 'UP NEXT'
                                    : isId
                                    ? 'TERKUNCI'
                                    : 'LOCKED'
                                }`}
                          </Text>
                          <Text style={{ color: palette.inkMuted, fontSize: 11, fontWeight: '600' }}>
                            +{st.xpReward} XP
                          </Text>
                        </View>

                        <Text
                          style={{
                            color: palette.ink,
                            fontSize: 15,
                            fontWeight: '800',
                            marginTop: 2,
                          }}
                        >
                          {st.shortLabel}
                        </Text>

                        {vocabPreview ? (
                          <Text
                            numberOfLines={1}
                            style={{ color: palette.inkMuted, fontSize: 12.5, marginTop: 2 }}
                          >
                            {vocabPreview}
                          </Text>
                        ) : null}
                      </View>

                      {done ? (
                        <View style={[styles.doneBadge, { backgroundColor: palette.primarySoft }]}>
                          <CheckMarkIcon size={14} color={palette.primaryInk} />
                        </View>
                      ) : unlocked ? (
                        <ChevronRightIcon
                          size={17}
                          color={isCurrent ? palette.primaryInk : palette.inkMuted}
                        />
                      ) : (
                        <LockIcon size={15} color={palette.inkMuted} />
                      )}
                    </Pressable>
                  </View>
                );
              })}
            </View>
          </View>
        ) : null}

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
              <Text style={{ color: palette.ink, fontSize: 15.5, fontWeight: '800', marginTop: 2 }}>
                {isId ? nextPhaseMeta.titleId : nextPhaseMeta.titleEn}
              </Text>
            </View>
            {isPhaseUnlocked(nextPhaseMeta.phaseNumber, lessonProgress, profile.cefrLevel) ? (
              <ChevronRightIcon size={17} color={palette.primaryInk} />
            ) : (
              <LockIcon size={16} color={palette.inkMuted} />
            )}
          </Pressable>
        ) : null}
      </ScrollView>

      {/* Whisper Lock Toast */}
      {lockToast ? (
        <View pointerEvents="none" style={[styles.lockToast, { backgroundColor: palette.ink }]}>
          <Text style={{ color: palette.canvas, fontSize: 12.5, fontWeight: '700' }}>
            {lockToast}
          </Text>
        </View>
      ) : null}

      {/* IN-FRAME 6-PHASE ROADMAP SHEET */}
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

      {/* IN-FRAME CHAPTER VOCABULARY PREVIEW SHEET */}
      {guideUnit ? (
        <View style={styles.inFrameOverlay}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Close chapter guide"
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
                  {isId ? 'RINGKASAN BAB' : 'CHAPTER PREVIEW'} · PHASE {guideUnit.phaseNumber}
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
  mainScroll: {
    paddingHorizontal: 20,
    paddingTop: 6,
    paddingBottom: 118,
    gap: 20,
  },
  missionHeroCard: {
    borderRadius: 24,
    borderWidth: 1,
    padding: 16,
    gap: 12,
  },
  missionTopMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  missionMainRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  heroAudioMini: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    maxWidth: '100%',
  },
  phaseBarTrack: {
    height: 6,
    borderRadius: 3,
    overflow: 'hidden',
  },
  phaseBarFill: {
    height: '100%',
    borderRadius: 3,
    position: 'relative',
  },
  phaseBarPinkTip: {
    position: 'absolute',
    right: 0,
    top: 0,
    bottom: 0,
    width: 8,
    borderRadius: 4,
  },
  sectionBlock: {
    gap: 10,
  },
  sectionHeadRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  chapterStrip: {
    gap: 10,
    paddingRight: 8,
  },
  chapterCard: {
    width: 146,
    borderRadius: 18,
    borderWidth: 1.5,
    padding: 12,
    justifyContent: 'space-between',
  },
  chapterTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  chapterMiniTrack: {
    height: 4,
    borderRadius: 2,
    overflow: 'hidden',
    marginTop: 10,
  },
  chapterMiniFill: {
    height: '100%',
    borderRadius: 2,
  },
  previewWordsBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
  },
  railList: {
    gap: 0,
  },
  railRow: {
    flexDirection: 'row',
    alignItems: 'stretch',
    gap: 12,
  },
  railTrackCol: {
    width: 28,
    alignItems: 'center',
  },
  railNode: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 14,
  },
  railPulseInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  railSpine: {
    width: 2,
    flex: 1,
    minHeight: 16,
    marginVertical: 4,
    borderRadius: 1,
  },
  stageCard: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderRadius: 18,
    borderWidth: 1.25,
    paddingHorizontal: 14,
    paddingVertical: 13,
    marginBottom: 10,
  },
  stageTagRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  doneBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nextPhaseCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 18,
    borderWidth: 1,
    padding: 15,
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
