import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { getGrammarTip } from '../../data/grammarTips';
import { RADII, type SayloPalette } from '../../theme/tokens';
import type { NativeLanguage } from '../../types/saylo';
import { SloCompanion } from '../companion/SloCompanion';
import { WhyInfoIcon } from '../ui/SayloIcons';

interface WhyGrammarCardProps {
  tipId: string;
  nativeLanguage: NativeLanguage;
  palette: SayloPalette;
  bodyFontSize: number;
  smallFontSize: number;
}

const LANGUAGE_LABELS: Record<NativeLanguage, string> = {
  id: 'Bahasa Indonesia note',
  ja: 'Japanese note',
  es: 'Spanish note',
  pt: 'Portuguese note',
  vi: 'Vietnamese note',
  global: 'Global note',
};

export function WhyGrammarCard({
  tipId,
  nativeLanguage,
  palette,
  bodyFontSize,
  smallFontSize,
}: WhyGrammarCardProps) {
  const tip = getGrammarTip(tipId);
  const l1Note = tip.l1Notes[nativeLanguage];

  return (
    <View style={[styles.card, { backgroundColor: palette.surface }]}>
      <View style={styles.header}>
        <WhyInfoIcon size={18} color={palette.primaryInk} />
        <Text
          style={{
            color: palette.primaryInk,
            fontSize: smallFontSize,
            fontWeight: '700',
          }}
        >
          Why this works
        </Text>
      </View>

      <Text
        style={{
          color: palette.ink,
          fontSize: bodyFontSize + 1,
          fontWeight: '700',
          marginTop: 6,
        }}
      >
        {tip.title}
      </Text>

      <View style={[styles.patternBox, { backgroundColor: palette.primarySoft }]}>
        <Text
          style={{
            color: palette.primarySoftText,
            fontSize: smallFontSize,
            fontWeight: '700',
          }}
        >
          {tip.pattern}
        </Text>
      </View>

      <Text
        style={{
          color: palette.ink,
          fontSize: bodyFontSize - 0.5,
          lineHeight: bodyFontSize * 1.45,
          marginTop: 10,
        }}
      >
        {tip.coreRule}
      </Text>

      <View style={styles.compareRow}>
        <View style={[styles.compareBox, { backgroundColor: palette.successSoft }]}>
          <Text style={{ color: palette.successSoftText, fontSize: smallFontSize - 1, fontWeight: '700' }}>
            Natural
          </Text>
          <Text style={{ color: palette.successSoftText, fontSize: smallFontSize, marginTop: 2, fontWeight: '600' }}>
            {tip.correctExample}
          </Text>
        </View>

        <View style={[styles.compareBox, { backgroundColor: palette.dangerSoft }]}>
          <Text style={{ color: palette.dangerSoftText, fontSize: smallFontSize - 1, fontWeight: '700' }}>
            Avoid
          </Text>
          <Text style={{ color: palette.dangerSoftText, fontSize: smallFontSize, marginTop: 2, fontWeight: '600' }}>
            {tip.wrongExample}
          </Text>
        </View>
      </View>

      {l1Note ? (
        <View style={{ marginTop: 12 }}>
          <SloCompanion
            cards={[]}
            palette={palette}
            size="compact"
            mood="curious"
            message={`${LANGUAGE_LABELS[nativeLanguage]}: ${l1Note}`}
          />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: RADII.card,
    padding: 18,
    marginTop: 12,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  patternBox: {
    marginTop: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: RADII.chip,
  },
  compareRow: {
    marginTop: 12,
    gap: 8,
  },
  compareBox: {
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 12,
  },
});
