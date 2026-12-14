import React, { useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, TextInput, View, type ViewStyle } from 'react-native';
import { triggerHaptic } from '../../services/haptics';
import { playTapPop } from '../../services/sound';
import { speakEnglish } from '../../services/speech';
import { RADII, type SayloPalette } from '../../theme/tokens';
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
  const [focused, setFocused] = useState(false);

  return (
    <View style={styles.wrap}>
      <View style={styles.headerRow}>
        <Text
          nativeID="typing-answer-label"
          style={{
            color: palette.inkMuted,
            fontSize: smallFontSize - 0.5,
            fontWeight: '700',
          }}
        >
          Your English sentence
        </Text>

        <View style={styles.headerRight}>
          {spokenText ? (
            <Pressable
              onPress={() => {
                playTapPop();
                triggerHaptic('light');
                void speakEnglish(spokenText);
              }}
              accessibilityRole="button"
              style={({ pressed }) => [
                styles.hearPill,
                {
                  backgroundColor: palette.primarySoft,
                  transform: [{ scale: pressed ? 0.96 : 1 }],
                },
                Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
              ]}
            >
              <AudioWaveIcon size={14} color={palette.primaryInk} />
              <Text style={{ color: palette.primarySoftText, fontSize: 12, fontWeight: '800' }}>
                Hear
              </Text>
            </Pressable>
          ) : null}

          <View style={[styles.typoBadge, { backgroundColor: palette.surfaceAlt }]}>
            <Text style={{ color: palette.inkMuted, fontSize: 11, fontWeight: '700' }}>
              Typos OK
            </Text>
          </View>
        </View>
      </View>

      <TextInput
        value={value}
        onChangeText={onChangeText}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        editable={!disabled}
        multiline
        autoCapitalize="sentences"
        autoCorrect={false}
        returnKeyType="done"
        onSubmitEditing={onSubmitEditing}
        placeholder="Type your English sentence..."
        placeholderTextColor={palette.inkMuted}
        accessibilityLabel="Your English answer"
        accessibilityLabelledBy="typing-answer-label"
        style={[
          styles.input,
          {
            backgroundColor: palette.surface,
            borderColor: focused ? palette.primaryBright : palette.borderControl,
            color: palette.ink,
            fontSize: bodyFontSize + 0.5,
            opacity: disabled ? 0.72 : 1,
          },
          Platform.OS === 'web'
            ? ({
                boxShadow: focused
                  ? '0 0 0 3px rgba(56, 189, 248, 0.18)'
                  : '0 2px 8px rgba(14, 116, 178, 0.04)',
                transition: 'border-color 140ms ease, box-shadow 140ms ease',
              } as unknown as ViewStyle)
            : null,
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: 10,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  hearPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 999,
  },
  typoBadge: {
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 999,
  },
  input: {
    minHeight: 96,
    borderWidth: 1.5,
    borderRadius: RADII.card,
    paddingHorizontal: 16,
    paddingVertical: 14,
    textAlignVertical: 'top',
    fontWeight: '600',
    lineHeight: 24,
  },
});
