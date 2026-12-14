import React, { useMemo, useState } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type ViewStyle,
} from 'react-native';
import {
  PHRASE_CATEGORIES,
  SURVIVAL_PHRASES,
  type PhraseCategory,
} from '../../data/phrasebook';
import { AudioWaveIcon, CheckMarkIcon, SparkStarIcon } from '../ui/SayloIcons';
import { triggerHaptic } from '../../services/haptics';
import { playSuccessChime, playTapPop } from '../../services/sound';
import { speakEnglish } from '../../services/speech';
import type { SayloPalette } from '../../theme/tokens';
import type { NativeLanguage } from '../../types/saylo';

interface PhrasebookPanelProps {
  palette: SayloPalette;
  nativeLanguage: NativeLanguage;
  onPracticePhrase: (xp: number) => void;
}

type CategoryTab = PhraseCategory | 'saved';

/**
 * 30-Phrase Offline Real-World Survival Phrasebook (Cake / Memrise-inspired, 100% Free).
 * Category filter + Saved favorites + 1.0x / 0.7x Audio + Bahasa Indonesia cultural nuance.
 */
export function PhrasebookPanel({
  palette,
  nativeLanguage,
  onPracticePhrase,
}: PhrasebookPanelProps) {
  const [category, setCategory] = useState<CategoryTab>('cafe');
  const [savedIds, setSavedIds] = useState<string[]>(['pb-cafe-1', 'pb-rescue-1']);
  const [practicedIds, setPracticedIds] = useState<string[]>([]);

  const visiblePhrases = useMemo(() => {
    if (category === 'saved') {
      return SURVIVAL_PHRASES.filter((p) => savedIds.includes(p.id));
    }
    return SURVIVAL_PHRASES.filter((p) => p.category === category);
  }, [category, savedIds]);

  const toggleSave = (id: string) => {
    playTapPop();
    triggerHaptic('light');
    setSavedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handlePlay = (id: string, text: string, slow: boolean) => {
    playTapPop();
    void speakEnglish(text, { slow });
    if (!practicedIds.includes(id)) {
      setPracticedIds((prev) => [...prev, id]);
      playSuccessChime();
      onPracticePhrase(5);
    }
  };

  return (
    <View style={styles.wrap}>
      {/* Category Chip Strip + Saved Favorites */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.catStrip}
      >
        {PHRASE_CATEGORIES.map((c) => {
          const active = category === c.id;
          return (
            <Pressable
              key={c.id}
              onPress={() => {
                playTapPop();
                setCategory(c.id);
              }}
              accessibilityRole="tab"
              accessibilityState={{ selected: active }}
              style={[
                styles.catChip,
                {
                  backgroundColor: active ? palette.primary : palette.surface,
                  borderColor: active ? palette.primaryDeep : palette.borderSubtle,
                },
                Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
              ]}
            >
              <Text
                style={{
                  color: active ? palette.primaryText : palette.inkMuted,
                  fontSize: 12.5,
                  fontWeight: active ? '800' : '600',
                }}
              >
                {c.label}
              </Text>
            </Pressable>
          );
        })}

        <Pressable
          onPress={() => {
            playTapPop();
            setCategory('saved');
          }}
          accessibilityRole="tab"
          accessibilityState={{ selected: category === 'saved' }}
          style={[
            styles.catChip,
            {
              backgroundColor: category === 'saved' ? palette.accentSoft : palette.surface,
              borderColor: category === 'saved' ? palette.accentPop : palette.borderSubtle,
            },
            Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
          ]}
        >
          <SparkStarIcon size={12} color={palette.accentPop} />
          <Text
            style={{
              color: category === 'saved' ? palette.accentSoftText : palette.inkMuted,
              fontSize: 12.5,
              fontWeight: '700',
            }}
          >
            Saved ({savedIds.length})
          </Text>
        </Pressable>
      </ScrollView>

      {visiblePhrases.length === 0 ? (
        <View
          style={[
            styles.emptyCard,
            { backgroundColor: palette.surface, borderColor: palette.borderSubtle },
          ]}
        >
          <Text style={{ color: palette.ink, fontSize: 15, fontWeight: '800' }}>
            No saved phrases yet
          </Text>
          <Text style={{ color: palette.inkMuted, fontSize: 13, marginTop: 4, textAlign: 'center' }}>
            Tap the star on any travel, cafe, or work phrase to pin it here for quick offline access.
          </Text>
        </View>
      ) : (
        <View style={styles.list}>
          {visiblePhrases.map((p) => {
            const isSaved = savedIds.includes(p.id);
            const isDone = practicedIds.includes(p.id);
            return (
              <View
                key={p.id}
                style={[
                  styles.phraseCard,
                  {
                    backgroundColor: palette.surface,
                    borderColor: isDone ? palette.primaryBright : palette.borderSubtle,
                  },
                ]}
              >
                <View style={styles.cardHead}>
                  <View style={styles.levelRow}>
                    <View style={[styles.lvlPill, { backgroundColor: palette.primarySoft }]}>
                      <Text style={{ color: palette.primarySoftText, fontSize: 11, fontWeight: '800' }}>
                        {p.level}
                      </Text>
                    </View>
                    {isDone ? (
                      <View style={styles.doneRow}>
                        <CheckMarkIcon size={12} color={palette.primaryInk} />
                        <Text style={{ color: palette.primaryInk, fontSize: 11, fontWeight: '800' }}>
                          +5 XP
                        </Text>
                      </View>
                    ) : null}
                  </View>

                  <Pressable
                    onPress={() => toggleSave(p.id)}
                    accessibilityRole="button"
                    accessibilityLabel={isSaved ? 'Remove saved phrase' : 'Save phrase'}
                    style={[
                      styles.starBtn,
                      {
                        backgroundColor: isSaved ? palette.accentSoft : palette.surfaceAlt,
                      },
                      Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
                    ]}
                  >
                    <SparkStarIcon
                      size={14}
                      color={isSaved ? palette.accentPop : palette.inkMuted}
                    />
                  </Pressable>
                </View>

                <Text
                  style={{
                    color: palette.ink,
                    fontSize: 16,
                    fontWeight: '800',
                    lineHeight: 22,
                    marginTop: 6,
                  }}
                >
                  “{p.english}”
                </Text>

                <Text style={{ color: palette.primaryInk, fontSize: 12, fontWeight: '600', marginTop: 3 }}>
                  {p.phoneticHint}
                </Text>

                <View style={[styles.meaningBox, { backgroundColor: palette.surfaceAlt }]}>
                  <Text style={{ color: palette.ink, fontSize: 13.5, fontWeight: '700' }}>
                    {p.indonesian}
                  </Text>
                  <Text style={{ color: palette.inkMuted, fontSize: 12, marginTop: 2, lineHeight: 17 }}>
                    {nativeLanguage === 'id' ? p.nuanceId : p.nuanceEn}
                  </Text>
                </View>

                <View style={styles.audioActions}>
                  <Pressable
                    onPress={() => handlePlay(p.id, p.english, false)}
                    accessibilityRole="button"
                    style={({ pressed }) => [
                      styles.playBtn,
                      {
                        backgroundColor: palette.primary,
                        opacity: pressed ? 0.85 : 1,
                      },
                      Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
                    ]}
                  >
                    <AudioWaveIcon size={14} color={palette.primaryText} />
                    <Text style={{ color: palette.primaryText, fontSize: 12.5, fontWeight: '800' }}>
                      Listen 1.0x
                    </Text>
                  </Pressable>

                  <Pressable
                    onPress={() => handlePlay(p.id, p.english, true)}
                    accessibilityRole="button"
                    style={({ pressed }) => [
                      styles.slowBtn,
                      {
                        backgroundColor: palette.surfaceAlt,
                        borderColor: palette.borderSubtle,
                        opacity: pressed ? 0.82 : 1,
                      },
                      Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
                    ]}
                  >
                    <Text style={{ color: palette.ink, fontSize: 12.5, fontWeight: '700' }}>
                      0.7x Slow
                    </Text>
                  </Pressable>
                </View>
              </View>
            );
          })}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: 12,
  },
  catStrip: {
    gap: 7,
    paddingVertical: 2,
  },
  catChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
  },
  emptyCard: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 20,
    alignItems: 'center',
  },
  list: {
    gap: 10,
  },
  phraseCard: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 15,
  },
  cardHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  levelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  lvlPill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  doneRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  starBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  meaningBox: {
    borderRadius: 13,
    paddingHorizontal: 12,
    paddingVertical: 9,
    marginTop: 10,
  },
  audioActions: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 10,
  },
  playBtn: {
    flex: 1.2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 9,
    borderRadius: 13,
  },
  slowBtn: {
    flex: 0.9,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 9,
    borderRadius: 13,
    borderWidth: 1,
  },
});
