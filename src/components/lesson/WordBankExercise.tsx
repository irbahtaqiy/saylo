import React, { useMemo } from 'react';
import { Platform, Pressable, StyleSheet, Text, View, type ViewStyle } from 'react-native';
import { playTapPop } from '../../services/sound';
import { RADII, type SayloPalette } from '../../theme/tokens';

interface WordBankExerciseProps {
  wordBank: string[];
  selectedIndices: number[];
  onToggleIndex: (index: number) => void;
  disabled: boolean;
  palette: SayloPalette;
  bodyFontSize: number;
}

export function WordBankExercise({
  wordBank,
  selectedIndices,
  onToggleIndex,
  disabled,
  palette,
  bodyFontSize,
}: WordBankExerciseProps) {
  const usedSet = useMemo(() => new Set(selectedIndices), [selectedIndices]);

  return (
    <View style={styles.wrap}>
      <View
        style={[
          styles.answerTray,
          {
            backgroundColor: palette.surface,
            borderColor: palette.borderSubtle,
          },
        ]}
        accessibilityLabel="Constructed sentence area"
      >
        {selectedIndices.length === 0 ? (
          <Text style={{ color: palette.inkMuted, fontSize: bodyFontSize - 1 }}>
            Tap words below in order to build the English sentence
          </Text>
        ) : (
          <View style={styles.chipRow}>
            {selectedIndices.map((idx) => (
              <Pressable
                key={`sel-${idx}`}
                disabled={disabled}
                onPress={() => {
                  playTapPop();
                  onToggleIndex(idx);
                }}
                accessibilityRole="button"
                accessibilityLabel={`Remove word ${wordBank[idx]}`}
                style={({ pressed }) => [
                  styles.wordTile,
                  {
                    backgroundColor: palette.primarySoft,
                    borderColor: palette.primary,
                    opacity: pressed ? 0.8 : 1,
                  },
                  Platform.OS === 'web' && !disabled
                    ? ({ cursor: 'pointer' } as ViewStyle)
                    : null,
                ]}
              >
                <Text
                  style={{
                    color: palette.primarySoftText,
                    fontSize: bodyFontSize,
                    fontWeight: '700',
                  }}
                >
                  {wordBank[idx]}
                </Text>
              </Pressable>
            ))}
          </View>
        )}
      </View>

      <View style={styles.bankRow}>
        {wordBank.map((word, index) => {
          const isUsed = usedSet.has(index);
          return (
            <Pressable
              key={`bank-${index}-${word}`}
              disabled={disabled || isUsed}
              onPress={() => {
                playTapPop();
                onToggleIndex(index);
              }}
              accessibilityRole="button"
              accessibilityLabel={`Add word ${word}`}
              accessibilityState={{ disabled: disabled || isUsed }}
              style={({ pressed }) => [
                styles.wordTile,
                {
                  backgroundColor: isUsed ? palette.surfaceAlt : palette.surface,
                  borderColor: isUsed ? palette.borderSubtle : palette.borderControl,
                  opacity: isUsed ? 0.36 : pressed ? 0.84 : 1,
                },
                Platform.OS === 'web'
                  ? ({ cursor: disabled || isUsed ? 'not-allowed' : 'pointer' } as ViewStyle)
                  : null,
              ]}
            >
              <Text
                style={{
                  color: palette.ink,
                  fontSize: bodyFontSize,
                  fontWeight: '600',
                }}
              >
                {word}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: 16,
  },
  answerTray: {
    minHeight: 84,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderRadius: RADII.card,
    padding: 12,
    justifyContent: 'center',
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  bankRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  wordTile: {
    minHeight: 46,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: RADII.input,
    borderWidth: 1.5,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
