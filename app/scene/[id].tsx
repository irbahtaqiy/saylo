import React, { useEffect, useMemo, useRef, useState } from 'react';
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
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { SloCompanion } from '../../src/components/companion/SloCompanion';
import { TappableSentence } from '../../src/components/lesson/TappableSentence';
import { WhyGrammarCard } from '../../src/components/lesson/WhyGrammarCard';
import { WordDiffStrip } from '../../src/components/lesson/WordDiffPill';
import { LuminousBackdrop } from '../../src/components/ui/LuminousBackdrop';
import { MotionReveal } from '../../src/components/ui/MotionPrimitives';
import { ActionButton } from '../../src/components/ui/Primitives';
import { VoiceWaveBars } from '../../src/components/ui/VoiceWaveBars';
import {
  AudioWaveIcon,
  CheckMarkIcon,
  CloseIcon,
  MicIcon,
  SlowPaceIcon,
  WhyInfoIcon,
} from '../../src/components/ui/SayloIcons';
import { SparkBurst } from '../../src/components/ui/SparkBurst';
import { findSceneById } from '../../src/data/scenes';
import { gradeAnswer, type DiffToken, type GradeResult } from '../../src/engine/grader';
import { triggerHaptic } from '../../src/services/haptics';
import {
  playAchievementFanfare,
  playGentleRetry,
  playSuccessChime,
  playTapPop,
} from '../../src/services/sound';
import {
  isLiveSpeechRecognitionSupported,
  speakEnglish,
  startSpeechCapture,
  stopSpeaking,
} from '../../src/services/speech';
import { useSayloStore } from '../../src/store/useSayloStore';
import { getPalette, getTypography, RADII } from '../../src/theme/tokens';

type ReplyMode = 'build' | 'type' | 'speak';

interface CompletedTurnLog {
  turnId: string;
  speakerName: string;
  speakerLine: string;
  userLine: string;
  wasExact: boolean;
  feedbackNote: string | null;
  partnerReaction: string | null;
  diffTokens?: DiffToken[];
}

export default function LiveSceneScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ id?: string }>();
  const sceneId = typeof params.id === 'string' ? params.id : '';

  const profile = useSayloStore((s) => s.profile);
  const srsCards = useSayloStore((s) => s.srsCards);
  const recordChallengeAttempt = useSayloStore((s) => s.recordChallengeAttempt);
  const completeLesson = useSayloStore((s) => s.completeLesson);

  const palette = getPalette(profile.themeMode);
  const type = getTypography(profile.fontScale);

  const scene = useMemo(() => findSceneById(sceneId), [sceneId]);

  const [turnIndex, setTurnIndex] = useState(0);
  const [replyMode, setReplyMode] = useState<ReplyMode>('build');
  const [selectedWordIndices, setSelectedWordIndices] = useState<number[]>([]);
  const [typedReply, setTypedReply] = useState('');
  const [spokenTranscript, setSpokenTranscript] = useState('');
  const [shadowConfirmed, setShadowConfirmed] = useState(false);
  const [listeningMic, setListeningMic] = useState(false);
  const [speakingPartner, setSpeakingPartner] = useState(false);
  const [micNote, setMicNote] = useState<string | null>(null);

  const [usedHint, setUsedHint] = useState(false);
  const [showWhy, setShowWhy] = useState(false);
  const [softCorrection, setSoftCorrection] = useState<GradeResult | null>(null);
  const [history, setHistory] = useState<CompletedTurnLog[]>([]);
  const [cleanTurns, setCleanTurns] = useState(0);
  const [sceneStamped, setSceneStamped] = useState(false);

  const turnStartRef = useRef<number>(Date.now());
  const stopMicRef = useRef<(() => void) | null>(null);
  const sendLockRef = useRef(false);
  const sceneScrollRef = useRef<React.ComponentRef<typeof ScrollView> | null>(null);
  const supportsMic = isLiveSpeechRecognitionSupported();

  useEffect(() => {
    turnStartRef.current = Date.now();
    return () => {
      void stopSpeaking();
      stopMicRef.current?.();
    };
  }, [turnIndex]);

  if (!scene) {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: palette.canvas }]}>
        <View style={styles.missingCenter}>
          <Text style={{ color: palette.ink, fontSize: type.h1, fontWeight: '800' }}>
            Scene not found
          </Text>
          <ActionButton
            label="Back to Practice"
            onPress={() => router.replace('/(tabs)/practice')}
            palette={palette}
            variant="primary"
            style={{ marginTop: 16 }}
          />
        </View>
      </SafeAreaView>
    );
  }

  const currentTurn = scene.turns[turnIndex];
  const totalTurns = scene.turns.length;

  const currentDraftText = (() => {
    if (replyMode === 'build') {
      return selectedWordIndices
        .map((idx) => currentTurn.wordTiles[idx] ?? '')
        .join(' ')
        .trim();
    }
    if (replyMode === 'type') return typedReply.trim();
    if (spokenTranscript.trim().length > 0) return spokenTranscript.trim();
    return shadowConfirmed ? currentTurn.expectedReply : '';
  })();

  const advanceConversation = async (
    finalUserLine: string,
    wasExact: boolean,
    feedbackNote: string | null,
    partnerReaction: string | null,
    diffTokens?: DiffToken[]
  ) => {
    const nextHistory: CompletedTurnLog[] = [
      ...history,
      {
        turnId: currentTurn.id,
        speakerName: currentTurn.speakerName,
        speakerLine: currentTurn.speakerLine,
        userLine: finalUserLine,
        wasExact,
        feedbackNote,
        partnerReaction,
        diffTokens,
      },
    ];
    setHistory(nextHistory);

    const nextClean = wasExact ? cleanTurns + 1 : cleanTurns;
    setCleanTurns(nextClean);

    if (turnIndex + 1 < totalTurns) {
      setTurnIndex((i) => i + 1);
      setSelectedWordIndices([]);
      setTypedReply('');
      setSpokenTranscript('');
      setShadowConfirmed(false);
      setUsedHint(false);
      setShowWhy(false);
      setSoftCorrection(null);
      setMicNote(null);
      setTimeout(() => {
        sceneScrollRef.current?.scrollToEnd({ animated: true });
      }, 90);
      return;
    }

    await completeLesson({
      lessonId: `scene-${scene.id}`,
      unitId: scene.id,
      accuracy: totalTurns > 0 ? nextClean / totalTurns : 1,
      xpReward: scene.xpReward,
      minutes: scene.estimatedMinutes,
    });
    playAchievementFanfare();
    setSceneStamped(true);
  };

  const handleSendReply = async () => {
    if (sendLockRef.current || currentDraftText.length === 0) return;
    sendLockRef.current = true;
    setTimeout(() => {
      sendLockRef.current = false;
    }, 340);
    const responseTimeMs = Date.now() - turnStartRef.current;

    const result = gradeAnswer(
      currentDraftText,
      currentTurn.expectedReply,
      currentTurn.acceptedVariants
    );
    const isCorrect = result.status !== 'WRONG';

    await recordChallengeAttempt({
      lessonId: `scene-${scene.id}`,
      challengeId: currentTurn.id,
      cardIds: currentTurn.cardIds,
      grammarTipId: currentTurn.grammarTipId,
      userAnswer: currentDraftText,
      expectedAnswer: currentTurn.expectedReply,
      telemetry: {
        correct: isCorrect,
        usedHint,
        hadTypo: result.status === 'TYPO_ACCEPTED',
        responseTimeMs,
      },
    });

    if (isCorrect) {
      playSuccessChime();
      triggerHaptic('success');
      if (result.partnerReaction) {
        void speakEnglish(result.partnerReaction);
      }
      const noteParts = [result.typoHint, result.extraPoliteBonus].filter(Boolean);
      await advanceConversation(
        currentDraftText,
        true,
        noteParts.length > 0 ? noteParts.join(' ') : null,
        result.partnerReaction,
        result.status === 'TYPO_ACCEPTED' ? result.diffTokens : undefined
      );
    } else {
      playGentleRetry();
      triggerHaptic('error');
      setSoftCorrection(result);
      setShowWhy(true);
    }
  };

  const toggleMic = () => {
    if (listeningMic) {
      stopMicRef.current?.();
      setListeningMic(false);
      return;
    }
    setMicNote(null);
    setListeningMic(true);
    stopMicRef.current = startSpeechCapture({
      onTranscript: (text) => {
        setSpokenTranscript(text);
        setListeningMic(false);
      },
      onError: (msg) => {
        setMicNote(msg);
        setListeningMic(false);
      },
      onEnd: () => setListeningMic(false),
    });
  };

  // Collectible Saylo Boarding-Pass Stamp upon finishing the 3-turn dialogue.
  if (sceneStamped) {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: palette.canvas }]}>
        <LuminousBackdrop palette={palette} height={320} variant="hero" />
        <ScrollView contentContainerStyle={styles.stampScroll} showsVerticalScrollIndicator={false}>
          <MotionReveal delayMs={40} distance={8} durationMs={240}>
            <View style={{ alignItems: 'center', marginBottom: 8, position: 'relative' }}>
              <SparkBurst active />
              <SloCompanion
                cards={srsCards}
                palette={palette}
                size="hero"
                mood="celebrate"
                speechBubble={`Stamped! You handled ${scene.shortTab}.`}
              />
            </View>
          </MotionReveal>

          {/* Collectible Notched Roleplay Boarding Pass */}
          <View
            style={[
              styles.stampPassCard,
              {
                backgroundColor: palette.surface,
                borderColor: palette.borderSubtle,
              },
              Platform.OS === 'web'
                ? ({
                    boxShadow:
                      palette.mode === 'dark'
                        ? '0 14px 36px rgba(0, 0, 0, 0.34)'
                        : '0 14px 36px rgba(14, 116, 178, 0.10)',
                  } as unknown as ViewStyle)
                : null,
            ]}
          >
            <Text
              pointerEvents="none"
              style={[
                styles.stampWatermark,
                {
                  color:
                    palette.mode === 'dark'
                      ? 'rgba(56, 189, 248, 0.10)'
                      : 'rgba(56, 189, 248, 0.15)',
                },
              ]}
            >
              {scene.cefr}
            </Text>

            <View style={styles.stampTopRow}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <View style={[styles.sceneLiveDot, { backgroundColor: palette.accentPop }]} />
                <Text style={{ color: palette.inkMuted, fontSize: 11, fontWeight: '800', letterSpacing: 1 }}>
                  {scene.locationLabel.toUpperCase()}
                </Text>
              </View>
              <View style={[styles.hotPinkStamp, { borderColor: palette.accentPop }]}>
                <Text style={{ color: palette.accentPop, fontSize: 10.5, fontWeight: '800', letterSpacing: 1 }}>
                  STAMPED
                </Text>
              </View>
            </View>

            <Text
              style={{
                color: palette.ink,
                fontSize: 22,
                fontWeight: '800',
                letterSpacing: -0.5,
                marginTop: 10,
              }}
            >
              {scene.title}
            </Text>
            <Text style={{ color: palette.primaryInk, fontSize: 12.5, fontWeight: '700', marginTop: 2 }}>
              +{scene.xpReward} XP · Saved to your Saylo Passport
            </Text>

            {/* Perforated Seam */}
            <View style={styles.passSeamWrap}>
              <View style={[styles.passNotchLeft, { backgroundColor: palette.canvas, borderColor: palette.borderSubtle }]} />
              <View style={[styles.passDashed, { borderColor: palette.borderSubtle }]} />
              <View style={[styles.passNotchRight, { backgroundColor: palette.canvas, borderColor: palette.borderSubtle }]} />
            </View>

            <Text style={{ color: palette.inkMuted, fontSize: 11, fontWeight: '800', letterSpacing: 0.8, marginBottom: 6 }}>
              LINES YOU REHEARSED
            </Text>
            {history.map((item, idx) => (
              <View
                key={item.turnId}
                style={[
                  styles.receiptRow,
                  idx < history.length - 1
                    ? { borderBottomWidth: 1, borderBottomColor: palette.borderSubtle }
                    : null,
                ]}
              >
                <CheckMarkIcon size={15} color={palette.primaryInk} />
                <Text style={{ color: palette.ink, fontSize: type.bodySmall + 0.5, fontWeight: '600', flex: 1 }}>
                  “{item.userLine}”
                </Text>
              </View>
            ))}
          </View>

          <View style={{ marginTop: 20, gap: 10 }}>
            <ActionButton
              label="Back to Practice"
              onPress={() => router.replace('/(tabs)/practice')}
              palette={palette}
              variant="primary"
              fontSize={type.body}
            />
            <ActionButton
              label="Back to Learn Path"
              onPress={() => router.replace('/(tabs)')}
              palette={palette}
              variant="outline"
              fontSize={type.body}
            />
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: palette.canvas }]}>
      <LuminousBackdrop palette={palette} height={240} variant="subtle" />
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {/* Serene Top Bar + 3-Segment Hairline Turn Indicator */}
        <View style={styles.topBar}>
          <Pressable
            onPress={() => {
              void stopSpeaking();
              router.replace('/(tabs)/practice');
            }}
            accessibilityRole="button"
            accessibilityLabel="Leave scene"
            style={({ pressed }) => [
              styles.closeCircle,
              { backgroundColor: palette.surfaceAlt, opacity: pressed ? 0.78 : 1 },
              Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
            ]}
          >
            <CloseIcon size={18} color={palette.ink} />
          </Pressable>

          <View style={{ flex: 1 }}>
            <Text style={{ color: palette.ink, fontSize: 15, fontWeight: '700' }}>
              {scene.partnerRole}
            </Text>
            <View style={styles.turnSegments}>
              {scene.turns.map((t, i) => (
                <View
                  key={t.id}
                  style={[
                    styles.turnSeg,
                    {
                      backgroundColor:
                        i < turnIndex
                          ? palette.primaryBright
                          : i === turnIndex
                          ? palette.accentPop
                          : palette.surfaceAlt,
                    },
                  ]}
                />
              ))}
            </View>
          </View>

          <Text style={{ color: palette.inkMuted, fontSize: 12.5, fontWeight: '700' }}>
            {turnIndex + 1}/{totalTurns}
          </Text>
        </View>

        {/* Live Dialogue Stream */}
        <ScrollView
          ref={sceneScrollRef}
          style={styles.flex}
          contentContainerStyle={styles.chatScroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Previous Completed Turns */}
          {history.map((item) => (
            <View key={item.turnId} style={styles.turnPair}>
              <View style={[styles.partnerBubble, { backgroundColor: palette.surfaceAlt }]}>
                <Text style={{ color: palette.inkMuted, fontSize: 12, fontWeight: '700' }}>
                  {item.speakerName}
                </Text>
                <Text style={{ color: palette.ink, fontSize: type.bodySmall + 0.5, marginTop: 2 }}>
                  {item.speakerLine}
                </Text>
              </View>

              <View
                style={[
                  styles.userBubble,
                  {
                    backgroundColor: palette.canvas,
                    borderColor: palette.borderSubtle,
                  },
                ]}
              >
                <Text style={{ color: palette.ink, fontSize: type.bodySmall + 0.5, fontWeight: '600' }}>
                  {item.userLine}
                </Text>
                {item.feedbackNote ? (
                  <Text style={{ color: palette.primaryInk, fontSize: 12, marginTop: 4, fontWeight: '600' }}>
                    {item.feedbackNote}
                  </Text>
                ) : null}
                {item.diffTokens && item.diffTokens.length > 0 ? (
                  <WordDiffStrip tokens={item.diffTokens} palette={palette} fontSize={12} />
                ) : null}
              </View>

              {item.partnerReaction ? (
                <View style={[styles.partnerBubble, { backgroundColor: palette.primarySoft }]}>
                  <Text style={{ color: palette.primarySoftText, fontSize: 12, fontWeight: '700' }}>
                    {item.speakerName}
                  </Text>
                  <Text style={{ color: palette.primarySoftText, fontSize: type.bodySmall, marginTop: 2 }}>
                    {item.partnerReaction}
                  </Text>
                </View>
              ) : null}
            </View>
          ))}

          {/* Active Partner Turn */}
          <View
            style={[
              styles.activePartnerCard,
              {
                backgroundColor: palette.surface,
                borderColor: palette.borderSubtle,
              },
            ]}
          >
            <View style={styles.partnerTopRow}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <Text style={{ color: palette.primaryInk, fontSize: 12.5, fontWeight: '800' }}>
                  {currentTurn.speakerName}
                </Text>
                <VoiceWaveBars
                  active={speakingPartner}
                  compact
                  skyColor={palette.primaryBright}
                  pinkColor={palette.accentPop}
                />
              </View>
              <View style={styles.partnerAudioBtns}>
                <Pressable
                  onPress={() => {
                    playTapPop();
                    setSpeakingPartner(true);
                    void speakEnglish(currentTurn.speakerLine, {
                      onDone: () => setSpeakingPartner(false),
                    });
                  }}
                  accessibilityRole="button"
                  accessibilityLabel="Hear partner line"
                  style={[styles.tinyAudioBtn, { backgroundColor: palette.surface }]}
                >
                  <AudioWaveIcon size={15} color={palette.primaryInk} />
                </Pressable>
                <Pressable
                  onPress={() => {
                    playTapPop();
                    setSpeakingPartner(true);
                    void speakEnglish(currentTurn.speakerLine, {
                      slow: true,
                      onDone: () => setSpeakingPartner(false),
                    });
                  }}
                  accessibilityRole="button"
                  accessibilityLabel="Hear partner line slowly"
                  style={[styles.tinyAudioBtn, { backgroundColor: palette.surface }]}
                >
                  <SlowPaceIcon size={15} color={palette.inkMuted} />
                </Pressable>
              </View>
            </View>

            <View style={{ marginTop: 8 }}>
              <TappableSentence
                sentence={currentTurn.speakerLine}
                palette={palette}
                nativeLanguage={profile.nativeLanguage}
                fontSize={type.h2 - 1}
                showTranslateToggle
              />
            </View>
          </View>

          {/* Calm Goal Cue for Your Turn */}
          <View style={styles.cueBlock}>
            <Text style={{ color: palette.ink, fontSize: type.body, fontWeight: '700' }}>
              Your reply: {currentTurn.goalInstruction}
            </Text>
            <Text style={{ color: palette.inkMuted, fontSize: type.bodySmall, marginTop: 3 }}>
              {currentTurn.situationCue}
            </Text>

            {!usedHint ? (
              <Pressable
                onPress={() => setUsedHint(true)}
                accessibilityRole="button"
                style={({ pressed }) => [
                  styles.inlineHintLink,
                  { opacity: pressed ? 0.65 : 1 },
                  Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
                ]}
              >
                <Text style={{ color: palette.primaryInk, fontSize: 13, fontWeight: '700' }}>
                  Show hint
                </Text>
              </Pressable>
            ) : (
              <Text style={{ color: palette.primaryInk, fontSize: 13.5, fontWeight: '600', marginTop: 6 }}>
                Hint: {currentTurn.hint}
              </Text>
            )}
          </View>

          {/* Clean Studio Inline Correction Card (Strict 60-30-10 white + sky bar + pink beacon) */}
          {softCorrection ? (
            <MotionReveal durationMs={200} distance={8}>
              <View
                style={[
                  styles.gentleCoachCard,
                  {
                    backgroundColor: palette.surface,
                    borderColor: palette.borderSubtle,
                    borderLeftColor: palette.primaryBright,
                  },
                ]}
              >
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <View style={[styles.sceneLiveDot, { backgroundColor: palette.accentPop }]} />
                  <Text style={{ color: palette.ink, fontSize: 14, fontWeight: '700', flex: 1, lineHeight: 20 }}>
                    {softCorrection.specificFeedback}
                  </Text>
                </View>

                {softCorrection.diffTokens.length > 0 ? (
                  <WordDiffStrip tokens={softCorrection.diffTokens} palette={palette} />
                ) : null}

                <View style={styles.coachActions}>
                  <ActionButton
                    label={showWhy ? 'Hide Why' : 'Why?'}
                    onPress={() => setShowWhy((v) => !v)}
                    palette={palette}
                    variant="outline"
                    fontSize={13.5}
                    icon={<WhyInfoIcon size={16} color={palette.primaryInk} />}
                    style={{ flex: 1 }}
                  />
                  <ActionButton
                    label="Use & continue"
                    onPress={() =>
                      void advanceConversation(
                        currentTurn.expectedReply,
                        false,
                        null,
                        null
                      )
                    }
                    palette={palette}
                    variant="primary"
                    fontSize={13.5}
                    style={{ flex: 1.4 }}
                  />
                </View>

                {showWhy ? (
                  <WhyGrammarCard
                    tipId={currentTurn.grammarTipId}
                    nativeLanguage={profile.nativeLanguage}
                    palette={palette}
                    bodyFontSize={type.body}
                    smallFontSize={type.bodySmall}
                  />
                ) : null}
              </View>
            </MotionReveal>
          ) : null}
        </ScrollView>

        {/* Thumb-Zone 3-Mode Composer (Build | Type | Speak) + Unexpected Hot Pink Send */}
        <View
          style={[
            styles.composerDock,
            {
              backgroundColor: palette.surface,
              borderTopColor: palette.borderSubtle,
            },
          ]}
        >
          <View style={[styles.modeStrip, { backgroundColor: palette.surfaceAlt }]}>
            {(
              [
                { id: 'build', label: 'Build' },
                { id: 'type', label: 'Type' },
                { id: 'speak', label: 'Speak' },
              ] as const
            ).map((m) => {
              const active = replyMode === m.id;
              return (
                <Pressable
                  key={m.id}
                  onPress={() => {
                    playTapPop();
                    setReplyMode(m.id);
                    setSoftCorrection(null);
                  }}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: active }}
                  style={[
                    styles.modeBtn,
                    { backgroundColor: active ? palette.surface : 'transparent' },
                    Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
                  ]}
                >
                  <Text
                    style={{
                      color: active ? palette.primarySoftText : palette.inkMuted,
                      fontSize: 13,
                      fontWeight: active ? '800' : '600',
                    }}
                  >
                    {m.label}
                  </Text>
                  {active ? (
                    <View style={[styles.modeActiveDot, { backgroundColor: palette.accentPop }]} />
                  ) : null}
                </Pressable>
              );
            })}
          </View>

          {replyMode === 'build' ? (
            <View style={{ gap: 10 }}>
              <View style={[styles.trayBox, { backgroundColor: palette.surfaceAlt }]}>
                {selectedWordIndices.length === 0 ? (
                  <Text style={{ color: palette.inkMuted, fontSize: 13.5 }}>
                    Tap words below to compose your reply
                  </Text>
                ) : (
                  <View style={styles.tileWrap}>
                    {selectedWordIndices.map((idx) => (
                      <Pressable
                        key={`sel-${idx}`}
                        onPress={() =>
                          setSelectedWordIndices((prev) =>
                            prev.filter((i) => i !== idx)
                          )
                        }
                        style={[styles.wordChip, { backgroundColor: palette.primary }]}
                      >
                        <Text style={{ color: palette.primaryText, fontSize: 14, fontWeight: '700' }}>
                          {currentTurn.wordTiles[idx]}
                        </Text>
                      </Pressable>
                    ))}
                  </View>
                )}
              </View>

              <View style={styles.tileWrap}>
                {currentTurn.wordTiles.map((word, idx) => {
                  const used = selectedWordIndices.includes(idx);
                  return (
                    <Pressable
                      key={`opt-${idx}-${word}`}
                      disabled={used}
                      onPress={() => {
                        playTapPop();
                        setSoftCorrection(null);
                        setSelectedWordIndices((prev) => [...prev, idx]);
                      }}
                      style={({ pressed }) => [
                        styles.wordChip,
                        {
                          backgroundColor: used ? palette.surfaceAlt : palette.surface,
                          borderColor: palette.borderSubtle,
                          borderWidth: 1,
                          borderBottomWidth: used || pressed ? 1 : 2.5,
                          borderBottomColor: used ? palette.borderSubtle : palette.borderControl,
                          opacity: used ? 0.32 : 1,
                          transform: [{ scale: pressed && !used ? 0.96 : 1 }],
                        },
                        Platform.OS === 'web' && !used
                          ? ({ cursor: 'pointer' } as ViewStyle)
                          : null,
                      ]}
                    >
                      <Text style={{ color: palette.ink, fontSize: 14, fontWeight: '600' }}>
                        {word}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          ) : null}

          {replyMode === 'type' ? (
            <View style={{ gap: 6 }}>
              <TextInput
                value={typedReply}
                onChangeText={(txt) => {
                  setSoftCorrection(null);
                  setTypedReply(txt);
                }}
                onSubmitEditing={() => void handleSendReply()}
                placeholder="Type your English reply (typos forgiven)..."
                placeholderTextColor={palette.inkMuted}
                accessibilityLabel="Type your English reply"
                style={[
                  styles.typeInput,
                  {
                    backgroundColor: palette.surfaceAlt,
                    color: palette.ink,
                    fontSize: type.body,
                  },
                ]}
              />
            </View>
          ) : null}

          {replyMode === 'speak' ? (
            <View style={{ gap: 8 }}>
              <View style={[styles.speakPreview, { backgroundColor: palette.surfaceAlt }]}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Text style={{ color: palette.inkMuted, fontSize: 12.5, fontWeight: '600' }}>
                    {listeningMic ? 'Listening to your voice...' : 'Say aloud:'}
                  </Text>
                  <VoiceWaveBars
                    active={listeningMic}
                    compact
                    skyColor={palette.primaryBright}
                    pinkColor={palette.accentPop}
                  />
                </View>
                <Text style={{ color: palette.ink, fontSize: type.body, fontWeight: '700', marginTop: 4 }}>
                  "{currentTurn.expectedReply}"
                </Text>
              </View>
              <View style={styles.speakBtnRow}>
                <ActionButton
                  label="Hear model"
                  onPress={() => void speakEnglish(currentTurn.expectedReply)}
                  palette={palette}
                  variant="secondary"
                  fontSize={13.5}
                  icon={<AudioWaveIcon size={16} color={palette.primarySoftText} />}
                  style={{ flex: 1 }}
                />
                {supportsMic ? (
                  <ActionButton
                    label={listeningMic ? 'Listening...' : 'Mic'}
                    onPress={toggleMic}
                    palette={palette}
                    variant={listeningMic ? 'danger' : 'outline'}
                    fontSize={13.5}
                    icon={
                      <MicIcon
                        size={16}
                        color={listeningMic ? palette.dangerText : palette.ink}
                      />
                    }
                    style={{ flex: 1 }}
                  />
                ) : (
                  <ActionButton
                    label={shadowConfirmed ? 'Ready' : 'I said it aloud'}
                    onPress={() => setShadowConfirmed(true)}
                    palette={palette}
                    variant={shadowConfirmed ? 'primary' : 'outline'}
                    fontSize={13.5}
                    style={{ flex: 1.2 }}
                  />
                )}
              </View>
              {spokenTranscript ? (
                <Text style={{ color: palette.primaryInk, fontSize: 13, fontWeight: '600' }}>
                  Heard: "{spokenTranscript}"
                </Text>
              ) : null}
              {micNote ? (
                <Text style={{ color: palette.inkMuted, fontSize: 12.5 }}>{micNote}</Text>
              ) : null}
              {supportsMic && !spokenTranscript ? (
                <Pressable
                  onPress={() => setShadowConfirmed(true)}
                  accessibilityRole="button"
                >
                  <Text style={{ color: palette.primaryInk, fontSize: 13, fontWeight: '600' }}>
                    {shadowConfirmed
                      ? 'Offline shadowing marked ready'
                      : 'Or practice offline without mic'}
                  </Text>
                </Pressable>
              ) : null}
            </View>
          ) : null}

          {/* Unexpected Electric Hot Pink Send Trigger */}
          <ActionButton
            label="Send reply"
            onPress={() => void handleSendReply()}
            disabled={currentDraftText.length === 0}
            palette={palette}
            variant="primary"
            fontSize={type.body}
          />
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  flex: { flex: 1 },
  missingCenter: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 18,
    paddingTop: 12,
    paddingBottom: 10,
  },
  closeCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  turnSegments: {
    flexDirection: 'row',
    gap: 5,
    marginTop: 6,
  },
  turnSeg: {
    flex: 1,
    height: 3.5,
    borderRadius: 2,
  },
  chatScroll: {
    paddingHorizontal: 18,
    paddingTop: 8,
    paddingBottom: 24,
    gap: 14,
  },
  turnPair: {
    gap: 8,
  },
  partnerBubble: {
    alignSelf: 'flex-start',
    maxWidth: '86%',
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  userBubble: {
    alignSelf: 'flex-end',
    maxWidth: '86%',
    borderRadius: 18,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  activePartnerCard: {
    borderRadius: 22,
    borderWidth: 1,
    padding: 18,
  },
  partnerTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  partnerAudioBtns: {
    flexDirection: 'row',
    gap: 6,
  },
  tinyAudioBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cueBlock: {
    paddingHorizontal: 4,
  },
  inlineHintLink: {
    marginTop: 6,
    alignSelf: 'flex-start',
    paddingVertical: 4,
  },
  gentleCoachCard: {
    borderRadius: 18,
    borderWidth: 1,
    borderLeftWidth: 3.5,
    padding: 15,
    gap: 10,
  },
  sceneLiveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  modeActiveDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
  },
  coachActions: {
    flexDirection: 'row',
    gap: 8,
  },
  composerDock: {
    borderTopWidth: 1,
    paddingHorizontal: 18,
    paddingTop: 12,
    paddingBottom: 16,
    gap: 12,
  },
  modeStrip: {
    flexDirection: 'row',
    borderRadius: 14,
    padding: 4,
    gap: 4,
  },
  modeBtn: {
    flex: 1,
    minHeight: 38,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  trayBox: {
    minHeight: 54,
    borderRadius: 16,
    padding: 10,
    justifyContent: 'center',
  },
  tileWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 7,
  },
  wordChip: {
    minHeight: 38,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 12,
    justifyContent: 'center',
  },
  typeInput: {
    minHeight: 50,
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  speakPreview: {
    borderRadius: 14,
    padding: 12,
  },
  speakBtnRow: {
    flexDirection: 'row',
    gap: 8,
  },
  stampScroll: {
    paddingHorizontal: 20,
    paddingTop: 14,
    paddingBottom: 36,
  },
  stampPassCard: {
    borderRadius: 26,
    borderWidth: 1,
    paddingHorizontal: 18,
    paddingTop: 16,
    paddingBottom: 14,
    position: 'relative',
    overflow: 'hidden',
  },
  stampWatermark: {
    position: 'absolute',
    right: 12,
    top: 32,
    fontSize: 74,
    fontWeight: '800',
    letterSpacing: -3,
    lineHeight: 76,
  },
  passSeamWrap: {
    position: 'relative',
    height: 22,
    justifyContent: 'center',
    marginHorizontal: -18,
    marginVertical: 12,
  },
  passDashed: {
    borderTopWidth: 1,
    borderStyle: 'dashed',
    marginHorizontal: 14,
  },
  passNotchLeft: {
    position: 'absolute',
    left: -10,
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1,
  },
  passNotchRight: {
    position: 'absolute',
    right: -10,
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1,
  },
  stampTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  hotPinkStamp: {
    borderWidth: 1.5,
    borderRadius: 8,
    paddingHorizontal: 9,
    paddingVertical: 3,
    transform: [{ rotate: '-3deg' }],
  },
  receiptBox: {
    borderRadius: 20,
    padding: 16,
  },
  receiptRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 10,
  },
});
