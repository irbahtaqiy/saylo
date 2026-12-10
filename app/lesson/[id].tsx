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
import { SloCompanion, type SloMood } from '../../src/components/companion/SloCompanion';
import { ListenExercise } from '../../src/components/lesson/ListenExercise';
import { MatchPairsExercise } from '../../src/components/lesson/MatchPairsExercise';
import { ShadowingExercise } from '../../src/components/lesson/ShadowingExercise';
import { TypingExercise } from '../../src/components/lesson/TypingExercise';
import { WhyGrammarCard } from '../../src/components/lesson/WhyGrammarCard';
import { WordBankExercise } from '../../src/components/lesson/WordBankExercise';
import { ActionButton, StatusPill } from '../../src/components/ui/Primitives';
import { CloseIcon, WhyInfoIcon } from '../../src/components/ui/SayloIcons';
import { findLessonById } from '../../src/data/curriculum';
import { gradeAnswer, type GradeResult } from '../../src/engine/grader';
import { stopSpeaking } from '../../src/services/speech';
import { useSayloStore } from '../../src/store/useSayloStore';
import { getPalette, getTypography, RADII } from '../../src/theme/tokens';

const EXERCISE_LABELS = {
  word_bank: 'Build the Sentence',
  listen_choose: 'Listen & Choose',
  type_translate: 'Type in English',
  match_pairs: 'Match Pairs',
  shadow_speak: 'Speak & Shadow',
} as const;

export default function LessonPlayerScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ id?: string }>();
  const lessonId = typeof params.id === 'string' ? params.id : '';

  const profile = useSayloStore((s) => s.profile);
  const srsCards = useSayloStore((s) => s.srsCards);
  const recordChallengeAttempt = useSayloStore((s) => s.recordChallengeAttempt);
  const completeLesson = useSayloStore((s) => s.completeLesson);

  const palette = getPalette(profile.themeMode);
  const type = getTypography(profile.fontScale);

  const found = useMemo(() => findLessonById(lessonId), [lessonId]);

  const [stepIndex, setStepIndex] = useState(0);
  const [selectedWordIndices, setSelectedWordIndices] = useState<number[]>([]);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [typedAnswer, setTypedAnswer] = useState('');
  const [matchedPairIds, setMatchedPairIds] = useState<string[]>([]);
  const [pairMismatches, setPairMismatches] = useState(0);
  const [speechTranscript, setSpeechTranscript] = useState('');
  const [guidedConfirmed, setGuidedConfirmed] = useState(false);

  const [usedHint, setUsedHint] = useState(false);
  const [showWhy, setShowWhy] = useState(false);
  const [checkedResult, setCheckedResult] = useState<GradeResult | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [lessonFinished, setLessonFinished] = useState(false);

  const challengeStartRef = useRef<number>(Date.now());

  useEffect(() => {
    challengeStartRef.current = Date.now();
    return () => {
      void stopSpeaking();
    };
  }, [stepIndex]);

  if (!found) {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: palette.canvas }]}>
        <View style={styles.missingWrap}>
          <Text style={{ color: palette.ink, fontSize: type.h1, fontWeight: '800' }}>
            Lesson not found
          </Text>
          <Text style={{ color: palette.inkMuted, fontSize: type.body, marginTop: 6, marginBottom: 16 }}>
            Return to Pulau Saylo and select a landmark lesson.
          </Text>
          <ActionButton
            label="Back to Pulau Saylo"
            onPress={() => router.replace('/(tabs)')}
            palette={palette}
          />
        </View>
      </SafeAreaView>
    );
  }

  const { landmark, lesson } = found;
  const challenge = lesson.challenges[stepIndex];
  const totalChallenges = lesson.challenges.length;

  const canCheck = (() => {
    if (checkedResult !== null) return false;
    switch (challenge.type) {
      case 'word_bank':
        return selectedWordIndices.length > 0;
      case 'listen_choose':
        return selectedOption !== null;
      case 'type_translate':
        return typedAnswer.trim().length > 0;
      case 'match_pairs':
        return matchedPairIds.length === (challenge.pairs?.length ?? 0);
      case 'shadow_speak':
        return guidedConfirmed || speechTranscript.trim().length > 0;
    }
  })();

  const handleToggleWord = (idx: number) => {
    if (checkedResult) return;
    setSelectedWordIndices((prev) =>
      prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]
    );
  };

  const handleCheck = async () => {
    if (!canCheck) return;
    const responseTimeMs = Date.now() - challengeStartRef.current;

    let userAnswer = '';
    let result: GradeResult;

    if (challenge.type === 'word_bank') {
      userAnswer = selectedWordIndices
        .map((i) => challenge.wordBank?.[i] ?? '')
        .join(' ');
      result = gradeAnswer(
        userAnswer,
        challenge.primaryAnswer,
        challenge.acceptedVariants,
        challenge.strictContractions
      );
    } else if (challenge.type === 'listen_choose') {
      userAnswer = selectedOption ?? '';
      result = gradeAnswer(userAnswer, challenge.primaryAnswer);
    } else if (challenge.type === 'type_translate') {
      userAnswer = typedAnswer;
      result = gradeAnswer(
        userAnswer,
        challenge.primaryAnswer,
        challenge.acceptedVariants,
        challenge.strictContractions
      );
    } else if (challenge.type === 'match_pairs') {
      userAnswer = 'matched';
      result = {
        status: pairMismatches > 2 ? 'TYPO_ACCEPTED' : 'EXACT',
        matchedAnswer: 'All pairs matched',
        userEcho: 'All pairs matched',
        typoCount: pairMismatches,
        diffTokens: [],
        typoHint:
          pairMismatches > 0
            ? `Completed with ${pairMismatches} retry attempt(s).`
            : null,
        specificFeedback: 'All pairs matched cleanly.',
        extraPoliteBonus: null,
        partnerReaction: null,
      };
    } else {
      if (speechTranscript.trim().length > 0) {
        userAnswer = speechTranscript;
        result = gradeAnswer(
          speechTranscript,
          challenge.primaryAnswer,
          challenge.acceptedVariants
        );
      } else {
        userAnswer = challenge.primaryAnswer;
        result = {
          status: 'EXACT',
          matchedAnswer: challenge.primaryAnswer,
          userEcho: challenge.primaryAnswer,
          typoCount: 0,
          diffTokens: [],
          typoHint: 'Guided shadowing completed.',
          specificFeedback: 'Guided shadowing completed cleanly.',
          extraPoliteBonus: null,
          partnerReaction: null,
        };
      }
    }

    const isCorrect = result.status !== 'WRONG';
    if (isCorrect) setCorrectCount((c) => c + 1);
    if (!isCorrect) setShowWhy(true);
    setCheckedResult(result);

    await recordChallengeAttempt({
      lessonId: lesson.id,
      challengeId: challenge.id,
      cardIds: challenge.cardIds,
      grammarTipId: challenge.grammarTipId,
      userAnswer,
      expectedAnswer: challenge.primaryAnswer,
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
    if (stepIndex + 1 < totalChallenges) {
      setStepIndex((i) => i + 1);
      setSelectedWordIndices([]);
      setSelectedOption(null);
      setTypedAnswer('');
      setMatchedPairIds([]);
      setPairMismatches(0);
      setSpeechTranscript('');
      setGuidedConfirmed(false);
      setUsedHint(false);
      setShowWhy(false);
      setCheckedResult(null);
      return;
    }

    const accuracy = totalChallenges > 0 ? correctCount / totalChallenges : 1;
    await completeLesson({
      lessonId: lesson.id,
      unitId: landmark.id,
      accuracy,
      xpReward: lesson.xpReward,
      minutes: lesson.estimatedMinutes,
    });
    setLessonFinished(true);
  };

  if (lessonFinished) {
    const accuracyPct = Math.round((correctCount / totalChallenges) * 100);
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: palette.canvas }]}>
        <ScrollView contentContainerStyle={styles.completeScroll}>
          <View style={styles.shell}>
            <StatusPill
              label={`${landmark.name} Updated`}
              bg={palette.accentSoft}
              fg={palette.accentSoftText}
              fontSize={type.caption}
            />
            <Text
              style={{
                color: palette.ink,
                fontSize: type.display,
                fontWeight: '800',
              }}
            >
              Lesson Complete!
            </Text>
            <Text style={{ color: palette.inkMuted, fontSize: type.body }}>
              {lesson.title} is saved offline and your new phrases now orbit Slo.
            </Text>

            <View style={styles.summaryStats}>
              <View
                style={[
                  styles.summaryCard,
                  { backgroundColor: palette.surface, borderColor: palette.borderSubtle },
                ]}
              >
                <Text style={{ color: palette.inkMuted, fontSize: type.caption, fontWeight: '600' }}>
                  Accuracy
                </Text>
                <Text style={{ color: palette.primaryInk, fontSize: type.display, fontWeight: '800' }}>
                  {accuracyPct}%
                </Text>
              </View>
              <View
                style={[
                  styles.summaryCard,
                  { backgroundColor: palette.surface, borderColor: palette.borderSubtle },
                ]}
              >
                <Text style={{ color: palette.inkMuted, fontSize: type.caption, fontWeight: '600' }}>
                  XP earned
                </Text>
                <Text style={{ color: palette.accent, fontSize: type.display, fontWeight: '800' }}>
                  +{lesson.xpReward}
                </Text>
              </View>
            </View>

            <SloCompanion
              cards={srsCards}
              palette={palette}
              size="hero"
              mood="happy"
              message="Your new phrases are now sailing with Slo."
            />

            <ActionButton
              label="Back to Today"
              onPress={() => router.replace('/(tabs)')}
              palette={palette}
              variant="primary"
              fontSize={type.body}
            />
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  const sloMood: SloMood = !checkedResult
    ? 'calm'
    : checkedResult.status === 'WRONG'
    ? 'curious'
    : 'happy';

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: palette.canvas }]}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.shellFull}>
          {/* Top Lesson Header */}
          <View style={styles.topRow}>
            <Pressable
              onPress={() => {
                void stopSpeaking();
                router.replace('/(tabs)');
              }}
              accessibilityRole="button"
              accessibilityLabel="Close lesson and return to island"
              style={({ pressed }) => [
                styles.closeBtn,
                {
                  backgroundColor: palette.surface,
                  borderColor: palette.borderControl,
                  opacity: pressed ? 0.8 : 1,
                },
                Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
              ]}
            >
              <CloseIcon size={20} color={palette.ink} />
            </Pressable>

            <View style={{ flex: 1 }}>
              <View
                style={[
                  styles.progressTrack,
                  { backgroundColor: palette.surfaceAlt },
                ]}
              >
                <View
                  style={[
                    styles.progressFill,
                    {
                      backgroundColor: palette.primaryBright,
                      width: `${((stepIndex + (checkedResult ? 1 : 0.2)) / totalChallenges) * 100}%`,
                    },
                  ]}
                />
              </View>
              <Text
                style={{
                  color: palette.inkMuted,
                  fontSize: type.caption,
                  fontWeight: '700',
                  marginTop: 4,
                }}
              >
                {landmark.name}: {lesson.title} ({stepIndex + 1}/{totalChallenges})
              </Text>
            </View>
          </View>

          <ScrollView
            style={styles.flex}
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
          >
            <StatusPill
              label={EXERCISE_LABELS[challenge.type]}
              bg={palette.primarySoft}
              fg={palette.primarySoftText}
              fontSize={type.caption}
            />

            <Text
              style={{
                color: palette.ink,
                fontSize: type.h1,
                fontWeight: '800',
                lineHeight: type.lineHeightHeading,
              }}
            >
              {challenge.prompt}
            </Text>

            {challenge.hint && !checkedResult ? (
              <View style={styles.hintRow}>
                {!usedHint ? (
                  <Pressable
                    onPress={() => setUsedHint(true)}
                    accessibilityRole="button"
                    style={({ pressed }) => [
                      styles.hintTrigger,
                      {
                        borderColor: palette.borderControl,
                        backgroundColor: palette.surface,
                        opacity: pressed ? 0.8 : 1,
                      },
                      Platform.OS === 'web'
                        ? ({ cursor: 'pointer' } as ViewStyle)
                        : null,
                    ]}
                  >
                    <Text
                      style={{
                        color: palette.primaryInk,
                        fontSize: type.bodySmall,
                        fontWeight: '700',
                      }}
                    >
                      Need a gentle hint?
                    </Text>
                  </Pressable>
                ) : (
                  <View
                    style={[
                      styles.hintBox,
                      { backgroundColor: palette.primarySoft },
                    ]}
                  >
                    <Text
                      style={{
                        color: palette.primarySoftText,
                        fontSize: type.bodySmall,
                        fontWeight: '600',
                      }}
                    >
                      Hint: {challenge.hint}
                    </Text>
                  </View>
                )}
              </View>
            ) : null}

            {/* Active Exercise Component */}
            {challenge.type === 'word_bank' ? (
              <WordBankExercise
                wordBank={challenge.wordBank ?? []}
                selectedIndices={selectedWordIndices}
                onToggleIndex={handleToggleWord}
                disabled={checkedResult !== null}
                palette={palette}
                bodyFontSize={type.body}
              />
            ) : null}

            {challenge.type === 'listen_choose' ? (
              <ListenExercise
                spokenText={challenge.spokenText ?? challenge.primaryAnswer}
                options={challenge.options ?? []}
                selectedOption={selectedOption}
                onSelect={setSelectedOption}
                disabled={checkedResult !== null}
                palette={palette}
                bodyFontSize={type.body}
              />
            ) : null}

            {challenge.type === 'type_translate' ? (
              <TypingExercise
                value={typedAnswer}
                onChangeText={setTypedAnswer}
                onSubmitEditing={() => void handleCheck()}
                spokenText={challenge.spokenText}
                disabled={checkedResult !== null}
                palette={palette}
                bodyFontSize={type.body}
                smallFontSize={type.bodySmall}
              />
            ) : null}

            {challenge.type === 'match_pairs' ? (
              <MatchPairsExercise
                pairs={challenge.pairs ?? []}
                matchedIds={matchedPairIds}
                onMatchFound={(pairId) =>
                  setMatchedPairIds((prev) =>
                    prev.includes(pairId) ? prev : [...prev, pairId]
                  )
                }
                onMismatch={() => setPairMismatches((m) => m + 1)}
                disabled={checkedResult !== null}
                palette={palette}
                bodyFontSize={type.body}
                smallFontSize={type.bodySmall}
              />
            ) : null}

            {challenge.type === 'shadow_speak' ? (
              <ShadowingExercise
                targetSentence={challenge.spokenText ?? challenge.primaryAnswer}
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

            {/* Instant Grading Feedback Banner */}
            {checkedResult ? (
              <View
                style={[
                  styles.feedbackBox,
                  {
                    backgroundColor:
                      checkedResult.status === 'WRONG'
                        ? palette.dangerSoft
                        : palette.successSoft,
                    borderColor:
                      checkedResult.status === 'WRONG'
                        ? palette.danger
                        : palette.success,
                  },
                ]}
              >
                <SloCompanion
                  cards={[]}
                  palette={palette}
                  size="compact"
                  mood={sloMood}
                  message={checkedResult.specificFeedback}
                />

                <ActionButton
                  label={showWhy ? 'Hide "Why?" Grammar Card' : 'Why? Explain This Rule'}
                  onPress={() => setShowWhy((v) => !v)}
                  palette={palette}
                  variant="outline"
                  fontSize={type.bodySmall}
                  icon={<WhyInfoIcon size={17} color={palette.primaryInk} />}
                  style={{ marginTop: 10 }}
                />
              </View>
            ) : null}

            {showWhy ? (
              <WhyGrammarCard
                tipId={challenge.grammarTipId}
                nativeLanguage={profile.nativeLanguage}
                palette={palette}
                bodyFontSize={type.body}
                smallFontSize={type.bodySmall}
              />
            ) : null}
          </ScrollView>

          {/* Bottom Check / Continue Bar */}
          <View
            style={[
              styles.footer,
              {
                borderTopColor: palette.borderSubtle,
                backgroundColor: palette.canvas,
              },
            ]}
          >
            {!checkedResult ? (
              <ActionButton
                label="Check Answer"
                onPress={() => void handleCheck()}
                disabled={!canCheck}
                palette={palette}
                variant="primary"
                fontSize={type.body}
              />
            ) : (
              <ActionButton
                label={
                  stepIndex + 1 < totalChallenges
                    ? 'Next Challenge'
                    : 'Finish Lesson'
                }
                onPress={() => void handleNext()}
                palette={palette}
                variant="primary"
                fontSize={type.body}
              />
            )}
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  flex: { flex: 1 },
  shell: {
    width: '100%',
    maxWidth: 680,
    alignSelf: 'center',
    gap: 14,
  },
  shellFull: {
    flex: 1,
    width: '100%',
    maxWidth: 680,
    alignSelf: 'center',
  },
  missingWrap: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 10,
  },
  closeBtn: {
    width: 44,
    height: 44,
    borderRadius: 12,
    borderWidth: 1.25,
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressTrack: {
    height: 4,
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 5,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 28,
    gap: 14,
  },
  hintRow: {
    alignItems: 'flex-start',
  },
  hintTrigger: {
    minHeight: 42,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: 1.25,
    borderRadius: 10,
    justifyContent: 'center',
  },
  hintBox: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
  },
  feedbackBox: {
    borderRadius: RADII.card,
    borderWidth: 1.5,
    padding: 12,
    marginTop: 6,
  },
  footer: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderTopWidth: 1,
  },
  completeScroll: {
    paddingHorizontal: 18,
    paddingTop: 28,
    paddingBottom: 36,
  },
  summaryStats: {
    flexDirection: 'row',
    gap: 10,
  },
  summaryCard: {
    flex: 1,
    borderRadius: RADII.card,
    borderWidth: 1.25,
    padding: 16,
  },
});
