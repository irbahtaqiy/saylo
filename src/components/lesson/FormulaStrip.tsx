import React, { useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View, type ViewStyle } from 'react-native';
import { triggerHaptic } from '../../services/haptics';
import { playTapPop } from '../../services/sound';
import { speakEnglish } from '../../services/speech';
import type { SayloPalette } from '../../theme/tokens';
import { LiveWaveform } from '../ui/LiveWaveform';

interface FormulaStripProps {
  formula: string;
  exampleSentence: string;
  palette: SayloPalette;
}

// LingoDeer-inspired interactive syntax formula tiles: color-coded blocks instead of dry grammar text.
export function FormulaStrip({
  formula,
  exampleSentence,
  palette,
}: FormulaStripProps) {
  const [activeIdx, setActiveIdx] = useState<number | null>(null);
  const [playing, setPlaying] = useState(false);

  const rawParts = formula
    .split(/\s*\+\s*|\s*->\s*/)
    .map((p) => p.trim())
    .filter(Boolean);

  if (rawParts.length === 0) return null;

  const focusIndex = rawParts.length >= 2 ? 1 : 0;

  const handlePressTile = (idx: number) => {
    setActiveIdx(idx);
    playTapPop();
    triggerHaptic('light');
    setPlaying(true);
    void speakEnglish(exampleSentence, {
      onDone: () => setPlaying(false),
    });
  };

  return (
    <View style={styles.wrap}>
      <View style={styles.headerRow}>
        <Text style={{ color: palette.primaryInk, fontSize: 12, fontWeight: '800' }}>
          Sentence pattern (tap any block to hear)
        </Text>
        <LiveWaveform active={playing} palette={palette} barCount={5} height={14} />
      </View>

      <View style={styles.tileRow}>
        {rawParts.map((part, idx) => {
          const isFocus = idx === focusIndex;
          const isActive = idx === activeIdx;

          const bg = isFocus
            ? palette.accentSoft
            : idx === 0
            ? palette.primarySoft
            : palette.surfaceAlt;
          const fg = isFocus
            ? palette.accentSoftText
            : idx === 0
            ? palette.primarySoftText
            : palette.ink;
          const borderColor = isActive
            ? palette.primaryBright
            : isFocus
            ? palette.accentPop
            : palette.borderSubtle;

          return (
            <React.Fragment key={`${part}-${idx}`}>
              <Pressable
                onPress={() => handlePressTile(idx)}
                accessibilityRole="button"
                accessibilityLabel={`Pattern part ${part}. Tap to hear example.`}
                style={({ pressed }) => [
                  styles.block,
                  {
                    backgroundColor: bg,
                    borderColor,
                    transform: [{ scale: pressed ? 0.96 : 1 }],
                  },
                  Platform.OS === 'web'
                    ? ({
                        cursor: 'pointer',
                        transition: 'transform 140ms cubic-bezier(0.23, 1, 0.32, 1)',
                      } as unknown as ViewStyle)
                    : null,
                ]}
              >
                <Text style={{ color: fg, fontSize: 13, fontWeight: '700' }}>
                  {part}
                </Text>
              </Pressable>

              {idx < rawParts.length - 1 ? (
                <Text style={{ color: palette.inkMuted, fontSize: 14, fontWeight: '700' }}>
                  +
                </Text>
              ) : null}
            </React.Fragment>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    marginTop: 14,
    gap: 9,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  tileRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 6,
  },
  block: {
    minHeight: 38,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1.25,
    justifyContent: 'center',
  },
});
