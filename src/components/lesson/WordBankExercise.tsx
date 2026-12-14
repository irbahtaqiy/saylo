import React, { useMemo } from 'react';
import { Platform, Pressable, StyleSheet, Text, View, type ViewStyle } from 'react-native';
import { triggerHaptic } from '../../services/haptics';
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

/**
 * Tactile Duolingo-inspired Word Bank with 3D-lite pressed-key bottom lip
 * and instant pointer-down compression (120ms ease-out).
 */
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
            backgroundColor: palette.surfaceAlt,
            borderColor:
              selectedIndices.length > 0 ? palette.primaryBright : palette.borderSubtle,
          },
        ]}
        accessibilityLabel="Constructed sentence area"
      >
        {selectedIndices.length === 0 ? (
          <Text style={{ color: palette.inkMuted, fontSize: bodyFontSize - 1, textAlign: 'center' }}>
            Tap words below to build the sentence
          </Text>
        ) : (
          <View style={styles.chipRow}>
            {selectedIndices.map((idx) => (
              <Pressable
                key={`sel-${idx}`}
                disabled={disabled}
                onPress={() => {
                  playTapPop();
                  triggerHaptic('light');
                  onToggleIndex(idx);
                }}
                accessibilityRole="button"
                accessibilityLabel={`Remove word ${wordBank[idx]}`}
                style={({ pressed }) => [
                  styles.wordTile,
                  {
                    backgroundColor: palette.primarySoft,
                    borderColor: palette.primaryBright,
                    borderBottomWidth: pressed ? 1.5 : 3,
                    borderBottomColor: palette.primaryDeep,
                    transform: [{ scale: pressed ? 0.96 : 1 }],
                  },
                  Platform.OS === 'web' && !disabled
                    ? ({
                        cursor: 'pointer',
                        transition: 'transform 120ms cubic-bezier(0.23, 1, 0.32, 1)',
                      } as unknown as ViewStyle)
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
                triggerHaptic('light');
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
                  borderBottomWidth: isUsed ? 1.5 : pressed ? 1.5 : 3,
                  borderBottomColor: isUsed ? palette.borderSubtle : palette.borderControl,
                  opacity: isUsed ? 0.28 : 1,
                  transform: [{ scale: pressed && !isUsed ? 0.96 : 1 }],
                },
                Platform.OS === 'web'
                  ? ({
                      cursor: disabled || isUsed ? 'default' : 'pointer',
                      transition:
                        'transform 120ms cubic-bezier(0.23, 1, 0.32, 1), opacity 140ms ease',
                      boxShadow: isUsed ? 'none' : '0 2px 6px rgba(14, 116, 178, 0.06)',
                    } as unknown as ViewStyle)
                  : null,
              ]}
            >
              <Text
                style={{
                  color: isUsed ? 'transparent' : palette.ink,
                  fontSize: bodyFontSize,
                  fontWeight: '700',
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
    gap: 18,
  },
  answerTray: {
    minHeight: 92,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderRadius: RADII.card,
    padding: 14,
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
    justifyContent: 'center',
  },
  wordTile: {
    minHeight: 46,
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRadius: 15,
    borderWidth: 1.25,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
