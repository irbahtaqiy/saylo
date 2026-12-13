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
import { FormulaStrip } from '../../src/components/lesson/FormulaStrip';
import { ListenExercise } from '../../src/components/lesson/ListenExercise';
import { ShadowingExercise } from '../../src/components/lesson/ShadowingExercise';
import { TypingExercise } from '../../src/components/lesson/TypingExercise';
import { WhyGrammarCard } from '../../src/components/lesson/WhyGrammarCard';
import { WordBankExercise } from '../../src/components/lesson/WordBankExercise';
import { WordDiffStrip } from '../../src/components/lesson/WordDiffPill';
import { LuminousBackdrop } from '../../src/components/ui/LuminousBackdrop';
import { LiveWaveform } from '../../src/components/ui/LiveWaveform';
import { MotionReveal } from '../../src/components/ui/MotionPrimitives';
import { ActionButton } from '../../src/components/ui/Primitives';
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
  getStepSpeakSentence,
  getStepsForLevel,
} from '../../src/data/masteryPath';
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
  const levelSteps = getStepsForLevel(step.level);
  const nextStepInTrack = levelSteps.find((s) => s.stepNumber === step.stepNumber + 1) ?? null;
  const speakTarget = getStepSpeakSentence(step);
  const finalSpeakScore = finalSpeakTranscript.trim()
    ? scorePronunciation(finalSpeakTranscript, speakTarget)
    : null;
  const canClaimFromSpeak = Boolean(finalSpeakGuided || finalSpeakScore?.passed || finalSpeakTranscript.trim().length > 0);

  const renderPhaseStepper = (activeIdx: 1 | 2 | 3) => (
    <View style={styles.phaseBar}>
      {(
        [
          { idx: 1, label: '1 Learn' },
          { idx: 2, label: '2 Practice' },
          { idx: 3, label: '3 Speak' },
        ] as const
      ).map((p) => {
        const isCurrent = p.idx === activeIdx;
        const isDone = p.idx < activeIdx;
        return (
          <View
            key={p.idx}
            style={[
              styles.phaseChip,
              {
                backgroundColor: isCurrent
                  ? palette.primarySoft
                  : isDone
                  ? palette.successSoft
                  : palette.surfaceAlt,
                borderColor: isCurrent ? palette.primaryBright : 'transparent',
                borderWidth: isCurrent ? 1.25 : 0,
              },
            ]}
          >
            <Text
              style={{
                color: isCurrent
                  ? palette.primarySoftText
                  : isDone
                  ? palette.successSoftText
                  : palette.inkMuted,
                fontSize: 11.5,
                fontWeight: isCurrent || isDone ? '800' : '600',
              }}
            >
              {p.label}
            </Text>
          </View>
        );
      })}
    </View>
  );

  // PHASE 1: CONCEPT MICRO-GUIDE (Learn BEFORE being tested!)
  if (phase === 'guide') {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: palette.canvas }]}>
        <View style={styles.flex}>
          <LuminousBackdrop palette={palette} height={320} variant="subtle" />

          <View style={styles.topBar}>
            <Pressable
              onPress={() => router.replace('/(tabs)')}
              accessibilityRole="button"
              accessibilityLabel="Close step"
              style={[styles.closeCircle, { backgroundColor: palette.surfaceGlass }]}
            >
              <CloseIcon size={18} color={palette.ink} />
            </Pressable>
            <Text style={{ color: palette.inkMuted, fontSize: 13.5, fontWeight: '700' }}>
              Step {step.stepNumber} ({step.level})
            </Text>
            <View style={{ width: 40 }} />
          </View>
          {renderPhaseStepper(1)}

          <ScrollView contentContainerStyle={styles.guideScroll} showsVerticalScrollIndicator={false}>
            <SloCompanion
              cards={srsCards}
              palette={palette}
              size="medium"
              mood={speakingExample ? 'happy' : 'curious'}
              isSpeaking={speakingExample}
              speechBubble={step.cefrCanDo}
              onPress={() => {
                setSpeakingExample(true);
                void speakEnglish(tip.correctExample, {
                  onDone: () => setSpeakingExample(false),
                });
              }}
            />

            <Text
              style={{
                color: palette.ink,
                fontSize: type.display - 4,
                fontWeight: '800',
                letterSpacing: -0.6,
                textAlign: 'center',
                marginTop: 6,
              }}
            >
              {step.title}
            </Text>

            <View style={[styles.guideCard, { backgroundColor: palette.surface, borderColor: palette.borderSubtle }]}>
              <Text style={{ color: palette.ink, fontSize: type.body, lineHeight: type.lineHeightBody }}>
                {step.conceptSummary}
              </Text>

              {/* LingoDeer-inspired interactive color-coded grammar formula blocks */}
              <FormulaStrip
                formula={tip.pattern}
                exampleSentence={tip.correctExample}
                palette={palette}
              />

              <View style={styles.takeawayList}>
                {step.keyTakeaways.map((point) => (
                  <Pressable
                    key={point}
                    onPress={() => {
                      playTapPop();
                      triggerHaptic('light');
                      const spokenPart = point.includes('->')
                        ? point.split('->')[1].trim()
                        : point;
                      void speakEnglish(spokenPart);
                    }}
                    accessibilityRole="button"
                    accessibilityLabel={`Hear takeaway: ${point}`}
                    style={({ pressed }) => [
                      styles.takeawayPill,
                      {
                        backgroundColor: palette.surfaceAlt,
                        opacity: pressed ? 0.78 : 1,
                      },
                      Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
                    ]}
                  >
                    <CheckMarkIcon size={15} color={palette.primaryInk} />
                    <Text style={{ color: palette.ink, fontSize: type.bodySmall + 0.5, fontWeight: '600', flex: 1 }}>
                      {point}
                    </Text>
                    <AudioWaveIcon size={14} color={palette.primaryInk} />
                  </Pressable>
                ))}
              </View>

              <View style={styles.exampleBox}>
                <Pressable
                  onPress={() => {
                    playTapPop();
                    triggerHaptic('light');
                    setSpeakingExample(true);
                    void speakEnglish(tip.correctExample, {
                      onDone: () => setSpeakingExample(false),
                    });
                  }}
                  accessibilityRole="button"
                  style={({ pressed }) => [
                    styles.comparePill,
                    { backgroundColor: palette.successSoft, opacity: pressed ? 0.82 : 1 },
                    Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
                  ]}
                >
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                    <Text style={{ color: palette.successSoftText, fontSize: 12, fontWeight: '700' }}>
                      Natural (tap to hear)
                    </Text>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                      <Pressable
                        onPress={() => {
                          playTapPop();
                          setSpeakingExample(true);
                          void speakEnglish(tip.correctExample, {
                            slow: true,
                            onDone: () => setSpeakingExample(false),
                          });
                        }}
                        accessibilityRole="button"
                        accessibilityLabel="Hear example slowly"
                      >
                        <Text style={{ color: palette.successSoftText, fontSize: 11.5, fontWeight: '800', textDecorationLine: 'underline' }}>
                          0.7x Slow
                        </Text>
                      </Pressable>
                      <LiveWaveform active={speakingExample} palette={palette} barCount={5} height={13} />
                    </View>
                  </View>
                  <Text style={{ color: palette.successSoftText, fontSize: type.bodySmall + 0.5, fontWeight: '700', marginTop: 2 }}>
                    {tip.correctExample}
                  </Text>
                </Pressable>
                <View style={[styles.comparePill, { backgroundColor: palette.dangerSoft }]}>
                  <Text style={{ color: palette.dangerSoftText, fontSize: 12, fontWeight: '700' }}>
                    Avoid
                  </Text>
                  <Text style={{ color: palette.dangerSoftText, fontSize: type.bodySmall + 0.5, fontWeight: '600', marginTop: 2 }}>
                    {tip.wrongExample}
                  </Text>
                </View>
              </View>

              {l1Note ? (
                <View style={[styles.l1Banner, { backgroundColor: palette.accentSoft }]}>
                  <Text style={{ color: palette.accentSoftText, fontSize: type.bodySmall, lineHeight: 20, fontWeight: '600' }}>
                    {l1Note}
                  </Text>
                </View>
              ) : null}
            </View>
          </ScrollView>

          <View style={[styles.footer, { backgroundColor: palette.canvas, borderTopColor: palette.borderSubtle }]}>
            <ActionButton
              label={`Got it, start ${step.practiceItems.length} quick drills`}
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

  // PHASE 3: MANDATORY SPEAK OUT LOUD GATE (Real pronunciation practice before unlocking milestone!)
  if (phase === 'speak') {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: palette.canvas }]}>
        <View style={styles.flex}>
          <LuminousBackdrop palette={palette} height={280} variant="subtle" />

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
            <Text style={{ color: palette.inkMuted, fontSize: 13.5, fontWeight: '700' }}>
              Speak Out Loud ({step.level})
            </Text>
            <View style={{ width: 40 }} />
          </View>
          {renderPhaseStepper(3)}

          <ScrollView contentContainerStyle={styles.guideScroll} showsVerticalScrollIndicator={false}>
            <SloCompanion
              cards={srsCards}
              palette={palette}
              size="medium"
              mood={finalSpeakScore?.passed || finalSpeakGuided ? 'celebrate' : 'curious'}
              showOrbit={false}
            />

            <Text
              style={{
                color: palette.ink,
                fontSize: type.h1 - 2,
                fontWeight: '800',
                textAlign: 'center',
                letterSpacing: -0.4,
              }}
            >
              Now say it out loud!
            </Text>
            <Text style={{ color: palette.inkMuted, fontSize: type.bodySmall, textAlign: 'center' }}>
              Speaking locks the sentence into active muscle memory.
            </Text>

            <ShadowingExercise
              targetSentence={speakTarget}
              focusTip={tip.coreRule}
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
              label="Claim achievement"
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

  // PHASE 4: ACHIEVEMENT UNLOCKED
  if (phase === 'achieved') {
    const pct = Math.round((correctCount / step.practiceItems.length) * 100);
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: palette.canvas }]}>
        <LuminousBackdrop palette={palette} height={380} variant="hero" />
        <ScrollView contentContainerStyle={styles.achievedScroll}>
          <MotionReveal delayMs={0} distance={8} durationMs={220}>
            <View style={[styles.achieveBadge, { backgroundColor: palette.accentSoft, borderColor: palette.accentPop }]}>
              <AwardMedalIcon size={15} color={palette.accentPop} />
              <Text style={{ color: palette.accentSoftText, fontSize: 12.5, fontWeight: '800' }}>
                Milestone Achieved: {step.achievementName}
              </Text>
            </View>
          </MotionReveal>

          <MotionReveal delayMs={60} distance={8} durationMs={220} style={{ alignItems: 'center' }}>
            <Text
              style={{
                color: palette.ink,
                fontSize: type.display,
                fontWeight: '800',
                letterSpacing: -0.6,
                textAlign: 'center',
                marginTop: 12,
              }}
            >
              Step {step.stepNumber} complete!
            </Text>
            <Text style={{ color: palette.inkMuted, fontSize: type.body, textAlign: 'center', marginTop: 6 }}>
              {pct}% accuracy, +{step.xpReward} XP saved offline.
            </Text>
          </MotionReveal>

          <MotionReveal delayMs={110} distance={8} durationMs={240} style={{ width: '100%', alignItems: 'center' }}>
            <View style={{ marginVertical: 14, width: '100%', alignItems: 'center', position: 'relative' }}>
              <SparkBurst active />
              <SloCompanion
                cards={srsCards}
                palette={palette}
                size="hero"
                mood="celebrate"
                showOrbit
              />
            </View>
          </MotionReveal>

          <View style={{ gap: 10, width: '100%' }}>
            {nextStepInTrack ? (
              <ActionButton
                label={`Next: Step ${nextStepInTrack.stepNumber} (${nextStepInTrack.title})`}
                onPress={() => router.replace(`/step/${nextStepInTrack.id}`)}
                palette={palette}
                variant="primary"
                fontSize={type.body - 0.5}
              />
            ) : null}
            <ActionButton
              label="Back to Path"
              onPress={() => router.replace('/(tabs)')}
              palette={palette}
              variant={nextStepInTrack ? 'outline' : 'primary'}
              fontSize={type.body}
            />
          </View>
        </ScrollView>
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
                    width: `${((itemIndex + (checkedResult ? 1 : 0.2)) / totalItems) * 100}%`,
                  },
                ]}
              />
            </View>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 }}>
              <Text style={{ color: palette.inkMuted, fontSize: 12, fontWeight: '700' }}>
                Step {step.stepNumber}: {step.achievementName} ({itemIndex + 1}/{totalItems})
              </Text>
              {comboCount >= 2 ? (
                <View style={[styles.comboPill, { backgroundColor: palette.accentSoft }]}>
                  <SparkStarIcon size={10} color={palette.accentPop} />
                  <Text style={{ color: palette.accentSoftText, fontSize: 11, fontWeight: '800' }}>
                    {comboCount} in a row
                  </Text>
                </View>
              ) : null}
            </View>
          </View>
        </View>
        {renderPhaseStepper(2)}

        <ScrollView
          style={styles.flex}
          contentContainerStyle={styles.practiceScroll}
          keyboardShouldPersistTaps="handled"
        >
          <Text style={{ color: palette.ink, fontSize: type.h1 - 2, fontWeight: '800', lineHeight: type.lineHeightHeading }}>
            {item.prompt}
          </Text>

          {!checkedResult ? (
            !usedHint ? (
              <Pressable onPress={() => setUsedHint(true)} accessibilityRole="button">
                <Text style={{ color: palette.primaryInk, fontSize: 13.5, fontWeight: '700' }}>
                  Need a hint?
                </Text>
              </Pressable>
            ) : (
              <Text style={{ color: palette.primaryInk, fontSize: 13.5, fontWeight: '600' }}>
                Hint: {item.hint}
              </Text>
            )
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

          {/* Smart Specific Feedback quoting what the user actually wrote + word-by-word diff pills */}
          {checkedResult ? (
            <MotionReveal durationMs={200} distance={8}>
              <View
                style={[
                  styles.feedbackCard,
                  {
                    backgroundColor:
                      checkedResult.status === 'WRONG'
                        ? palette.accentSoft
                        : palette.successSoft,
                    position: 'relative',
                  },
                ]}
              >
                <SparkBurst active={checkedResult.status !== 'WRONG'} />
                <SloCompanion
                  cards={[]}
                  palette={palette}
                  size="compact"
                  mood={checkedResult.status === 'WRONG' ? 'curious' : 'celebrate'}
                  message={checkedResult.specificFeedback}
                />

                {checkedResult.diffTokens.length > 0 ? (
                  <WordDiffStrip tokens={checkedResult.diffTokens} palette={palette} />
                ) : null}

                <View style={{ flexDirection: 'row', gap: 8, marginTop: 10 }}>
                  <ActionButton
                    label="Hear"
                    onPress={() => void speakEnglish(item.expectedAnswer)}
                    palette={palette}
                    variant="secondary"
                    fontSize={13.5}
                    icon={<AudioWaveIcon size={15} color={palette.primarySoftText} />}
                    style={{ flex: 0.7 }}
                  />
                  <ActionButton
                    label={showWhy ? 'Hide note' : 'Why it works'}
                    onPress={() => setShowWhy((v) => !v)}
                    palette={palette}
                    variant="outline"
                    fontSize={13.5}
                    icon={<WhyInfoIcon size={16} color={palette.primaryInk} />}
                    style={{ flex: 1.3 }}
                  />
                </View>
              </View>
            </MotionReveal>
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

        <View style={[styles.footer, { backgroundColor: palette.canvas, borderTopColor: palette.borderSubtle }]}>
          {!checkedResult ? (
            <ActionButton
              label="Check answer"
              onPress={() => void handleCheck()}
              disabled={!canCheck}
              palette={palette}
              variant="primary"
              fontSize={type.body}
            />
          ) : (
            <ActionButton
              label={itemIndex + 1 < totalItems ? 'Continue' : 'Next: Speak aloud →'}
              onPress={() => void handleNext()}
              palette={palette}
              variant="primary"
              fontSize={type.body}
            />
          )}
        </View>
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
  guideScroll: {
    paddingHorizontal: 20,
    paddingBottom: 24,
    gap: 12,
  },
  guideCard: {
    borderRadius: RADII.card,
    borderWidth: 1,
    padding: 18,
    marginTop: 8,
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
    height: 4,
    borderRadius: 2,
    overflow: 'hidden',
  },
  hairlineFill: {
    height: '100%',
    borderRadius: 2,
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
});
