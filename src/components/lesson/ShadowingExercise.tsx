import React, { useMemo, useRef, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View, type ViewStyle } from 'react-native';
import { scorePronunciation } from '../../engine/pronunciation';
import { triggerHaptic } from '../../services/haptics';
import { playGentleRetry, playSuccessChime, playTapPop } from '../../services/sound';
import {
  isLiveSpeechRecognitionSupported,
  speakEnglish,
  startSpeechCapture,
} from '../../services/speech';
import { RADII, type SayloPalette } from '../../theme/tokens';
import { LiveWaveform } from '../ui/LiveWaveform';
import { MotionReveal } from '../ui/MotionPrimitives';
import { ActionButton } from '../ui/Primitives';
import { AudioWaveIcon, MicIcon, SlowPaceIcon } from '../ui/SayloIcons';

interface ShadowingExerciseProps {
  targetSentence: string;
  phonetic?: string;
  stressGuide?: string;
  focusTip?: string;
  transcript: string;
  guidedConfirmed: boolean;
  onTranscriptCaptured: (text: string) => void;
  onGuidedConfirm: () => void;
  disabled: boolean;
  palette: SayloPalette;
  bodyFontSize: number;
  smallFontSize: number;
}

export function ShadowingExercise({
  targetSentence,
  phonetic,
  stressGuide,
  focusTip,
  transcript,
  guidedConfirmed,
  onTranscriptCaptured,
  onGuidedConfirm,
  disabled,
  palette,
  bodyFontSize,
  smallFontSize,
}: ShadowingExerciseProps) {
  const [listening, setListening] = useState(false);
  const [playingModel, setPlayingModel] = useState(false);
  const [slowMode, setSlowMode] = useState(false);
  const [interimText, setInterimText] = useState('');
  const [micNote, setMicNote] = useState<string | null>(null);
  const stopRef = useRef<(() => void) | null>(null);
  const supportsMic = isLiveSpeechRecognitionSupported();

  const report = useMemo(() => {
    if (!transcript.trim()) return null;
    return scorePronunciation(transcript, targetSentence);
  }, [transcript, targetSentence]);

  const playModel = (slow: boolean) => {
    playTapPop();
    triggerHaptic('light');
    setPlayingModel(true);
    void speakEnglish(targetSentence, {
      slow,
      onDone: () => setPlayingModel(false),
    });
  };

  const toggleMic = () => {
    if (disabled) return;
    if (listening) {
      stopRef.current?.();
      setListening(false);
      return;
    }

    playTapPop();
    triggerHaptic('medium');
    setMicNote(null);
    setInterimText('');
    setListening(true);

    stopRef.current = startSpeechCapture({
      onInterim: (partial) => setInterimText(partial),
      onTranscript: (text) => {
        setInterimText('');
        onTranscriptCaptured(text);
        const scored = scorePronunciation(text, targetSentence);
        if (scored.passed) {
          playSuccessChime();
          triggerHaptic('success');
        } else {
          playGentleRetry();
          triggerHaptic('error');
        }
        setListening(false);
      },
      onError: (msg) => {
        setMicNote(msg);
        setListening(false);
      },
      onEnd: () => setListening(false),
    });
  };

  return (
    <View style={styles.wrap}>
      {/* Sentence & Pronunciation Rhythm Card */}
      <View
        style={[
          styles.targetCard,
          {
            backgroundColor: palette.surface,
            borderColor: palette.borderSubtle,
          },
        ]}
      >
        <View style={styles.cardHeader}>
          <Text style={{ color: palette.primaryInk, fontSize: smallFontSize - 0.5, fontWeight: '700' }}>
            Listen, then speak aloud
          </Text>
          <LiveWaveform active={playingModel || listening} palette={palette} barCount={7} height={15} />
        </View>

        <Text
          style={{
            color: palette.ink,
            fontSize: bodyFontSize + 4,
            fontWeight: '800',
            letterSpacing: -0.3,
            marginTop: 8,
            lineHeight: (bodyFontSize + 4) * 1.32,
          }}
        >
          "{targetSentence}"
        </Text>

        {stressGuide ? (
          <View style={[styles.rhythmStrip, { backgroundColor: palette.surfaceAlt }]}>
            <Text style={{ color: palette.primaryInk, fontSize: 12.5, fontWeight: '700' }}>
              Rhythm: {stressGuide}
            </Text>
          </View>
        ) : null}

        {phonetic ? (
          <Text style={{ color: palette.inkMuted, fontSize: 13.5, fontWeight: '600', marginTop: 6 }}>
            {phonetic}
          </Text>
        ) : null}

        {focusTip ? (
          <Text style={{ color: palette.inkMuted, fontSize: 12.5, lineHeight: 18, marginTop: 6 }}>
            {focusTip}
          </Text>
        ) : null}

        <View style={styles.audioRow}>
          <ActionButton
            label={playingModel ? 'Playing...' : slowMode ? 'Listen (0.7x)' : 'Listen'}
            onPress={() => playModel(slowMode)}
            palette={palette}
            variant="secondary"
            fontSize={smallFontSize}
            icon={<AudioWaveIcon size={16} color={palette.primarySoftText} />}
            style={{ flex: 1, minHeight: 44 }}
          />
          <Pressable
            onPress={() => {
              playTapPop();
              setSlowMode((s) => !s);
            }}
            accessibilityRole="button"
            accessibilityLabel="Toggle slow playback speed"
            style={[
              styles.speedChip,
              {
                backgroundColor: slowMode ? palette.primarySoft : palette.surfaceAlt,
                borderColor: slowMode ? palette.primaryBright : palette.borderSubtle,
              },
              Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
            ]}
          >
            <SlowPaceIcon size={15} color={slowMode ? palette.primaryInk : palette.inkMuted} />
            <Text
              style={{
                color: slowMode ? palette.primaryInk : palette.inkMuted,
                fontSize: 12.5,
                fontWeight: '700',
              }}
            >
              0.7x
            </Text>
          </Pressable>
        </View>
      </View>

      {/* Centerpiece Glowing Acoustic Mic Orb */}
      {supportsMic ? (
        <View style={styles.orbSection}>
          <Pressable
            onPress={toggleMic}
            disabled={disabled}
            accessibilityRole="button"
            accessibilityLabel={listening ? 'Stop microphone recording' : 'Tap to speak aloud'}
            style={({ pressed }) => [
              styles.micOrbOuter,
              {
                borderColor: listening ? palette.accentPop : palette.primaryBright,
                backgroundColor: listening ? palette.accentSoft : palette.primarySoft,
                transform: [{ scale: pressed ? 0.94 : 1 }],
                opacity: disabled ? 0.45 : 1,
              },
              Platform.OS === 'web'
                ? ({
                    cursor: disabled ? 'not-allowed' : 'pointer',
                    boxShadow: listening
                      ? '0 0 0 8px rgba(214, 54, 148, 0.16), 0 12px 28px rgba(214, 54, 148, 0.28)'
                      : '0 10px 26px rgba(2, 119, 189, 0.22)',
                    transition: 'transform 140ms cubic-bezier(0.23, 1, 0.32, 1), box-shadow 180ms ease',
                  } as unknown as ViewStyle)
                : null,
            ]}
          >
            <View
              style={[
                styles.micOrbInner,
                {
                  backgroundColor: listening ? palette.accentPop : palette.primary,
                },
              ]}
            >
              <MicIcon size={28} color="#FFFFFF" />
            </View>
          </Pressable>

          <Text style={{ color: listening ? palette.accent : palette.inkMuted, fontSize: 13.5, fontWeight: '700', marginTop: 8 }}>
            {listening ? 'Listening now... speak clearly' : 'Tap mic orb to speak'}
          </Text>

          {interimText ? (
            <Text style={{ color: palette.primaryInk, fontSize: 13.5, fontWeight: '600', marginTop: 4, textAlign: 'center' }}>
              Hearing: "{interimText}"
            </Text>
          ) : null}
        </View>
      ) : null}

      {/* ELSA-style Word-by-Word Pronunciation Scorecard */}
      {report ? (
        <MotionReveal durationMs={200} distance={6}>
          <View
            style={[
              styles.scoreCard,
              {
                backgroundColor: report.passed ? palette.successSoft : palette.accentSoft,
                borderColor: report.passed ? palette.success : palette.accentPop,
              },
            ]}
          >
            <View style={styles.scoreHeader}>
              <View>
                <Text
                  style={{
                    color: report.passed ? palette.successSoftText : palette.accentSoftText,
                    fontSize: 15,
                    fontWeight: '800',
                  }}
                >
                  {report.tier}
                </Text>
                <Text
                  style={{
                    color: report.passed ? palette.successSoftText : palette.accentSoftText,
                    fontSize: 12.5,
                    marginTop: 2,
                  }}
                >
                  Heard: "{transcript}"
                </Text>
              </View>

              <View
                style={[
                  styles.scoreBadge,
                  {
                    backgroundColor: palette.surface,
                  },
                ]}
              >
                <Text
                  style={{
                    color: report.passed ? palette.success : palette.accent,
                    fontSize: 17,
                    fontWeight: '800',
                    fontVariant: ['tabular-nums'],
                  }}
                >
                  {report.scorePercent}%
                </Text>
              </View>
            </View>

            <View style={styles.wordPillRow}>
              {report.words.map((w, idx) => {
                const bg =
                  w.status === 'clear'
                    ? palette.surface
                    : w.status === 'close'
                    ? palette.primarySoft
                    : palette.dangerSoft;
                const fg =
                  w.status === 'clear'
                    ? palette.success
                    : w.status === 'close'
                    ? palette.primarySoftText
                    : palette.dangerSoftText;
                return (
                  <View key={`${w.word}-${idx}`} style={[styles.wordPill, { backgroundColor: bg }]}>
                    <Text style={{ color: fg, fontSize: 13, fontWeight: '700' }}>
                      {w.word}
                    </Text>
                  </View>
                );
              })}
            </View>

            <Text
              style={{
                color: report.passed ? palette.successSoftText : palette.accentSoftText,
                fontSize: 13,
                fontWeight: '600',
                marginTop: 9,
                lineHeight: 19,
              }}
            >
              {report.coachTip}
            </Text>
          </View>
        </MotionReveal>
      ) : null}

      {micNote ? (
        <Text style={{ color: palette.inkMuted, fontSize: smallFontSize, textAlign: 'center' }}>
          {micNote}
        </Text>
      ) : null}

      {/* Quiet unobtrusive offline fallback link */}
      <Pressable
        onPress={onGuidedConfirm}
        disabled={disabled}
        accessibilityRole="button"
        style={({ pressed }) => [
          styles.quietLink,
          { opacity: disabled ? 0.4 : pressed ? 0.65 : 1 },
          Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
        ]}
      >
        <Text style={{ color: guidedConfirmed ? palette.success : palette.inkMuted, fontSize: 13, fontWeight: '600' }}>
          {guidedConfirmed ? 'Marked spoken aloud ✓' : 'In a quiet room? Mark spoken aloud'}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: 14,
  },
  targetCard: {
    borderWidth: 1.25,
    borderRadius: RADII.card,
    padding: 17,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  rhythmStrip: {
    marginTop: 10,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 10,
  },
  audioRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 14,
  },
  speedChip: {
    minHeight: 44,
    paddingHorizontal: 13,
    borderRadius: RADII.button,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  quietLink: {
    alignSelf: 'center',
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  orbSection: {
    alignItems: 'center',
    paddingVertical: 6,
  },
  micOrbOuter: {
    width: 88,
    height: 88,
    borderRadius: 44,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  micOrbInner: {
    width: 68,
    height: 68,
    borderRadius: 34,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scoreCard: {
    borderRadius: 20,
    borderWidth: 1.25,
    padding: 15,
  },
  scoreHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  scoreBadge: {
    minWidth: 58,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 14,
    alignItems: 'center',
  },
  wordPillRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 10,
  },
  wordPill: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 9,
  },
});
