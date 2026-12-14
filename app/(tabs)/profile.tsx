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
import { FlameIcon, ShieldFreezeIcon } from '../../src/components/ui/StreakIcons';
import { StreakModalSheet } from '../../src/components/ui/StreakModalSheet';
import {
  AwardMedalIcon,
  CheckMarkIcon,
  ChevronRightIcon,
  CloseIcon,
  CompassIcon,
  SettingsIcon,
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

type ActiveSheet = 'none' | 'settings' | 'streak' | 'milestones' | 'passport';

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

  const milestonePct = Math.round((achievedCount / MASTERY_STEPS.length) * 100);
  const passportPct = Math.round((stampedScenesCount / LIVE_SCENES.length) * 100);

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
        {/* Serene Duolingo-Style Header + Compact Slo Hero */}
        <View style={styles.heroWrap}>
          <LuminousBackdrop palette={palette} height={280} variant="subtle" />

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

          <SloCompanion
            cards={srsCards}
            palette={palette}
            size="medium"
            mood={achievedCount > 0 ? 'celebrate' : 'happy'}
          />

          <Text
            style={{
              color: palette.ink,
              fontSize: type.h1,
              fontWeight: '800',
              letterSpacing: -0.5,
              fontFamily: DISPLAY_FONT,
              marginTop: 2,
            }}
          >
            {profile.displayName}
          </Text>

          <View style={[styles.levelPill, { backgroundColor: palette.primarySoft }]}>
            <Text style={{ color: palette.primarySoftText, fontSize: 12, fontWeight: '800' }}>
              CEFR {profile.cefrLevel} · {readiness.tierLabel}
            </Text>
          </View>

          {/* 2026 Asymmetric Bento Stats Grid (Featured Streak Tile + Stacked Lessons & XP) */}
          <View style={styles.bentoStatsRow}>
            <Pressable
              onPress={() => {
                playTapPop();
                triggerHaptic('light');
                setActiveSheet('streak');
              }}
              accessibilityRole="button"
              accessibilityLabel="Open streak hub"
              style={({ pressed }) => [
                styles.bentoStreakHero,
                {
                  backgroundColor: palette.surfaceAlt,
                  borderColor: streakSnap.practicedToday
                    ? palette.accentPop
                    : palette.borderSubtle,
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
              <View style={styles.bentoHeroTop}>
                <FlameIcon size={22} lit={streakSnap.practicedToday} />
                <View style={[styles.bentoShieldChip, { backgroundColor: palette.primarySoft }]}>
                  <ShieldFreezeIcon size={12} color={palette.primaryInk} />
                  <Text style={{ color: palette.primarySoftText, fontSize: 11, fontWeight: '800' }}>
                    {streakSnap.freezesAvailable}
                  </Text>
                </View>
              </View>
              <View style={{ marginTop: 10 }}>
                <Text style={[styles.bentoHeroNum, { color: palette.accentPop }]}>
                  {streakSnap.displayStreak}d
                </Text>
                <Text style={{ color: palette.ink, fontSize: 13, fontWeight: '800', marginTop: 1 }}>
                  Daily Streak ›
                </Text>
                <Text style={{ color: palette.inkMuted, fontSize: 11, marginTop: 1 }}>
                  Best {streakSnap.longestStreak}d · {streakSnap.tierLabel}
                </Text>
              </View>
            </Pressable>

            <View style={styles.bentoRightCol}>
              <View
                style={[
                  styles.bentoMiniStat,
                  { backgroundColor: palette.surfaceAlt, borderColor: palette.borderSubtle },
                ]}
              >
                <Text style={[styles.statVal, { color: palette.primaryInk }]}>
                  {achievedCount}/{MASTERY_STEPS.length}
                </Text>
                <Text style={[styles.statLabel, { color: palette.inkMuted }]}>CEFR Lessons</Text>
              </View>

              <View
                style={[
                  styles.bentoMiniStat,
                  { backgroundColor: palette.surfaceAlt, borderColor: palette.borderSubtle },
                ]}
              >
                <Text style={[styles.statVal, { color: palette.ink }]}>
                  {profile.totalXp} XP
                </Text>
                <Text style={[styles.statLabel, { color: palette.inkMuted }]}>Total Earned</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Compact 2-Card Progress Shelf */}
        <View style={styles.summaryRow}>
          <Pressable
            onPress={() => {
              playTapPop();
              triggerHaptic('light');
              setActiveSheet('milestones');
            }}
            accessibilityRole="button"
            accessibilityLabel="View all 50 CEFR milestones"
            style={({ pressed }) => [
              styles.summaryTile,
              {
                backgroundColor: palette.surface,
                borderColor: palette.borderSubtle,
                opacity: pressed ? 0.84 : 1,
                transform: [{ scale: pressed ? 0.985 : 1 }],
              },
              Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
            ]}
          >
            <View style={styles.summaryTileTop}>
              <View style={[styles.summaryIconBox, { backgroundColor: palette.primarySoft }]}>
                <AwardMedalIcon size={17} color={palette.primaryInk} />
              </View>
              <ChevronRightIcon size={15} color={palette.inkMuted} />
            </View>
            <Text style={[styles.summaryTitle, { color: palette.ink }]}>Milestones</Text>
            <Text style={[styles.summaryMeta, { color: palette.primaryInk }]}>
              {achievedCount} of {MASTERY_STEPS.length}
            </Text>
            <View style={[styles.miniBarTrack, { backgroundColor: palette.surfaceAlt }]}>
              <View
                style={[
                  styles.miniBarFill,
                  {
                    backgroundColor: palette.primaryBright,
                    width: `${Math.max(6, milestonePct)}%`,
                  },
                ]}
              />
            </View>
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
              styles.summaryTile,
              {
                backgroundColor: palette.surface,
                borderColor: palette.borderSubtle,
                opacity: pressed ? 0.84 : 1,
                transform: [{ scale: pressed ? 0.985 : 1 }],
              },
              Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
            ]}
          >
            <View style={styles.summaryTileTop}>
              <View style={[styles.summaryIconBox, { backgroundColor: palette.accentSoft }]}>
                <CompassIcon size={17} color={palette.accentPop} />
              </View>
              <ChevronRightIcon size={15} color={palette.inkMuted} />
            </View>
            <Text style={[styles.summaryTitle, { color: palette.ink }]}>Passport</Text>
            <Text style={[styles.summaryMeta, { color: palette.accent }]}>
              {stampedScenesCount} of {LIVE_SCENES.length} scenes
            </Text>
            <View style={[styles.miniBarTrack, { backgroundColor: palette.surfaceAlt }]}>
              <View
                style={[
                  styles.miniBarFill,
                  {
                    backgroundColor: palette.accentPop,
                    width: `${Math.max(6, passportPct)}%`,
                  },
                ]}
              />
            </View>
          </Pressable>
        </View>

        {/* Clean 5-Pillar CEFR Skill Radar Card */}
        <View
          style={[
            styles.radarCard,
            { backgroundColor: palette.surface, borderColor: palette.borderSubtle },
          ]}
        >
          <View style={styles.cardHead}>
            <Text style={{ color: palette.ink, fontSize: type.h3, fontWeight: '800' }}>
              Skill Balance
            </Text>
            <Text style={{ color: palette.primaryInk, fontSize: 12, fontWeight: '800' }}>
              {readiness.overallPercent}% ready
            </Text>
          </View>
          <SkillRadarChart scores={skillRadar} palette={palette} />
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
  bentoStatsRow: {
    flexDirection: 'row',
    gap: 10,
    width: '100%',
    marginTop: 16,
  },
  bentoStreakHero: {
    flex: 1.35,
    borderRadius: 20,
    borderWidth: 1,
    padding: 14,
    justifyContent: 'space-between',
  },
  bentoHeroTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  bentoShieldChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },
  bentoHeroNum: {
    fontSize: 24,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
    lineHeight: 28,
  },
  bentoRightCol: {
    flex: 1,
    gap: 8,
  },
  bentoMiniStat: {
    flex: 1,
    borderRadius: 18,
    borderWidth: 1,
    paddingVertical: 10,
    paddingHorizontal: 12,
    justifyContent: 'center',
  },
  statVal: {
    fontSize: 16.5,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  statLabel: {
    fontSize: 11.5,
    fontWeight: '600',
    marginTop: 2,
  },
  summaryRow: {
    flexDirection: 'row',
    gap: 10,
  },
  summaryTile: {
    flex: 1,
    borderRadius: 20,
    borderWidth: 1,
    padding: 14,
  },
  summaryTileTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  summaryIconBox: {
    width: 34,
    height: 34,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  summaryTitle: {
    fontSize: 15,
    fontWeight: '800',
  },
  summaryMeta: {
    fontSize: 12,
    fontWeight: '700',
    marginTop: 2,
    fontVariant: ['tabular-nums'],
  },
  miniBarTrack: {
    height: 5,
    borderRadius: 3,
    overflow: 'hidden',
    marginTop: 10,
  },
  miniBarFill: {
    height: '100%',
    borderRadius: 3,
  },
  radarCard: {
    borderRadius: 22,
    borderWidth: 1,
    padding: 16,
  },
  cardHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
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
