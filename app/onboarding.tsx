import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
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
import { AmbientAuraBackground } from '../src/components/ui/AmbientAuraBackground';
import { SloCompanion } from '../src/components/companion/SloCompanion';
import { ActionButton, SelectChip } from '../src/components/ui/Primitives';
import { AudioWaveIcon, ThemeToggleIcon } from '../src/components/ui/SayloIcons';
import { PLACEMENT_QUESTIONS } from '../src/data/curriculum';
import {
  recommendFontScaleForAge,
  resolveCefrFromPlacement,
} from '../src/engine/personalizer';
import { triggerHaptic } from '../src/services/haptics';
import { playTapPop } from '../src/services/sound';
import { speakEnglish } from '../src/services/speech';
import { useSayloStore } from '../src/store/useSayloStore';
import { getPalette, getTypography, RADII } from '../src/theme/tokens';
import type {
  AgeGroup,
  FontScale,
  LearningGoal,
  NativeLanguage,
} from '../src/types/saylo';

const NATIVE_LANGUAGES: { id: NativeLanguage; label: string; sub: string }[] = [
  { id: 'id', label: 'Indonesia', sub: 'Bahasa Indonesia grammar notes' },
  { id: 'ja', label: 'Japan', sub: 'Japanese grammar & article tips' },
  { id: 'es', label: 'Spanish-speaking', sub: 'Spanish-to-English tips' },
  { id: 'pt', label: 'Brazil / Portugal', sub: 'Portuguese-to-English tips' },
  { id: 'vi', label: 'Vietnam', sub: 'Vietnamese tense & article tips' },
  { id: 'global', label: 'Other / Global', sub: 'International English notes' },
];

const AGE_GROUPS: { id: AgeGroup; label: string; sub: string }[] = [
  { id: 'under_18', label: 'Under 18', sub: 'Lively tone and school or media topics' },
  { id: '18_35', label: '18 to 35', sub: 'Balanced pace for work, travel, and chat' },
  { id: '36_55', label: '36 to 55', sub: 'Practical English with zero noise' },
  { id: '55_plus', label: '55+', sub: 'Calm rhythm with larger, clear text' },
];

const GOALS: { id: LearningGoal; label: string; sub: string }[] = [
  { id: 'everyday', label: 'Everyday conversation', sub: 'Cafes, friends, daily errands' },
  { id: 'travel', label: 'Travel and airports', sub: 'Check-in, directions, hotels' },
  { id: 'career', label: 'Work and meetings', sub: 'Clear speech and follow-ups' },
  { id: 'school', label: 'School and exams', sub: 'Solid grammar foundations' },
  { id: 'media', label: 'Movies and gaming', sub: 'Phrasal verbs and natural speech' },
];

const RHYTHMS: { mins: 5 | 10 | 20; label: string; sub: string }[] = [
  { mins: 5, label: '5 minutes a day', sub: 'Light daily habit' },
  { mins: 10, label: '10 minutes a day', sub: 'Steady progress every week' },
  { mins: 20, label: '20 minutes a day', sub: 'Focused fluency builder' },
];

const TOTAL_FORM_STEPS = 5;

const DEMO_PHRASES = [
  { id: 'cafe', tag: 'A1 Cafe', text: 'Could I get an iced latte, please?' },
  { id: 'greet', tag: 'A2 Daily', text: 'Nice to meet you. How is your day going?' },
  { id: 'work', tag: 'B1 Work', text: 'Let us walk through the plan together.' },
];

export default function OnboardingScreen() {
  const router = useRouter();
  const profile = useSayloStore((s) => s.profile);
  const completeOnboarding = useSayloStore((s) => s.completeOnboarding);
  const updateProfile = useSayloStore((s) => s.updateProfile);

  // Step 0 is the serene minimalist welcome stage featuring Hot Pink Slo.
  const [step, setStep] = useState(0);
  const [displayName, setDisplayName] = useState(
    profile.displayName === 'Learner' ? '' : profile.displayName
  );
  const [nativeLanguage, setNativeLanguage] = useState<NativeLanguage>(
    profile.nativeLanguage
  );
  const [ageGroup, setAgeGroup] = useState<AgeGroup>(profile.ageGroup);
  const [fontScale, setFontScale] = useState<FontScale>(profile.fontScale);
  const [goals, setGoals] = useState<LearningGoal[]>(profile.goals);
  const [dailyMinutes, setDailyMinutes] = useState<5 | 10 | 20>(
    profile.dailyMinutes
  );
  const [placementAnswers, setPlacementAnswers] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [activeDemoId, setActiveDemoId] = useState<string>('cafe');

  const palette = getPalette(profile.themeMode);
  const type = getTypography(fontScale);

  const toggleGoal = (goal: LearningGoal) => {
    setGoals((prev) => {
      if (prev.includes(goal)) {
        return prev.length > 1 ? prev.filter((g) => g !== goal) : prev;
      }
      return [...prev, goal];
    });
  };

  const handleSelectAge = (nextAge: AgeGroup) => {
    setAgeGroup(nextAge);
    setFontScale(recommendFontScaleForAge(nextAge));
  };

  const finishOnboarding = async (skipPlacement: boolean) => {
    if (submitting) return;
    setSubmitting(true);
    const correctCount = skipPlacement
      ? 0
      : PLACEMENT_QUESTIONS.filter(
          (q) => placementAnswers[q.id] === q.correctAnswer
        ).length;
    const cefrLevel = resolveCefrFromPlacement(correctCount);

    await completeOnboarding({
      displayName: displayName.trim() || 'Sailor',
      nativeLanguage,
      ageGroup,
      goals,
      dailyMinutes,
      fontScale,
      cefrLevel,
    });
    router.replace('/(tabs)');
  };

  if (step === 0) {
    const stageBg = palette.mode === 'dark' ? '#102238' : '#0F172A';
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: palette.canvas }]}>
        <ScrollView
          contentContainerStyle={styles.welcomeScroll}
          showsVerticalScrollIndicator={false}
        >
          {/* Compact Editorial Top Bar */}
          <View style={styles.welcomeTop}>
            <View style={styles.brandGroup}>
              <Text style={{ color: palette.ink, fontSize: 22, fontWeight: '800', letterSpacing: -0.6 }}>
                Saylo<Text style={{ color: palette.accentPop, fontWeight: '900' }}>.</Text>
              </Text>
              <View style={[styles.freeChip, { backgroundColor: palette.surfaceAlt, borderColor: palette.borderSubtle }]}>
                <View style={[styles.pinkDot, { backgroundColor: palette.accentPop }]} />
                <Text style={{ color: palette.inkMuted, fontSize: 11.5, fontWeight: '700' }}>
                  100% Free · Offline
                </Text>
              </View>
            </View>
            <Pressable
              onPress={() =>
                void updateProfile({
                  themeMode: palette.mode === 'dark' ? 'light' : 'dark',
                })
              }
              accessibilityRole="button"
              accessibilityLabel={`Switch to ${palette.mode === 'dark' ? 'light' : 'dark'} theme`}
              style={({ pressed }) => [
                styles.circleBtn,
                {
                  backgroundColor: palette.surfaceAlt,
                  opacity: pressed ? 0.8 : 1,
                },
                Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
              ]}
            >
              <ThemeToggleIcon
                size={18}
                color={palette.ink}
                isDark={palette.mode === 'dark'}
              />
            </Pressable>
          </View>

          {/* Asymmetric Editorial Hero: Left Display Copy + Right Floating Slo */}
          <View style={styles.editorialHero}>
            <View style={styles.editorialCopy}>
              <Text
                style={{
                  color: palette.ink,
                  fontSize: 34,
                  fontWeight: '800',
                  letterSpacing: -1.1,
                  lineHeight: 38,
                }}
              >
                Speak English,{'\n'}
                <Text style={{ color: palette.primary }}>feel natural</Text>
                <Text style={{ color: palette.accentPop }}>.</Text>
              </Text>
              <Text
                style={{
                  color: palette.inkMuted,
                  fontSize: 14.5,
                  lineHeight: 21,
                  marginTop: 10,
                }}
              >
                Guided A1 to C1 mastery with live pronunciation feedback and zero paywalls.
              </Text>
            </View>

            <View style={styles.editorialMascot}>
              <SloCompanion
                cards={[]}
                palette={palette}
                size="medium"
                mood={activeDemoId === 'work' ? 'celebrate' : 'happy'}
              />
            </View>
          </View>

          {/* Unique Interactive Soundboard Stage: Tap any phrase to hear Saylo live */}
          <View style={[styles.liveStageCard, { backgroundColor: stageBg }]}>
            <View style={styles.liveStageHeader}>
              <View style={styles.liveBadge}>
                <View style={[styles.pinkDot, { backgroundColor: '#FF2E93' }]} />
                <Text style={{ color: '#E0F2FE', fontSize: 11.5, fontWeight: '700', letterSpacing: 0.4 }}>
                  TAP TO HEAR SAYLO
                </Text>
              </View>
              <Text style={{ color: '#7DD3FC', fontSize: 11.5, fontWeight: '600' }}>
                A1 → C1
              </Text>
            </View>

            <View style={styles.phraseStack}>
              {DEMO_PHRASES.map((item) => {
                const isActive = activeDemoId === item.id;
                return (
                  <Pressable
                    key={item.id}
                    onPress={() => {
                      playTapPop();
                      triggerHaptic('light');
                      setActiveDemoId(item.id);
                      void speakEnglish(item.text);
                    }}
                    accessibilityRole="button"
                    accessibilityLabel={`Listen to ${item.text}`}
                    style={({ pressed }) => [
                      styles.phraseRow,
                      {
                        backgroundColor: isActive
                          ? 'rgba(56, 189, 248, 0.16)'
                          : 'rgba(255, 255, 255, 0.05)',
                        borderColor: isActive
                          ? '#38BDF8'
                          : 'rgba(255, 255, 255, 0.08)',
                        opacity: pressed ? 0.85 : 1,
                      },
                      Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
                    ]}
                  >
                    <View style={{ flex: 1 }}>
                      <Text
                        style={{
                          color: isActive ? '#FF6DB5' : '#94A3B8',
                          fontSize: 11,
                          fontWeight: '700',
                          letterSpacing: 0.3,
                        }}
                      >
                        {item.tag}
                      </Text>
                      <Text
                        style={{
                          color: '#FFFFFF',
                          fontSize: 14,
                          fontWeight: '600',
                          marginTop: 2,
                        }}
                      >
                        {item.text}
                      </Text>
                    </View>
                    <View
                      style={[
                        styles.speakerBadge,
                        {
                          backgroundColor: isActive ? '#FF2E93' : 'rgba(255,255,255,0.1)',
                        },
                      ]}
                    >
                      <AudioWaveIcon size={15} color="#FFFFFF" />
                    </View>
                  </Pressable>
                );
              })}
            </View>
          </View>

          {/* 2-Column Bento Highlights */}
          <View style={styles.bentoRow}>
            <View style={[styles.bentoTile, { backgroundColor: palette.surfaceAlt, borderColor: palette.borderSubtle }]}>
              <Text style={{ color: palette.primaryInk, fontSize: 18, fontWeight: '800' }}>
                20 Steps
              </Text>
              <Text style={{ color: palette.inkMuted, fontSize: 12.5, marginTop: 3 }}>
                Structured A1 to C1 path
              </Text>
            </View>
            <View style={[styles.bentoTile, { backgroundColor: palette.surface, borderColor: palette.borderSubtle }]}>
              <View style={styles.bentoTopRow}>
                <Text style={{ color: palette.ink, fontSize: 18, fontWeight: '800' }}>
                  Voice Lab
                </Text>
                <View style={[styles.pinkDot, { backgroundColor: palette.accentPop }]} />
              </View>
              <Text style={{ color: palette.inkMuted, fontSize: 12.5, marginTop: 3 }}>
                Speak & get scored offline
              </Text>
            </View>
          </View>

          <View style={styles.welcomeFooter}>
            <ActionButton
              label="Start your path"
              onPress={() => setStep(1)}
              palette={palette}
              variant="primary"
              fontSize={16}
            />
            <Text
              style={{
                color: palette.inkMuted,
                fontSize: 12.5,
                textAlign: 'center',
                marginTop: 10,
              }}
            >
              Personalize in 20 seconds · No account required
            </Text>
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: palette.canvas }]}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.topHeader}>
          <Pressable
            onPress={() => setStep((s) => Math.max(0, s - 1))}
            accessibilityRole="button"
            accessibilityLabel="Previous step"
            style={({ pressed }) => [
              styles.backTextBtn,
              { opacity: pressed ? 0.65 : 1 },
              Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
            ]}
          >
            <Text style={{ color: palette.inkMuted, fontSize: 14.5, fontWeight: '600' }}>
              Back
            </Text>
          </Pressable>

          <Text style={{ color: palette.inkMuted, fontSize: 13.5, fontWeight: '600' }}>
            {step} of {TOTAL_FORM_STEPS}
          </Text>

          <Pressable
            onPress={() =>
              void updateProfile({
                themeMode: palette.mode === 'dark' ? 'light' : 'dark',
              })
            }
            accessibilityRole="button"
            accessibilityLabel="Toggle theme"
            style={({ pressed }) => [
              styles.circleBtnSmall,
              { backgroundColor: palette.surface, opacity: pressed ? 0.8 : 1 },
              Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
            ]}
          >
            <ThemeToggleIcon
              size={16}
              color={palette.ink}
              isDark={palette.mode === 'dark'}
            />
          </Pressable>
        </View>

        {/* Hair-thin Sky Blue progress indicator */}
        <View style={[styles.hairlineTrack, { backgroundColor: palette.surfaceAlt }]}>
          <View
            style={[
              styles.hairlineFill,
              {
                backgroundColor: palette.primaryBright,
                width: `${(step / TOTAL_FORM_STEPS) * 100}%`,
              },
            ]}
          />
        </View>

        <ScrollView
          style={styles.flex}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <SloCompanion
            cards={[]}
            palette={palette}
            size="compact"
            mood={step === 5 ? 'curious' : 'calm'}
            message={
              step === 1
                ? 'What should I call you, and which language do you speak at home?'
                : step === 2
                ? 'Choose a text size and tone that feels effortless for your eyes.'
                : step === 3
                ? 'Pick the moments where you want English to feel natural.'
                : step === 4
                ? 'A small daily rhythm beats burnout every single time.'
                : 'Optional 3-question check so you start at the right pace.'
            }
          />

          {step === 1 ? (
            <View style={styles.stepBlock}>
              <Text style={{ color: palette.ink, fontSize: type.h1, fontWeight: '800', letterSpacing: -0.4 }}>
                About you
              </Text>

              <View>
                <Text
                  nativeID="onboarding-name-label"
                  style={{ color: palette.inkMuted, fontSize: type.bodySmall, fontWeight: '600', marginBottom: 8 }}
                >
                  First name or nickname
                </Text>
                <TextInput
                  value={displayName}
                  onChangeText={setDisplayName}
                  placeholder="Nadia, Kenji, Budi..."
                  placeholderTextColor={palette.inkMuted}
                  accessibilityLabel="First name or nickname"
                  accessibilityLabelledBy="onboarding-name-label"
                  style={[
                    styles.input,
                    {
                      backgroundColor: palette.surface,
                      borderColor: palette.borderSubtle,
                      color: palette.ink,
                      fontSize: type.body,
                    },
                  ]}
                />
              </View>

              <Text style={{ color: palette.inkMuted, fontSize: type.bodySmall, fontWeight: '600', marginTop: 6 }}>
                Home country or language
              </Text>
              <View style={styles.listGap}>
                {NATIVE_LANGUAGES.map((lang) => (
                  <SelectChip
                    key={lang.id}
                    label={lang.label}
                    subtitle={lang.sub}
                    selected={nativeLanguage === lang.id}
                    onPress={() => setNativeLanguage(lang.id)}
                    palette={palette}
                    fontSize={type.body}
                    subFontSize={type.bodySmall - 0.5}
                  />
                ))}
              </View>
            </View>
          ) : null}

          {step === 2 ? (
            <View style={styles.stepBlock}>
              <Text style={{ color: palette.ink, fontSize: type.h1, fontWeight: '800', letterSpacing: -0.4 }}>
                Reading comfort
              </Text>
              <View style={styles.listGap}>
                {AGE_GROUPS.map((group) => (
                  <SelectChip
                    key={group.id}
                    label={group.label}
                    subtitle={group.sub}
                    selected={ageGroup === group.id}
                    onPress={() => handleSelectAge(group.id)}
                    palette={palette}
                    fontSize={type.body}
                    subFontSize={type.bodySmall - 0.5}
                  />
                ))}
              </View>

              <View style={[styles.previewCard, { backgroundColor: palette.surface }]}>
                <Text style={{ color: palette.inkMuted, fontSize: type.caption, fontWeight: '600' }}>
                  Live text preview
                </Text>
                <Text
                  style={{
                    color: palette.ink,
                    fontSize: type.body,
                    marginTop: 6,
                    lineHeight: type.lineHeightBody,
                  }}
                >
                  "Could I have an iced coffee, please?"
                </Text>
                <View style={styles.scaleRow}>
                  {(
                    [
                      { id: 'standard', label: 'Standard' },
                      { id: 'large', label: 'Large' },
                      { id: 'extra_large', label: 'Extra' },
                    ] as const
                  ).map((opt) => (
                    <SelectChip
                      key={opt.id}
                      label={opt.label}
                      selected={fontScale === opt.id}
                      onPress={() => setFontScale(opt.id)}
                      palette={palette}
                      fontSize={13.5}
                      style={{ flex: 1 }}
                    />
                  ))}
                </View>
              </View>
            </View>
          ) : null}

          {step === 3 ? (
            <View style={styles.stepBlock}>
              <Text style={{ color: palette.ink, fontSize: type.h1, fontWeight: '800', letterSpacing: -0.4 }}>
                Your focus
              </Text>
              <Text style={{ color: palette.inkMuted, fontSize: type.bodySmall }}>
                Pick one or more. Your places reorder automatically.
              </Text>
              <View style={styles.listGap}>
                {GOALS.map((goal) => (
                  <SelectChip
                    key={goal.id}
                    label={goal.label}
                    subtitle={goal.sub}
                    selected={goals.includes(goal.id)}
                    onPress={() => toggleGoal(goal.id)}
                    palette={palette}
                    fontSize={type.body}
                    subFontSize={type.bodySmall - 0.5}
                  />
                ))}
              </View>
            </View>
          ) : null}

          {step === 4 ? (
            <View style={styles.stepBlock}>
              <Text style={{ color: palette.ink, fontSize: type.h1, fontWeight: '800', letterSpacing: -0.4 }}>
                Daily rhythm
              </Text>
              <View style={styles.listGap}>
                {RHYTHMS.map((r) => (
                  <SelectChip
                    key={r.mins}
                    label={r.label}
                    subtitle={r.sub}
                    selected={dailyMinutes === r.mins}
                    onPress={() => setDailyMinutes(r.mins)}
                    palette={palette}
                    fontSize={type.body}
                    subFontSize={type.bodySmall - 0.5}
                  />
                ))}
              </View>
            </View>
          ) : null}

          {step === 5 ? (
            <View style={styles.stepBlock}>
              <Text style={{ color: palette.ink, fontSize: type.h1, fontWeight: '800', letterSpacing: -0.4 }}>
                Quick skill check
              </Text>
              <Text style={{ color: palette.inkMuted, fontSize: type.bodySmall }}>
                Answer to calibrate A1, A2, or B1, or skip straight to A1.
              </Text>

              {PLACEMENT_QUESTIONS.map((q, idx) => (
                <View
                  key={q.id}
                  style={[styles.questionCard, { backgroundColor: palette.surface }]}
                >
                  <Text style={{ color: palette.primaryInk, fontSize: type.caption, fontWeight: '700' }}>
                    Question {idx + 1} ({q.levelTag})
                  </Text>
                  <Text
                    style={{
                      color: palette.ink,
                      fontSize: type.body,
                      fontWeight: '700',
                      marginTop: 5,
                      marginBottom: 12,
                    }}
                  >
                    {q.prompt}
                  </Text>
                  <View style={styles.listGap}>
                    {q.options.map((opt) => (
                      <SelectChip
                        key={opt}
                        label={opt}
                        selected={placementAnswers[q.id] === opt}
                        onPress={() =>
                          setPlacementAnswers((prev) => ({
                            ...prev,
                            [q.id]: opt,
                          }))
                        }
                        palette={palette}
                        fontSize={type.body - 0.5}
                      />
                    ))}
                  </View>
                </View>
              ))}
            </View>
          ) : null}
        </ScrollView>

        <View style={[styles.footer, { backgroundColor: palette.canvas }]}>
          {step < TOTAL_FORM_STEPS ? (
            <ActionButton
              label="Continue"
              onPress={() => setStep((s) => Math.min(TOTAL_FORM_STEPS, s + 1))}
              palette={palette}
              variant="primary"
              fontSize={type.body}
            />
          ) : (
            <View style={styles.finalBtns}>
              <ActionButton
                label="Start at A1"
                onPress={() => void finishOnboarding(true)}
                disabled={submitting}
                palette={palette}
                variant="outline"
                fontSize={type.bodySmall}
                style={{ flex: 1 }}
              />
              <ActionButton
                label="Enter Saylo"
                onPress={() => void finishOnboarding(false)}
                disabled={submitting}
                palette={palette}
                variant="primary"
                fontSize={type.body}
                style={{ flex: 1.5 }}
              />
            </View>
          )}
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  flex: { flex: 1 },
  welcomeWrap: {
    flex: 1,
    justifyContent: 'space-between',
    position: 'relative',
  },
  skyBackdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '62%',
  },
  welcomeTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 2,
  },
  welcomeScroll: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 24,
    gap: 18,
  },
  brandGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  freeChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
  },
  pinkDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  editorialHero: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    marginTop: 4,
  },
  editorialCopy: {
    flex: 1,
  },
  editorialMascot: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  liveStageCard: {
    borderRadius: 24,
    padding: 16,
    gap: 12,
  },
  liveStageHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  liveBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  phraseStack: {
    gap: 8,
  },
  phraseRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 13,
    paddingVertical: 11,
    borderRadius: 16,
    borderWidth: 1,
  },
  speakerBadge: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bentoRow: {
    flexDirection: 'row',
    gap: 10,
  },
  bentoTile: {
    flex: 1,
    borderRadius: 20,
    borderWidth: 1,
    padding: 14,
  },
  bentoTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  welcomeFooter: {
    marginTop: 'auto',
    paddingTop: 6,
  },
  circleBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  circleBtnSmall: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  topHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 10,
  },
  backTextBtn: {
    minWidth: 48,
    minHeight: 40,
    justifyContent: 'center',
  },
  hairlineTrack: {
    height: 3,
    marginHorizontal: 20,
    borderRadius: 2,
    overflow: 'hidden',
  },
  hairlineFill: {
    height: '100%',
    borderRadius: 2,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 28,
    gap: 18,
  },
  stepBlock: {
    gap: 12,
  },
  input: {
    minHeight: 52,
    borderWidth: 1.25,
    borderRadius: RADII.input,
    paddingHorizontal: 16,
    paddingVertical: 13,
  },
  listGap: {
    gap: 10,
  },
  previewCard: {
    borderRadius: RADII.card,
    padding: 16,
    marginTop: 6,
  },
  scaleRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 12,
  },
  questionCard: {
    borderRadius: RADII.card,
    padding: 16,
  },
  footer: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 18,
  },
  finalBtns: {
    flexDirection: 'row',
    gap: 10,
  },
});
