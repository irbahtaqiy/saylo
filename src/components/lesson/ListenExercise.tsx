import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { speakEnglish } from '../../services/speech';
import type { SayloPalette } from '../../theme/tokens';
import { ActionButton, SelectChip } from '../ui/Primitives';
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
    setSpeakingMode(slow ? 'slow' : 'normal');
    void speakEnglish(spokenText, {
      slow,
      onDone: () => setSpeakingMode(null),
    });
  };

  return (
    <View style={styles.wrap}>
      <View style={styles.audioRow}>
        <ActionButton
          label={speakingMode === 'normal' ? 'Playing...' : 'Play Audio'}
          onPress={() => playAudio(false)}
          palette={palette}
          fontSize={bodyFontSize - 0.5}
          icon={<AudioWaveIcon size={19} color={palette.primaryText} />}
          style={styles.audioBtn}
        />
        <ActionButton
          label={speakingMode === 'slow' ? 'Slow...' : '0.7x Slow'}
          onPress={() => playAudio(true)}
          palette={palette}
          variant="secondary"
          fontSize={bodyFontSize - 0.5}
          icon={<SlowPaceIcon size={19} color={palette.primarySoftText} />}
          style={styles.audioBtn}
        />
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
  audioRow: {
    flexDirection: 'row',
    gap: 10,
    flexWrap: 'wrap',
  },
  audioBtn: {
    flex: 1,
    minWidth: 140,
  },
  optionsList: {
    gap: 10,
  },
});
