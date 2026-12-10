import React from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { speakEnglish } from '../../services/speech';
import { RADII, type SayloPalette } from '../../theme/tokens';
import { ActionButton } from '../ui/Primitives';
import { AudioWaveIcon } from '../ui/SayloIcons';

interface TypingExerciseProps {
  value: string;
  onChangeText: (text: string) => void;
  onSubmitEditing: () => void;
  spokenText?: string;
  disabled: boolean;
  palette: SayloPalette;
  bodyFontSize: number;
  smallFontSize: number;
}

export function TypingExercise({
  value,
  onChangeText,
  onSubmitEditing,
  spokenText,
  disabled,
  palette,
  bodyFontSize,
  smallFontSize,
}: TypingExerciseProps) {
  return (
    <View style={styles.wrap}>
      {spokenText ? (
        <View style={styles.listenBar}>
          <ActionButton
            label="Hear Reference"
            onPress={() => void speakEnglish(spokenText)}
            palette={palette}
            variant="secondary"
            fontSize={smallFontSize}
            icon={<AudioWaveIcon size={18} color={palette.primarySoftText} />}
            style={styles.hearBtn}
          />
          <Text style={{ color: palette.inkMuted, fontSize: smallFontSize, flex: 1 }}>
            Minor spelling typos are forgiven automatically.
          </Text>
        </View>
      ) : null}

      <View style={styles.fieldGroup}>
        <Text
          nativeID="typing-answer-label"
          style={{
            color: palette.ink,
            fontSize: smallFontSize,
            fontWeight: '700',
            marginBottom: 6,
          }}
        >
          Your English answer
        </Text>
        <TextInput
          value={value}
          onChangeText={onChangeText}
          editable={!disabled}
          multiline={false}
          autoCapitalize="sentences"
          autoCorrect={false}
          returnKeyType="done"
          onSubmitEditing={onSubmitEditing}
          placeholder="Type the complete English sentence here..."
          placeholderTextColor={palette.inkMuted}
          accessibilityLabel="Your English answer"
          accessibilityLabelledBy="typing-answer-label"
          style={[
            styles.input,
            {
              backgroundColor: palette.surface,
              borderColor: palette.borderControl,
              color: palette.ink,
              fontSize: bodyFontSize,
              opacity: disabled ? 0.72 : 1,
            },
          ]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: 14,
  },
  listenBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flexWrap: 'wrap',
  },
  hearBtn: {
    minHeight: 44,
    paddingHorizontal: 14,
  },
  fieldGroup: {
    width: '100%',
  },
  input: {
    minHeight: 54,
    borderWidth: 1.5,
    borderRadius: RADII.input,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
});
