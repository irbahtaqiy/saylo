import React, { useMemo, useState } from 'react';
import {
  Modal,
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
import { SettingsModalSheet } from '../../src/components/ui/SettingsModalSheet';
import { SkillRadarChart } from '../../src/components/ui/SkillRadarChart';
import { FlameIcon } from '../../src/components/ui/StreakIcons';
import { StreakModalSheet } from '../../src/components/ui/StreakModalSheet';
import {
  AwardMedalIcon,
  CheckMarkIcon,
  ChevronRightIcon,
  CloseIcon,
  CompassIcon,
  SettingsIcon,
  SparkStarIcon,
} from '../../src/components/ui/SayloIcons';
import { LIVE_SCENES } from '../../src/data/scenes';
import { MASTERY_STEPS } from '../../src/data/masteryPath';
import { computeLearnerReadiness } from '../../src/engine/personalizer';
import { computeSkillRadar, computeStreakSnapshot } from '../../src/engine/streak';
import { triggerHaptic } from '../../src/services/haptics';
import { playTapPop } from '../../src/services/sound';
import { useSayloStore } from '../../src/store/useSayloStore';
import { getPalette, getTypography } from '../../src/theme/tokens';
import type { CefrLevel } from '../../src/types/saylo';

const DISPLAY_FONT =
  Platform.OS === 'web'
    ? "'Bricolage Grotesque', 'Plus Jakarta Sans', sans-serif"
    : undefined;

const LEVELS: CefrLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1'];

type ActiveSheet = 'none' | 'settings' | 'streak' | 'milestones' | 'passport' | 'skills';

export default function ProfileScreen() {
  const router = useRouter();
  const profile = useSayloStore((s) => s.profile);
  const lessonProgress = useSayloStore((s) => s.lessonProgress);
  const srsCards = useSayloStore((s) => s.srsCards);
  const dailyActivity = useSayloStore((s) => s.dailyActivity);
  const updateProfile = useSayloStore((s) => s.updateProfile);
  const logPracticeActivity = useSayloStore((s) => s.logPracticeActivity);
  const resetAllData = useSayloStore((s) => s.resetAllData);

  const palette = getPalette(profile.themeMode);
  const type = getTypography(profile.fontScale);

  const [activeSheet, setActiveSheet] = useState<ActiveSheet>('none');
  const [milestoneLevel, setMilestoneLevel] = useState<CefrLevel>(profile.cefrLevel);

  const practicedWords = srsCards.filter((c) => c.reps > 0).length;
  const achievedCount = MASTERY_STEPS.filter(
    (s) => lessonProgress[s.id]?.status === 'completed'
  ).length;
  const stampedScenesCount = LIVE_SCENES.filter(
    (s) => lessonProgress[`scene-${s.id}`]?.status === 'completed'
  ).length;

  const readiness = computeLearnerReadiness({
    completedMilestones: achievedCount,
    totalMilestones: MASTERY_STEPS.length,
    completedScenes: stampedScenesCount,
    totalScenes: LIVE_SCENES.length,
    practicedCards: practicedWords,
    totalCards: srsCards.length,
  });

  const streakSnap = computeStreakSnapshot({
    profile,
    dailyActivity,
    completedLessonsCount: achievedCount,
  });

  const activeDaysCount = streakSnap.monthCells.filter((c) => c.status === 'lit').length;
  const skillRadar = computeSkillRadar({
    lessonProgress,
    srsCards,
    totalMasterySteps: MASTERY_STEPS.length,
    totalScenes: LIVE_SCENES.length,
    streakDays: streakSnap.displayStreak,
    activeDaysInMonth: activeDaysCount,
  });

  const filteredMilestones = useMemo(
    () => MASTERY_STEPS.filter((st) => st.level === milestoneLevel),
    [milestoneLevel]
  );

  const nextStep = useMemo(
    () =>
      MASTERY_STEPS.find((st) => lessonProgress[st.id]?.status !== 'completed') ??
      MASTERY_STEPS[0],
    [lessonProgress]
  );

  const handleConfirmReset = async () => {
    await resetAllData();
    setActiveSheet('none');
    router.replace('/onboarding');
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: palette.canvas }]}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Minimal Top Header */}
        <View style={styles.heroWrap}>
          <LuminousBackdrop palette={palette} height={240} variant="subtle" />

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
              You<Text style={{ color: palette.accentPop, fontWeight: '900' }}>.</Text>
            </Text>

            <Pressable
              onPress={() => {
                playTapPop();
                triggerHaptic('light');
                setActiveSheet('settings');
              }}
              accessibilityRole="button"
              accessibilityLabel="Open settings"
              style={({ pressed }) => [
                styles.gearBtn,
                {
                  backgroundColor: palette.surfaceGlass,
                  borderColor: palette.borderSubtle,
                  opacity: pressed ? 0.78 : 1,
                },
                Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
              ]}
            >
              <SettingsIcon size={19} color={palette.ink} />
            </Pressable>
          </View>

          {/* SIGNATURE OBJECT: Collectible Saylo Fluency Passport Card */}
          <View
            style={[
              styles.passportCard,
              {
                backgroundColor: palette.surface,
                borderColor: palette.borderSubtle,
              },
              Platform.OS === 'web'
                ? ({
                    boxShadow:
                      palette.mode === 'dark'
                        ? '0 14px 36px rgba(0, 0, 0, 0.34)'
                        : '0 14px 36px rgba(14, 116, 178, 0.10)',
                  } as unknown as ViewStyle)
                : null,
            ]}
          >
            {/* Oversized Architectural CEFR Watermark */}
            <Text
              pointerEvents="none"
              style={[
                styles.passportWatermark,
                {
                  color:
                    palette.mode === 'dark'
                      ? 'rgba(56, 189, 248, 0.10)'
                      : 'rgba(56, 189, 248, 0.15)',
                  fontFamily: DISPLAY_FONT,
                },
              ]}
            >
              {profile.cefrLevel}
            </Text>

            {/* Passport Micro Top Strip */}
            <View style={styles.passportTopStrip}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <View style={[styles.passportDot, { backgroundColor: palette.accentPop }]} />
                <Text
                  style={{
                    color: palette.inkMuted,
                    fontSize: 10.5,
                    fontWeight: '800',
                    letterSpacing: 1.2,
                  }}
                >
                  SAYLO PASSPORT
                </Text>
              </View>
              <View style={[styles.passportCefrBadge, { backgroundColor: palette.primarySoft }]}>
                <Text style={{ color: palette.primarySoftText, fontSize: 11, fontWeight: '800' }}>
                  CEFR {profile.cefrLevel}
                </Text>
              </View>
            </View>

            {/* Identity Row with Living Slo */}
            <View style={styles.passportIdentity}>
              <SloCompanion
                cards={srsCards}
                palette={palette}
                size="compact"
                mood={achievedCount > 0 ? 'celebrate' : 'happy'}
              />
              <View style={{ flex: 1 }}>
                <Text
                  style={{
                    color: palette.ink,
                    fontSize: 22,
                    fontWeight: '800',
                    letterSpacing: -0.5,
                    fontFamily: DISPLAY_FONT,
                  }}
                >
                  {profile.displayName}
                </Text>
                <Text style={{ color: palette.primaryInk, fontSize: 12.5, fontWeight: '700', marginTop: 1 }}>
                  {readiness.tierLabel} · {readiness.overallPercent}% fluent
                </Text>
              </View>
            </View>

            {/* Perforated Boarding-Pass Seam with Left/Right Canvas Notches */}
            <View style={styles.passportSeamWrap}>
              <View
                style={[
                  styles.seamNotchLeft,
                  { backgroundColor: palette.canvas, borderColor: palette.borderSubtle },
                ]}
              />
              <View style={[styles.seamDashedLine, { borderColor: palette.borderSubtle }]} />
              <View
                style={[
                  styles.seamNotchRight,
                  { backgroundColor: palette.canvas, borderColor: palette.borderSubtle },
                ]}
              />
            </View>

            {/* 3 Clean Tabular Passport Metrics */}
            <View style={styles.passportMetricsRow}>
              <Pressable
                onPress={() => {
                  playTapPop();
                  triggerHaptic('light');
                  setActiveSheet('streak');
                }}
                accessibilityRole="button"
                accessibilityLabel="Open streak hub"
                style={({ pressed }) => [
                  styles.statCol,
                  { opacity: pressed ? 0.72 : 1 },
                  Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
                ]}
              >
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                  <FlameIcon size={15} lit={streakSnap.practicedToday} />
                  <Text
                    style={[
                      styles.statVal,
                      { color: streakSnap.practicedToday ? palette.accentPop : palette.ink },
                    ]}
                  >
                    {streakSnap.displayStreak}d
                  </Text>
                </View>
                <Text style={[styles.statLabel, { color: palette.inkMuted }]}>Streak ›</Text>
              </Pressable>

              <View style={[styles.statDivider, { backgroundColor: palette.borderSubtle }]} />

              <View style={styles.statCol}>
                <Text style={[styles.statVal, { color: palette.primaryInk }]}>
                  {achievedCount}/{MASTERY_STEPS.length}
                </Text>
                <Text style={[styles.statLabel, { color: palette.inkMuted }]}>Lessons</Text>
              </View>

              <View style={[styles.statDivider, { backgroundColor: palette.borderSubtle }]} />

              <View style={styles.statCol}>
                <Text style={[styles.statVal, { color: palette.ink }]}>
                  {profile.totalXp}
                </Text>
                <Text style={[styles.statLabel, { color: palette.inkMuted }]}>Total XP</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Borderless Editorial Links directly on Clean Canvas (Zero extra box clutter!) */}
        <View style={styles.editorialLinksWrap}>
          <Pressable
            onPress={() => {
              playTapPop();
              triggerHaptic('light');
              setActiveSheet('milestones');
            }}
            accessibilityRole="button"
            accessibilityLabel="View all 50 CEFR milestones"
            style={({ pressed }) => [
              styles.editorialRow,
              { borderBottomColor: palette.borderSubtle, opacity: pressed ? 0.7 : 1 },
              Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
            ]}
          >
            <View style={[styles.rowIconCircle, { backgroundColor: palette.primarySoft }]}>
              <AwardMedalIcon size={17} color={palette.primaryInk} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ color: palette.ink, fontSize: 15, fontWeight: '700' }}>Milestones</Text>
              <Text style={{ color: palette.inkMuted, fontSize: 12.5, marginTop: 1 }}>
                {achievedCount} of {MASTERY_STEPS.length} CEFR steps unlocked
              </Text>
            </View>
            <ChevronRightIcon size={16} color={palette.inkMuted} />
          </Pressable>

          <Pressable
            onPress={() => {
              playTapPop();
              triggerHaptic('light');
              setActiveSheet('passport');
            }}
            accessibilityRole="button"
            accessibilityLabel="View real-world scenes passport"
            style={({ pressed }) => [
              styles.editorialRow,
              { borderBottomColor: palette.borderSubtle, opacity: pressed ? 0.7 : 1 },
              Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
            ]}
          >
            <View style={[styles.rowIconCircle, { backgroundColor: palette.accentSoft }]}>
              <CompassIcon size={17} color={palette.accentPop} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ color: palette.ink, fontSize: 15, fontWeight: '700' }}>
                Roleplay Stamps
              </Text>
              <Text style={{ color: palette.inkMuted, fontSize: 12.5, marginTop: 1 }}>
                {stampedScenesCount} of {LIVE_SCENES.length} real-world scenes
              </Text>
            </View>
            <ChevronRightIcon size={16} color={palette.inkMuted} />
          </Pressable>

          <Pressable
            onPress={() => {
              playTapPop();
              triggerHaptic('light');
              setActiveSheet('skills');
            }}
            accessibilityRole="button"
            accessibilityLabel="View 5-pillar CEFR skill balance"
            style={({ pressed }) => [
              styles.editorialRow,
              { borderBottomColor: 'transparent', opacity: pressed ? 0.7 : 1 },
              Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
            ]}
          >
            <View style={[styles.rowIconCircle, { backgroundColor: palette.primarySoft }]}>
              <SparkStarIcon size={16} color={palette.primaryInk} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ color: palette.ink, fontSize: 15, fontWeight: '700' }}>
                Skill Balance
              </Text>
              <Text style={{ color: palette.inkMuted, fontSize: 12.5, marginTop: 1 }}>
                5-pillar CEFR fluency radar
              </Text>
            </View>
            <ChevronRightIcon size={16} color={palette.inkMuted} />
          </Pressable>
        </View>
      </ScrollView>

      {/* FLAGSHIP STREAK HUB SHEET */}
      <StreakModalSheet
        visible={activeSheet === 'streak'}
        onClose={() => setActiveSheet('none')}
        streak={streakSnap}
        palette={palette}
        onQuickAction={() => {
          setActiveSheet('none');
          router.push(`/step/${nextStep.id}`);
        }}
        onRepairStreak={() => {
          void logPracticeActivity({ minutes: 1, xp: 15, reviewsDelta: 1, repairStreak: true });
          setActiveSheet('none');
        }}
      />

      {/* NATIVE GROUPED SETTINGS SHEET */}
      <SettingsModalSheet
        visible={activeSheet === 'settings'}
        onClose={() => setActiveSheet('none')}
        profile={profile}
        palette={palette}
        onUpdateProfile={updateProfile}
        onRerunOnboarding={() => router.push('/onboarding')}
        onResetData={handleConfirmReset}
      />

      {/* MILESTONES BROWSER SHEET */}
      <Modal
        visible={activeSheet === 'milestones'}
        transparent
        animationType="slide"
        onRequestClose={() => setActiveSheet('none')}
      >
        <View style={styles.modalBackdrop}>
          <Pressable style={StyleSheet.absoluteFill} onPress={() => setActiveSheet('none')} />
          <View
            style={[
              styles.modalSheet,
              { backgroundColor: palette.surface, borderColor: palette.borderSubtle },
            ]}
          >
            <View style={[styles.sheetHandle, { backgroundColor: palette.borderControl }]} />
            <View style={styles.sheetHeader}>
              <View>
                <Text style={{ color: palette.ink, fontSize: 19, fontWeight: '800', fontFamily: DISPLAY_FONT }}>
                  Milestones
                </Text>
                <Text style={{ color: palette.inkMuted, fontSize: 12.5, marginTop: 2 }}>
                  {achievedCount} of {MASTERY_STEPS.length} unlocked · tap any step to start
                </Text>
              </View>
              <Pressable
                onPress={() => setActiveSheet('none')}
                accessibilityRole="button"
                accessibilityLabel="Close milestones"
                style={[styles.closeCircle, { backgroundColor: palette.surfaceAlt }]}
              >
                <CloseIcon size={17} color={palette.ink} />
              </Pressable>
            </View>

            <View style={styles.levelFilterRow}>
              {LEVELS.map((lvl) => {
                const selected = milestoneLevel === lvl;
                return (
                  <Pressable
                    key={lvl}
                    onPress={() => {
                      playTapPop();
                      setMilestoneLevel(lvl);
                    }}
                    style={[
                      styles.levelFilterPill,
                      {
                        backgroundColor: selected ? palette.primary : palette.surfaceAlt,
                      },
                      Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
                    ]}
                  >
                    <Text
                      style={{
                        color: selected ? palette.primaryText : palette.inkMuted,
                        fontSize: 12.5,
                        fontWeight: '800',
                      }}
                    >
                      {lvl}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.sheetList}>
              {filteredMilestones.map((st) => {
                const done = lessonProgress[st.id]?.status === 'completed';
                return (
                  <Pressable
                    key={st.id}
                    onPress={() => {
                      playTapPop();
                      setActiveSheet('none');
                      router.push(`/step/${st.id}`);
                    }}
                    style={[
                      styles.sheetRowItem,
                      {
                        backgroundColor: done ? palette.primarySoft : palette.surfaceAlt,
                        borderColor: done ? palette.primaryBright : palette.borderSubtle,
                      },
                      Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
                    ]}
                  >
                    <View
                      style={[
                        styles.stepNumBadge,
                        { backgroundColor: done ? palette.primaryBright : palette.surface },
                      ]}
                    >
                      {done ? (
                        <CheckMarkIcon size={13} color="#072B47" />
                      ) : (
                        <Text style={{ color: palette.primaryInk, fontSize: 12, fontWeight: '800' }}>
                          {st.stepNumber}
                        </Text>
                      )}
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={{ color: palette.ink, fontSize: 14, fontWeight: '700' }}>
                        {st.achievementName}
                      </Text>
                      <Text style={{ color: palette.inkMuted, fontSize: 12, marginTop: 1 }} numberOfLines={1}>
                        {st.title}
                      </Text>
                    </View>
                    <ChevronRightIcon size={15} color={palette.inkMuted} />
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* PASSPORT SCENES SHEET */}
      <Modal
        visible={activeSheet === 'passport'}
        transparent
        animationType="slide"
        onRequestClose={() => setActiveSheet('none')}
      >
        <View style={styles.modalBackdrop}>
          <Pressable style={StyleSheet.absoluteFill} onPress={() => setActiveSheet('none')} />
          <View
            style={[
              styles.modalSheet,
              { backgroundColor: palette.surface, borderColor: palette.borderSubtle },
            ]}
          >
            <View style={[styles.sheetHandle, { backgroundColor: palette.borderControl }]} />
            <View style={styles.sheetHeader}>
              <View>
                <Text style={{ color: palette.ink, fontSize: 19, fontWeight: '800', fontFamily: DISPLAY_FONT }}>
                  Real-World Passport
                </Text>
                <Text style={{ color: palette.inkMuted, fontSize: 12.5, marginTop: 2 }}>
                  {stampedScenesCount} of {LIVE_SCENES.length} conversation stamps earned
                </Text>
              </View>
              <Pressable
                onPress={() => setActiveSheet('none')}
                accessibilityRole="button"
                accessibilityLabel="Close passport"
                style={[styles.closeCircle, { backgroundColor: palette.surfaceAlt }]}
              >
                <CloseIcon size={17} color={palette.ink} />
              </Pressable>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.sheetList}>
              {LIVE_SCENES.map((scene) => {
                const stamped = lessonProgress[`scene-${scene.id}`]?.status === 'completed';
                return (
                  <Pressable
                    key={scene.id}
                    onPress={() => {
                      playTapPop();
                      setActiveSheet('none');
                      router.push(`/scene/${scene.id}`);
                    }}
                    style={[
                      styles.sheetRowItem,
                      {
                        backgroundColor: stamped ? palette.accentSoft : palette.surfaceAlt,
                        borderColor: stamped ? palette.accentPop : palette.borderSubtle,
                      },
                      Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
                    ]}
                  >
                    <View
                      style={[
                        styles.stepNumBadge,
                        { backgroundColor: stamped ? palette.accentPop : palette.surface },
                      ]}
                    >
                      {stamped ? (
                        <CheckMarkIcon size={13} color="#FFFFFF" />
                      ) : (
                        <Text style={{ color: palette.primaryInk, fontSize: 11, fontWeight: '800' }}>
                          {scene.cefr}
                        </Text>
                      )}
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={{ color: palette.ink, fontSize: 14.5, fontWeight: '700' }}>
                        {scene.shortTab}
                      </Text>
                      <Text style={{ color: palette.inkMuted, fontSize: 12, marginTop: 1 }}>
                        {stamped ? 'Stamped · replay anytime' : scene.locationLabel}
                      </Text>
                    </View>
                    <ChevronRightIcon size={15} color={palette.inkMuted} />
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* SKILL BALANCE RADAR SHEET */}
      <Modal
        visible={activeSheet === 'skills'}
        transparent
        animationType="slide"
        onRequestClose={() => setActiveSheet('none')}
      >
        <View style={styles.modalBackdrop}>
          <Pressable style={StyleSheet.absoluteFill} onPress={() => setActiveSheet('none')} />
          <View
            style={[
              styles.modalSheet,
              { backgroundColor: palette.surface, borderColor: palette.borderSubtle },
            ]}
          >
            <View style={[styles.sheetHandle, { backgroundColor: palette.borderControl }]} />
            <View style={styles.sheetHeader}>
              <View>
                <Text style={{ color: palette.ink, fontSize: 19, fontWeight: '800', fontFamily: DISPLAY_FONT }}>
                  Skill Balance
                </Text>
                <Text style={{ color: palette.inkMuted, fontSize: 12.5, marginTop: 2 }}>
                  {readiness.overallPercent}% overall CEFR readiness
                </Text>
              </View>
              <Pressable
                onPress={() => setActiveSheet('none')}
                accessibilityRole="button"
                accessibilityLabel="Close skill balance"
                style={[styles.closeCircle, { backgroundColor: palette.surfaceAlt }]}
              >
                <CloseIcon size={17} color={palette.ink} />
              </Pressable>
            </View>
            <SkillRadarChart scores={skillRadar} palette={palette} />
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 108,
    gap: 14,
  },
  heroWrap: {
    alignItems: 'center',
    position: 'relative',
    marginHorizontal: -20,
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 4,
  },
  topRow: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
    zIndex: 2,
  },
  gearBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  levelPill: {
    marginTop: 6,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 999,
  },
  passportCard: {
    width: '100%',
    borderRadius: 26,
    borderWidth: 1,
    paddingTop: 16,
    paddingBottom: 14,
    paddingHorizontal: 18,
    marginTop: 14,
    position: 'relative',
    overflow: 'hidden',
  },
  passportWatermark: {
    position: 'absolute',
    right: 14,
    top: 30,
    fontSize: 82,
    fontWeight: '800',
    letterSpacing: -4,
    lineHeight: 84,
  },
  passportTopStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  passportDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  passportCefrBadge: {
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 999,
  },
  passportIdentity: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  passportSeamWrap: {
    position: 'relative',
    height: 22,
    justifyContent: 'center',
    marginHorizontal: -18,
    marginVertical: 10,
  },
  seamDashedLine: {
    borderTopWidth: 1,
    borderStyle: 'dashed',
    marginHorizontal: 14,
  },
  seamNotchLeft: {
    position: 'absolute',
    left: -10,
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1,
  },
  seamNotchRight: {
    position: 'absolute',
    right: -10,
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1,
  },
  passportMetricsRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statCol: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statDivider: {
    width: 1,
    height: 26,
  },
  statVal: {
    fontSize: 17,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  statLabel: {
    fontSize: 11.5,
    fontWeight: '600',
    marginTop: 2,
  },
  editorialLinksWrap: {
    marginTop: 6,
  },
  editorialRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 13,
    paddingVertical: 15,
    borderBottomWidth: 1,
  },
  rowIconCircle: {
    width: 38,
    height: 38,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(14, 34, 58, 0.36)',
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  modalSheet: {
    width: '100%',
    maxWidth: 430,
    maxHeight: '86%',
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    borderWidth: 1,
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 24,
  },
  sheetHandle: {
    width: 38,
    height: 4,
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 12,
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  closeCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    ...(Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : {}),
  },
  levelFilterRow: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: 12,
  },
  levelFilterPill: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 12,
    alignItems: 'center',
  },
  sheetList: {
    gap: 8,
    paddingBottom: 12,
  },
  sheetRowItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 13,
    paddingVertical: 11,
  },
  stepNumBadge: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
