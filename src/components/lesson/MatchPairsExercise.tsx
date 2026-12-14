import React, { useMemo, useState } from 'react';
import {
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
  type ViewStyle,
} from 'react-native';
import { triggerHaptic } from '../../services/haptics';
import {
  playGentleRetry,
  playSuccessChime,
  playTapPop,
} from '../../services/sound';
import { speakEnglish } from '../../services/speech';
import type { SayloPalette } from '../../theme/tokens';
import type { MatchPair } from '../../types/saylo';

interface MatchPairsExerciseProps {
  pairs: MatchPair[];
  palette: SayloPalette;
  disabled?: boolean;
  matchedIds?: string[];
  onMatchFound?: (pairId: string) => void;
  onMismatch?: () => void;
  onAllMatched?: (mistakeCount: number) => void;
  bodyFontSize?: number;
  smallFontSize?: number;
}

function deterministicShuffle<T>(items: T[], seedStr: string): T[] {
  const arr = [...items];
  let seed = 0;
  for (let i = 0; i < seedStr.length; i++) {
    seed = (seed * 31 + seedStr.charCodeAt(i)) % 9973;
  }
  for (let i = arr.length - 1; i > 0; i--) {
    seed = (seed * 17 + 13) % 9973;
    const j = seed % (i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  // Ensure at least one item moved from original index when length > 1
  if (arr.length > 1 && arr[0] === items[0]) {
    [arr[0], arr[arr.length - 1]] = [arr[arr.length - 1], arr[0]];
  }
  return arr;
}

/**
 * Tactile Duolingo-style Tap-to-Match pairs grid.
 * Left column: English (tapping pronounces aloud).
 * Right column: Shuffled Bahasa Indonesia meanings.
 */
export function MatchPairsExercise({
  pairs,
  palette,
  disabled = false,
  matchedIds: controlledMatchedIds,
  onMatchFound,
  onMismatch,
  onAllMatched,
}: MatchPairsExerciseProps) {
  const rightColumn = useMemo(
    () => deterministicShuffle(pairs, pairs.map((p) => p.id).join('-')),
    [pairs]
  );

  const [selectedLeft, setSelectedLeft] = useState<string | null>(null);
  const [selectedRight, setSelectedRight] = useState<string | null>(null);
  const [internalMatchedIds, setInternalMatchedIds] = useState<string[]>([]);
  const [wrongFlash, setWrongFlash] = useState<{ left: string; right: string } | null>(null);
  const [mistakes, setMistakes] = useState(0);

  const matchedIds = controlledMatchedIds ?? internalMatchedIds;

  const evaluatePair = (leftId: string, rightId: string) => {
    if (leftId === rightId) {
      playSuccessChime();
      triggerHaptic('success');
      const nextMatched = [...matchedIds, leftId];
      if (!controlledMatchedIds) {
        setInternalMatchedIds(nextMatched);
      }
      onMatchFound?.(leftId);
      setSelectedLeft(null);
      setSelectedRight(null);
      if (nextMatched.length >= pairs.length) {
        onAllMatched?.(mistakes);
      }
    } else {
      playGentleRetry();
      triggerHaptic('error');
      setMistakes((m) => m + 1);
      onMismatch?.();
      setWrongFlash({ left: leftId, right: rightId });
      setTimeout(() => {
        setWrongFlash(null);
        setSelectedLeft(null);
        setSelectedRight(null);
      }, 460);
    }
  };

  const handleTapLeft = (pair: MatchPair) => {
    if (disabled || matchedIds.includes(pair.id) || wrongFlash) return;
    playTapPop();
    triggerHaptic('light');
    void speakEnglish(pair.english);
    if (selectedRight) {
      setSelectedLeft(pair.id);
      evaluatePair(pair.id, selectedRight);
    } else {
      setSelectedLeft((prev) => (prev === pair.id ? null : pair.id));
    }
  };

  const handleTapRight = (pair: MatchPair) => {
    if (disabled || matchedIds.includes(pair.id) || wrongFlash) return;
    playTapPop();
    triggerHaptic('light');
    if (selectedLeft) {
      setSelectedRight(pair.id);
      evaluatePair(selectedLeft, pair.id);
    } else {
      setSelectedRight((prev) => (prev === pair.id ? null : pair.id));
    }
  };

  return (
    <View style={styles.grid}>
      <View style={styles.col}>
        {pairs.map((pair) => {
          const isMatched = matchedIds.includes(pair.id);
          const isSelected = selectedLeft === pair.id;
          const isWrong = wrongFlash?.left === pair.id;
          return (
            <Pressable
              key={`L-${pair.id}`}
              onPress={() => handleTapLeft(pair)}
              disabled={disabled || isMatched}
              accessibilityRole="button"
              accessibilityLabel={`English word ${pair.english}`}
              style={({ pressed }) => [
                styles.tile,
                {
                  backgroundColor: isWrong
                    ? palette.dangerSoft
                    : isSelected
                    ? palette.primarySoft
                    : isMatched
                    ? palette.surfaceAlt
                    : palette.surface,
                  borderColor: isWrong
                    ? palette.accentPop
                    : isSelected
                    ? palette.primaryBright
                    : palette.borderSubtle,
                  opacity: isMatched ? 0.42 : pressed ? 0.85 : 1,
                  transform: [{ scale: pressed && !isMatched ? 0.97 : 1 }],
                },
                Platform.OS === 'web'
                  ? ({ cursor: isMatched ? 'default' : 'pointer' } as ViewStyle)
                  : null,
              ]}
            >
              <Text
                style={{
                  color: isWrong
                    ? palette.accentPop
                    : isSelected
                    ? palette.primarySoftText
                    : isMatched
                    ? palette.inkMuted
                    : palette.ink,
                  fontSize: 15,
                  fontWeight: '700',
                  textAlign: 'center',
                }}
              >
                {pair.english}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <View style={styles.col}>
        {rightColumn.map((pair) => {
          const isMatched = matchedIds.includes(pair.id);
          const isSelected = selectedRight === pair.id;
          const isWrong = wrongFlash?.right === pair.id;
          return (
            <Pressable
              key={`R-${pair.id}`}
              onPress={() => handleTapRight(pair)}
              disabled={disabled || isMatched}
              accessibilityRole="button"
              accessibilityLabel={`Meaning ${pair.meaning}`}
              style={({ pressed }) => [
                styles.tile,
                {
                  backgroundColor: isWrong
                    ? palette.dangerSoft
                    : isSelected
                    ? palette.primarySoft
                    : isMatched
                    ? palette.surfaceAlt
                    : palette.surface,
                  borderColor: isWrong
                    ? palette.accentPop
                    : isSelected
                    ? palette.primaryBright
                    : palette.borderSubtle,
                  opacity: isMatched ? 0.42 : pressed ? 0.85 : 1,
                  transform: [{ scale: pressed && !isMatched ? 0.97 : 1 }],
                },
                Platform.OS === 'web'
                  ? ({ cursor: isMatched ? 'default' : 'pointer' } as ViewStyle)
                  : null,
              ]}
            >
              <Text
                style={{
                  color: isWrong
                    ? palette.accentPop
                    : isSelected
                    ? palette.primarySoftText
                    : isMatched
                    ? palette.inkMuted
                    : palette.ink,
                  fontSize: 14.5,
                  fontWeight: '600',
                  textAlign: 'center',
                }}
              >
                {pair.meaning}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    gap: 10,
  },
  col: {
    flex: 1,
    gap: 10,
  },
  tile: {
    minHeight: 58,
    borderRadius: 16,
    borderWidth: 1.5,
    borderBottomWidth: 3,
    paddingHorizontal: 10,
    paddingVertical: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
