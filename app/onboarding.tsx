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
import { SloCompanion, type SloMood } from '../src/components/companion/SloCompanion';
import { LuminousBackdrop } from '../src/components/ui/LuminousBackdrop';
import { MotionReveal } from '../src/components/ui/MotionPrimitives';
import { ActionButton } from '../src/components/ui/Primitives';
import {
  AudioWaveIcon,
  CheckMarkIcon,
  ThemeToggleIcon,
} from '../src/components/ui/SayloIcons';
import { SparkBurst } from '../src/components/ui/SparkBurst';
import { PLACEMENT_QUESTIONS } from '../src/data/curriculum';
import { resolveCefrFromPlacement } from '../src/engine/personalizer';
import { triggerHaptic } from '../src/services/haptics';
import {
  playAchievementFanfare,
  playSloGiggle,
  playSuccessChime,
  playTapPop,
} from '../src/services/sound';
import { speakEnglish } from '../src/services/speech';
import { useSayloStore } from '../src/store/useSayloStore';
import { getPalette, RADII } from '../src/theme/tokens';
import type { LearningGoal, NativeLanguage } from '../src/types/saylo';

const DISPLAY_FONT =
  Platform.OS === 'web'
    ? "'Bricolage Grotesque', 'Plus Jakarta Sans', sans-serif"
    : undefined;

const WELCOME_TAPS: {
  id: string;
  word: string;
  meaningId: string;
  meaningEn: string;
  mood: SloMood;
}[] = [
  { id: 'hello', word: 'Hello!', meaningId: 'Halo!', meaningEn: 'Friendly greeting', mood: 'celebrate' },
  { id: 'thanks', word: 'Thank you', meaningId: 'Terima kasih', meaningEn: 'Polite thanks', mood: 'happy' },
  { id: 'coffee', word: 'Coffee', meaningId: 'Kopi', meaningEn: 'Daily favorite', mood: 'laugh' },
  { id: 'ready', word: "I'm ready!", meaningId: 'Aku siap!', meaningEn: 'Let us begin', mood: 'celebrate' },
];

const GOAL_CHIPS: { id: LearningGoal; labelId: string; labelEn: string }[] = [
  { id: 'everyday', labelId: 'Ngobrol Harian', labelEn: 'Daily Chat' },
  { id: 'travel', labelId: 'Travel', labelEn: 'Travel' },
  { id: 'career', labelId: 'Kerja & Karier', labelEn: 'Work' },
  { id: 'school', labelId: 'Sekolah / Kuliah', labelEn: 'Study' },
];

const TRIAL_OPTIONS = [
  { id: 'opt-hello', label: 'Halo, senang berkenalan!', correct: true },
  { id: 'opt-sleep', label: 'Selamat tidur!', correct: false },
  { id: 'opt-water', label: 'Aku mau air putih.', correct: false },
];

export default function OnboardingScreen() {
  const router = useRouter();
  const profile = useSayloStore((s) => s.profile);
  const completeOnboarding = useSayloStore((s) => s.completeOnboarding);
  const logPracticeActivity = useSayloStore((s) => s.logPracticeActivity);
  const updateProfile = useSayloStore((s) => s.updateProfile);

  const palette = getPalette(profile.themeMode);

  // 0 = WOW Interactive Welcome | 1 = Quick Slo Setup | 2 = Interactive First Trial / Quick Placement
  const [step, setStep] = useState<0 | 1 | 2>(0);
  const [displayName, setDisplayName] = useState(
    profile.displayName === 'Learner' ? '' : profile.displayName
  );
  const [nativeLanguage, setNativeLanguage] = useState<NativeLanguage>(
    profile.onboardingCompleted ? profile.nativeLanguage : 'id'
  );
  const [goal, setGoal] = useState<LearningGoal>(profile.goals[0] ?? 'everyday');
  const [startTrack, setStartTrack] = useState<'zero' | 'placement'>('zero');
  const [submitting, setSubmitting] = useState(false);

  // Welcome interactive Slo state
  const [welcomeWordIdx, setWelcomeWordIdx] = useState<number | null>(null);
  const [sloMood, setSloMood] = useState<SloMood>('happy');
  const [sloSpeaking, setSloSpeaking] = useState(false);

  // Step 2A: Zero-Beginner Interactive Mini-Lesson state
  const [trialStage, setTrialStage] = useState<'pick' | 'greet' | 'done'>('pick');
  const [trialWrongId, setTrialWrongId] = useState<string | null>(null);

  // Step 2B: Quick 3-Question Placement state (1 question per screen!)
  const [placeIdx, setPlaceIdx] = useState(0);
  const [placeAnswers, setPlaceAnswers] = useState<Record<string, string>>({});

  const isId = nativeLanguage === 'id';

  const handleTapWelcomeWord = (idx: number) => {
    const item = WELCOME_TAPS[idx];
    playTapPop();
    triggerHaptic('light');
    setWelcomeWordIdx(idx);
    setSloMood(item.mood);
    setSloSpeaking(true);
    void speakEnglish(item.word, {
      onDone: () => setSloSpeaking(false),
    });
  };

  const handleTapWelcomeSlo = () => {
    const next = welcomeWordIdx === null ? 0 : (welcomeWordIdx + 1) % WELCOME_TAPS.length;
    handleTapWelcomeWord(next);
  };

  const finishAndEnter = async (usePlacement: boolean, bonusXp = 0) => {
    if (submitting) return;
    setSubmitting(true);
    const correctCount = usePlacement
      ? PLACEMENT_QUESTIONS.filter((q) => placeAnswers[q.id] === q.correctAnswer).length
      : 0;
    const cefrLevel = usePlacement ? resolveCefrFromPlacement(correctCount) : 'A1';

    await completeOnboarding({
      displayName: displayName.trim() || (isId ? 'Teman' : 'Friend'),
      nativeLanguage,
      goals: [goal],
      dailyMinutes: 10,
      cefrLevel,
    });

    if (bonusXp > 0) {
      await logPracticeActivity({ minutes: 1, xp: bonusXp, reviewsDelta: 1 });
    }

    router.replace('/(tabs)');
  };

  // ===========================================================================
  // STEP 0: WOW INTERACTIVE LIVING SLO WELCOME
  // ===========================================================================
  if (step === 0) {
    const activeTap = welcomeWordIdx !== null ? WELCOME_TAPS[welcomeWordIdx] : null;
    const bubbleText = activeTap
      ? `"${activeTap.word}" = ${activeTap.meaningId}`
      : 'Hi! Tap any word below to hear me!';

    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: palette.canvas }]}>
        <View style={styles.welcomeWrap}>
          <LuminousBackdrop palette={palette} height={420} variant="hero" />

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

            <Pressable
              onPress={() => {
                playTapPop();
                void updateProfile({
                  themeMode: palette.mode === 'dark' ? 'light' : 'dark',
                });
              }}
              accessibilityRole="button"
              accessibilityLabel="Toggle theme"
              style={({ pressed }) => [
                styles.circleBtn,
                { backgroundColor: palette.surface, borderColor: palette.borderSubtle, opacity: pressed ? 0.75 : 1 },
                Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
              ]}
            >
              <ThemeToggleIcon size={16} color={palette.ink} isDark={palette.mode === 'dark'} />
            </Pressable>
          </View>

          <View style={styles.welcomeCenter}>
            <SloCompanion
              cards={[]}
              palette={palette}
              size="hero"
              mood={sloMood}
              isSpeaking={sloSpeaking}
              speechBubble={bubbleText}
              onPress={handleTapWelcomeSlo}
            />

            {/* Interactive floating word pills to experience Slo immediately */}
            <View style={styles.welcomePillsRow}>
              {WELCOME_TAPS.map((item, idx) => {
                const active = welcomeWordIdx === idx;
                return (
                  <Pressable
                    key={item.id}
                    onPress={() => handleTapWelcomeWord(idx)}
                    accessibilityRole="button"
                    accessibilityLabel={`Hear ${item.word}`}
                    style={({ pressed }) => [
                      styles.welcomeWordPill,
                      {
                        backgroundColor: active ? palette.primarySoft : palette.surface,
                        borderColor: active ? palette.primaryBright : palette.borderSubtle,
                        transform: [{ scale: pressed ? 0.94 : 1 }],
                      },
                      Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
                    ]}
                  >
                    <AudioWaveIcon
                      size={12.5}
                      color={active ? palette.primaryInk : palette.inkMuted}
                    />
                    <Text
                      style={{
                        color: active ? palette.primarySoftText : palette.ink,
                        fontSize: 13,
                        fontWeight: '700',
                      }}
                    >
                      {item.word}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          <View
            style={[
              styles.welcomeSheet,
              { backgroundColor: palette.surface, borderTopColor: palette.borderSubtle },
            ]}
          >
            <Text
              style={{
                color: palette.ink,
                fontSize: 32,
                fontWeight: '800',
                letterSpacing: -1,
                lineHeight: 37,
                fontFamily: DISPLAY_FONT,
              }}
            >
              Speak English{' '}
              <Text style={{ color: palette.primaryInk }}>step by step</Text>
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
              6 guided phases from literal zero to fluent. Offline and free forever.
            </Text>

            <View style={{ marginTop: 18 }}>
              <ActionButton
                label="Get started"
                onPress={() => {
                  playTapPop();
                  triggerHaptic('light');
                  setSloMood('happy');
                  setStep(1);
                }}
                palette={palette}
                variant="primary"
                fontSize={16}
              />
            </View>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  // ===========================================================================
  // STEP 1: QUICK CONVERSATIONAL SLO SETUP (1 CLEAN SCREEN)
  // ===========================================================================
  if (step === 1) {
    const cleanName = displayName.trim();
    const sloLine = cleanName
      ? isId
        ? `Salam kenal, ${cleanName}! Mulai dari mana?`
        : `Nice to meet you, ${cleanName}! Where should we start?`
      : isId
      ? 'Halo! Aku Slo. Panggil kamu siapa?'
      : "Hi! I'm Slo. What should I call you?";

    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: palette.canvas }]}>
        <LuminousBackdrop palette={palette} height={220} variant="subtle" />
        <KeyboardAvoidingView
          style={styles.flex}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <View style={styles.stepHeader}>
            <Pressable
              onPress={() => setStep(0)}
              accessibilityRole="button"
              style={({ pressed }) => [
                styles.backBtn,
                { opacity: pressed ? 0.65 : 1 },
                Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
              ]}
            >
              <Text style={{ color: palette.inkMuted, fontSize: 14, fontWeight: '600' }}>
                {isId ? 'Kembali' : 'Back'}
              </Text>
            </Pressable>

            <View style={[styles.progTrack, { backgroundColor: palette.surfaceAlt }]}>
              <View style={[styles.progFill, { backgroundColor: palette.primaryBright, width: '50%' }]}>
                <View style={[styles.progPinkDot, { backgroundColor: palette.accentPop }]} />
              </View>
            </View>

            <Text style={{ color: palette.inkMuted, fontSize: 12.5, fontWeight: '700' }}>1 / 2</Text>
          </View>

          <ScrollView
            style={styles.flex}
            contentContainerStyle={styles.setupScroll}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.sloSetupHead}>
              <SloCompanion
                palette={palette}
                size="stage"
                mood={cleanName ? 'celebrate' : sloMood}
              />
              <View
                style={[
                  styles.sloInlineBubble,
                  { backgroundColor: palette.surface, borderColor: palette.borderSubtle },
                ]}
              >
                <Text style={{ color: palette.ink, fontSize: 14, fontWeight: '700', lineHeight: 20 }}>
                  {sloLine}
                </Text>
              </View>
            </View>

            {/* Name */}
            <View style={styles.fieldGroup}>
              <Text style={[styles.fieldLabel, { color: palette.inkMuted }]}>
                {isId ? 'NAMA PANGGILAN' : 'YOUR NAME'}
              </Text>
              <TextInput
                value={displayName}
                onChangeText={setDisplayName}
                placeholder={isId ? 'Ketik namamu (opsional)...' : 'Type your name (optional)...'}
                placeholderTextColor={palette.inkMuted}
                style={[
                  styles.nameInput,
                  {
                    backgroundColor: palette.surface,
                    borderColor: palette.borderSubtle,
                    color: palette.ink,
                  },
                ]}
              />
            </View>

            {/* Guide Language */}
            <View style={styles.fieldGroup}>
              <Text style={[styles.fieldLabel, { color: palette.inkMuted }]}>
                {isId ? 'BAHASA PENUNTUN' : 'GUIDE LANGUAGE'}
              </Text>
              <View style={styles.twoColRow}>
                {(
                  [
                    { id: 'id' as const, label: 'Bahasa Indonesia' },
                    { id: 'global' as const, label: 'English Only' },
                  ]
                ).map((opt) => {
                  const selected = nativeLanguage === opt.id;
                  return (
                    <Pressable
                      key={opt.id}
                      onPress={() => {
                        playTapPop();
                        setNativeLanguage(opt.id);
                      }}
                      style={[
                        styles.pillChoice,
                        {
                          backgroundColor: selected ? palette.primarySoft : palette.surface,
                          borderColor: selected ? palette.primaryBright : palette.borderSubtle,
                        },
                        Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
                      ]}
                    >
                      <Text
                        style={{
                          color: selected ? palette.primarySoftText : palette.ink,
                          fontSize: 13.5,
                          fontWeight: selected ? '800' : '600',
                        }}
                      >
                        {opt.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            {/* Focus Goal */}
            <View style={styles.fieldGroup}>
              <Text style={[styles.fieldLabel, { color: palette.inkMuted }]}>
                {isId ? 'TUJUAN BELAJAR' : 'MAIN GOAL'}
              </Text>
              <View style={styles.chipWrap}>
                {GOAL_CHIPS.map((g) => {
                  const selected = goal === g.id;
                  return (
                    <Pressable
                      key={g.id}
                      onPress={() => {
                        playTapPop();
                        setGoal(g.id);
                        setSloMood('happy');
                      }}
                      style={[
                        styles.goalChip,
                        {
                          backgroundColor: selected ? palette.primarySoft : palette.surface,
                          borderColor: selected ? palette.primaryBright : palette.borderSubtle,
                        },
                        Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
                      ]}
                    >
                      <Text
                        style={{
                          color: selected ? palette.primarySoftText : palette.ink,
                          fontSize: 13,
                          fontWeight: selected ? '800' : '600',
                        }}
                      >
                        {isId ? g.labelId : g.labelEn}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            {/* Starting Point (Phase 1 from Zero vs Quick Placement) */}
            <View style={styles.fieldGroup}>
              <Text style={[styles.fieldLabel, { color: palette.inkMuted }]}>
                {isId ? 'TITIK MULAI' : 'STARTING POINT'}
              </Text>
              <View style={{ gap: 8 }}>
                <Pressable
                  onPress={() => {
                    playTapPop();
                    setStartTrack('zero');
                    setSloMood('celebrate');
                  }}
                  style={[
                    styles.trackCard,
                    {
                      backgroundColor: startTrack === 'zero' ? palette.primarySoft : palette.surface,
                      borderColor: startTrack === 'zero' ? palette.primaryBright : palette.borderSubtle,
                    },
                    Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
                  ]}
                >
                  <View style={{ flex: 1 }}>
                    <Text style={{ color: palette.ink, fontSize: 14.5, fontWeight: '800' }}>
                      {isId ? 'Mulai dari Nol (Phase 1 · Pre-A1)' : 'Start from Zero (Phase 1 · Pre-A1)'}
                    </Text>
                    <Text style={{ color: palette.inkMuted, fontSize: 12.5, marginTop: 2 }}>
                      {isId
                        ? 'Sapaan, angka, kata dasar, & kalimat pertama'
                        : 'Greetings, numbers, everyday words, & first sentences'}
                    </Text>
                  </View>
                  {startTrack === 'zero' ? (
                    <CheckMarkIcon size={17} color={palette.primaryInk} />
                  ) : null}
                </Pressable>

                <Pressable
                  onPress={() => {
                    playTapPop();
                    setStartTrack('placement');
                    setSloMood('curious');
                  }}
                  style={[
                    styles.trackCard,
                    {
                      backgroundColor: startTrack === 'placement' ? palette.primarySoft : palette.surface,
                      borderColor: startTrack === 'placement' ? palette.primaryBright : palette.borderSubtle,
                    },
                    Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
                  ]}
                >
                  <View style={{ flex: 1 }}>
                    <Text style={{ color: palette.ink, fontSize: 14.5, fontWeight: '800' }}>
                      {isId ? 'Sudah bisa dikit (Tes 3 soal)' : 'I know some English (3-question check)'}
                    </Text>
                    <Text style={{ color: palette.inkMuted, fontSize: 12.5, marginTop: 2 }}>
                      {isId
                        ? 'Langsung buka Phase A2 atau B1 sesuai levelmu'
                        : 'Unlock A2 or B1 directly based on your level'}
                    </Text>
                  </View>
                  {startTrack === 'placement' ? (
                    <CheckMarkIcon size={17} color={palette.primaryInk} />
                  ) : null}
                </Pressable>
              </View>
            </View>
          </ScrollView>

          <View style={[styles.footer, { backgroundColor: palette.canvas }]}>
            <ActionButton
              label="Continue"
              onPress={() => {
                playTapPop();
                triggerHaptic('light');
                setTrialStage('pick');
                setTrialWrongId(null);
                setPlaceIdx(0);
                setSloMood('happy');
                setStep(2);
                if (startTrack === 'zero') {
                  setSloSpeaking(true);
                  void speakEnglish('Hello, nice to meet you!', {
                    onDone: () => setSloSpeaking(false),
                  });
                }
              }}
              palette={palette}
              variant="primary"
              fontSize={15.5}
            />
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    );
  }

  // ===========================================================================
  // STEP 2A: INTERACTIVE FIRST MINI-LESSON WITH SLO (THE WOW MOMENT!)
  // ===========================================================================
  if (startTrack === 'zero') {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: palette.canvas }]}>
        <LuminousBackdrop palette={palette} height={280} variant="subtle" />

        <View style={styles.stepHeader}>
          <Pressable
            onPress={() => setStep(1)}
            accessibilityRole="button"
            style={styles.backBtn}
          >
            <Text style={{ color: palette.inkMuted, fontSize: 14, fontWeight: '600' }}>
              {isId ? 'Kembali' : 'Back'}
            </Text>
          </Pressable>

          <View style={[styles.progTrack, { backgroundColor: palette.surfaceAlt }]}>
            <View
              style={[
                styles.progFill,
                {
                  backgroundColor: palette.primaryBright,
                  width: trialStage === 'pick' ? '72%' : trialStage === 'greet' ? '88%' : '100%',
                },
              ]}
            >
              <View style={[styles.progPinkDot, { backgroundColor: palette.accentPop }]} />
            </View>
          </View>

          <Text style={{ color: palette.inkMuted, fontSize: 12.5, fontWeight: '700' }}>2 / 2</Text>
        </View>

        <View style={styles.trialBody}>
          <View style={{ position: 'relative', alignItems: 'center' }}>
            <SparkBurst active={trialStage === 'done'} />
            <SloCompanion
              palette={palette}
              size="medium"
              mood={
                trialStage === 'done'
                  ? 'celebrate'
                  : trialWrongId
                  ? 'laugh'
                  : trialStage === 'greet'
                  ? 'happy'
                  : 'curious'
              }
              isSpeaking={sloSpeaking}
              speechBubble={
                trialStage === 'pick'
                  ? trialWrongId
                    ? isId
                      ? 'Hehe hampir! Coba dengar lagi ya!'
                      : 'Hehe almost! Try listening again!'
                    : 'Hello, nice to meet you!'
                  : trialStage === 'greet'
                  ? isId
                    ? 'Keren! Sekarang sapa aku balik ya!'
                    : 'Nice! Now greet me back!'
                  : isId
                  ? 'Yay! +15 XP! Phase 1 siap dimulai!'
                  : 'Yay! +15 XP! Phase 1 is ready!'
              }
              onPress={() => {
                setSloSpeaking(true);
                void speakEnglish('Hello, nice to meet you!', {
                  onDone: () => setSloSpeaking(false),
                });
              }}
            />
          </View>

          {trialStage === 'pick' ? (
            <MotionReveal durationMs={220} distance={8} style={styles.trialCardWrap}>
              <Text style={{ color: palette.inkMuted, fontSize: 12, fontWeight: '800', letterSpacing: 0.6 }}>
                {isId ? 'LATIHAN PERTAMA · 10 DETIK' : 'FIRST TRY · 10 SECONDS'}
              </Text>
              <Text style={{ color: palette.ink, fontSize: 20, fontWeight: '800', marginTop: 4 }}>
                {isId ? 'Apa arti ucapan Slo barusan?' : 'What did Slo just say?'}
              </Text>

              <Pressable
                onPress={() => {
                  setSloSpeaking(true);
                  void speakEnglish('Hello, nice to meet you!', {
                    onDone: () => setSloSpeaking(false),
                  });
                }}
                style={[styles.replayChip, { backgroundColor: palette.primarySoft }]}
              >
                <AudioWaveIcon size={15} color={palette.primaryInk} />
                <Text style={{ color: palette.primarySoftText, fontSize: 13, fontWeight: '700' }}>
                  Hello, nice to meet you!
                </Text>
              </Pressable>

              <View style={{ gap: 10, marginTop: 14 }}>
                {TRIAL_OPTIONS.map((opt) => {
                  const isWrong = trialWrongId === opt.id;
                  return (
                    <Pressable
                      key={opt.id}
                      onPress={() => {
                        if (opt.correct) {
                          playSuccessChime();
                          triggerHaptic('success');
                          setTrialWrongId(null);
                          setTrialStage('greet');
                        } else {
                          playSloGiggle();
                          triggerHaptic('error');
                          setTrialWrongId(opt.id);
                        }
                      }}
                      style={({ pressed }) => [
                        styles.trialOptBtn,
                        {
                          backgroundColor: isWrong ? palette.dangerSoft : palette.surface,
                          borderColor: isWrong ? palette.accentPop : palette.borderSubtle,
                          transform: [{ scale: pressed ? 0.98 : 1 }],
                        },
                        Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
                      ]}
                    >
                      <Text
                        style={{
                          color: isWrong ? palette.accentPop : palette.ink,
                          fontSize: 15,
                          fontWeight: '700',
                        }}
                      >
                        {opt.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </MotionReveal>
          ) : trialStage === 'greet' ? (
            <MotionReveal durationMs={220} distance={8} style={styles.trialCardWrap}>
              <Text style={{ color: palette.ink, fontSize: 20, fontWeight: '800', textAlign: 'center' }}>
                {isId ? 'Ketuk untuk menyapa Slo!' : 'Tap to greet Slo back!'}
              </Text>
              <Text style={{ color: palette.inkMuted, fontSize: 14, textAlign: 'center', marginTop: 4 }}>
                {isId
                  ? 'Kalimat bahasa Inggris pertamamu hari ini'
                  : 'Your very first English line today'}
              </Text>

              <Pressable
                onPress={() => {
                  playAchievementFanfare();
                  triggerHaptic('success');
                  setSloSpeaking(true);
                  void speakEnglish('Hello, Slo! Nice to meet you!', {
                    onDone: () => setSloSpeaking(false),
                  });
                  setTrialStage('done');
                }}
                style={({ pressed }) => [
                  styles.bigGreetBtn,
                  {
                    backgroundColor: palette.primary,
                    borderBottomColor: palette.primaryDeep,
                    transform: [{ scale: pressed ? 0.97 : 1 }],
                  },
                  Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
                ]}
              >
                <AudioWaveIcon size={18} color={palette.primaryText} />
                <Text style={{ color: palette.primaryText, fontSize: 17, fontWeight: '800' }}>
                  "Hello, Slo!"
                </Text>
              </Pressable>
            </MotionReveal>
          ) : (
            <MotionReveal durationMs={240} distance={8} style={styles.trialCardWrap}>
              <Text style={{ color: palette.ink, fontSize: 23, fontWeight: '800', textAlign: 'center', fontFamily: DISPLAY_FONT }}>
                {isId ? 'Keren! Kamu siap mulai.' : 'Awesome! You are ready.'}
              </Text>
              <Text style={{ color: palette.inkMuted, fontSize: 14, textAlign: 'center', marginTop: 6, lineHeight: 20 }}>
                {isId
                  ? 'Phase 1 · Pengenalan Dasar sudah terbuka dengan 16 tahap terstruktur dari nol.'
                  : 'Phase 1 · Absolute Basics is unlocked with 16 structured beginner stages.'}
              </Text>

              <View style={{ marginTop: 20, width: '100%' }}>
                <ActionButton
                  label="Enter Saylo"
                  onPress={() => void finishAndEnter(false, 15)}
                  disabled={submitting}
                  palette={palette}
                  variant="primary"
                  fontSize={16}
                />
              </View>
            </MotionReveal>
          )}
        </View>

        {trialStage !== 'done' ? (
          <View style={styles.skipRow}>
            <Pressable
              onPress={() => void finishAndEnter(false, 0)}
              disabled={submitting}
              style={Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null}
            >
              <Text style={{ color: palette.inkMuted, fontSize: 13, fontWeight: '600' }}>
                {isId ? 'Lewati langsung ke Phase 1' : 'Start at A1'}
              </Text>
            </Pressable>
          </View>
        ) : null}
      </SafeAreaView>
    );
  }

  // ===========================================================================
  // STEP 2B: QUICK 3-QUESTION PLACEMENT CHECK (1 CLEAN QUESTION AT A TIME)
  // ===========================================================================
  const currentQ = PLACEMENT_QUESTIONS[placeIdx] ?? PLACEMENT_QUESTIONS[0];
  const pickedCurrent = placeAnswers[currentQ.id];
  const isLastQ = placeIdx >= PLACEMENT_QUESTIONS.length - 1;

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: palette.canvas }]}>
      <LuminousBackdrop palette={palette} height={240} variant="subtle" />

      <View style={styles.stepHeader}>
        <Pressable
          onPress={() => (placeIdx > 0 ? setPlaceIdx((i) => i - 1) : setStep(1))}
          accessibilityRole="button"
          style={styles.backBtn}
        >
          <Text style={{ color: palette.inkMuted, fontSize: 14, fontWeight: '600' }}>
            {isId ? 'Kembali' : 'Back'}
          </Text>
        </Pressable>

        <View style={[styles.progTrack, { backgroundColor: palette.surfaceAlt }]}>
          <View
            style={[
              styles.progFill,
              {
                backgroundColor: palette.primaryBright,
                width: `${55 + ((placeIdx + 1) / PLACEMENT_QUESTIONS.length) * 45}%`,
              },
            ]}
          >
            <View style={[styles.progPinkDot, { backgroundColor: palette.accentPop }]} />
          </View>
        </View>

        <Text style={{ color: palette.inkMuted, fontSize: 12.5, fontWeight: '700' }}>
          {placeIdx + 1}/{PLACEMENT_QUESTIONS.length}
        </Text>
      </View>

      <View style={styles.trialBody}>
        <SloCompanion
          palette={palette}
          size="stage"
          mood={pickedCurrent ? 'happy' : 'curious'}
        />

        <View style={styles.trialCardWrap}>
          <Text style={{ color: palette.primaryInk, fontSize: 12, fontWeight: '800' }}>
            LEVEL CHECK · {currentQ.levelTag}
          </Text>
          <Text style={{ color: palette.ink, fontSize: 19, fontWeight: '800', marginTop: 4 }}>
            {currentQ.prompt}
          </Text>

          <View style={{ gap: 10, marginTop: 16 }}>
            {currentQ.options.map((opt) => {
              const selected = pickedCurrent === opt;
              return (
                <Pressable
                  key={opt}
                  onPress={() => {
                    playTapPop();
                    setPlaceAnswers((prev) => ({ ...prev, [currentQ.id]: opt }));
                  }}
                  style={[
                    styles.trialOptBtn,
                    {
                      backgroundColor: selected ? palette.primarySoft : palette.surface,
                      borderColor: selected ? palette.primaryBright : palette.borderSubtle,
                    },
                    Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
                  ]}
                >
                  <Text
                    style={{
                      color: selected ? palette.primarySoftText : palette.ink,
                      fontSize: 15,
                      fontWeight: selected ? '800' : '600',
                    }}
                  >
                    {opt}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      </View>

      <View style={[styles.footer, { backgroundColor: palette.canvas }]}>
        <ActionButton
          label={isLastQ ? 'Enter Saylo' : 'Continue'}
          onPress={() => {
            if (!isLastQ) {
              playTapPop();
              setPlaceIdx((i) => i + 1);
            } else {
              void finishAndEnter(true, 15);
            }
          }}
          disabled={!pickedCurrent || submitting}
          palette={palette}
          variant="primary"
          fontSize={15.5}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  flex: { flex: 1 },
  welcomeWrap: {
    flex: 1,
    justifyContent: 'space-between',
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 14,
  },
  circleBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  welcomeCenter: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
    gap: 14,
  },
  welcomePillsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8,
    maxWidth: 340,
  },
  welcomeWordPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: 999,
    borderWidth: 1,
  },
  welcomeSheet: {
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    borderTopWidth: 1,
    paddingHorizontal: 22,
    paddingTop: 22,
    paddingBottom: 24,
  },
  stepHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 8,
  },
  backBtn: {
    minHeight: 36,
    justifyContent: 'center',
  },
  progTrack: {
    flex: 1,
    height: 6,
    borderRadius: 3,
    overflow: 'hidden',
  },
  progFill: {
    height: '100%',
    borderRadius: 3,
    position: 'relative',
  },
  progPinkDot: {
    position: 'absolute',
    right: 0,
    top: 0,
    bottom: 0,
    width: 8,
    borderRadius: 4,
  },
  setupScroll: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 24,
    gap: 18,
  },
  sloSetupHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  sloInlineBubble: {
    flex: 1,
    borderRadius: 18,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 11,
  },
  fieldGroup: {
    gap: 7,
  },
  fieldLabel: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  nameInput: {
    minHeight: 48,
    borderRadius: RADII.input,
    borderWidth: 1.25,
    paddingHorizontal: 14,
    fontSize: 15,
    fontWeight: '600',
  },
  twoColRow: {
    flexDirection: 'row',
    gap: 8,
  },
  pillChoice: {
    flex: 1,
    minHeight: 46,
    borderRadius: 14,
    borderWidth: 1.25,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 10,
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  goalChip: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 14,
    borderWidth: 1.25,
  },
  trackCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 16,
    borderWidth: 1.5,
    paddingHorizontal: 15,
    paddingVertical: 13,
  },
  footer: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 18,
  },
  trialBody: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 22,
    gap: 16,
  },
  trialCardWrap: {
    width: '100%',
    alignItems: 'stretch',
  },
  replayChip: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: 999,
    marginTop: 10,
  },
  trialOptBtn: {
    minHeight: 52,
    borderRadius: 16,
    borderWidth: 1.5,
    borderBottomWidth: 3,
    paddingHorizontal: 16,
    justifyContent: 'center',
  },
  bigGreetBtn: {
    marginTop: 20,
    minHeight: 58,
    borderRadius: 20,
    borderBottomWidth: 4,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  skipRow: {
    alignItems: 'center',
    paddingBottom: 20,
  },
});
