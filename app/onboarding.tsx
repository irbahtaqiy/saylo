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
import { LuminousBackdrop } from '../src/components/ui/LuminousBackdrop';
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
  { id: 'cafe', level: 'A1', text: 'Could I get an iced latte, please?' },
  { id: 'greet', level: 'A2', text: 'Nice to meet you. How is your day?' },
  { id: 'work', level: 'B1', text: 'Let us walk through the plan together.' },
];

const DISPLAY_FONT =
  Platform.OS === 'web'
    ? "'Bricolage Grotesque', 'Plus Jakarta Sans', sans-serif"
    : undefined;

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
  const [demoIndex, setDemoIndex] = useState(0);
  const [isDemoSpeaking, setIsDemoSpeaking] = useState(false);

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
    const activePhrase = DEMO_PHRASES[demoIndex];
    const playDemoPhrase = () => {
      playTapPop();
      triggerHaptic('light');
      const nextIdx = isDemoSpeaking ? (demoIndex + 1) % DEMO_PHRASES.length : demoIndex;
      const chosen = DEMO_PHRASES[nextIdx];
      setDemoIndex((nextIdx + 1) % DEMO_PHRASES.length);
      setIsDemoSpeaking(true);
      void speakEnglish(chosen.text, {
        onDone: () => setIsDemoSpeaking(false),
      });
    };

    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: palette.canvas }]}>
        <View style={styles.welcomeCanvas}>
          {/* Upper Full-Bleed Living Mascot Stage bathed in Luminous Hot-Pink + Sky-Blue Aura */}
          <View style={styles.welcomeStage}>
            <LuminousBackdrop palette={palette} height={460} variant="hero" />

            <View style={styles.welcomeTop}>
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
                    backgroundColor: palette.surfaceGlass,
                    borderColor: palette.borderSubtle,
                    borderWidth: 1,
                    opacity: pressed ? 0.78 : 1,
                  },
                  Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
                ]}
              >
                <ThemeToggleIcon
                  size={17}
                  color={palette.ink}
                  isDark={palette.mode === 'dark'}
                />
              </Pressable>
            </View>

            {/* HERO LIVING MASCOT — The Centerpiece Object of Saylo */}
            <View style={styles.heroSloCenter}>
              <SloCompanion
                cards={[]}
                palette={palette}
                size="hero"
                mood={isDemoSpeaking ? 'happy' : 'calm'}
                isSpeaking={isDemoSpeaking}
                speechBubble={
                  isDemoSpeaking
                    ? `“${activePhrase.text}”`
                    : 'Hi! Tap me to hear English.'
                }
                onPress={playDemoPhrase}
              />
            </View>
          </View>

          {/* Crisp Elevated Pure-White Editorial Bottom Sheet */}
          <View
            style={[
              styles.welcomeSheet,
              {
                backgroundColor: palette.surface,
                borderTopColor: palette.borderSubtle,
              },
              Platform.OS === 'web'
                ? ({
                    boxShadow:
                      palette.mode === 'dark'
                        ? '0 -12px 36px rgba(0, 0, 0, 0.35)'
                        : '0 -12px 34px rgba(56, 189, 248, 0.12)',
                  } as unknown as ViewStyle)
                : null,
            ]}
          >
            <Text
              style={{
                color: palette.ink,
                fontSize: 34,
                fontWeight: '800',
                letterSpacing: -1.1,
                lineHeight: 39,
                fontFamily: DISPLAY_FONT,
              }}
            >
              Speak English{' '}
              <Text style={{ color: palette.primaryInk }}>naturally</Text>
              <Text style={{ color: palette.accentPop }}>.</Text>
            </Text>

            <Text
              style={{
                color: palette.inkMuted,
                fontSize: 14.5,
                lineHeight: 21,
                marginTop: 8,
              }}
            >
              Real-world Cambridge CEFR lessons, pronunciation Sound Lab, and your personal English Teacher Slo.
            </Text>

            <View style={styles.welcomePillsRow}>
              {['50 CEFR Steps', 'Sound Lab', '100% Free'].map((tag) => (
                <View
                  key={tag}
                  style={[styles.welcomeFeaturePill, { backgroundColor: palette.primarySoft }]}
                >
                  <Text style={{ color: palette.primarySoftText, fontSize: 11.5, fontWeight: '800' }}>
                    {tag}
                  </Text>
                </View>
              ))}
            </View>

            <View style={styles.sheetActions}>
              <ActionButton
                label="Get started"
                onPress={() => setStep(1)}
                palette={palette}
                variant="primary"
                fontSize={16}
              />

              <Pressable
                onPress={playDemoPhrase}
                accessibilityRole="button"
                style={({ pressed }) => [
                  styles.listenInlineBtn,
                  { opacity: pressed ? 0.68 : 1 },
                  Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
                ]}
              >
                <AudioWaveIcon size={16} color={palette.primaryInk} />
                <Text style={{ color: palette.primaryInk, fontSize: 13.5, fontWeight: '700' }}>
                  Hear {activePhrase.level} phrase · Free forever & offline
                </Text>
              </Pressable>
            </View>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: palette.canvas }]}>
      <LuminousBackdrop palette={palette} height={260} variant="subtle" />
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
            mood={step === 5 ? 'curious' : 'happy'}
            message={
              step === 1
                ? 'Hi! I am Slo. What should I call you?'
                : step === 2
                ? 'Choose a text size and tone that feels effortless for your eyes.'
                : step === 3
                ? 'Pick the moments where you want English to feel natural.'
                : step === 4
                ? 'A small daily rhythm beats burnout every single time.'
                : 'Optional 3-question check so you start at the right CEFR pace.'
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
  welcomeCanvas: {
    flex: 1,
    justifyContent: 'space-between',
  },
  welcomeStage: {
    flex: 1,
    position: 'relative',
    paddingHorizontal: 24,
    paddingTop: 14,
    justifyContent: 'space-between',
  },
  welcomeTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    zIndex: 2,
  },
  heroSloCenter: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: 8,
  },
  welcomeSheet: {
    borderTopLeftRadius: 34,
    borderTopRightRadius: 34,
    borderTopWidth: 1,
    paddingHorizontal: 26,
    paddingTop: 28,
    paddingBottom: 28,
  },
  welcomePillsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 7,
    marginTop: 14,
  },
  welcomeFeaturePill: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  sheetActions: {
    marginTop: 18,
    gap: 12,
  },
  listenInlineBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    paddingVertical: 6,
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
