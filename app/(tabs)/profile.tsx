import React, { useMemo, useState } from 'react';
import {
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type ViewStyle,
} from 'react-native';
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
import { isSoundMuted, playTapPop, setSoundMuted } from '../../src/services/sound';
import { useSayloStore } from '../../src/store/useSayloStore';
import { getPalette, getTypography, RADII } from '../../src/theme/tokens';
import type { AgeGroup, CefrLevel, FontScale, NativeLanguage } from '../../src/types/saylo';

const DISPLAY_FONT =
  Platform.OS === 'web'
    ? "'Bricolage Grotesque', 'Plus Jakarta Sans', sans-serif"
    : undefined;

const LEVELS: CefrLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1'];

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

type ActiveSheet = 'none' | 'settings' | 'milestones' | 'passport';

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

  const [activeSheet, setActiveSheet] = useState<ActiveSheet>('none');
  const [milestoneLevel, setMilestoneLevel] = useState<CefrLevel>(profile.cefrLevel);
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

  const filteredMilestones = useMemo(
    () => MASTERY_STEPS.filter((st) => st.level === milestoneLevel),
    [milestoneLevel]
  );

  const milestonePct = Math.round((achievedCount / MASTERY_STEPS.length) * 100);
  const passportPct = Math.round((stampedScenesCount / LIVE_SCENES.length) * 100);

  const handleSaveName = async () => {
    const clean = nameDraft.trim() || 'Sailor';
    setNameDraft(clean);
    await updateProfile({ displayName: clean });
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 1800);
  };

  const handleConfirmReset = async () => {
    await resetAllData();
    setConfirmReset(false);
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

          {/* Crisp 3-Stat Overview Strip */}
          <View style={styles.statStrip}>
            <View
              style={[
                styles.statCard,
                { backgroundColor: palette.surfaceAlt, borderColor: palette.borderSubtle },
              ]}
            >
              <View style={styles.statIconRow}>
                <FlameIcon size={16} lit={streakSnap.practicedToday} />
                <Text style={[styles.statVal, { color: palette.accentPop }]}>
                  {streakSnap.displayStreak}d
                </Text>
              </View>
              <Text style={[styles.statLabel, { color: palette.inkMuted }]}>Streak</Text>
            </View>

            <View
              style={[
                styles.statCard,
                { backgroundColor: palette.surfaceAlt, borderColor: palette.borderSubtle },
              ]}
            >
              <Text style={[styles.statVal, { color: palette.primaryInk }]}>
                {achievedCount}/{MASTERY_STEPS.length}
              </Text>
              <Text style={[styles.statLabel, { color: palette.inkMuted }]}>Lessons</Text>
            </View>

            <View
              style={[
                styles.statCard,
                { backgroundColor: palette.surfaceAlt, borderColor: palette.borderSubtle },
              ]}
            >
              <Text style={[styles.statVal, { color: palette.ink }]}>
                {profile.totalXp}
              </Text>
              <Text style={[styles.statLabel, { color: palette.inkMuted }]}>Total XP</Text>
            </View>
          </View>
        </View>

        {/* Compact 2-Card Progress Shelf (opens clean sheets instead of dumping 57 items) */}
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

      {/* MODAL 1: MILESTONES BROWSER (Grouped cleanly by A1-C1) */}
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

      {/* MODAL 2: PASSPORT SCENES */}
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

      {/* MODAL 3: CLEAN SETTINGS BOTTOM SHEET (All Preferences Tucked Away Like Duolingo) */}
      <Modal
        visible={activeSheet === 'settings'}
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
              <Text style={{ color: palette.ink, fontSize: 20, fontWeight: '800', fontFamily: DISPLAY_FONT }}>
                Settings
              </Text>
              <Pressable
                onPress={() => setActiveSheet('none')}
                accessibilityRole="button"
                accessibilityLabel="Close settings"
                style={[styles.closeCircle, { backgroundColor: palette.surfaceAlt }]}
              >
                <CloseIcon size={17} color={palette.ink} />
              </Pressable>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.settingsBody}>
              {/* Display Name */}
              <View>
                <Text
                  nativeID="profile-name-label"
                  style={[styles.settingLabel, { color: palette.inkMuted }]}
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
                        borderColor: palette.borderSubtle,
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
                    style={{ minWidth: 82 }}
                  />
                </View>
              </View>

              {/* Appearance */}
              <View>
                <Text style={[styles.settingLabel, { color: palette.inkMuted }]}>Appearance</Text>
                <View style={styles.chipGrid}>
                  <SelectChip
                    label="Daylight"
                    selected={profile.themeMode === 'light'}
                    onPress={() => void updateProfile({ themeMode: 'light' })}
                    palette={palette}
                    fontSize={13.5}
                    style={{ flex: 1 }}
                  />
                  <SelectChip
                    label="Night sky"
                    selected={profile.themeMode === 'dark'}
                    onPress={() => void updateProfile({ themeMode: 'dark' })}
                    palette={palette}
                    fontSize={13.5}
                    style={{ flex: 1 }}
                  />
                </View>
              </View>

              {/* Reading Size */}
              <View>
                <Text style={[styles.settingLabel, { color: palette.inkMuted }]}>Reading size</Text>
                <View style={styles.chipGrid}>
                  {SCALE_OPTIONS.map((opt) => (
                    <SelectChip
                      key={opt.id}
                      label={opt.label}
                      selected={profile.fontScale === opt.id}
                      onPress={() => void updateProfile({ fontScale: opt.id })}
                      palette={palette}
                      fontSize={13}
                      style={{ flex: 1 }}
                    />
                  ))}
                </View>
              </View>

              {/* Sound Effects */}
              <View>
                <Text style={[styles.settingLabel, { color: palette.inkMuted }]}>Sound effects</Text>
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
                    fontSize={13.5}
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
                    fontSize={13.5}
                    style={{ flex: 1 }}
                  />
                </View>
              </View>

              {/* Home Language */}
              <View>
                <Text style={[styles.settingLabel, { color: palette.inkMuted }]}>
                  Translation & grammar language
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
                      style={styles.halfChip}
                    />
                  ))}
                </View>
              </View>

              {/* Age Group */}
              <View>
                <Text style={[styles.settingLabel, { color: palette.inkMuted }]}>Age tone</Text>
                <View style={styles.chipGrid}>
                  {AGE_OPTIONS.map((age) => (
                    <SelectChip
                      key={age.id}
                      label={age.label}
                      selected={profile.ageGroup === age.id}
                      onPress={() => void updateProfile({ ageGroup: age.id })}
                      palette={palette}
                      fontSize={13.5}
                      style={styles.halfChip}
                    />
                  ))}
                </View>
              </View>

              {/* Account & Local Storage */}
              <View style={[styles.settingsDivider, { borderTopColor: palette.borderSubtle }]}>
                <ActionButton
                  label="Re-run About You setup"
                  onPress={() => {
                    setActiveSheet('none');
                    router.push('/onboarding');
                  }}
                  palette={palette}
                  variant="secondary"
                  fontSize={14}
                />

                {!confirmReset ? (
                  <ActionButton
                    label="Reset local data"
                    onPress={() => setConfirmReset(true)}
                    palette={palette}
                    variant="outline"
                    fontSize={14}
                  />
                ) : (
                  <View style={styles.confirmRow}>
                    <ActionButton
                      label="Cancel"
                      onPress={() => setConfirmReset(false)}
                      palette={palette}
                      variant="outline"
                      fontSize={13.5}
                      style={{ flex: 1 }}
                    />
                    <ActionButton
                      label="Confirm reset"
                      onPress={() => void handleConfirmReset()}
                      palette={palette}
                      variant="danger"
                      fontSize={13.5}
                      style={{ flex: 1.3 }}
                    />
                  </View>
                )}

                <Text style={{ color: palette.inkMuted, fontSize: 12, textAlign: 'center', marginTop: 4 }}>
                  100% free & offline on this device. Zero subscriptions.
                </Text>
              </View>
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
  statStrip: {
    flexDirection: 'row',
    gap: 8,
    width: '100%',
    marginTop: 16,
  },
  statCard: {
    flex: 1,
    borderRadius: 18,
    borderWidth: 1,
    paddingVertical: 11,
    paddingHorizontal: 8,
    alignItems: 'center',
  },
  statIconRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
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
  settingsBody: {
    gap: 16,
    paddingBottom: 12,
  },
  settingLabel: {
    fontSize: 12.5,
    fontWeight: '700',
    marginBottom: 8,
  },
  nameRow: {
    flexDirection: 'row',
    gap: 8,
  },
  input: {
    flex: 1,
    minHeight: 48,
    borderRadius: RADII.input,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  chipGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  halfChip: {
    width: '48.5%',
  },
  settingsDivider: {
    borderTopWidth: 1,
    paddingTop: 16,
    gap: 10,
  },
  confirmRow: {
    flexDirection: 'row',
    gap: 10,
  },
});
