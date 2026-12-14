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
import { GrammarGuideSheet } from '../../src/components/learn/GrammarGuideSheet';
import { LuminousBackdrop } from '../../src/components/ui/LuminousBackdrop';
import { ActionButton } from '../../src/components/ui/Primitives';
import { AudioWaveIcon, BookSearchIcon, CheckMarkIcon, ChevronRightIcon } from '../../src/components/ui/SayloIcons';
import { FlameIcon } from '../../src/components/ui/StreakIcons';
import { StreakModalSheet } from '../../src/components/ui/StreakModalSheet';
import { getExpressionOfTheDay } from '../../src/data/dailyPhrases';
import {
  getStepsForLevel,
  getStepSpeakSentence,
  getUnitsForLevel,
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

export default function LearnHomeScreen() {
  const router = useRouter();
  const profile = useSayloStore((s) => s.profile);
  const lessonProgress = useSayloStore((s) => s.lessonProgress);
  const dailyActivity = useSayloStore((s) => s.dailyActivity);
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
        {/* UPPER LIVING MASCOT SKY — Clean & Airy Hero */}
        <View style={styles.skyStage}>
          <LuminousBackdrop palette={palette} height={340} variant="hero" />

          {/* Minimal 2-Action Header */}
          <View style={styles.topRow}>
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
                  setStreakSheetOpen(true);
                }}
                accessibilityRole="button"
                accessibilityLabel={`Open daily streak and goal: ${streakSnap.displayStreak} days`}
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
                <FlameIcon size={15} lit={streakSnap.practicedToday} />
                <Text
                  style={{
                    color: palette.ink,
                    fontSize: 13,
                    fontWeight: '800',
                    fontVariant: ['tabular-nums'],
                  }}
                >
                  {streakSnap.displayStreak}d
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
          {/* Clean Pure-White Focus Lesson Block (Zero watermarks, zero extra pill stacks) */}
          <View style={styles.cleanFocusBlock}>
            <View style={styles.focusHeaderRow}>
              <Text style={{ color: palette.primaryInk, fontSize: 12.5, fontWeight: '700' }}>
                {activeLevel} · Step {nextStep.stepNumber}
              </Text>
              <Text
                style={{
                  color: palette.inkMuted,
                  fontSize: 12.5,
                  fontWeight: '600',
                  fontVariant: ['tabular-nums'],
                }}
              >
                {completedCount}/{steps.length}
              </Text>
            </View>

            <Text
              style={{
                color: palette.ink,
                fontSize: 23,
                fontWeight: '800',
                letterSpacing: -0.6,
                lineHeight: 29,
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
                marginTop: 4,
              }}
            >
              {nextStep.cefrCanDo}
            </Text>

            <View style={[styles.progressTrack, { backgroundColor: palette.surfaceAlt, marginTop: 14 }]}>
              <View
                style={[
                  styles.progressFill,
                  {
                    backgroundColor: palette.primaryBright,
                    width: `${Math.max(8, progressPct)}%`,
                  },
                ]}
              >
                <View style={[styles.progressPinkTip, { backgroundColor: palette.accentPop }]} />
              </View>
            </View>

            <ActionButton
              label={`Start Step ${nextStep.stepNumber}`}
              onPress={() => router.push(`/step/${nextStep.id}`)}
              palette={palette}
              variant="primary"
              fontSize={15.5}
              style={{ marginTop: 16 }}
            />
          </View>

          {/* Clean Borderless Unit Tabs */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.unitTabsRow}
          >
            {units.map((unit) => {
              const isSelected = activeUnit?.unitId === unit.unitId;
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
                    styles.unitTabPlain,
                    {
                      borderBottomColor: isSelected ? palette.primaryBright : 'transparent',
                    },
                    Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
                  ]}
                >
                  <Text
                    style={{
                      color: isSelected ? palette.ink : palette.inkMuted,
                      fontSize: 13.5,
                      fontWeight: isSelected ? '800' : '600',
                    }}
                  >
                    {unit.unitNumber}. {unit.unitTitle}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>

          {/* Clean Vertical Step List (Zero overlapping dashed curves) */}
          {activeUnit ? (
            <View style={styles.stepListWrap}>
              {activeUnit.steps.map((step, index) => {
                const done = lessonProgress[step.id]?.status === 'completed';
                const isCurrent = step.id === nextStep.id && !done;
                return (
                  <Pressable
                    key={step.id}
                    onPress={() => {
                      playTapPop();
                      triggerHaptic('light');
                      router.push(`/step/${step.id}`);
                    }}
                    accessibilityRole="button"
                    style={({ pressed }) => [
                      styles.stepRow,
                      index > 0 ? { borderTopWidth: 1, borderTopColor: palette.borderSubtle } : null,
                      { opacity: pressed ? 0.7 : 1 },
                      Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
                    ]}
                  >
                    <View
                      style={[
                        styles.stepIndexBadge,
                        {
                          backgroundColor: done
                            ? palette.primaryBright
                            : isCurrent
                            ? palette.primarySoft
                            : palette.surfaceAlt,
                        },
                      ]}
                    >
                      {done ? (
                        <CheckMarkIcon size={14} color="#072B47" />
                      ) : (
                        <Text
                          style={{
                            color: isCurrent ? palette.primarySoftText : palette.inkMuted,
                            fontSize: 12.5,
                            fontWeight: '800',
                            fontVariant: ['tabular-nums'],
                          }}
                        >
                          {String(step.stepNumber).padStart(2, '0')}
                        </Text>
                      )}
                    </View>

                    <View style={{ flex: 1 }}>
                      <Text
                        style={{
                          color: isCurrent || done ? palette.ink : palette.inkMuted,
                          fontSize: type.body,
                          fontWeight: isCurrent ? '700' : '600',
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
                    <ChevronRightIcon size={15} color={palette.inkMuted} />
                  </Pressable>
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
  cleanFocusBlock: {
    paddingBottom: 4,
  },
  unitTabsRow: {
    gap: 18,
    paddingTop: 24,
    paddingBottom: 6,
  },
  unitTabPlain: {
    paddingBottom: 8,
    borderBottomWidth: 2,
  },
  stepListWrap: {
    marginTop: 4,
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 13,
    paddingVertical: 14,
  },
  stepIndexBadge: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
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
    height: 5,
    borderRadius: 3,
    overflow: 'visible',
  },
  progressFill: {
    height: '100%',
    borderRadius: 3,
    position: 'relative',
    justifyContent: 'center',
  },
  progressPinkTip: {
    position: 'absolute',
    right: -3,
    width: 8,
    height: 8,
    borderRadius: 4,
  },
});
