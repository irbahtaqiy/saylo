import React, { useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View, type ViewStyle } from 'react-native';
import { triggerHaptic } from '../../services/haptics';
import { playTapPop } from '../../services/sound';
import { speakEnglish } from '../../services/speech';
import type { SayloPalette } from '../../theme/tokens';
import { LiveWaveform } from '../ui/LiveWaveform';
import { SelectChip } from '../ui/Primitives';
import { AudioWaveIcon, SlowPaceIcon } from '../ui/SayloIcons';

interface ListenExerciseProps {
  spokenText: string;
  options: string[];
  selectedOption: string | null;
  onSelect: (option: string) => void;
  disabled: boolean;
  palette: SayloPalette;
  bodyFontSize: number;
}

/**
 * Iconic Pastel Sky Audio Stage Card with tactile primary speaker button,
 * live sound waveform, and 0.7x slow playback pill.
 */
export function ListenExercise({
  spokenText,
  options,
  selectedOption,
  onSelect,
  disabled,
  palette,
  bodyFontSize,
}: ListenExerciseProps) {
  const [speakingMode, setSpeakingMode] = useState<'normal' | 'slow' | null>(null);

  const playAudio = (slow: boolean) => {
    playTapPop();
    triggerHaptic('light');
    setSpeakingMode(slow ? 'slow' : 'normal');
    void speakEnglish(spokenText, {
      slow,
      onDone: () => setSpeakingMode(null),
    });
  };

  return (
    <View style={styles.wrap}>
      <View
        style={[
          styles.audioStageCard,
          { backgroundColor: palette.surfaceAlt, borderColor: palette.borderSubtle },
        ]}
      >
        <Pressable
          onPress={() => playAudio(false)}
          accessibilityRole="button"
          accessibilityLabel="Play normal speed audio"
          style={({ pressed }) => [
            styles.speakerBtn,
            {
              backgroundColor: palette.primary,
              borderBottomColor: palette.primaryDeep,
              borderBottomWidth: pressed ? 1.5 : 3.5,
              transform: [{ scale: pressed ? 0.95 : 1 }],
            },
            Platform.OS === 'web'
              ? ({
                  cursor: 'pointer',
                  transition: 'transform 120ms cubic-bezier(0.23, 1, 0.32, 1)',
                  boxShadow: '0 8px 20px rgba(56, 189, 248, 0.28)',
                } as unknown as ViewStyle)
              : null,
          ]}
        >
          <AudioWaveIcon size={24} color={palette.primaryText} />
        </Pressable>

        <View style={styles.stageCenter}>
          <Text style={{ color: palette.ink, fontSize: 14.5, fontWeight: '800' }}>
            {speakingMode === 'normal'
              ? 'Playing audio...'
              : speakingMode === 'slow'
              ? 'Playing 0.7x slow...'
              : 'Tap to listen'}
          </Text>
          <View style={styles.waveRow}>
            <LiveWaveform active={speakingMode !== null} palette={palette} barCount={7} height={16} />
          </View>
        </View>

        <Pressable
          onPress={() => playAudio(true)}
          accessibilityRole="button"
          accessibilityLabel="Play slow speed audio"
          style={({ pressed }) => [
            styles.slowPill,
            {
              backgroundColor:
                speakingMode === 'slow' ? palette.primarySoft : palette.surface,
              borderColor:
                speakingMode === 'slow' ? palette.primaryBright : palette.borderSubtle,
              transform: [{ scale: pressed ? 0.96 : 1 }],
            },
            Platform.OS === 'web'
              ? ({
                  cursor: 'pointer',
                  transition: 'transform 120ms cubic-bezier(0.23, 1, 0.32, 1)',
                } as unknown as ViewStyle)
              : null,
          ]}
        >
          <SlowPaceIcon size={15} color={palette.primaryInk} />
          <Text style={{ color: palette.primarySoftText, fontSize: 12.5, fontWeight: '800' }}>
            0.7x
          </Text>
        </Pressable>
      </View>

      <View style={styles.optionsList}>
        {options.map((option) => (
          <SelectChip
            key={option}
            label={option}
            selected={selectedOption === option}
            onPress={() => {
              if (!disabled) onSelect(option);
            }}
            palette={palette}
            fontSize={bodyFontSize}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: 16,
  },
  audioStageCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    borderRadius: 22,
    borderWidth: 1,
    padding: 14,
  },
  speakerBtn: {
    width: 56,
    height: 56,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stageCenter: {
    flex: 1,
    gap: 5,
  },
  waveRow: {
    alignItems: 'flex-start',
  },
  slowPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 14,
    borderWidth: 1.25,
  },
  optionsList: {
    gap: 10,
  },
});
