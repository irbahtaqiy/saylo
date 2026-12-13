import React, { useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View, type ViewStyle } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { SloCompanion } from '../../src/components/companion/SloCompanion';
import { LuminousBackdrop } from '../../src/components/ui/LuminousBackdrop';
import { ActionButton, SelectChip } from '../../src/components/ui/Primitives';
import { SkillRadarChart } from '../../src/components/ui/SkillRadarChart';
import { FlameIcon } from '../../src/components/ui/StreakIcons';
import {
  AwardMedalIcon,
  CheckMarkIcon,
  CompassIcon,
  OrigamiBoatIcon,
  SparkStarIcon,
} from '../../src/components/ui/SayloIcons';
import { LIVE_SCENES } from '../../src/data/scenes';
import { MASTERY_STEPS } from '../../src/data/masteryPath';
import { computeLearnerReadiness } from '../../src/engine/personalizer';
import { computeSkillRadar, computeStreakSnapshot } from '../../src/engine/streak';
import { isSoundMuted, playTapPop, setSoundMuted } from '../../src/services/sound';
import { useSayloStore } from '../../src/store/useSayloStore';
import { getPalette, getTypography, RADII } from '../../src/theme/tokens';
import type { AgeGroup, FontScale, NativeLanguage } from '../../src/types/saylo';

const LANG_OPTIONS: { id: NativeLanguage; label: string }[] = [
  { id: 'id', label: 'Indonesia' },
  { id: 'ja', label: 'Japan' },
  { id: 'es', label: 'Spanish' },
  { id: 'pt', label: 'Portuguese' },
  { id: 'vi', label: 'Vietnamese' },
  { id: 'global', label: 'Global' },
];

const AGE_OPTIONS: { id: AgeGroup; label: string }[] = [
  { id: 'under_18', label: 'Under 18' },
  { id: '18_35', label: '18-35' },
  { id: '36_55', label: '36-55' },
  { id: '55_plus', label: '55+' },
];

const SCALE_OPTIONS: { id: FontScale; label: string }[] = [
  { id: 'standard', label: 'Standard' },
  { id: 'large', label: 'Large' },
  { id: 'extra_large', label: 'Extra' },
];

export default function ProfileScreen() {
  const router = useRouter();
  const profile = useSayloStore((s) => s.profile);
  const lessonProgress = useSayloStore((s) => s.lessonProgress);
  const srsCards = useSayloStore((s) => s.srsCards);
  const dailyActivity = useSayloStore((s) => s.dailyActivity);
  const updateProfile = useSayloStore((s) => s.updateProfile);
  const resetAllData = useSayloStore((s) => s.resetAllData);

  const palette = getPalette(profile.themeMode);
  const type = getTypography(profile.fontScale);

  const [nameDraft, setNameDraft] = useState(profile.displayName);
  const [savedNotice, setSavedNotice] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [soundMuted, setSoundMutedState] = useState(isSoundMuted());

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

  const handleSaveName = async () => {
    const clean = nameDraft.trim() || 'Sailor';
    setNameDraft(clean);
    await updateProfile({ displayName: clean });
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2000);
  };

  const handleConfirmReset = async () => {
    await resetAllData();
    setConfirmReset(false);
    router.replace('/onboarding');
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: palette.canvas }]}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Hero Living Slo + Luminous Aura + Readiness Overview */}
        <View style={styles.heroHeader}>
          <LuminousBackdrop palette={palette} height={300} variant="subtle" />
          <SloCompanion
            cards={srsCards}
            palette={palette}
            size="medium"
            mood={achievedCount > 0 ? 'celebrate' : 'happy'}
            speechBubble={
              achievedCount > 0
                ? `${achievedCount} of ${MASTERY_STEPS.length} steps mastered!`
                : `Ready whenever you are, ${profile.displayName}!`
            }
          />
          <Text style={{ color: palette.ink, fontSize: type.h1, fontWeight: '800', letterSpacing: -0.5 }}>
            {profile.displayName}
          </Text>
          <Text style={{ color: palette.inkMuted, fontSize: type.bodySmall, marginTop: 3 }}>
            {profile.cefrLevel} track · {readiness.tierLabel} ({readiness.overallPercent}% ready)
          </Text>

          <View style={styles.statStrip}>
            <View style={[styles.statPill, { backgroundColor: palette.surfaceAlt, borderColor: palette.borderSubtle }]}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                <FlameIcon size={16} lit={streakSnap.practicedToday} />
                <Text style={[styles.statNum, { color: palette.accentPop }]}>
                  {streakSnap.displayStreak}d
                </Text>
              </View>
              <Text style={{ color: palette.inkMuted, fontSize: 11.5, fontWeight: '600' }}>
                Streak
              </Text>
            </View>
            <View style={[styles.statPill, { backgroundColor: palette.surfaceAlt, borderColor: palette.borderSubtle }]}>
              <Text style={[styles.statNum, { color: palette.primaryInk }]}>
                {achievedCount}/{MASTERY_STEPS.length}
              </Text>
              <Text style={{ color: palette.inkMuted, fontSize: 11.5, fontWeight: '600' }}>
                CEFR Steps
              </Text>
            </View>
            <View style={[styles.statPill, { backgroundColor: palette.surfaceAlt, borderColor: palette.borderSubtle }]}>
              <Text style={[styles.statNum, { color: palette.ink }]}>
                {profile.totalXp}
              </Text>
              <Text style={{ color: palette.inkMuted, fontSize: 11.5, fontWeight: '600' }}>
                Total XP
              </Text>
            </View>
          </View>
        </View>

        {/* 5-Pillar Dynamic CEFR Skill Radar */}
        <View
          style={[
            styles.card,
            { backgroundColor: palette.surface, borderColor: palette.borderSubtle },
          ]}
        >
          <View style={styles.cardHead}>
            <Text style={{ color: palette.ink, fontSize: type.h2, fontWeight: '800' }}>
              5-Pillar Skill Radar
            </Text>
            <Text style={{ color: palette.primaryInk, fontSize: 12, fontWeight: '800' }}>
              {readiness.tierLabel}
            </Text>
          </View>
          <Text style={{ color: palette.inkMuted, fontSize: type.bodySmall, marginBottom: 8 }}>
            Live competency balance across Grammar, Speaking, Vocab, Scenes, and Consistency.
          </Text>
          <SkillRadarChart scores={skillRadar} palette={palette} />
        </View>

        {/* Mastery Milestones Shelf */}
        <View style={[styles.section, { borderTopColor: palette.borderSubtle }]}>
          <Text style={{ color: palette.ink, fontSize: type.h2, fontWeight: '800', letterSpacing: -0.3 }}>
            Mastery achievements
          </Text>
          <Text style={{ color: palette.inkMuted, fontSize: type.bodySmall, marginTop: 2 }}>
            {MASTERY_STEPS.filter((s) => lessonProgress[s.id]?.status === 'completed').length} of {MASTERY_STEPS.length} milestones unlocked
          </Text>

          <View style={styles.passportGrid}>
            {MASTERY_STEPS.map((st, idx) => {
              const achieved = lessonProgress[st.id]?.status === 'completed';
              const iconColor = achieved ? palette.accentPop : palette.primaryInk;
              return (
                <Pressable
                  key={st.id}
                  onPress={() => {
                    playTapPop();
                    router.push(`/step/${st.id}`);
                  }}
                  accessibilityRole="button"
                  style={({ pressed }) => [
                    styles.stampTile,
                    {
                      backgroundColor: achieved ? palette.accentSoft : palette.surfaceAlt,
                      borderColor: achieved ? palette.accentPop : palette.borderSubtle,
                      borderWidth: achieved ? 1.5 : 1,
                      opacity: pressed ? 0.84 : 1,
                      transform: [{ scale: pressed ? 0.98 : 1 }],
                    },
                    Platform.OS === 'web'
                      ? ({
                          cursor: 'pointer',
                          transition: 'transform 140ms cubic-bezier(0.23, 1, 0.32, 1)',
                        } as unknown as ViewStyle)
                      : null,
                  ]}
                >
                  <View style={styles.stampRowTop}>
                    <View
                      style={[
                        styles.emblemBadge,
                        {
                          backgroundColor: achieved ? palette.surface : palette.primarySoft,
                        },
                      ]}
                    >
                      {idx % 4 === 0 ? (
                        <OrigamiBoatIcon size={15} color={iconColor} />
                      ) : idx % 4 === 1 ? (
                        <SparkStarIcon size={14} color={iconColor} />
                      ) : idx % 4 === 2 ? (
                        <CompassIcon size={15} color={iconColor} />
                      ) : (
                        <AwardMedalIcon size={15} color={iconColor} />
                      )}
                    </View>
                    {achieved ? (
                      <CheckMarkIcon size={14} color={palette.accentPop} />
                    ) : (
                      <Text style={{ color: palette.inkMuted, fontSize: 11, fontWeight: '700' }}>
                        {st.level}
                      </Text>
                    )}
                  </View>
                  <Text
                    style={{
                      color: achieved ? palette.accentSoftText : palette.ink,
                      fontSize: 13.5,
                      fontWeight: '700',
                      marginTop: 8,
                    }}
                    numberOfLines={1}
                  >
                    {st.achievementName}
                  </Text>
                  <Text
                    style={{
                      color: achieved ? palette.accent : palette.inkMuted,
                      fontSize: 11.5,
                      marginTop: 2,
                    }}
                    numberOfLines={1}
                  >
                    Step {st.stepNumber}: {achieved ? 'Unlocked' : st.title}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* Real-World Readiness Passport (Stamped Scenes) */}
        <View style={[styles.section, { borderTopColor: palette.borderSubtle }]}>
          <Text style={{ color: palette.ink, fontSize: type.h2, fontWeight: '800', letterSpacing: -0.3 }}>
            Real-world scenes
          </Text>
          <Text style={{ color: palette.inkMuted, fontSize: type.bodySmall, marginTop: 2 }}>
            Tap any scene to step in and earn its stamp.
          </Text>

          <View style={styles.passportGrid}>
            {LIVE_SCENES.map((scene) => {
              const stamped =
                lessonProgress[`scene-${scene.id}`]?.status === 'completed';
              return (
                <Pressable
                  key={scene.id}
                  onPress={() => router.push(`/scene/${scene.id}`)}
                  accessibilityRole="button"
                  style={({ pressed }) => [
                    styles.stampTile,
                    {
                      backgroundColor: stamped ? palette.primarySoft : palette.surfaceAlt,
                      borderColor: stamped ? palette.primaryBright : 'transparent',
                      borderWidth: 1.5,
                      opacity: pressed ? 0.8 : 1,
                    },
                    Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
                  ]}
                >
                  <View style={styles.stampRowTop}>
                    <Text
                      style={{
                        color: stamped ? palette.primarySoftText : palette.ink,
                        fontSize: 14,
                        fontWeight: '700',
                      }}
                    >
                      {scene.shortTab}
                    </Text>
                    {stamped ? (
                      <CheckMarkIcon size={15} color={palette.accentPop} />
                    ) : (
                      <Text style={{ color: palette.inkMuted, fontSize: 11.5, fontWeight: '600' }}>
                        {scene.cefr}
                      </Text>
                    )}
                  </View>
                  <Text
                    style={{
                      color: stamped ? palette.primaryInk : palette.inkMuted,
                      fontSize: 12,
                      marginTop: 4,
                    }}
                  >
                    {stamped ? 'Stamped' : 'Not yet'}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* Display & Comfort */}
        <View style={[styles.section, { borderTopColor: palette.borderSubtle }]}>
          <Text style={{ color: palette.ink, fontSize: type.h2, fontWeight: '800', letterSpacing: -0.3 }}>
            Display and comfort
          </Text>

          <Text style={{ color: palette.inkMuted, fontSize: type.bodySmall, fontWeight: '600', marginTop: 12 }}>
            Appearance
          </Text>
          <View style={styles.chipGrid}>
            <SelectChip
              label="Daylight"
              selected={profile.themeMode === 'light'}
              onPress={() => void updateProfile({ themeMode: 'light' })}
              palette={palette}
              fontSize={14}
              style={{ flex: 1 }}
            />
            <SelectChip
              label="Night sky"
              selected={profile.themeMode === 'dark'}
              onPress={() => void updateProfile({ themeMode: 'dark' })}
              palette={palette}
              fontSize={14}
              style={{ flex: 1 }}
            />
          </View>

          <Text style={{ color: palette.inkMuted, fontSize: type.bodySmall, fontWeight: '600', marginTop: 14 }}>
            Reading size
          </Text>
          <View style={styles.chipGrid}>
            {SCALE_OPTIONS.map((opt) => (
              <SelectChip
                key={opt.id}
                label={opt.label}
                selected={profile.fontScale === opt.id}
                onPress={() => void updateProfile({ fontScale: opt.id })}
                palette={palette}
                fontSize={13.5}
                style={{ flex: 1 }}
              />
            ))}
          </View>

          <Text style={{ color: palette.inkMuted, fontSize: type.bodySmall, fontWeight: '600', marginTop: 14 }}>
            Tactile sound effects
          </Text>
          <View style={styles.chipGrid}>
            <SelectChip
              label="Sound on"
              selected={!soundMuted}
              onPress={() => {
                setSoundMuted(false);
                setSoundMutedState(false);
                playTapPop();
              }}
              palette={palette}
              fontSize={14}
              style={{ flex: 1 }}
            />
            <SelectChip
              label="Muted"
              selected={soundMuted}
              onPress={() => {
                setSoundMuted(true);
                setSoundMutedState(true);
              }}
              palette={palette}
              fontSize={14}
              style={{ flex: 1 }}
            />
          </View>
        </View>

        {/* About You Personalization */}
        <View style={[styles.section, { borderTopColor: palette.borderSubtle }]}>
          <Text style={{ color: palette.ink, fontSize: type.h2, fontWeight: '800', letterSpacing: -0.3 }}>
            About you
          </Text>

          <Text
            nativeID="profile-name-label"
            style={{ color: palette.inkMuted, fontSize: type.bodySmall, fontWeight: '600', marginTop: 12 }}
          >
            Display name
          </Text>
          <View style={styles.nameRow}>
            <TextInput
              value={nameDraft}
              onChangeText={setNameDraft}
              accessibilityLabel="Display name"
              accessibilityLabelledBy="profile-name-label"
              style={[
                styles.input,
                {
                  backgroundColor: palette.surfaceAlt,
                  color: palette.ink,
                  fontSize: type.body,
                },
              ]}
            />
            <ActionButton
              label={savedNotice ? 'Saved' : 'Save'}
              onPress={() => void handleSaveName()}
              palette={palette}
              variant="primary"
              fontSize={14}
              style={{ minWidth: 84 }}
            />
          </View>

          <Text style={{ color: palette.inkMuted, fontSize: type.bodySmall, fontWeight: '600', marginTop: 14 }}>
            Grammar explanation language
          </Text>
          <View style={styles.chipGrid}>
            {LANG_OPTIONS.map((lang) => (
              <SelectChip
                key={lang.id}
                label={lang.label}
                selected={profile.nativeLanguage === lang.id}
                onPress={() => void updateProfile({ nativeLanguage: lang.id })}
                palette={palette}
                fontSize={13.5}
                style={{ minWidth: 100, flexGrow: 1 }}
              />
            ))}
          </View>

          <Text style={{ color: palette.inkMuted, fontSize: type.bodySmall, fontWeight: '600', marginTop: 14 }}>
            Generation tone
          </Text>
          <View style={styles.chipGrid}>
            {AGE_OPTIONS.map((age) => (
              <SelectChip
                key={age.id}
                label={age.label}
                selected={profile.ageGroup === age.id}
                onPress={() => void updateProfile({ ageGroup: age.id })}
                palette={palette}
                fontSize={13.5}
                style={{ flex: 1, minWidth: 74 }}
              />
            ))}
          </View>

          <ActionButton
            label="Re-run About You setup"
            onPress={() => router.push('/onboarding')}
            palette={palette}
            variant="secondary"
            fontSize={type.bodySmall}
            style={{ marginTop: 16 }}
          />
        </View>

        {/* Local Device Storage */}
        <View style={[styles.section, { borderTopColor: palette.borderSubtle }]}>
          <Text style={{ color: palette.ink, fontSize: type.h2, fontWeight: '800', letterSpacing: -0.3 }}>
            Offline storage
          </Text>
          <Text style={{ color: palette.inkMuted, fontSize: type.bodySmall, marginTop: 4 }}>
            100% private on this device. Free forever with zero subscriptions.
          </Text>

          {!confirmReset ? (
            <ActionButton
              label="Reset local data"
              onPress={() => setConfirmReset(true)}
              palette={palette}
              variant="outline"
              fontSize={type.bodySmall}
              style={{ marginTop: 12 }}
            />
          ) : (
            <View style={styles.confirmRow}>
              <ActionButton
                label="Cancel"
                onPress={() => setConfirmReset(false)}
                palette={palette}
                variant="outline"
                fontSize={type.bodySmall}
                style={{ flex: 1 }}
              />
              <ActionButton
                label="Confirm reset"
                onPress={() => void handleConfirmReset()}
                palette={palette}
                variant="danger"
                fontSize={type.bodySmall}
                style={{ flex: 1.3 }}
              />
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scrollContent: {
    paddingHorizontal: 22,
    paddingTop: 12,
    paddingBottom: 112,
  },
  heroHeader: {
    alignItems: 'center',
    paddingBottom: 20,
    position: 'relative',
  },
  card: {
    borderRadius: 22,
    borderWidth: 1,
    padding: 16,
    marginBottom: 16,
  },
  cardHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  statStrip: {
    flexDirection: 'row',
    gap: 8,
    width: '100%',
    marginTop: 14,
  },
  statPill: {
    flex: 1,
    borderRadius: 16,
    borderWidth: 1,
    paddingVertical: 10,
    paddingHorizontal: 8,
    alignItems: 'center',
  },
  statNum: {
    fontSize: 16.5,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  emblemBadge: {
    width: 30,
    height: 30,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  section: {
    borderTopWidth: 1,
    paddingVertical: 20,
  },
  passportGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginTop: 12,
  },
  stampTile: {
    width: '47.5%',
    borderRadius: 16,
    padding: 14,
  },
  stampRowTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  chipGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 8,
  },
  nameRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 8,
  },
  input: {
    flex: 1,
    minHeight: 48,
    borderRadius: RADII.input,
    paddingHorizontal: 14,
    paddingVertical: 11,
  },
  confirmRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 12,
  },
});
