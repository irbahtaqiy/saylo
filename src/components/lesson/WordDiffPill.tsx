import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { DiffToken } from '../../engine/grader';
import type { SayloPalette } from '../../theme/tokens';

interface WordDiffStripProps {
  tokens: DiffToken[];
  palette: SayloPalette;
  fontSize?: number;
}

// Visualizes exact word-by-word grading feedback so learners immediately see matched, typo, or missing words.
export function WordDiffStrip({
  tokens,
  palette,
  fontSize = 13.5,
}: WordDiffStripProps) {
  if (tokens.length === 0) return null;

  return (
    <View style={styles.wrap} accessibilityLabel="Word by word answer analysis">
      {tokens.map((tok, idx) => {
        const bg =
          tok.status === 'match'
            ? palette.successSoft
            : tok.status === 'typo'
            ? palette.primarySoft
            : palette.dangerSoft;

        const fg =
          tok.status === 'match'
            ? palette.successSoftText
            : tok.status === 'typo'
            ? palette.primarySoftText
            : palette.dangerSoftText;

        const label =
          tok.status === 'typo'
            ? `${tok.actual} -> ${tok.expected}`
            : tok.status === 'missing'
            ? `+ ${tok.expected}`
            : tok.status === 'wrong'
            ? `${tok.actual} (${tok.expected})`
            : tok.expected;

        return (
          <View key={`${tok.expected}-${idx}`} style={[styles.pill, { backgroundColor: bg }]}>
            <Text style={{ color: fg, fontSize, fontWeight: '700' }}>{label}</Text>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 8,
  },
  pill: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 9,
  },
});
