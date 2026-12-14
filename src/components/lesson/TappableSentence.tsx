import React, { useState } from 'react';
import {
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
  type ViewStyle,
} from 'react-native';
import {
  lookupWordGloss,
  translateSentenceForLearner,
  type WordGloss,
} from '../../data/wordDictionary';
import { triggerHaptic } from '../../services/haptics';
import { playTapPop } from '../../services/sound';
import { speakEnglish } from '../../services/speech';
import type { SayloPalette } from '../../theme/tokens';
import type { NativeLanguage } from '../../types/saylo';

interface TappableSentenceProps {
  sentence: string;
  palette: SayloPalette;
  nativeLanguage?: NativeLanguage;
  fontSize?: number;
  fontWeight?: '500' | '600' | '700';
  textColor?: string;
  showTranslateToggle?: boolean;
  compactToggle?: boolean;
  defaultTranslated?: boolean;
  customTranslation?: string;
  onWordSpeak?: (word: string) => void;
}

/**
 * Duolingo-inspired clean interactive sentence:
 * Every word has a whisper-thin dotted underline. Tapping ANY word pronounces it
 * and pops its Bahasa Indonesia meaning cleanly underneath, plus an optional 1-tap
 * full sentence translation toggle ("Arti"). Zero clutter!
 */
export function TappableSentence({
  sentence,
  palette,
  nativeLanguage = 'id',
  fontSize = 17,
  fontWeight = '700',
  textColor,
  showTranslateToggle = true,
  compactToggle = false,
  defaultTranslated = false,
  customTranslation,
  onWordSpeak,
}: TappableSentenceProps) {
  const [selectedGloss, setSelectedGloss] = useState<WordGloss | null>(null);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [showFullTranslation, setShowFullTranslation] = useState(defaultTranslated);

  const words = sentence.trim().split(/\s+/).filter(Boolean);
  const ink = textColor ?? palette.ink;
  const fullTranslation =
    customTranslation ?? translateSentenceForLearner(sentence, nativeLanguage);

  const handleTapWord = (rawWord: string, idx: number) => {
    playTapPop();
    triggerHaptic('light');
    const gloss = lookupWordGloss(rawWord, nativeLanguage);
    setSelectedGloss(gloss);
    setSelectedIdx(idx);
    const speakable = rawWord.replace(/[^a-zA-Z'’-]/g, '');
    if (speakable) {
      onWordSpeak?.(speakable);
      void speakEnglish(speakable);
    }
  };

  return (
    <View style={styles.wrap}>
      <View style={styles.wordFlow}>
        {words.map((raw, idx) => {
          const active = selectedIdx === idx;
          return (
            <Pressable
              key={`${raw}-${idx}`}
              onPress={() => handleTapWord(raw, idx)}
              accessibilityRole="button"
              accessibilityLabel={`Translate word ${raw}`}
              style={({ pressed }) => [
                styles.wordBtn,
                {
                  backgroundColor: active ? palette.primarySoft : 'transparent',
                  opacity: pressed ? 0.65 : 1,
                },
                Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
              ]}
            >
              <Text
                style={{
                  color: active ? palette.primaryInk : ink,
                  fontSize,
                  fontWeight,
                  lineHeight: Math.round(fontSize * 1.46),
                }}
              >
                {raw}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* Instant tapped-word Bahasa Indonesia gloss pill */}
      {selectedGloss ? (
        <View
          style={[
            styles.glossCard,
            {
              backgroundColor: palette.surfaceAlt,
              borderColor: palette.primaryBright,
            },
          ]}
        >
          <View style={styles.glossTop}>
            <Text style={{ color: palette.primaryInk, fontSize: 13.5, fontWeight: '800' }}>
              {selectedGloss.word}
            </Text>
            {selectedGloss.pos ? (
              <Text style={{ color: palette.inkMuted, fontSize: 11, fontWeight: '700' }}>
                {selectedGloss.pos}
              </Text>
            ) : null}
          </View>
          <Text style={{ color: palette.ink, fontSize: 13.5, fontWeight: '600', marginTop: 2 }}>
            {nativeLanguage === 'id' ? selectedGloss.id : selectedGloss.en}
          </Text>
        </View>
      ) : null}

      {/* Clean 1-tap full sentence translation toggle */}
      {showTranslateToggle ? (
        <View style={styles.translateRow}>
          <Pressable
            onPress={() => {
              playTapPop();
              setShowFullTranslation((v) => !v);
            }}
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.translateBtn,
              { opacity: pressed ? 0.7 : 1 },
              Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
            ]}
          >
            <Text
              style={{
                color: compactToggle ? palette.inkMuted : palette.primaryInk,
                fontSize: compactToggle ? 11.5 : 12,
                fontWeight: compactToggle ? '600' : '700',
              }}
            >
              {showFullTranslation
                ? nativeLanguage === 'id'
                  ? 'Sembunyikan arti'
                  : 'Hide translation'
                : compactToggle
                ? nativeLanguage === 'id'
                  ? 'Lihat arti'
                  : 'Translate'
                : nativeLanguage === 'id'
                ? 'Lihat arti · ketuk kata apa saja'
                : 'Translate · tap any word'}
            </Text>
          </Pressable>

          {showFullTranslation ? (
            <Text
              style={{
                color: palette.inkMuted,
                fontSize: 13.5,
                lineHeight: 20,
                fontWeight: '500',
                marginTop: 4,
              }}
            >
              {fullTranslation}
            </Text>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    width: '100%',
  },
  wordFlow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    columnGap: 4,
    rowGap: 2,
    alignItems: 'baseline',
  },
  wordBtn: {
    borderRadius: 6,
    paddingHorizontal: 2,
    paddingVertical: 1,
  },
  glossCard: {
    marginTop: 10,
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  glossTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  translateRow: {
    marginTop: 8,
  },
  translateBtn: {
    alignSelf: 'flex-start',
    paddingVertical: 2,
  },
});
