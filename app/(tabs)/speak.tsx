import React, { useMemo, useRef, useState } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type ViewStyle,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { SloCompanion } from '../../src/components/companion/SloCompanion';
import { ShadowingExercise } from '../../src/components/lesson/ShadowingExercise';
import { WordDiffStrip } from '../../src/components/lesson/WordDiffPill';
import { AmbientAuraBackground } from '../../src/components/ui/AmbientAuraBackground';
import { LiveWaveform } from '../../src/components/ui/LiveWaveform';
import { MotionReveal } from '../../src/components/ui/MotionPrimitives';
import { ActionButton } from '../../src/components/ui/Primitives';
import { AudioWaveIcon, MicIcon, SlowPaceIcon } from '../../src/components/ui/SayloIcons';
import { SparkBurst } from '../../src/components/ui/SparkBurst';
import {
  getShadowDrillsByLevel,
  getVoicePromptForLevel,
} from '../../src/data/speakDrills';
import { gradeAnswer, type GradeResult } from '../../src/engine/grader';
import { scorePronunciation } from '../../src/engine/pronunciation';
import { triggerHaptic } from '../../src/services/haptics';
import { playGentleRetry, playSuccessChime, playTapPop } from '../../src/services/sound';
import {
  isLiveSpeechRecognitionSupported,
  speakEnglish,
  startSpeechCapture,
} from '../../src/services/speech';
import { useSayloStore } from '../../src/store/useSayloStore';
import { getPalette, getTypography, RADII } from '../../src/theme/tokens';
import type { CefrLevel } from '../../src/types/saylo';

const ALL_LEVELS: CefrLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1'];

export default function SpeakStudioScreen() {
  const profile = useSayloStore((s) => s.profile);
  const srsCards = useSayloStore((s) => s.srsCards);
  const palette = getPalette(profile.themeMode);
  const type = getTypography(profile.fontScale);

  const [level, setLevel] = useState<CefrLevel>(profile.cefrLevel);
  const [studioMode, setStudioMode] = useState<'shadow' | 'voice_qa'>('shadow');
  const [drillIdx, setDrillIdx] = useState(0);
  const [transcript, setTranscript] = useState('');
  const [guidedDone, setGuidedDone] = useState(false);

  // Voice Q&A state
  const [qaReply, setQaReply] = useState('');
  const [qaListening, setQaListening] = useState(false);
  const [qaSpeaking, setQaSpeaking] = useState(false);
  const [qaResult, setQaResult] = useState<GradeResult | null>(null);
  const [qaNote, setQaNote] = useState<string | null>(null);
  const stopQaMicRef = useRef<(() => void) | null>(null);
  const supportsMic = isLiveSpeechRecognitionSupported();

  const drills = useMemo(() => getShadowDrillsByLevel(level), [level]);
  const activeDrill = drills[drillIdx % drills.length] ?? drills[0];
  const voicePrompt = useMemo(() => getVoicePromptForLevel(level), [level]);

  const activeScore = useMemo(() => {
    if (!transcript.trim() || !activeDrill) return null;
    return scorePronunciation(transcript, activeDrill.sentence);
  }, [transcript, activeDrill]);

  const handleChangeLevel = (next: CefrLevel) => {
    playTapPop();
    triggerHaptic('light');
    setLevel(next);
    setDrillIdx(0);
    setTranscript('');
    setGuidedDone(false);
    setQaReply('');
    setQaResult(null);
    setQaNote(null);
  };

  const handleNextDrill = () => {
    playTapPop();
    setDrillIdx((i) => (i + 1) % drills.length);
    setTranscript('');
    setGuidedDone(false);
  };

  const handlePlayQuestion = (slow: boolean) => {
    playTapPop();
    setQaSpeaking(true);
    void speakEnglish(voicePrompt.question, {
      slow,
      onDone: () => setQaSpeaking(false),
    });
  };

  const handleToggleQaMic = () => {
    if (qaListening) {
      stopQaMicRef.current?.();
      setQaListening(false);
      return;
    }
    playTapPop();
    triggerHaptic('medium');
    setQaNote(null);
    setQaResult(null);
    setQaListening(true);
    stopQaMicRef.current = startSpeechCapture({
      onInterim: (partial) => setQaReply(partial),
      onTranscript: (text) => {
        setQaReply(text);
        setQaListening(false);
      },
      onError: (msg) => {
        setQaNote(msg);
        setQaListening(false);
      },
      onEnd: () => setQaListening(false),
    });
  };

  const handleCheckVoiceQa = () => {
    if (!qaReply.trim()) return;
    const res = gradeAnswer(qaReply, voicePrompt.expectedReply, voicePrompt.acceptedVariants);
    setQaResult(res);
    if (res.status !== 'WRONG') {
      playSuccessChime();
      triggerHaptic('success');
      void speakEnglish(res.partnerReaction ?? voicePrompt.partnerFollowUp);
    } else {
      playGentleRetry();
      triggerHaptic('error');
    }
  };

  const sloMood =
    studioMode === 'shadow'
      ? activeScore?.passed || guidedDone
        ? 'celebrate'
        : 'curious'
      : qaResult && qaResult.status !== 'WRONG'
      ? 'celebrate'
      : 'curious';

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: palette.canvas }]}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.heroWrap}>
          <AmbientAuraBackground palette={palette} height={320} />

          <View style={styles.header}>
            <Text style={{ color: palette.ink, fontSize: type.h1, fontWeight: '800', letterSpacing: -0.5 }}>
              Speak Studio
            </Text>
            <Text style={{ color: palette.inkMuted, fontSize: type.bodySmall, marginTop: 2 }}>
              Train real spoken fluency & pronunciation from A1 to C1
            </Text>
          </View>

          {/* Compact 3D Slo Voice Coach */}
          <View style={styles.sloBand}>
            <SloCompanion
              cards={srsCards}
              palette={palette}
              size="medium"
              mood={sloMood}
              showOrbit={false}
            />
          </View>

          {/* A1 -> C1 Level Track Selector */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.levelStrip}
          >
            {ALL_LEVELS.map((lvl) => {
              const active = level === lvl;
              return (
                <Pressable
                  key={lvl}
                  onPress={() => handleChangeLevel(lvl)}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: active }}
                  style={({ pressed }) => [
                    styles.levelPill,
                    {
                      backgroundColor: active ? palette.primary : palette.surfaceGlass,
                      borderColor: active ? palette.primary : palette.borderSubtle,
                      opacity: pressed ? 0.82 : 1,
                    },
                    Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
                  ]}
                >
                  <Text
                    style={{
                      color: active ? palette.primaryText : palette.ink,
                      fontSize: 13,
                      fontWeight: '800',
                    }}
                  >
                    {lvl}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>

          {/* Mode Toggle: Shadow & Score vs Live Voice Q&A */}
          <View style={styles.padded}>
            <View style={[styles.modeBar, { backgroundColor: palette.surfaceAlt }]}>
              {(
                [
                  { id: 'shadow', label: 'Shadow & Score' },
                  { id: 'voice_qa', label: 'Live Voice Q&A' },
                ] as const
              ).map((m) => {
                const active = studioMode === m.id;
                return (
                  <Pressable
                    key={m.id}
                    onPress={() => {
                      playTapPop();
                      setStudioMode(m.id);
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
                        color: active ? palette.primaryInk : palette.inkMuted,
                        fontSize: 13,
                        fontWeight: active ? '800' : '600',
                      }}
                    >
                      {m.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        </View>

        {/* MODE 1: SHADOW & PRONUNCIATION SCORING */}
        {studioMode === 'shadow' && activeDrill ? (
          <View style={styles.contentPad}>
            <View style={styles.drillMetaRow}>
              <View style={[styles.catBadge, { backgroundColor: palette.accentSoft }]}>
                <Text style={{ color: palette.accentSoftText, fontSize: 12, fontWeight: '800' }}>
                  {activeDrill.level} · {activeDrill.category}
                </Text>
              </View>
              <Text style={{ color: palette.inkMuted, fontSize: 12.5, fontWeight: '700' }}>
                Phrase {(drillIdx % drills.length) + 1} of {drills.length}
              </Text>
            </View>

            <ShadowingExercise
              targetSentence={activeDrill.sentence}
              phonetic={activeDrill.phonetic}
              stressGuide={activeDrill.stressGuide}
              focusTip={activeDrill.focusTip}
              transcript={transcript}
              guidedConfirmed={guidedDone}
              onTranscriptCaptured={setTranscript}
              onGuidedConfirm={() => {
                playSuccessChime();
                triggerHaptic('success');
                setGuidedDone(true);
              }}
              disabled={false}
              palette={palette}
              bodyFontSize={type.body}
              smallFontSize={type.bodySmall}
            />

            <ActionButton
              label="Next speaking phrase →"
              onPress={handleNextDrill}
              palette={palette}
              variant="primary"
              fontSize={type.body}
              style={{ marginTop: 4 }}
            />
          </View>
        ) : null}

        {/* MODE 2: LIVE BACK-AND-FORTH VOICE Q&A */}
        {studioMode === 'voice_qa' ? (
          <View style={styles.contentPad}>
            <View
              style={[
                styles.qaCard,
                {
                  backgroundColor: palette.surface,
                  borderColor: palette.borderSubtle,
                },
              ]}
            >
              <View style={styles.drillMetaRow}>
                <Text style={{ color: palette.primaryInk, fontSize: 13, fontWeight: '800' }}>
                  {voicePrompt.speakerName} asks ({voicePrompt.level})
                </Text>
                <LiveWaveform active={qaSpeaking || qaListening} palette={palette} barCount={5} height={14} />
              </View>

              <Text style={{ color: palette.ink, fontSize: type.h2, fontWeight: '800', marginTop: 8, lineHeight: type.h2 * 1.32 }}>
                "{voicePrompt.question}"
              </Text>
              <Text style={{ color: palette.inkMuted, fontSize: type.bodySmall, marginTop: 6 }}>
                Your goal: {voicePrompt.goalCue}
              </Text>

              <View style={styles.qaAudioRow}>
                <Pressable
                  onPress={() => handlePlayQuestion(false)}
                  accessibilityRole="button"
                  style={[styles.miniPill, { backgroundColor: palette.primarySoft }]}
                >
                  <AudioWaveIcon size={15} color={palette.primaryInk} />
                  <Text style={{ color: palette.primarySoftText, fontSize: 13, fontWeight: '700' }}>
                    Hear question
                  </Text>
                </Pressable>
                <Pressable
                  onPress={() => handlePlayQuestion(true)}
                  accessibilityRole="button"
                  style={[styles.miniPill, { backgroundColor: palette.surfaceAlt }]}
                >
                  <SlowPaceIcon size={15} color={palette.inkMuted} />
                  <Text style={{ color: palette.inkMuted, fontSize: 13, fontWeight: '700' }}>
                    0.7x
                  </Text>
                </Pressable>
              </View>

              {supportsMic ? (
                <ActionButton
                  label={qaListening ? 'Listening... tap to stop' : 'Speak your answer'}
                  onPress={handleToggleQaMic}
                  palette={palette}
                  variant={qaListening ? 'danger' : 'sky'}
                  fontSize={15}
                  icon={<MicIcon size={18} color={qaListening ? palette.dangerText : '#051928'} />}
                  style={{ marginTop: 14 }}
                />
              ) : null}

              <TextInput
                value={qaReply}
                onChangeText={(t) => {
                  setQaReply(t);
                  setQaResult(null);
                }}
                onSubmitEditing={handleCheckVoiceQa}
                placeholder="Spoken transcript appears here (or type fallback)..."
                placeholderTextColor={palette.inkMuted}
                accessibilityLabel="Your spoken or typed reply"
                style={[
                  styles.qaInput,
                  {
                    backgroundColor: palette.surfaceAlt,
                    color: palette.ink,
                    fontSize: type.body,
                  },
                ]}
              />

              {qaNote ? (
                <Text style={{ color: palette.inkMuted, fontSize: 12.5, marginTop: 6 }}>
                  {qaNote}
                </Text>
              ) : null}

              <Text style={{ color: palette.primaryInk, fontSize: 12.5, fontWeight: '600', marginTop: 8 }}>
                Hint: {voicePrompt.hint}
              </Text>

              <ActionButton
                label="Check spoken reply"
                onPress={handleCheckVoiceQa}
                disabled={qaReply.trim().length === 0}
                palette={palette}
                variant="primary"
                fontSize={type.body}
                style={{ marginTop: 14 }}
              />
            </View>

            {qaResult ? (
              <MotionReveal durationMs={200} distance={6}>
                <View
                  style={[
                    styles.qaFeedback,
                    {
                      backgroundColor:
                        qaResult.status === 'WRONG' ? palette.accentSoft : palette.successSoft,
                      position: 'relative',
                    },
                  ]}
                >
                  <SparkBurst active={qaResult.status !== 'WRONG'} />
                  <Text
                    style={{
                      color:
                        qaResult.status === 'WRONG'
                          ? palette.accentSoftText
                          : palette.successSoftText,
                      fontSize: 14.5,
                      fontWeight: '700',
                      lineHeight: 21,
                    }}
                  >
                    {qaResult.status !== 'WRONG'
                      ? `${voicePrompt.speakerName}: "${qaResult.partnerReaction ?? voicePrompt.partnerFollowUp}"`
                      : qaResult.specificFeedback}
                  </Text>
                  {qaResult.diffTokens.length > 0 ? (
                    <WordDiffStrip tokens={qaResult.diffTokens} palette={palette} />
                  ) : null}
                </View>
              </MotionReveal>
            ) : null}
          </View>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scrollContent: {
    paddingBottom: 112,
  },
  heroWrap: {
    position: 'relative',
    paddingBottom: 12,
  },
  header: {
    paddingHorizontal: 22,
    paddingTop: 16,
  },
  sloBand: {
    marginTop: -2,
    marginBottom: 4,
  },
  levelStrip: {
    paddingHorizontal: 20,
    gap: 8,
    paddingVertical: 6,
  },
  levelPill: {
    minWidth: 58,
    minHeight: 38,
    paddingHorizontal: 14,
    borderRadius: 19,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  padded: {
    paddingHorizontal: 20,
    marginTop: 8,
  },
  modeBar: {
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
  },
  contentPad: {
    paddingHorizontal: 20,
    marginTop: 10,
    gap: 12,
  },
  drillMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  catBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },
  qaCard: {
    borderRadius: RADII.card,
    borderWidth: 1,
    padding: 18,
  },
  qaAudioRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 12,
  },
  miniPill: {
    minHeight: 38,
    paddingHorizontal: 12,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  qaInput: {
    minHeight: 48,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 11,
    marginTop: 12,
  },
  qaFeedback: {
    borderRadius: 20,
    padding: 15,
  },
});
