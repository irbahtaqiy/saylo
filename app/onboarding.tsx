import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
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
import { ActionButton } from '../src/components/ui/Primitives';
import {
  AudioWaveIcon,
  CheckMarkIcon,
  ThemeToggleIcon,
} from '../src/components/ui/SayloIcons';
import { SparkBurst } from '../src/components/ui/SparkBurst';
import { PLACEMENT_QUESTIONS } from '../src/data/curriculum';
import {
  recommendFontScaleForAge,
  resolveCefrFromPlacement,
} from '../src/engine/personalizer';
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
import type {
  AgeGroup,
  FontScale,
  LearningGoal,
  NativeLanguage,
} from '../src/types/saylo';

const DISPLAY_FONT =
  Platform.OS === 'web'
    ? "'Bricolage Grotesque', 'Plus Jakarta Sans', sans-serif"
    : undefined;

const TOTAL_SLIDES = 8; // Slides 1..8 after Welcome (0)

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

const LANG_OPTIONS: { id: NativeLanguage; label: string; sub: string }[] = [
  { id: 'id', label: 'Bahasa Indonesia', sub: 'Penjelasan & arti dalam Bahasa Indonesia' },
  { id: 'global', label: 'English / Global', sub: 'Full international English guidance' },
  { id: 'ja', label: 'Japanese', sub: 'Japanese-to-English tips' },
  { id: 'es', label: 'Spanish', sub: 'Spanish-to-English tips' },
  { id: 'vi', label: 'Vietnamese', sub: 'Vietnamese-to-English tips' },
  { id: 'pt', label: 'Portuguese', sub: 'Portuguese-to-English tips' },
];

const AGE_OPTIONS: { id: AgeGroup; labelId: string; labelEn: string; subId: string; subEn: string }[] = [
  { id: 'under_18', labelId: 'Di bawah 18 tahun', labelEn: 'Under 18', subId: 'Santai, interaktif & cocok untuk sekolah', subEn: 'Playful pace for school & media' },
  { id: '18_35', labelId: '18 – 35 tahun', labelEn: '18 – 35', subId: 'Seimbang untuk ngobrol, kampus & karier', subEn: 'Balanced for work, travel & daily chat' },
  { id: '36_55', labelId: '36 – 55 tahun', labelEn: '36 – 55', subId: 'Praktis, langsung kepakai, tanpa ribet', subEn: 'Practical English with zero noise' },
  { id: '55_plus', labelId: '55+ tahun', labelEn: '55+', subId: 'Ritme tenang dengan ukuran teks lebih besar', subEn: 'Calm rhythm with larger, clear text' },
];

const GOAL_OPTIONS: {
  id: LearningGoal;
  labelId: string;
  labelEn: string;
  subId: string;
  subEn: string;
  sloReactId: string;
  sloReactEn: string;
}[] = [
  {
    id: 'everyday',
    labelId: 'Ngobrol Sehari-hari',
    labelEn: 'Everyday Conversation',
    subId: 'Kafe, teman baru & obrolan santai',
    subEn: 'Cafes, friends & natural chat',
    sloReactId: 'Seru! Kita bakal sering latihan ngobrol santai kayak teman!',
    sloReactEn: 'Awesome! We will practice casual chats like real friends!',
  },
  {
    id: 'travel',
    labelId: 'Travel & Luar Negeri',
    labelEn: 'Travel & Exploring',
    subId: 'Bandara, hotel, pesan makan & arah jalan',
    subEn: 'Airports, hotels, dining & directions',
    sloReactId: 'Asyik! Siap jalan-jalan tanpa bingung di bandara & kafe!',
    sloReactEn: 'Fun! You will breeze through airports, hotels & cafes!',
  },
  {
    id: 'career',
    labelId: 'Kerja & Karier Global',
    labelEn: 'Work & Global Career',
    subId: 'Interview, meeting & presentasi percaya diri',
    subEn: 'Interviews, meetings & presentations',
    sloReactId: 'Mantap! Kita latih bahasa Inggris profesional yang natural!',
    sloReactEn: 'Nice! We will sharpen your confident workplace English!',
  },
  {
    id: 'school',
    labelId: 'Sekolah & Ujian',
    labelEn: 'School & Exams',
    subId: 'Fondasi grammar kuat & nilai makin naik',
    subEn: 'Solid grammar foundations & clarity',
    sloReactId: 'Siap! Grammar bakal dijelaskan simpel biar langsung paham!',
    sloReactEn: 'Got it! Clear grammar patterns without boring lectures!',
  },
  {
    id: 'media',
    labelId: 'Film, Musik & Game',
    labelEn: 'Movies, Music & Gaming',
    subId: 'Paham ucapan native tanpa selalu baca subtitle',
    subEn: 'Understand natives without subtitles',
    sloReactId: 'Keren! Kita pelajari ekspresi & phrasal verb yang sering dipakai native!',
    sloReactEn: 'Cool! We will unpack real idioms & fast spoken English!',
  },
];

type StruggleId = 'zero' | 'shy' | 'grammar' | 'vocab' | 'listening';

const STRUGGLE_OPTIONS: {
  id: StruggleId;
  labelId: string;
  labelEn: string;
  fixId: string;
  fixEn: string;
}[] = [
  {
    id: 'zero',
    labelId: 'Baru mulai dari nol banget',
    labelEn: 'Starting from complete zero',
    fixId: 'Phase 1 dirancang khusus dari "Hello", angka, & kata paling basic!',
    fixEn: 'Phase 1 starts right from "Hello", numbers, and survival words!',
  },
  {
    id: 'shy',
    labelId: 'Malu atau grogi pas mau ngomong',
    labelEn: 'Shy or nervous when speaking',
    fixId: 'Ngobrol bebas bareng Slo dulu tanpa takut dihakimi!',
    fixEn: 'Practice out loud with Slo in a totally judgment-free space!',
  },
  {
    id: 'grammar',
    labelId: 'Bingung grammar & susun kalimat',
    labelEn: 'Confused by grammar & word order',
    fixId: 'Tiap latihan kasih pola singkat & koreksi langsung dalam 1 kalimat!',
    fixEn: 'Every stage teaches one clear pattern with instant inline polish!',
  },
  {
    id: 'vocab',
    labelId: 'Sering lupa kosakata baru',
    labelEn: 'Forgetting new vocabulary quickly',
    fixId: 'Flashcard audio + sistem FSRS otomatis mengulang sebelum kamu lupa!',
    fixEn: 'Tap-to-hear cards + FSRS review lock words into long-term memory!',
  },
  {
    id: 'listening',
    labelId: 'Susah nangkep bule ngomong cepat',
    labelEn: 'Hard to catch fast native speakers',
    fixId: 'Ada tombol 0.7x lambat & latihan dengar bertahap di setiap tahap!',
    fixEn: 'Every line has 0.7x slow audio plus progressive listening clips!',
  },
];

const RHYTHM_OPTIONS: {
  mins: 5 | 10 | 20;
  labelId: string;
  labelEn: string;
  etaId: string;
  etaEn: string;
}[] = [
  {
    mins: 5,
    labelId: '5 menit / hari · Santai',
    labelEn: '5 min / day · Relaxed',
    etaId: 'Phase 1 tuntas dalam ±3 minggu tanpa beban',
    etaEn: 'Finish Phase 1 in ~3 weeks with zero pressure',
  },
  {
    mins: 10,
    labelId: '10 menit / hari · Rutin',
    labelEn: '10 min / day · Steady',
    etaId: 'Phase 1 tuntas dalam ±12 hari · paling seimbang',
    etaEn: 'Finish Phase 1 in ~12 days · most popular pace',
  },
  {
    mins: 20,
    labelId: '20 menit / hari · Ngebut',
    labelEn: '20 min / day · Fast Track',
    etaId: 'Phase 1 tuntas dalam ±1 minggu · progres cepat!',
    etaEn: 'Finish Phase 1 in ~1 week · rapid momentum!',
  },
];

const TRIAL_OPTIONS = [
  { id: 'opt-hello', labelId: 'Halo, senang berkenalan!', labelEn: 'Hello, nice to meet you!', correct: true },
  { id: 'opt-sleep', labelId: 'Selamat tidur!', labelEn: 'Good night!', correct: false },
  { id: 'opt-water', labelId: 'Aku mau air putih.', labelEn: 'I want some water.', correct: false },
];

export default function OnboardingScreen() {
  const router = useRouter();
  const profile = useSayloStore((s) => s.profile);
  const completeOnboarding = useSayloStore((s) => s.completeOnboarding);
  const logPracticeActivity = useSayloStore((s) => s.logPracticeActivity);
  const updateProfile = useSayloStore((s) => s.updateProfile);

  const palette = getPalette(profile.themeMode);

  // Slides: 0 Welcome | 1 Name | 2 Language | 3 Age | 4 Goals | 5 Struggle | 6 Daily Rhythm | 7 Starting Track | 8 Interactive Trial & Blueprint
  const [step, setStep] = useState<number>(0);
  const [displayName, setDisplayName] = useState(
    profile.displayName === 'Learner' ? '' : profile.displayName
  );
  const [nativeLanguage, setNativeLanguage] = useState<NativeLanguage>(
    profile.onboardingCompleted ? profile.nativeLanguage : 'id'
  );
  const [ageGroup, setAgeGroup] = useState<AgeGroup>(profile.ageGroup);
  const [fontScale, setFontScale] = useState<FontScale>(profile.fontScale);
  const [goals, setGoals] = useState<LearningGoal[]>(
    profile.goals.length > 0 ? profile.goals : ['everyday']
  );
  const [struggle, setStruggle] = useState<StruggleId>('zero');
  const [dailyMinutes, setDailyMinutes] = useState<5 | 10 | 20>(profile.dailyMinutes);
  const [startTrack, setStartTrack] = useState<'zero' | 'placement'>('zero');
  const [submitting, setSubmitting] = useState(false);

  // Live animated mascot & slide transition choreography
  const [welcomeWordIdx, setWelcomeWordIdx] = useState<number | null>(null);
  const [sloMood, setSloMood] = useState<SloMood>('happy');
  const [sloSpeaking, setSloSpeaking] = useState(false);
  const [sparkTick, setSparkTick] = useState(0);

  // Slide 8 interactive trial / placement state
  const [trialStage, setTrialStage] = useState<'pick' | 'greet' | 'blueprint'>('pick');
  const [trialWrongId, setTrialWrongId] = useState<string | null>(null);
  const [placeIdx, setPlaceIdx] = useState(0);
  const [placeAnswers, setPlaceAnswers] = useState<Record<string, string>>({});

  // Smooth spring entrance animations triggered on EVERY slide transition!
  const slideFade = useRef(new Animated.Value(1)).current;
  const slideShift = useRef(new Animated.Value(0)).current;
  const mascotBounce = useRef(new Animated.Value(1)).current;

  const isId = nativeLanguage === 'id';

  useEffect(() => {
    slideFade.setValue(0.05);
    slideShift.setValue(20);
    mascotBounce.setValue(0.84);

    Animated.parallel([
      Animated.timing(slideFade, {
        toValue: 1,
        duration: 280,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.spring(slideShift, {
        toValue: 0,
        speed: 18,
        bounciness: 6,
        useNativeDriver: true,
      }),
      Animated.spring(mascotBounce, {
        toValue: 1,
        speed: 14,
        bounciness: 11,
        useNativeDriver: true,
      }),
    ]).start();
  }, [step, trialStage, placeIdx, slideFade, slideShift, mascotBounce]);

  const pulseMascot = (nextMood: SloMood) => {
    setSloMood(nextMood);
    mascotBounce.setValue(0.9);
    Animated.spring(mascotBounce, {
      toValue: 1,
      speed: 22,
      bounciness: 12,
      useNativeDriver: true,
    }).start();
  };

  const handleTapWelcomeWord = (idx: number) => {
    const item = WELCOME_TAPS[idx];
    playTapPop();
    triggerHaptic('light');
    setWelcomeWordIdx(idx);
    pulseMascot(item.mood);
    setSloSpeaking(true);
    void speakEnglish(item.word, {
      onDone: () => setSloSpeaking(false),
    });
  };

  const toggleGoal = (g: LearningGoal) => {
    playTapPop();
    triggerHaptic('light');
    setGoals((prev) => {
      if (prev.includes(g)) {
        return prev.length > 1 ? prev.filter((x) => x !== g) : prev;
      }
      return [...prev, g];
    });
    pulseMascot('celebrate');
  };

  const goToStep = (next: number) => {
    playTapPop();
    triggerHaptic('light');
    const slideMoods: Record<number, SloMood> = {
      0: 'happy',
      1: 'curious',
      2: 'happy',
      3: 'calm',
      4: 'celebrate',
      5: 'encourage',
      6: 'happy',
      7: 'curious',
      8: 'happy',
    };
    setSloMood(slideMoods[next] ?? 'happy');
    setStep(next);
    if (next === 8 && startTrack === 'zero') {
      setTrialStage('pick');
      setTrialWrongId(null);
      setSloSpeaking(true);
      void speakEnglish('Hello, nice to meet you!', {
        onDone: () => setSloSpeaking(false),
      });
    } else if (next === 8 && startTrack === 'placement') {
      setPlaceIdx(0);
    }
  };

  const finishAndEnter = async (usePlacement: boolean, bonusXp = 15) => {
    if (submitting) return;
    setSubmitting(true);
    const correctCount = usePlacement
      ? PLACEMENT_QUESTIONS.filter((q) => placeAnswers[q.id] === q.correctAnswer).length
      : 0;
    const cefrLevel = usePlacement ? resolveCefrFromPlacement(correctCount) : 'A1';

    await completeOnboarding({
      displayName: displayName.trim() || (isId ? 'Teman' : 'Friend'),
      nativeLanguage,
      ageGroup,
      goals,
      dailyMinutes,
      fontScale,
      cefrLevel,
    });

    if (bonusXp > 0) {
      await logPracticeActivity({ minutes: 1, xp: bonusXp, reviewsDelta: 1 });
    }
    router.replace('/(tabs)');
  };

  // ===========================================================================
  // SLIDE 0: WOW INTERACTIVE WELCOME STAGE
  // ===========================================================================
  if (step === 0) {
    const activeTap = welcomeWordIdx !== null ? WELCOME_TAPS[welcomeWordIdx] : null;
    const bubbleText = activeTap
      ? `"${activeTap.word}" = ${activeTap.meaningId}`
      : 'Hai! Ketuk kata di bawah buat dengar suaraku!';

    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: palette.canvas }]}>
        <LuminousBackdrop palette={palette} variant="hero" fullScreen />

        <View style={styles.welcomeWrap}>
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

          <Animated.View
            style={[
              styles.welcomeCenter,
              { opacity: slideFade, transform: [{ translateY: slideShift }] },
            ]}
          >
            <Animated.View style={{ transform: [{ scale: mascotBounce }] }}>
              <SloCompanion
                cards={[]}
                palette={palette}
                size="hero"
                mood={sloMood}
                isSpeaking={sloSpeaking}
                speechBubble={bubbleText}
                onPress={() =>
                  handleTapWelcomeWord(
                    welcomeWordIdx === null ? 0 : (welcomeWordIdx + 1) % WELCOME_TAPS.length
                  )
                }
              />
            </Animated.View>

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
          </Animated.View>

          <View
            style={[
              styles.welcomeSheet,
              { backgroundColor: palette.surface, borderTopColor: palette.borderSubtle },
            ]}
          >
            <Text
              style={{
                color: palette.ink,
                fontSize: 30,
                fontWeight: '800',
                letterSpacing: -0.9,
                lineHeight: 35,
                fontFamily: DISPLAY_FONT,
              }}
            >
              Speak English{' '}
              <Text style={{ color: palette.primaryInk }}>naturally</Text>
              <Text style={{ color: palette.accentPop }}>.</Text>
            </Text>

            <Text style={{ color: palette.inkMuted, fontSize: 14, lineHeight: 20, marginTop: 8 }}>
              Belajar terarah dari nol sampai mahir bareng Slo. Offline & gratis selamanya.
            </Text>

            <View style={{ marginTop: 18 }}>
              <ActionButton
                label="Get started"
                onPress={() => goToStep(1)}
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
  // SHARED CHOREOGRAPHED HEADER FOR SLIDES 1..8
  // ===========================================================================
  const progressPct = Math.min(100, Math.round((step / TOTAL_SLIDES) * 100));
  const cleanName = displayName.trim();
  const activeGoalMeta = GOAL_OPTIONS.find((g) => g.id === goals[goals.length - 1]) ?? GOAL_OPTIONS[0];
  const activeStruggleMeta = STRUGGLE_OPTIONS.find((s) => s.id === struggle) ?? STRUGGLE_OPTIONS[0];
  const activeRhythmMeta = RHYTHM_OPTIONS.find((r) => r.mins === dailyMinutes) ?? RHYTHM_OPTIONS[1];

  const getSlideSpeech = (): string => {
    if (step === 1) {
      return cleanName
        ? isId
          ? `Halo ${cleanName}! Nama yang keren! Siap kenalan lebih jauh?`
          : `Hi ${cleanName}! Great name! Ready to personalize your path?`
        : isId
        ? 'Hai! Aku Slo, teman belajarmu. Panggil kamu siapa?'
        : "Hi! I'm Slo, your study buddy. What should I call you?";
    }
    if (step === 2) {
      return isId
        ? 'Biar gampang paham, mau aku bantu pakai bahasa apa?'
        : 'Which language should I use for quick explanations?';
    }
    if (step === 3) {
      return isId
        ? 'Biar ukuran teks & gaya belajarku pas buat kamu!'
        : 'So I can match your reading size and tone comfortably!';
    }
    if (step === 4) {
      return isId ? activeGoalMeta.sloReactId : activeGoalMeta.sloReactEn;
    }
    if (step === 5) {
      return isId ? activeStruggleMeta.fixId : activeStruggleMeta.fixEn;
    }
    if (step === 6) {
      return isId ? activeRhythmMeta.etaId : activeRhythmMeta.etaEn;
    }
    if (step === 7) {
      return startTrack === 'zero'
        ? isId
          ? 'Mantap! Kita mulai pelan dari Phase 1: Hello, angka & kata dasar.'
          : 'Great choice! Phase 1 starts right from Hello, numbers & basics.'
        : isId
        ? 'Oke! Jawab 3 soal cepat biar aku langsung buka level yang pas.'
        : 'Got it! Answer 3 quick questions so I unlock the right phase.';
    }
    if (startTrack === 'zero') {
      if (trialStage === 'pick') {
        return trialWrongId
          ? isId
            ? 'Hehe hampir! Coba dengar suaraku sekali lagi ya!'
            : 'Hehe almost! Tap to listen one more time!'
          : 'Hello, nice to meet you!';
      }
      if (trialStage === 'greet') {
        return isId
          ? 'Keren banget! Sekarang giliranmu sapa aku balik!'
          : 'Spot on! Now greet me back!';
      }
      return isId
        ? `Yey${cleanName ? `, ${cleanName}` : ''}! Jalur pribadimu siap dibuka!`
        : `Yay${cleanName ? `, ${cleanName}` : ''}! Your custom path is ready!`;
    }
    return isId
      ? 'Tenang, pilih saja jawaban yang menurutmu paling natural!'
      : 'Take it easy, just pick whichever sounds most natural!';
  };

  const handleBack = () => {
    playTapPop();
    if (step === 8 && startTrack === 'placement' && placeIdx > 0) {
      setPlaceIdx((i) => i - 1);
      return;
    }
    if (step === 8 && startTrack === 'zero' && trialStage === 'greet') {
      setTrialStage('pick');
      return;
    }
    setStep((s) => Math.max(0, s - 1));
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: palette.canvas }]}>
      <LuminousBackdrop palette={palette} variant="ambient" fullScreen />

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {/* Top Progress Header */}
        <View style={styles.stepHeader}>
          <Pressable
            onPress={handleBack}
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.backBtn,
              { opacity: pressed ? 0.65 : 1 },
              Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
            ]}
          >
            <Text style={{ color: palette.inkMuted, fontSize: 13.5, fontWeight: '700' }}>
              {isId ? 'Kembali' : 'Back'}
            </Text>
          </Pressable>

          <View style={[styles.progTrack, { backgroundColor: palette.surface }]}>
            <View
              style={[
                styles.progFill,
                { backgroundColor: palette.primaryBright, width: `${progressPct}%` },
              ]}
            >
              <View style={[styles.progPinkDot, { backgroundColor: palette.accentPop }]} />
            </View>
          </View>

          <Text
            style={{
              color: palette.inkMuted,
              fontSize: 12,
              fontWeight: '800',
              fontVariant: ['tabular-nums'],
            }}
          >
            {step}/{TOTAL_SLIDES}
          </Text>
        </View>

        <ScrollView
          style={styles.flex}
          contentContainerStyle={styles.slideScroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* ANIMATED LIVING MASCOT STAGE ON EVERY SINGLE SLIDE */}
          <Animated.View
            style={[
              styles.mascotStageWrap,
              { transform: [{ scale: mascotBounce }] },
            ]}
          >
            <SparkBurst active={sparkTick > 0 && (step === 8 && trialStage === 'blueprint')} />
            <SloCompanion
              palette={palette}
              size={step === 8 ? 'medium' : 'stage'}
              mood={
                step === 8 && startTrack === 'zero' && trialStage === 'blueprint'
                  ? 'celebrate'
                  : step === 8 && trialWrongId
                  ? 'laugh'
                  : sloMood
              }
              isSpeaking={sloSpeaking}
              speechBubble={getSlideSpeech()}
              onPress={() => {
                pulseMascot('celebrate');
                if (step === 8 && startTrack === 'zero') {
                  setSloSpeaking(true);
                  void speakEnglish('Hello, nice to meet you!', {
                    onDone: () => setSloSpeaking(false),
                  });
                }
              }}
            />
          </Animated.View>

          {/* ANIMATED SLIDE CONTENT */}
          <Animated.View
            style={[
              styles.slideCardWrap,
              { opacity: slideFade, transform: [{ translateY: slideShift }] },
            ]}
          >
            {/* SLIDE 1: NAME */}
            {step === 1 ? (
              <View style={styles.slideBody}>
                <Text style={[styles.slideTitle, { color: palette.ink }]}>
                  {isId ? 'Kenalan dulu yuk' : "Let's get acquainted"}
                </Text>
                <Text style={[styles.slideSub, { color: palette.inkMuted }]}>
                  {isId
                    ? 'Slo akan memanggil namamu di setiap sesi latihan dan obrolan.'
                    : 'Slo will greet and coach you personally by name.'}
                </Text>
                <TextInput
                  value={displayName}
                  onChangeText={(txt) => {
                    setDisplayName(txt);
                    if (txt.trim().length === 1) pulseMascot('celebrate');
                  }}
                  placeholder={isId ? 'Ketik nama panggilanmu...' : 'Type your first name...'}
                  placeholderTextColor={palette.inkMuted}
                  style={[
                    styles.bigInput,
                    {
                      backgroundColor: palette.surface,
                      borderColor: cleanName ? palette.primaryBright : palette.borderSubtle,
                      color: palette.ink,
                    },
                  ]}
                />
              </View>
            ) : null}

            {/* SLIDE 2: GUIDE LANGUAGE */}
            {step === 2 ? (
              <View style={styles.slideBody}>
                <Text style={[styles.slideTitle, { color: palette.ink }]}>
                  {isId ? 'Pilih bahasa penuntun' : 'Choose your guide language'}
                </Text>
                <View style={styles.listGap}>
                  {LANG_OPTIONS.map((opt) => {
                    const selected = nativeLanguage === opt.id;
                    return (
                      <Pressable
                        key={opt.id}
                        onPress={() => {
                          playTapPop();
                          setNativeLanguage(opt.id);
                          pulseMascot('celebrate');
                        }}
                        style={[
                          styles.optionCard,
                          {
                            backgroundColor: selected ? palette.primarySoft : palette.surface,
                            borderColor: selected ? palette.primaryBright : palette.borderSubtle,
                          },
                          Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
                        ]}
                      >
                        <View style={{ flex: 1 }}>
                          <Text style={{ color: palette.ink, fontSize: 15, fontWeight: '800' }}>
                            {opt.label}
                          </Text>
                          <Text style={{ color: palette.inkMuted, fontSize: 12.5, marginTop: 1 }}>
                            {opt.sub}
                          </Text>
                        </View>
                        {selected ? <CheckMarkIcon size={17} color={palette.primaryInk} /> : null}
                      </Pressable>
                    );
                  })}
                </View>
              </View>
            ) : null}

            {/* SLIDE 3: AGE & READING COMFORT */}
            {step === 3 ? (
              <View style={styles.slideBody}>
                <Text style={[styles.slideTitle, { color: palette.ink }]}>
                  {isId ? 'Berapa rentang usiamu?' : 'What is your age group?'}
                </Text>
                <Text style={[styles.slideSub, { color: palette.inkMuted }]}>
                  {isId
                    ? 'Untuk menyesuaikan ukuran huruf dan gaya penyampaian materi.'
                    : 'Helps Saylo tune text comfort and examples for you.'}
                </Text>
                <View style={styles.listGap}>
                  {AGE_OPTIONS.map((opt) => {
                    const selected = ageGroup === opt.id;
                    return (
                      <Pressable
                        key={opt.id}
                        onPress={() => {
                          playTapPop();
                          setAgeGroup(opt.id);
                          setFontScale(recommendFontScaleForAge(opt.id));
                          pulseMascot('happy');
                        }}
                        style={[
                          styles.optionCard,
                          {
                            backgroundColor: selected ? palette.primarySoft : palette.surface,
                            borderColor: selected ? palette.primaryBright : palette.borderSubtle,
                          },
                          Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
                        ]}
                      >
                        <View style={{ flex: 1 }}>
                          <Text style={{ color: palette.ink, fontSize: 15, fontWeight: '800' }}>
                            {isId ? opt.labelId : opt.labelEn}
                          </Text>
                          <Text style={{ color: palette.inkMuted, fontSize: 12.5, marginTop: 1 }}>
                            {isId ? opt.subId : opt.subEn}
                          </Text>
                        </View>
                        {selected ? <CheckMarkIcon size={17} color={palette.primaryInk} /> : null}
                      </Pressable>
                    );
                  })}
                </View>
              </View>
            ) : null}

            {/* SLIDE 4: GOALS (MULTI-SELECT) */}
            {step === 4 ? (
              <View style={styles.slideBody}>
                <Text style={[styles.slideTitle, { color: palette.ink }]}>
                  {isId ? 'Apa tujuan utamamu?' : 'What are your main goals?'}
                </Text>
                <Text style={[styles.slideSub, { color: palette.inkMuted }]}>
                  {isId ? 'Boleh pilih lebih dari satu!' : 'Pick one or more!'}
                </Text>
                <View style={styles.listGap}>
                  {GOAL_OPTIONS.map((opt) => {
                    const selected = goals.includes(opt.id);
                    return (
                      <Pressable
                        key={opt.id}
                        onPress={() => toggleGoal(opt.id)}
                        style={[
                          styles.optionCard,
                          {
                            backgroundColor: selected ? palette.primarySoft : palette.surface,
                            borderColor: selected ? palette.primaryBright : palette.borderSubtle,
                          },
                          Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
                        ]}
                      >
                        <View style={{ flex: 1 }}>
                          <Text style={{ color: palette.ink, fontSize: 15, fontWeight: '800' }}>
                            {isId ? opt.labelId : opt.labelEn}
                          </Text>
                          <Text style={{ color: palette.inkMuted, fontSize: 12.5, marginTop: 1 }}>
                            {isId ? opt.subId : opt.subEn}
                          </Text>
                        </View>
                        {selected ? <CheckMarkIcon size={17} color={palette.primaryInk} /> : null}
                      </Pressable>
                    );
                  })}
                </View>
              </View>
            ) : null}

            {/* SLIDE 5: BIGGEST STRUGGLE */}
            {step === 5 ? (
              <View style={styles.slideBody}>
                <Text style={[styles.slideTitle, { color: palette.ink }]}>
                  {isId ? 'Apa tantangan terbesarmu?' : 'What feels hardest right now?'}
                </Text>
                <Text style={[styles.slideSub, { color: palette.inkMuted }]}>
                  {isId
                    ? 'Biar Saylo fokus bantu bagian yang paling bikin kamu stuck.'
                    : 'So Saylo prioritizes the exact skill that unlocks your confidence.'}
                </Text>
                <View style={styles.listGap}>
                  {STRUGGLE_OPTIONS.map((opt) => {
                    const selected = struggle === opt.id;
                    return (
                      <Pressable
                        key={opt.id}
                        onPress={() => {
                          playTapPop();
                          setStruggle(opt.id);
                          pulseMascot('encourage');
                        }}
                        style={[
                          styles.optionCard,
                          {
                            backgroundColor: selected ? palette.primarySoft : palette.surface,
                            borderColor: selected ? palette.primaryBright : palette.borderSubtle,
                          },
                          Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
                        ]}
                      >
                        <Text style={{ color: palette.ink, fontSize: 14.5, fontWeight: '700', flex: 1 }}>
                          {isId ? opt.labelId : opt.labelEn}
                        </Text>
                        {selected ? <CheckMarkIcon size={17} color={palette.primaryInk} /> : null}
                      </Pressable>
                    );
                  })}
                </View>
              </View>
            ) : null}

            {/* SLIDE 6: DAILY RHYTHM */}
            {step === 6 ? (
              <View style={styles.slideBody}>
                <Text style={[styles.slideTitle, { color: palette.ink }]}>
                  {isId ? 'Target belajar harianmu?' : 'Pick your daily rhythm'}
                </Text>
                <Text style={[styles.slideSub, { color: palette.inkMuted }]}>
                  {isId
                    ? 'Konsisten sebentar tiap hari jauh lebih efektif dari belajar lama sekali sebulan.'
                    : 'Short daily sessions build lasting fluency much faster.'}
                </Text>
                <View style={styles.listGap}>
                  {RHYTHM_OPTIONS.map((opt) => {
                    const selected = dailyMinutes === opt.mins;
                    return (
                      <Pressable
                        key={opt.mins}
                        onPress={() => {
                          playTapPop();
                          setDailyMinutes(opt.mins);
                          pulseMascot('celebrate');
                        }}
                        style={[
                          styles.optionCard,
                          {
                            backgroundColor: selected ? palette.primarySoft : palette.surface,
                            borderColor: selected ? palette.primaryBright : palette.borderSubtle,
                          },
                          Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
                        ]}
                      >
                        <View style={{ flex: 1 }}>
                          <Text style={{ color: palette.ink, fontSize: 15.5, fontWeight: '800' }}>
                            {isId ? opt.labelId : opt.labelEn}
                          </Text>
                          <Text style={{ color: palette.inkMuted, fontSize: 12.5, marginTop: 2 }}>
                            {isId ? opt.etaId : opt.etaEn}
                          </Text>
                        </View>
                        {selected ? <CheckMarkIcon size={17} color={palette.primaryInk} /> : null}
                      </Pressable>
                    );
                  })}
                </View>
              </View>
            ) : null}

            {/* SLIDE 7: STARTING LEVEL CHOICE */}
            {step === 7 ? (
              <View style={styles.slideBody}>
                <Text style={[styles.slideTitle, { color: palette.ink }]}>
                  {isId ? 'Mau mulai dari level mana?' : 'Where should we begin?'}
                </Text>
                <View style={styles.listGap}>
                  <Pressable
                    onPress={() => {
                      playTapPop();
                      setStartTrack('zero');
                      pulseMascot('celebrate');
                    }}
                    style={[
                      styles.optionCard,
                      {
                        backgroundColor: startTrack === 'zero' ? palette.primarySoft : palette.surface,
                        borderColor: startTrack === 'zero' ? palette.primaryBright : palette.borderSubtle,
                        paddingVertical: 16,
                      },
                      Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
                    ]}
                  >
                    <View style={{ flex: 1 }}>
                      <Text style={{ color: palette.primaryInk, fontSize: 11, fontWeight: '800', letterSpacing: 0.6 }}>
                        PHASE 1 · PRE-A1
                      </Text>
                      <Text style={{ color: palette.ink, fontSize: 16, fontWeight: '800', marginTop: 2 }}>
                        {isId ? 'Mulai dari Nol (Pengenalan Dasar)' : 'Start from Zero (Absolute Basics)'}
                      </Text>
                      <Text style={{ color: palette.inkMuted, fontSize: 12.5, marginTop: 3 }}>
                        {isId
                          ? 'Hello, angka, kata harian, & kalimat pertama'
                          : 'Hello, numbers, daily words & first phrases'}
                      </Text>
                    </View>
                    {startTrack === 'zero' ? <CheckMarkIcon size={18} color={palette.primaryInk} /> : null}
                  </Pressable>

                  <Pressable
                    onPress={() => {
                      playTapPop();
                      setStartTrack('placement');
                      pulseMascot('curious');
                    }}
                    style={[
                      styles.optionCard,
                      {
                        backgroundColor: startTrack === 'placement' ? palette.primarySoft : palette.surface,
                        borderColor: startTrack === 'placement' ? palette.primaryBright : palette.borderSubtle,
                        paddingVertical: 16,
                      },
                      Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
                    ]}
                  >
                    <View style={{ flex: 1 }}>
                      <Text style={{ color: palette.accentPop, fontSize: 11, fontWeight: '800', letterSpacing: 0.6 }}>
                        QUICK CHECK · 3 SOAL
                      </Text>
                      <Text style={{ color: palette.ink, fontSize: 16, fontWeight: '800', marginTop: 2 }}>
                        {isId ? 'Sudah bisa dikit (Tes Level Cepat)' : 'I know some English (Quick Check)'}
                      </Text>
                      <Text style={{ color: palette.inkMuted, fontSize: 12.5, marginTop: 3 }}>
                        {isId
                          ? 'Langsung kalibrasi dan buka Phase A2 atau B1'
                          : 'Unlock Phase A2 or B1 based on 3 quick questions'}
                      </Text>
                    </View>
                    {startTrack === 'placement' ? <CheckMarkIcon size={18} color={palette.primaryInk} /> : null}
                  </Pressable>
                </View>
              </View>
            ) : null}

            {/* SLIDE 8A: ZERO-BEGINNER 10-SECOND TRIAL + PERSONALIZED BLUEPRINT */}
            {step === 8 && startTrack === 'zero' ? (
              trialStage === 'pick' ? (
                <View style={styles.slideBody}>
                  <Text style={{ color: palette.primaryInk, fontSize: 11.5, fontWeight: '800', letterSpacing: 0.6 }}>
                    {isId ? 'COBA 10 DETIK BARENG SLO' : '10-SECOND TRY WITH SLO'}
                  </Text>
                  <Text style={[styles.slideTitle, { color: palette.ink }]}>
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
                    <Text style={{ color: palette.primarySoftText, fontSize: 13.5, fontWeight: '700' }}>
                      Hello, nice to meet you!
                    </Text>
                  </Pressable>

                  <View style={[styles.listGap, { marginTop: 8 }]}>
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
                              pulseMascot('celebrate');
                              setTrialStage('greet');
                            } else {
                              playSloGiggle();
                              triggerHaptic('error');
                              setTrialWrongId(opt.id);
                              pulseMascot('laugh');
                            }
                          }}
                          style={[
                            styles.optionCard,
                            {
                              backgroundColor: isWrong ? palette.dangerSoft : palette.surface,
                              borderColor: isWrong ? palette.accentPop : palette.borderSubtle,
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
                            {isId ? opt.labelId : opt.labelEn}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>
                </View>
              ) : trialStage === 'greet' ? (
                <View style={styles.slideBody}>
                  <Text style={[styles.slideTitle, { color: palette.ink, textAlign: 'center' }]}>
                    {isId ? 'Sapa balik Slo!' : 'Greet Slo back!'}
                  </Text>
                  <Text style={[styles.slideSub, { color: palette.inkMuted, textAlign: 'center' }]}>
                    {isId ? 'Ketuk tombol di bawah untuk kalimat pertamamu.' : 'Tap below for your first English line.'}
                  </Text>

                  <Pressable
                    onPress={() => {
                      playAchievementFanfare();
                      triggerHaptic('success');
                      setSparkTick((k) => k + 1);
                      pulseMascot('celebrate');
                      setSloSpeaking(true);
                      void speakEnglish('Hello, Slo! Nice to meet you!', {
                        onDone: () => setSloSpeaking(false),
                      });
                      setTrialStage('blueprint');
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
                </View>
              ) : (
                /* PERSONALIZED BLUEPRINT REVEAL CARD */
                <View
                  style={[
                    styles.blueprintCard,
                    { backgroundColor: palette.surface, borderColor: palette.borderSubtle },
                  ]}
                >
                  <Text style={{ color: palette.accentPop, fontSize: 11, fontWeight: '800', letterSpacing: 0.6 }}>
                    {isId ? 'RENCANA PRIBADIMU SIAP · +15 XP' : 'YOUR CUSTOM PLAN · +15 XP'}
                  </Text>
                  <Text style={[styles.slideTitle, { color: palette.ink, marginTop: 4 }]}>
                    {isId
                      ? `Halo, ${cleanName || 'Teman'}!`
                      : `Welcome, ${cleanName || 'Friend'}!`}
                  </Text>

                  <View style={styles.blueprintGrid}>
                    <View style={[styles.bpChip, { backgroundColor: palette.surfaceAlt }]}>
                      <Text style={{ color: palette.inkMuted, fontSize: 11, fontWeight: '700' }}>
                        {isId ? 'MULAI DARI' : 'START AT'}
                      </Text>
                      <Text style={{ color: palette.ink, fontSize: 14, fontWeight: '800', marginTop: 2 }}>
                        Phase 1 · Pre-A1
                      </Text>
                    </View>
                    <View style={[styles.bpChip, { backgroundColor: palette.surfaceAlt }]}>
                      <Text style={{ color: palette.inkMuted, fontSize: 11, fontWeight: '700' }}>
                        {isId ? 'TARGET HARIAN' : 'DAILY GOAL'}
                      </Text>
                      <Text style={{ color: palette.ink, fontSize: 14, fontWeight: '800', marginTop: 2 }}>
                        {dailyMinutes} {isId ? 'menit/hari' : 'min/day'}
                      </Text>
                    </View>
                  </View>

                  <Text style={{ color: palette.inkMuted, fontSize: 13, lineHeight: 19, marginTop: 10 }}>
                    {isId ? activeStruggleMeta.fixId : activeStruggleMeta.fixEn}
                  </Text>
                </View>
              )
            ) : null}

            {/* SLIDE 8B: 3-QUESTION PLACEMENT CHECK */}
            {step === 8 && startTrack === 'placement' ? (() => {
              const currentQ = PLACEMENT_QUESTIONS[placeIdx] ?? PLACEMENT_QUESTIONS[0];
              const pickedCurrent = placeAnswers[currentQ.id];
              return (
                <View style={styles.slideBody}>
                  <Text style={{ color: palette.primaryInk, fontSize: 11.5, fontWeight: '800' }}>
                    CHECK {placeIdx + 1}/{PLACEMENT_QUESTIONS.length} · {currentQ.levelTag}
                  </Text>
                  <Text style={[styles.slideTitle, { color: palette.ink }]}>
                    {currentQ.prompt}
                  </Text>
                  <View style={styles.listGap}>
                    {currentQ.options.map((opt) => {
                      const selected = pickedCurrent === opt;
                      return (
                        <Pressable
                          key={opt}
                          onPress={() => {
                            playTapPop();
                            setPlaceAnswers((prev) => ({ ...prev, [currentQ.id]: opt }));
                            pulseMascot('happy');
                          }}
                          style={[
                            styles.optionCard,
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
              );
            })() : null}
          </Animated.View>
        </ScrollView>

        {/* FOOTER CTA */}
        {step >= 1 && step <= 7 ? (
          <View style={styles.footer}>
            <ActionButton
              label="Continue"
              onPress={() => goToStep(step + 1)}
              palette={palette}
              variant="primary"
              fontSize={15.5}
            />
          </View>
        ) : step === 8 && startTrack === 'zero' && trialStage === 'blueprint' ? (
          <View style={styles.footer}>
            <ActionButton
              label="Enter Saylo"
              onPress={() => void finishAndEnter(false, 15)}
              disabled={submitting}
              palette={palette}
              variant="primary"
              fontSize={16}
            />
          </View>
        ) : step === 8 && startTrack === 'placement' ? (
          <View style={styles.footer}>
            <ActionButton
              label={placeIdx >= PLACEMENT_QUESTIONS.length - 1 ? 'Enter Saylo' : 'Continue'}
              onPress={() => {
                if (placeIdx < PLACEMENT_QUESTIONS.length - 1) {
                  playTapPop();
                  setPlaceIdx((i) => i + 1);
                } else {
                  void finishAndEnter(true, 15);
                }
              }}
              disabled={!placeAnswers[PLACEMENT_QUESTIONS[placeIdx]?.id] || submitting}
              palette={palette}
              variant="primary"
              fontSize={15.5}
            />
          </View>
        ) : (
          <View style={styles.skipRow}>
            <Pressable
              onPress={() => void finishAndEnter(false, 0)}
              disabled={submitting}
              style={Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null}
            >
              <Text style={{ color: palette.inkMuted, fontSize: 13, fontWeight: '600' }}>
                {isId ? 'Lewati langsung ke Phase 1' : 'Skip to Phase 1'}
              </Text>
            </Pressable>
          </View>
        )}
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
    paddingTop: 14,
    paddingBottom: 6,
  },
  backBtn: {
    minHeight: 36,
    justifyContent: 'center',
  },
  progTrack: {
    flex: 1,
    height: 7,
    borderRadius: 4,
    overflow: 'hidden',
  },
  progFill: {
    height: '100%',
    borderRadius: 4,
    position: 'relative',
  },
  progPinkDot: {
    position: 'absolute',
    right: 0,
    top: 0,
    bottom: 0,
    width: 9,
    borderRadius: 5,
  },
  slideScroll: {
    paddingHorizontal: 20,
    paddingTop: 6,
    paddingBottom: 20,
    gap: 14,
  },
  mascotStageWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  slideCardWrap: {
    width: '100%',
  },
  slideBody: {
    gap: 10,
  },
  slideTitle: {
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: -0.5,
    fontFamily: DISPLAY_FONT,
  },
  slideSub: {
    fontSize: 13.5,
    lineHeight: 19,
    marginTop: -4,
  },
  listGap: {
    gap: 9,
    marginTop: 4,
  },
  bigInput: {
    minHeight: 54,
    borderRadius: RADII.input,
    borderWidth: 1.5,
    paddingHorizontal: 16,
    fontSize: 16,
    fontWeight: '700',
    marginTop: 6,
  },
  optionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 18,
    borderWidth: 1.5,
    paddingHorizontal: 15,
    paddingVertical: 13,
  },
  replayChip: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: 999,
  },
  bigGreetBtn: {
    marginTop: 14,
    minHeight: 58,
    borderRadius: 20,
    borderBottomWidth: 4,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  blueprintCard: {
    borderRadius: 24,
    borderWidth: 1,
    padding: 20,
  },
  blueprintGrid: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 14,
  },
  bpChip: {
    flex: 1,
    borderRadius: 14,
    padding: 12,
  },
  footer: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 18,
  },
  skipRow: {
    alignItems: 'center',
    paddingBottom: 18,
  },
});
