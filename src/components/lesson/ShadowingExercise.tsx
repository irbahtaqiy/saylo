import React, { useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import {
  isLiveSpeechRecognitionSupported,
  speakEnglish,
  startSpeechCapture,
} from '../../services/speech';
import { RADII, type SayloPalette } from '../../theme/tokens';
import { ActionButton } from '../ui/Primitives';
import { AudioWaveIcon, MicIcon, SlowPaceIcon } from '../ui/SayloIcons';

interface ShadowingExerciseProps {
  targetSentence: string;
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
  const [micNote, setMicNote] = useState<string | null>(null);
  const stopRef = useRef<(() => void) | null>(null);
  const supportsMic = isLiveSpeechRecognitionSupported();

  const toggleMic = () => {
    if (listening) {
      stopRef.current?.();
      setListening(false);
      return;
    }

    setMicNote(null);
    setListening(true);
    stopRef.current = startSpeechCapture({
      onTranscript: (text) => {
        onTranscriptCaptured(text);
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
      <View
        style={[
          styles.targetCard,
          {
            backgroundColor: palette.surface,
            borderColor: palette.borderSubtle,
          },
        ]}
      >
        <Text
          style={{
            color: palette.primaryInk,
            fontSize: smallFontSize - 0.5,
            fontWeight: '700',
          }}
        >
          Read and shadow aloud
        </Text>
        <Text
          style={{
            color: palette.ink,
            fontSize: bodyFontSize + 3,
            fontWeight: '700',
            marginTop: 6,
            lineHeight: (bodyFontSize + 3) * 1.35,
          }}
        >
          "{targetSentence}"
        </Text>

        <View style={styles.audioRow}>
          <ActionButton
            label="Hear Rhythm"
            onPress={() => void speakEnglish(targetSentence)}
            palette={palette}
            variant="secondary"
            fontSize={smallFontSize}
            icon={<AudioWaveIcon size={18} color={palette.primarySoftText} />}
            style={styles.flexBtn}
          />
          <ActionButton
            label="0.7x Slow"
            onPress={() => void speakEnglish(targetSentence, { slow: true })}
            palette={palette}
            variant="outline"
            fontSize={smallFontSize}
            icon={<SlowPaceIcon size={18} color={palette.ink} />}
            style={styles.flexBtn}
          />
        </View>
      </View>

      {supportsMic ? (
        <ActionButton
          label={listening ? 'Listening... Tap to Stop' : 'Speak with Microphone'}
          onPress={toggleMic}
          disabled={disabled}
          palette={palette}
          variant={listening ? 'danger' : 'primary'}
          fontSize={bodyFontSize}
          icon={
            <MicIcon
              size={19}
              color={listening ? palette.dangerText : palette.primaryText}
            />
          }
        />
      ) : null}

      {transcript ? (
        <View
          style={[
            styles.transcriptBox,
            { backgroundColor: palette.primarySoft },
          ]}
        >
          <Text
            style={{
              color: palette.primarySoftText,
              fontSize: smallFontSize,
              fontWeight: '700',
            }}
          >
            Captured speech: "{transcript}"
          </Text>
        </View>
      ) : null}

      {micNote ? (
        <Text style={{ color: palette.inkMuted, fontSize: smallFontSize }}>
          {micNote}
        </Text>
      ) : null}

      <ActionButton
        label={
          guidedConfirmed
            ? 'Shadowing Completed (Ready to Check)'
            : 'I Said It Aloud (Offline Shadowing)'
        }
        onPress={onGuidedConfirm}
        disabled={disabled}
        palette={palette}
        variant={guidedConfirmed ? 'secondary' : 'outline'}
        fontSize={smallFontSize + 0.5}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: 12,
  },
  targetCard: {
    borderWidth: 1.5,
    borderRadius: RADII.card,
    padding: 16,
  },
  audioRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 14,
    flexWrap: 'wrap',
  },
  flexBtn: {
    flex: 1,
    minWidth: 130,
  },
  transcriptBox: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 10,
  },
});
