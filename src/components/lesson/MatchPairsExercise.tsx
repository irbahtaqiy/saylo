import React, { useMemo, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View, type ViewStyle } from 'react-native';
import { RADII, type SayloPalette } from '../../theme/tokens';
import type { MatchPair } from '../../types/saylo';
import { CheckMarkIcon } from '../ui/SayloIcons';

interface MatchPairsExerciseProps {
  pairs: MatchPair[];
  matchedIds: string[];
  onMatchFound: (pairId: string) => void;
  onMismatch: () => void;
  disabled: boolean;
  palette: SayloPalette;
  bodyFontSize: number;
  smallFontSize: number;
}

export function MatchPairsExercise({
  pairs,
  matchedIds,
  onMatchFound,
  onMismatch,
  disabled,
  palette,
  bodyFontSize,
  smallFontSize,
}: MatchPairsExerciseProps) {
  const [selectedLeft, setSelectedLeft] = useState<string | null>(null);
  const [selectedRight, setSelectedRight] = useState<string | null>(null);
  const [wrongFlash, setWrongFlash] = useState<string | null>(null);

  const matchedSet = useMemo(() => new Set(matchedIds), [matchedIds]);

  // Deterministic order shift so right-hand meanings do not align straight across.
  const rightItems = useMemo(() => {
    if (pairs.length <= 1) return pairs;
    return [...pairs.slice(1), pairs[0]];
  }, [pairs]);

  const tryResolve = (leftId: string | null, rightId: string | null) => {
    if (!leftId || !rightId) return;
    if (leftId === rightId) {
      onMatchFound(leftId);
      setSelectedLeft(null);
      setSelectedRight(null);
      setWrongFlash(null);
    } else {
      onMismatch();
      setWrongFlash('Those two do not match. Try another pair.');
      setSelectedLeft(null);
      setSelectedRight(null);
    }
  };

  return (
    <View style={styles.wrap}>
      <Text style={{ color: palette.inkMuted, fontSize: smallFontSize }}>
        Matched {matchedIds.length} of {pairs.length} pairs
      </Text>

      {wrongFlash ? (
        <View
          style={[
            styles.mismatchBanner,
            { backgroundColor: palette.dangerSoft },
          ]}
        >
          <Text
            style={{
              color: palette.dangerSoftText,
              fontSize: smallFontSize,
              fontWeight: '600',
            }}
          >
            {wrongFlash}
          </Text>
        </View>
      ) : null}

      <View style={styles.columns}>
        <View style={styles.col}>
          <Text
            style={{
              color: palette.inkMuted,
              fontSize: smallFontSize - 0.5,
              fontWeight: '600',
              marginBottom: 4,
            }}
          >
            English
          </Text>
          {pairs.map((p) => {
            const isMatched = matchedSet.has(p.id);
            const isSelected = selectedLeft === p.id;
            return (
              <Pressable
                key={`left-${p.id}`}
                disabled={disabled || isMatched}
                onPress={() => {
                  setWrongFlash(null);
                  setSelectedLeft(p.id);
                  tryResolve(p.id, selectedRight);
                }}
                accessibilityRole="button"
                accessibilityState={{ selected: isSelected, disabled: isMatched }}
                style={({ pressed }) => [
                  styles.tile,
                  {
                    backgroundColor: isMatched
                      ? palette.successSoft
                      : isSelected
                      ? palette.primarySoft
                      : palette.surface,
                    borderColor: isMatched
                      ? palette.success
                      : isSelected
                      ? palette.primary
                      : palette.borderControl,
                    opacity: pressed ? 0.85 : 1,
                  },
                  Platform.OS === 'web' && !isMatched
                    ? ({ cursor: 'pointer' } as ViewStyle)
                    : null,
                ]}
              >
                <Text
                  style={{
                    color: isMatched
                      ? palette.successSoftText
                      : isSelected
                      ? palette.primarySoftText
                      : palette.ink,
                    fontSize: bodyFontSize - 0.5,
                    fontWeight: '700',
                    flex: 1,
                  }}
                >
                  {p.english}
                </Text>
                {isMatched ? (
                  <CheckMarkIcon size={16} color={palette.successSoftText} />
                ) : null}
              </Pressable>
            );
          })}
        </View>

        <View style={styles.col}>
          <Text
            style={{
              color: palette.inkMuted,
              fontSize: smallFontSize - 0.5,
              fontWeight: '600',
              marginBottom: 4,
            }}
          >
            Meaning
          </Text>
          {rightItems.map((p) => {
            const isMatched = matchedSet.has(p.id);
            const isSelected = selectedRight === p.id;
            return (
              <Pressable
                key={`right-${p.id}`}
                disabled={disabled || isMatched}
                onPress={() => {
                  setWrongFlash(null);
                  setSelectedRight(p.id);
                  tryResolve(selectedLeft, p.id);
                }}
                accessibilityRole="button"
                accessibilityState={{ selected: isSelected, disabled: isMatched }}
                style={({ pressed }) => [
                  styles.tile,
                  {
                    backgroundColor: isMatched
                      ? palette.successSoft
                      : isSelected
                      ? palette.accentSoft
                      : palette.surface,
                    borderColor: isMatched
                      ? palette.success
                      : isSelected
                      ? palette.accent
                      : palette.borderControl,
                    opacity: pressed ? 0.85 : 1,
                  },
                  Platform.OS === 'web' && !isMatched
                    ? ({ cursor: 'pointer' } as ViewStyle)
                    : null,
                ]}
              >
                <Text
                  style={{
                    color: isMatched
                      ? palette.successSoftText
                      : isSelected
                      ? palette.accentSoftText
                      : palette.ink,
                    fontSize: bodyFontSize - 1,
                    fontWeight: '600',
                    flex: 1,
                  }}
                >
                  {p.meaning}
                </Text>
                {isMatched ? (
                  <CheckMarkIcon size={16} color={palette.successSoftText} />
                ) : null}
              </Pressable>
            );
          })}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: 10,
  },
  mismatchBanner: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
  },
  columns: {
    flexDirection: 'row',
    gap: 10,
  },
  col: {
    flex: 1,
    gap: 8,
  },
  tile: {
    minHeight: 54,
    paddingHorizontal: 10,
    paddingVertical: 10,
    borderRadius: RADII.input,
    borderWidth: 1.5,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
});
