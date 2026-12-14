import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type ViewStyle,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { SloCompanion } from '../../src/components/companion/SloCompanion';
import { CelebrationSummary } from '../../src/components/lesson/CelebrationSummary';
import { FormulaStrip } from '../../src/components/lesson/FormulaStrip';
import { ListenExercise } from '../../src/components/lesson/ListenExercise';
import { MatchPairsExercise } from '../../src/components/lesson/MatchPairsExercise';
import { ShadowingExercise } from '../../src/components/lesson/ShadowingExercise';
import { TappableSentence } from '../../src/components/lesson/TappableSentence';
import { TypingExercise } from '../../src/components/lesson/TypingExercise';
import { WhyGrammarCard } from '../../src/components/lesson/WhyGrammarCard';
import { WordBankExercise } from '../../src/components/lesson/WordBankExercise';
import { WordDiffStrip } from '../../src/components/lesson/WordDiffPill';
import { LuminousBackdrop } from '../../src/components/ui/LuminousBackdrop';
import { MotionReveal } from '../../src/components/ui/MotionPrimitives';
import { ActionButton } from '../../src/components/ui/Primitives';
import { VoiceWaveBars } from '../../src/components/ui/VoiceWaveBars';
import {
  AudioWaveIcon,
  AwardMedalIcon,
  CheckMarkIcon,
  CloseIcon,
  SparkStarIcon,
  WhyInfoIcon,
} from '../../src/components/ui/SayloIcons';
import { SparkBurst } from '../../src/components/ui/SparkBurst';
import { getGrammarTip } from '../../src/data/grammarTips';
import {
  findMasteryStepById,
  getStepsForPhase,
  getStepSpeakSentence,
} from '../../src/data/masteryPath';
import { translateSentenceForLearner } from '../../src/data/wordDictionary';
import { gradeAnswer, type GradeResult } from '../../src/engine/grader';
import { scorePronunciation } from '../../src/engine/pronunciation';
import { triggerHaptic } from '../../src/services/haptics';
import {
  playAchievementFanfare,
  playGentleRetry,
  playSuccessChime,
  playTapPop,
} from '../../src/services/sound';
import { speakEnglish, stopSpeaking } from '../../src/services/speech';
import { useSayloStore } from '../../src/store/useSayloStore';
import { getPalette, getTypography, RADII } from '../../src/theme/tokens';

export default function MasteryStepScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ id?: string }>();
  const stepId = typeof params.id === 'string' ? params.id : '';

  const profile = useSayloStore((s) => s.profile);
  const srsCards = useSayloStore((s) => s.srsCards);
  const recordChallengeAttempt = useSayloStore((s) => s.recordChallengeAttempt);
  const completeLesson = useSayloStore((s) => s.completeLesson);

  const palette = getPalette(profile.themeMode);
  const type = getTypography(profile.fontScale);

  const step = useMemo(() => findMasteryStepById(stepId), [stepId]);

  // 4-Phase Mastery Loop: 'guide' (Learn) -> 'practice' (Build/Listen/Type) -> 'speak' (Pronounce Aloud) -> 'achieved'
  const [phase, setPhase] = useState<'guide' | 'practice' | 'speak' | 'achieved'>('guide');
  const [itemIndex, setItemIndex] = useState(0);
  const [selectedWordIndices, setSelectedWordIndices] = useState<number[]>([]);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [typedAnswer, setTypedAnswer] = useState('');
  const [speechTranscript, setSpeechTranscript] = useState('');
  const [guidedConfirmed, setGuidedConfirmed] = useState(false);
  const [finalSpeakTranscript, setFinalSpeakTranscript] = useState('');
  const [finalSpeakGuided, setFinalSpeakGuided] = useState(false);

  const [usedHint, setUsedHint] = useState(false);
  const [showWhy, setShowWhy] = useState(false);
  const [showMoreGuide, setShowMoreGuide] = useState(false);
  const [showPromptMeaning, setShowPromptMeaning] = useState(false);
  const [checkedResult, setCheckedResult] = useState<GradeResult | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [comboCount, setComboCount] = useState(0);
  const [speakingExample, setSpeakingExample] = useState(false);

  const itemStartRef = useRef<number>(Date.now());

  useEffect(() => {
    itemStartRef.current = Date.now();
    return () => {
      void stopSpeaking();
    };
  }, [phase, itemIndex]);

  if (!step) {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: palette.canvas }]}>
        <View style={styles.center}>
          <Text style={{ color: palette.ink, fontSize: type.h1, fontWeight: '800' }}>
            Step not found
          </Text>
          <ActionButton
            label="Back to Path"
            onPress={() => router.replace('/(tabs)')}
            palette={palette}
            style={{ marginTop: 16 }}
          />
        </View>
      </SafeAreaView>
    );
  }

  const tip = getGrammarTip(step.grammarTipId);
  const l1Note = tip.l1Notes[profile.nativeLanguage];
  const phaseSteps = getStepsForPhase(step.phaseNumber);
  const nextStepInTrack = phaseSteps.find((s) => s.stepNumber === step.stepNumber + 1) ?? null;
  const speakTarget = getStepSpeakSentence(step);
  const finalSpeakScore = finalSpeakTranscript.trim()
    ? scorePronunciation(finalSpeakTranscript, speakTarget)
    : null;
  const canClaimFromSpeak = Boolean(finalSpeakGuided || finalSpeakScore?.passed || finalSpeakTranscript.trim().length > 0);

  // PHASE 1: ULTRA-CLEAN DUOLINGO-STYLE MICRO-GUIDE (Zero wall of text!)
  if (phase === 'guide') {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: palette.canvas }]}>
        <View style={styles.flex}>
          <LuminousBackdrop palette={palette} height={280} variant="subtle" />

          {/* Single Clean Duolingo Progress Bar */}
          <View style={styles.topBar}>
            <Pressable
              onPress={() => router.replace('/(tabs)')}
              accessibilityRole="button"
              accessibilityLabel="Close step"
              style={[styles.closeCircle, { backgroundColor: palette.surfaceGlass }]}
            >
              <CloseIcon size={18} color={palette.ink} />
            </Pressable>
            <View style={{ flex: 1 }}>
              <View style={[styles.hairlineTrack, { backgroundColor: palette.surfaceAlt }]}>
                <View style={[styles.hairlineFill, { backgroundColor: palette.primaryBright, width: '20%' }]}>
                  <View style={[styles.progressPinkTip, { backgroundColor: palette.accentPop }]} />
                </View>
              </View>
            </View>
            <Text style={{ color: palette.inkMuted, fontSize: 12.5, fontWeight: '800', fontVariant: ['tabular-nums'] }}>
              P{step.phaseNumber} · {String(step.stepNumber).padStart(2, '0')}
            </Text>
          </View>

          <ScrollView contentContainerStyle={styles.guideScroll} showsVerticalScrollIndicator={false}>
            <SloCompanion
              cards={srsCards}
              palette={palette}
              size="stage"
              mood={speakingExample ? 'happy' : 'calm'}
              isSpeaking={speakingExample}
              onPress={() => {
                setSpeakingExample(true);
                void speakEnglish(speakTarget, {
                  onDone: () => setSpeakingExample(false),
                });
              }}
            />

            <Text
              style={{
                color: palette.ink,
                fontSize: 22,
                fontWeight: '800',
                letterSpacing: -0.5,
                textAlign: 'center',
              }}
            >
              {step.title}
            </Text>

            {/* VISUAL TAP-TO-HEAR NEW WORD CARDS (Clean 2x2 grid, zero essay!) */}
            {step.vocabCards.length > 0 ? (
              <View style={styles.vocabGridWrap}>
                <Text
                  style={{
                    color: palette.inkMuted,
                    fontSize: 11.5,
                    fontWeight: '800',
                    letterSpacing: 0.6,
                    textAlign: 'center',
                    marginBottom: 8,
                  }}
                >
                  {profile.nativeLanguage === 'id'
                    ? 'KETUK KATA UNTUK MENDENGAR'
                    : 'TAP ANY WORD TO HEAR'}
                </Text>
                <View style={styles.vocabGrid}>
                  {step.vocabCards.map((vc) => (
                    <Pressable
                      key={vc.english}
                      onPress={() => {
                        playTapPop();
                        triggerHaptic('light');
                        setSpeakingExample(true);
                        void speakEnglish(vc.english, {
                          onDone: () => setSpeakingExample(false),
                        });
                      }}
                      accessibilityRole="button"
                      accessibilityLabel={`Hear ${vc.english}`}
                      style={({ pressed }) => [
                        styles.vocabCard,
                        {
                          backgroundColor: palette.surface,
                          borderColor: palette.borderSubtle,
                          transform: [{ scale: pressed ? 0.96 : 1 }],
                        },
                        Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
                      ]}
                    >
                      <View style={styles.vocabCardTop}>
                        <Text style={{ color: palette.ink, fontSize: 16, fontWeight: '800', flex: 1 }}>
                          {vc.english}
                        </Text>
                        <AudioWaveIcon size={14} color={palette.primaryInk} />
                      </View>
                      {vc.phonetic ? (
                        <Text style={{ color: palette.primaryInk, fontSize: 11, fontWeight: '600', marginTop: 1 }}>
                          {vc.phonetic}
                        </Text>
                      ) : null}
                      <Text style={{ color: palette.inkMuted, fontSize: 13, fontWeight: '600', marginTop: 4 }}>
                        {profile.nativeLanguage === 'id' ? vc.meaningId : vc.meaningEn}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              </View>
            ) : null}

            {/* ONE Clean Minimal Key Sentence Card */}
            <View style={[styles.guideCard, { backgroundColor: palette.surface, borderColor: palette.borderSubtle }]}>
              <TappableSentence
                sentence={speakTarget}
                palette={palette}
                nativeLanguage={profile.nativeLanguage}
                fontSize={18}
                defaultTranslated={profile.nativeLanguage === 'id'}
                onWordSpeak={() => {
                  setSpeakingExample(true);
                  setTimeout(() => setSpeakingExample(false), 600);
                }}
              />

              <View style={[styles.audioPillRow, { marginTop: 10 }]}>
                <Pressable
                  onPress={() => {
                    playTapPop();
                    setSpeakingExample(true);
                    void speakEnglish(speakTarget, {
                      onDone: () => setSpeakingExample(false),
                    });
                  }}
                  style={[styles.miniAudioBtn, { backgroundColor: palette.primarySoft }]}
                >
                  <VoiceWaveBars
                    active={speakingExample}
                    compact
                    skyColor={palette.primaryBright}
                    pinkColor={palette.accentPop}
                  />
                  <Text style={{ color: palette.primarySoftText, fontSize: 12.5, fontWeight: '800' }}>
                    {profile.nativeLanguage === 'id' ? 'Dengar' : 'Listen'}
                  </Text>
                </Pressable>

                <Pressable
                  onPress={() => {
                    playTapPop();
                    setSpeakingExample(true);
                    void speakEnglish(speakTarget, {
                      slow: true,
                      onDone: () => setSpeakingExample(false),
                    });
                  }}
                  style={[styles.miniAudioBtn, { backgroundColor: palette.surfaceAlt }]}
                >
                  <Text style={{ color: palette.inkMuted, fontSize: 12.5, fontWeight: '700' }}>
                    0.7x
                  </Text>
                </Pressable>

                <Pressable
                  onPress={() => {
                    playTapPop();
                    setShowMoreGuide((v) => !v);
                  }}
                  style={[styles.miniAudioBtn, { backgroundColor: palette.surfaceAlt }]}
                >
                  <Text style={{ color: palette.primaryInk, fontSize: 12.5, fontWeight: '700' }}>
                    {showMoreGuide ? 'Tutup tip' : 'Tip'}
                  </Text>
                </Pressable>
              </View>

              {showMoreGuide ? (
                <View style={[styles.l1HairlineNote, { borderTopColor: palette.borderSubtle, gap: 8 }]}>
                  <Text style={{ color: palette.inkMuted, fontSize: 13, lineHeight: 19 }}>
                    {step.conceptSummary}
                  </Text>
                  <FormulaStrip
                    formula={tip.pattern}
                    exampleSentence={tip.correctExample}
                    palette={palette}
                  />
                </View>
              ) : null}
            </View>
          </ScrollView>

          <View style={[styles.footer, { backgroundColor: palette.canvas, borderTopColor: palette.borderSubtle }]}>
            <ActionButton
              label={profile.nativeLanguage === 'id' ? 'Mulai latihan' : 'Start practice'}
              onPress={() => setPhase('practice')}
              palette={palette}
              variant="primary"
              fontSize={type.body}
            />
          </View>
        </View>
      </SafeAreaView>
    );
  }

  // PHASE 3: CLEAN SPEAK OUT LOUD GATE
  if (phase === 'speak') {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: palette.canvas }]}>
        <View style={styles.flex}>
          <LuminousBackdrop palette={palette} height={260} variant="subtle" />

          <View style={styles.topBar}>
            <Pressable
              onPress={() => {
                void stopSpeaking();
                router.replace('/(tabs)');
              }}
              accessibilityRole="button"
              accessibilityLabel="Close speaking step"
              style={[styles.closeCircle, { backgroundColor: palette.surfaceGlass }]}
            >
              <CloseIcon size={18} color={palette.ink} />
            </Pressable>
            <View style={{ flex: 1 }}>
              <View style={[styles.hairlineTrack, { backgroundColor: palette.surfaceAlt }]}>
                <View style={[styles.hairlineFill, { backgroundColor: palette.primaryBright, width: '88%' }]}>
                  <View style={[styles.progressPinkTip, { backgroundColor: palette.accentPop }]} />
                </View>
              </View>
            </View>
            <Text style={{ color: palette.inkMuted, fontSize: 12.5, fontWeight: '800' }}>
              Speak
            </Text>
          </View>

          <ScrollView contentContainerStyle={styles.guideScroll} showsVerticalScrollIndicator={false}>
            <SloCompanion
              cards={srsCards}
              palette={palette}
              size="medium"
              mood={finalSpeakScore?.passed || finalSpeakGuided ? 'celebrate' : 'calm'}
            />

            <Text
              style={{
                color: palette.ink,
                fontSize: 22,
                fontWeight: '800',
                textAlign: 'center',
                letterSpacing: -0.4,
              }}
            >
              {profile.nativeLanguage === 'id' ? 'Ucapkan kalimat ini' : 'Say this aloud'}
            </Text>

            <ShadowingExercise
              targetSentence={speakTarget}
              focusTip={l1Note ?? tip.coreRule}
              transcript={finalSpeakTranscript}
              guidedConfirmed={finalSpeakGuided}
              onTranscriptCaptured={setFinalSpeakTranscript}
              onGuidedConfirm={() => {
                playSuccessChime();
                triggerHaptic('success');
                setFinalSpeakGuided(true);
              }}
              disabled={false}
              palette={palette}
              bodyFontSize={type.body}
              smallFontSize={type.bodySmall}
            />
          </ScrollView>

          <View style={[styles.footer, { backgroundColor: palette.canvas, borderTopColor: palette.borderSubtle }]}>
            <ActionButton
              label={profile.nativeLanguage === 'id' ? 'Selesai & Klaim XP' : 'Finish & Claim XP'}
              onPress={async () => {
                void stopSpeaking();
                await completeLesson({
                  lessonId: step.id,
                  unitId: step.level,
                  accuracy: step.practiceItems.length > 0 ? correctCount / step.practiceItems.length : 1,
                  xpReward: step.xpReward,
                  minutes: step.estimatedMinutes,
                });
                playAchievementFanfare();
                triggerHaptic('success');
                setPhase('achieved');
              }}
              disabled={!canClaimFromSpeak}
              palette={palette}
              variant="primary"
              fontSize={type.body}
            />
          </View>
        </View>
      </SafeAreaView>
    );
  }

  // PHASE 4: ANIMATED DUOLINGO + ELSA CELEBRATION SUMMARY
  if (phase === 'achieved') {
    const pct = Math.round((correctCount / step.practiceItems.length) * 100);
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: palette.canvas }]}>
        <CelebrationSummary
          stepNumber={step.stepNumber}
          achievementName={step.achievementName}
          accuracyPct={pct}
          xpReward={step.xpReward}
          streakDays={Math.max(1, profile.currentStreak)}
          keySentence={speakTarget}
          nextStepNumber={nextStepInTrack?.stepNumber ?? null}
          nextStepTitle={nextStepInTrack?.title ?? null}
          nativeLanguage={profile.nativeLanguage}
          srsCards={srsCards}
          palette={palette}
          onNextStep={
            nextStepInTrack
              ? () => router.replace(`/step/${nextStepInTrack.id}`)
              : undefined
          }
          onBackHome={() => router.replace('/(tabs)')}
        />
      </SafeAreaView>
    );
  }

  // PHASE 2: INTERACTIVE SMART PRACTICE
  const item = step.practiceItems[itemIndex];
  const totalItems = step.practiceItems.length;

  const canCheck = (() => {
    if (checkedResult !== null) return false;
    if (item.mode === 'word_bank') return selectedWordIndices.length > 0;
    if (item.mode === 'listen_choose') return selectedOption !== null;
    if (item.mode === 'type_translate') return typedAnswer.trim().length > 0;
    return guidedConfirmed || speechTranscript.trim().length > 0;
  })();

  const handleCheck = async () => {
    if (!canCheck) return;
    const responseTimeMs = Date.now() - itemStartRef.current;

    let userAnswer = '';
    let result: GradeResult;

    if (item.mode === 'word_bank') {
      userAnswer = selectedWordIndices.map((i) => item.wordBank?.[i] ?? '').join(' ');
      result = gradeAnswer(userAnswer, item.expectedAnswer, item.acceptedVariants);
    } else if (item.mode === 'listen_choose') {
      userAnswer = selectedOption ?? '';
      result = gradeAnswer(userAnswer, item.expectedAnswer, item.acceptedVariants);
    } else if (item.mode === 'type_translate') {
      userAnswer = typedAnswer;
      result = gradeAnswer(userAnswer, item.expectedAnswer, item.acceptedVariants);
    } else if (speechTranscript.trim().length > 0) {
      userAnswer = speechTranscript;
      result = gradeAnswer(userAnswer, item.expectedAnswer, item.acceptedVariants);
    } else {
      userAnswer = item.expectedAnswer;
      result = gradeAnswer(item.expectedAnswer, item.expectedAnswer);
    }

    const isCorrect = result.status !== 'WRONG';
    if (isCorrect) {
      setCorrectCount((c) => c + 1);
      setComboCount((c) => c + 1);
      playSuccessChime();
      triggerHaptic('success');
    } else {
      setComboCount(0);
      playGentleRetry();
      triggerHaptic('error');
      setShowWhy(true);
    }
    setCheckedResult(result);

    await recordChallengeAttempt({
      lessonId: step.id,
      challengeId: item.id,
      cardIds: item.cardIds,
      grammarTipId: step.grammarTipId,
      userAnswer,
      expectedAnswer: item.expectedAnswer,
      telemetry: {
        correct: isCorrect,
        usedHint,
        hadTypo: result.status === 'TYPO_ACCEPTED',
        responseTimeMs,
      },
    });
  };

  const handleNext = async () => {
    void stopSpeaking();
    if (itemIndex + 1 < totalItems) {
      setItemIndex((i) => i + 1);
      setSelectedWordIndices([]);
      setSelectedOption(null);
      setTypedAnswer('');
      setSpeechTranscript('');
      setGuidedConfirmed(false);
      setUsedHint(false);
      setShowWhy(false);
      setShowPromptMeaning(false);
      setCheckedResult(null);
      return;
    }

    setPhase('speak');
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: palette.canvas }]}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.topBar}>
          <Pressable
            onPress={() => {
              void stopSpeaking();
              router.replace('/(tabs)');
            }}
            accessibilityRole="button"
            accessibilityLabel="Close practice"
            style={[styles.closeCircle, { backgroundColor: palette.surfaceAlt }]}
          >
            <CloseIcon size={18} color={palette.ink} />
          </Pressable>

          <View style={{ flex: 1 }}>
            <View style={[styles.hairlineTrack, { backgroundColor: palette.surfaceAlt }]}>
              <View
                style={[
                  styles.hairlineFill,
                  {
                    backgroundColor: palette.primaryBright,
                    width: `${30 + ((itemIndex + (checkedResult ? 1 : 0.2)) / totalItems) * 52}%`,
                  },
                ]}
              >
                <View style={[styles.progressPinkTip, { backgroundColor: palette.accentPop }]} />
              </View>
            </View>
          </View>

          {comboCount >= 2 ? (
            <View style={[styles.comboPill, { backgroundColor: palette.accentSoft }]}>
              <SparkStarIcon size={10} color={palette.accentPop} />
              <Text style={{ color: palette.accentSoftText, fontSize: 11, fontWeight: '800' }}>
                {comboCount}x
              </Text>
            </View>
          ) : (
            <Text style={{ color: palette.inkMuted, fontSize: 12.5, fontWeight: '800', fontVariant: ['tabular-nums'] }}>
              {itemIndex + 1}/{totalItems}
            </Text>
          )}
        </View>

        <ScrollView
          style={styles.flex}
          contentContainerStyle={styles.practiceScroll}
          keyboardShouldPersistTaps="handled"
        >
          <Text style={{ color: palette.ink, fontSize: 21, fontWeight: '800', lineHeight: 28 }}>
            {item.mode === 'match_pairs'
              ? profile.nativeLanguage === 'id'
                ? 'Pasangkan kata dengan artinya'
                : 'Match each word with its meaning'
              : item.mode === 'listen_choose'
              ? profile.nativeLanguage === 'id'
                ? 'Dengar dan pilih kalimat yang tepat'
                : 'Listen and pick the right sentence'
              : item.mode === 'word_bank'
              ? profile.nativeLanguage === 'id'
                ? 'Susun kata jadi kalimat natural'
                : 'Build the sentence in order'
              : profile.nativeLanguage === 'id'
              ? 'Ketik kalimat bahasa Inggrisnya'
              : 'Type the English sentence'}
          </Text>

          {/* Clean Micro-Pill Meaning & Hint Controls (Hidden on Match Pairs) */}
          {!checkedResult && item.mode !== 'match_pairs' ? (
            <View style={{ gap: 8 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <Pressable
                  onPress={() => {
                    playTapPop();
                    setShowPromptMeaning((v) => !v);
                  }}
                  accessibilityRole="button"
                  style={[
                    styles.helperMicroPill,
                    {
                      backgroundColor: showPromptMeaning ? palette.primarySoft : palette.surfaceAlt,
                      borderColor: showPromptMeaning ? palette.primaryBright : palette.borderSubtle,
                    },
                    Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
                  ]}
                >
                  <Text style={{ color: palette.primarySoftText, fontSize: 12.5, fontWeight: '700' }}>
                    {showPromptMeaning ? 'Sembunyikan arti' : 'Lihat arti (ID)'}
                  </Text>
                </Pressable>

                <Pressable
                  onPress={() => {
                    playTapPop();
                    setUsedHint((u) => !u);
                  }}
                  accessibilityRole="button"
                  style={[
                    styles.helperMicroPill,
                    {
                      backgroundColor: usedHint ? palette.primarySoft : palette.surfaceAlt,
                      borderColor: usedHint ? palette.primaryBright : palette.borderSubtle,
                    },
                    Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
                  ]}
                >
                  <Text style={{ color: usedHint ? palette.primarySoftText : palette.inkMuted, fontSize: 12.5, fontWeight: '700' }}>
                    {usedHint ? 'Petunjuk aktif' : 'Petunjuk'}
                  </Text>
                </Pressable>
              </View>

              {showPromptMeaning ? (
                <View style={[styles.meaningBanner, { backgroundColor: palette.surfaceAlt, borderColor: palette.borderSubtle }]}>
                  <Text style={{ color: palette.ink, fontSize: 13.5, fontWeight: '600' }}>
                    “{translateSentenceForLearner(item.expectedAnswer, profile.nativeLanguage)}”
                  </Text>
                </View>
              ) : null}

              {usedHint ? (
                <View style={[styles.meaningBanner, { backgroundColor: palette.primarySoft, borderColor: palette.primaryBright }]}>
                  <Text style={{ color: palette.primarySoftText, fontSize: 13, fontWeight: '600' }}>
                    Tip: {item.hint}
                  </Text>
                </View>
              ) : null}
            </View>
          ) : null}

          {item.mode === 'match_pairs' && item.pairs ? (
            <MatchPairsExercise
              key={item.id}
              pairs={item.pairs}
              palette={palette}
              disabled={checkedResult !== null}
              onAllMatched={() => {
                setCorrectCount((c) => c + 1);
                setComboCount((c) => c + 1);
                setCheckedResult(gradeAnswer(item.expectedAnswer, item.expectedAnswer));
              }}
            />
          ) : null}

          {item.mode === 'word_bank' ? (
            <WordBankExercise
              wordBank={item.wordBank ?? []}
              selectedIndices={selectedWordIndices}
              onToggleIndex={(idx) =>
                setSelectedWordIndices((prev) =>
                  prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]
                )
              }
              disabled={checkedResult !== null}
              palette={palette}
              bodyFontSize={type.body}
            />
          ) : null}

          {item.mode === 'listen_choose' ? (
            <ListenExercise
              spokenText={item.spokenText}
              options={item.options ?? []}
              selectedOption={selectedOption}
              onSelect={setSelectedOption}
              disabled={checkedResult !== null}
              palette={palette}
              bodyFontSize={type.body}
            />
          ) : null}

          {item.mode === 'type_translate' ? (
            <TypingExercise
              value={typedAnswer}
              onChangeText={setTypedAnswer}
              onSubmitEditing={() => void handleCheck()}
              spokenText={item.spokenText}
              disabled={checkedResult !== null}
              palette={palette}
              bodyFontSize={type.body}
              smallFontSize={type.bodySmall}
            />
          ) : null}

          {item.mode === 'shadow_speak' ? (
            <ShadowingExercise
              targetSentence={item.spokenText}
              transcript={speechTranscript}
              guidedConfirmed={guidedConfirmed}
              onTranscriptCaptured={setSpeechTranscript}
              onGuidedConfirm={() => setGuidedConfirmed(true)}
              disabled={checkedResult !== null}
              palette={palette}
              bodyFontSize={type.body}
              smallFontSize={type.bodySmall}
            />
          ) : null}

          {showWhy ? (
            <WhyGrammarCard
              tipId={step.grammarTipId}
              nativeLanguage={profile.nativeLanguage}
              palette={palette}
              bodyFontSize={type.body}
              smallFontSize={type.bodySmall}
            />
          ) : null}
        </ScrollView>

        {/* DUOLINGO-STYLE DOCKED BOTTOM ACTION / FEEDBACK DRAWER (Zero scroll jump!) */}
        {!checkedResult ? (
          item.mode === 'match_pairs' ? null : (
          <View style={[styles.footer, { backgroundColor: palette.canvas, borderTopColor: palette.borderSubtle }]}>
            <ActionButton
              label="Check answer"
              onPress={() => void handleCheck()}
              disabled={!canCheck}
              palette={palette}
              variant="primary"
              fontSize={type.body}
            />
          </View>
          )
        ) : (
          <MotionReveal durationMs={180} distance={16}>
            <View
              style={[
                styles.dockedFeedback,
                {
                  backgroundColor:
                    checkedResult.status === 'WRONG'
                      ? palette.accentSoft
                      : palette.successSoft,
                  borderTopColor:
                    checkedResult.status === 'WRONG'
                      ? palette.accentPop
                      : palette.success,
                },
                Platform.OS === 'web'
                  ? ({
                      boxShadow: '0 -10px 28px rgba(14, 34, 58, 0.10)',
                    } as unknown as ViewStyle)
                  : null,
              ]}
            >
              <SparkBurst active={checkedResult.status !== 'WRONG'} />
              <View style={styles.dockedHeaderRow}>
                <View style={styles.dockedStatusLeft}>
                  <View
                    style={[
                      styles.dockedIconBadge,
                      {
                        backgroundColor:
                          checkedResult.status === 'WRONG'
                            ? palette.accentPop
                            : palette.success,
                      },
                    ]}
                  >
                    {checkedResult.status === 'WRONG' ? (
                      <WhyInfoIcon size={15} color="#FFFFFF" />
                    ) : (
                      <CheckMarkIcon size={15} color="#FFFFFF" />
                    )}
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text
                      style={{
                        color:
                          checkedResult.status === 'WRONG'
                            ? palette.accentSoftText
                            : palette.successSoftText,
                        fontSize: 16,
                        fontWeight: '800',
                      }}
                    >
                      {checkedResult.status === 'WRONG' ? 'Almost there!' : 'Nice work!'}
                    </Text>
                    <Text
                      style={{
                        color:
                          checkedResult.status === 'WRONG'
                            ? palette.accentSoftText
                            : palette.successSoftText,
                        fontSize: 12.5,
                        opacity: 0.9,
                      }}
                      numberOfLines={2}
                    >
                      {checkedResult.specificFeedback}
                    </Text>
                  </View>
                </View>

                <View style={styles.dockedMiniBtns}>
                  <Pressable
                    onPress={() => {
                      playTapPop();
                      void speakEnglish(item.expectedAnswer);
                    }}
                    accessibilityRole="button"
                    accessibilityLabel="Hear answer audio"
                    style={[styles.dockedMiniBtn, { backgroundColor: palette.surface }]}
                  >
                    <AudioWaveIcon size={15} color={palette.primaryInk} />
                  </Pressable>
                  <Pressable
                    onPress={() => {
                      playTapPop();
                      setShowWhy((v) => !v);
                    }}
                    accessibilityRole="button"
                    accessibilityLabel="Toggle grammar explanation"
                    style={[
                      styles.dockedWhyPill,
                      { backgroundColor: palette.surface },
                    ]}
                  >
                    <Text style={{ color: palette.primaryInk, fontSize: 12, fontWeight: '800' }}>
                      {showWhy ? 'Hide' : 'Why?'}
                    </Text>
                  </Pressable>
                </View>
              </View>

              {checkedResult.diffTokens.length > 0 ? (
                <View style={{ marginTop: 8 }}>
                  <WordDiffStrip tokens={checkedResult.diffTokens} palette={palette} />
                </View>
              ) : null}

              <View
                style={[
                  styles.dockedAnswerCard,
                  { backgroundColor: palette.surface, borderColor: palette.borderSubtle },
                ]}
              >
                <TappableSentence
                  sentence={item.expectedAnswer}
                  palette={palette}
                  nativeLanguage={profile.nativeLanguage}
                  fontSize={15}
                  defaultTranslated={profile.nativeLanguage === 'id'}
                />
              </View>

              <ActionButton
                label={itemIndex + 1 < totalItems ? 'Continue' : 'Next: Speak aloud →'}
                onPress={() => void handleNext()}
                palette={palette}
                variant="primary"
                fontSize={type.body}
                style={{ marginTop: 12 }}
              />
            </View>
          </MotionReveal>
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  flex: { flex: 1 },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingHorizontal: 18,
    paddingTop: 12,
    paddingBottom: 8,
  },
  phaseBar: {
    flexDirection: 'row',
    gap: 6,
    paddingHorizontal: 20,
    paddingBottom: 10,
  },
  phaseChip: {
    flex: 1,
    minHeight: 30,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  helperMicroPill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
  },
  dockedFeedback: {
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderTopWidth: 2,
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 20,
    position: 'relative',
  },
  dockedHeaderRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 10,
  },
  dockedStatusLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  dockedIconBadge: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dockedMiniBtns: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dockedMiniBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    ...(Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : {}),
  },
  dockedWhyPill: {
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 999,
    ...(Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : {}),
  },
  dockedAnswerCard: {
    marginTop: 10,
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 13,
    paddingVertical: 10,
  },
  guideScroll: {
    paddingHorizontal: 20,
    paddingBottom: 24,
    gap: 12,
  },
  guideCard: {
    borderRadius: RADII.card,
    borderWidth: 1,
    padding: 18,
    marginTop: 6,
    position: 'relative',
    overflow: 'hidden',
  },
  guideWatermark: {
    position: 'absolute',
    right: 12,
    top: 8,
    fontSize: 64,
    fontWeight: '800',
    letterSpacing: -3,
    lineHeight: 66,
    fontVariant: ['tabular-nums'],
  },
  guidePinkDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  l1HairlineNote: {
    borderTopWidth: 1,
    marginTop: 14,
    paddingTop: 12,
    marginBottom: 8,
  },
  takeawayList: {
    gap: 8,
    marginTop: 14,
  },
  takeawayPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
  },
  exampleBox: {
    marginTop: 14,
    gap: 8,
  },
  comparePill: {
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 12,
  },
  l1Banner: {
    marginTop: 14,
    padding: 12,
    borderRadius: 12,
  },
  hairlineTrack: {
    height: 4.5,
    borderRadius: 3,
    overflow: 'visible',
  },
  hairlineFill: {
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
  practiceScroll: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 26,
    gap: 14,
  },
  feedbackCard: {
    borderRadius: 20,
    padding: 14,
  },
  footer: {
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderTopWidth: 1,
  },
  achievedScroll: {
    paddingHorizontal: 22,
    paddingTop: 36,
    paddingBottom: 36,
    alignItems: 'center',
  },
  achieveBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1.5,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 16,
  },
  comboPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  patternChip: {
    alignSelf: 'flex-start',
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 10,
  },
  audioPillRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  miniAudioBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
  },
  meaningBanner: {
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 13,
    paddingVertical: 9,
  },
  vocabGridWrap: {
    width: '100%',
    marginTop: 4,
  },
  vocabGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  vocabCard: {
    width: '48%',
    flexGrow: 1,
    borderRadius: 18,
    borderWidth: 1.5,
    borderBottomWidth: 3,
    paddingHorizontal: 13,
    paddingVertical: 12,
  },
  vocabCardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
});
