import React from 'react';
import { StyleSheet, View } from 'react-native';
import type { SayloPalette } from '../../theme/tokens';

interface AmbientAuraBackgroundProps {
  palette: SayloPalette;
  height?: number;
}

// Clean flat architectural backdrop (zero blurry rainbow fog): crisp pure white canvas with a whisper-clean flat sky-tint top band.
export function AmbientAuraBackground({
  palette,
  height = 240,
}: AmbientAuraBackgroundProps) {
  return (
    <View
      pointerEvents="none"
      style={[
        styles.band,
        {
          height: Math.min(height, 260),
          backgroundColor: palette.mode === 'dark' ? '#0C1A2B' : '#F0F9FF',
          borderBottomColor: palette.borderSubtle,
        },
      ]}
    />
  );
}

const styles = StyleSheet.create({
  band: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    borderBottomWidth: 1,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
  },
});
