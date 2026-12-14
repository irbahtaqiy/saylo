import React, { useMemo, useState } from 'react';
import {
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type ViewStyle,
} from 'react-native';
import { GRAMMAR_TIPS } from '../../data/grammarTips';
import { MASTERY_STEPS } from '../../data/masteryPath';
import { TappableSentence } from '../lesson/TappableSentence';
import { ActionButton } from '../ui/Primitives';
import { AudioWaveIcon, BookSearchIcon, ChevronRightIcon, CloseIcon } from '../ui/SayloIcons';
import { triggerHaptic } from '../../services/haptics';
import { playTapPop } from '../../services/sound';
import { speakEnglish } from '../../services/speech';
import type { SayloPalette } from '../../theme/tokens';
import type { CefrLevel, NativeLanguage } from '../../types/saylo';

interface GrammarGuideSheetProps {
  visible: boolean;
  onClose: () => void;
  palette: SayloPalette;
  nativeLanguage: NativeLanguage;
  initialLevel?: CefrLevel;
  onOpenStep: (stepId: string) => void;
}

type LevelFilter = 'ALL' | CefrLevel;
const LEVEL_FILTERS: LevelFilter[] = ['ALL', 'A1', 'A2', 'B1', 'B2', 'C1'];

const DISPLAY_FONT =
  Platform.OS === 'web'
    ? "'Bricolage Grotesque', 'Plus Jakarta Sans', sans-serif"
    : undefined;

interface IndexedGrammarRule {
  tipId: string;
  level: CefrLevel;
  stepId: string;
  stepNumber: number;
  title: string;
  pattern: string;
  coreRule: string;
  correctExample: string;
  wrongExample?: string;
  l1Note?: string;
}

/**
 * Offline Searchable CEFR Grammar Cheat-Sheet (Busuu / LingoDeer-inspired, 100% Free).
 * Surfaces all 25 L1-aware grammar rules with 1-tap audio, Bahasa Indonesia notes,
 * Natural vs Avoid examples, and direct jump to the matching CEFR Step.
 */
export function GrammarGuideSheet({
  visible,
  onClose,
  palette,
  nativeLanguage,
  onOpenStep,
}: GrammarGuideSheetProps) {
  const [query, setQuery] = useState('');
  const [levelFilter, setLevelFilter] = useState<LevelFilter>('ALL');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const rules = useMemo<IndexedGrammarRule[]>(() => {
    const seen = new Set<string>();
    const list: IndexedGrammarRule[] = [];

    for (const step of MASTERY_STEPS) {
      if (seen.has(step.grammarTipId)) continue;
      const tip = GRAMMAR_TIPS[step.grammarTipId];
      if (!tip) continue;
      seen.add(step.grammarTipId);
      list.push({
        tipId: tip.id,
        level: step.level,
        stepId: step.id,
        stepNumber: step.stepNumber,
        title: tip.title,
        pattern: tip.pattern,
        coreRule: tip.coreRule,
        correctExample: tip.correctExample,
        wrongExample: tip.wrongExample,
        l1Note: tip.l1Notes[nativeLanguage],
      });
    }

    for (const tip of Object.values(GRAMMAR_TIPS)) {
      if (seen.has(tip.id)) continue;
      list.push({
        tipId: tip.id,
        level: 'A1',
        stepId: MASTERY_STEPS[0].id,
        stepNumber: 1,
        title: tip.title,
        pattern: tip.pattern,
        coreRule: tip.coreRule,
        correctExample: tip.correctExample,
        wrongExample: tip.wrongExample,
        l1Note: tip.l1Notes[nativeLanguage],
      });
    }

    return list;
  }, [nativeLanguage]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rules.filter((r) => {
      if (levelFilter !== 'ALL' && r.level !== levelFilter) return false;
      if (!q) return true;
      return (
        r.title.toLowerCase().includes(q) ||
        r.pattern.toLowerCase().includes(q) ||
        r.coreRule.toLowerCase().includes(q) ||
        r.correctExample.toLowerCase().includes(q) ||
        (r.l1Note?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [rules, levelFilter, query]);

  const sheetBg = palette.mode === 'dark' ? '#091526' : '#F3FAFF';

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.backdrop}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />

        <View
          style={[
            styles.sheet,
            { backgroundColor: sheetBg, borderColor: palette.borderSubtle },
          ]}
        >
          <View style={[styles.handle, { backgroundColor: palette.borderControl }]} />

          {/* Header */}
          <View style={styles.header}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <BookSearchIcon size={19} color={palette.primaryInk} />
              <Text
                style={{
                  color: palette.ink,
                  fontSize: 20,
                  fontWeight: '800',
                  fontFamily: DISPLAY_FONT,
                  letterSpacing: -0.4,
                }}
              >
                Grammar Guide<Text style={{ color: palette.accentPop }}>.</Text>
              </Text>
            </View>
            <Pressable
              onPress={() => {
                playTapPop();
                onClose();
              }}
              accessibilityRole="button"
              accessibilityLabel="Close grammar guide"
              style={[styles.closeBtn, { backgroundColor: palette.surface }]}
            >
              <CloseIcon size={17} color={palette.ink} />
            </Pressable>
          </View>

          {/* Search Bar */}
          <View
            style={[
              styles.searchWrap,
              { backgroundColor: palette.surface, borderColor: palette.borderSubtle },
            ]}
          >
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder="Search tense, article, if, preposition..."
              placeholderTextColor={palette.inkMuted}
              accessibilityLabel="Search offline grammar rules"
              style={[styles.searchInput, { color: palette.ink }]}
            />
            {query.length > 0 ? (
              <Pressable onPress={() => setQuery('')} style={styles.clearBtn}>
                <CloseIcon size={14} color={palette.inkMuted} />
              </Pressable>
            ) : null}
          </View>

          {/* CEFR Filter Bar (zero clipping, full-width single crisp row) */}
          <View style={styles.filterBarRow}>
            {LEVEL_FILTERS.map((lvl) => {
              const active = levelFilter === lvl;
              return (
                <Pressable
                  key={lvl}
                  onPress={() => {
                    playTapPop();
                    triggerHaptic('light');
                    setLevelFilter(lvl);
                  }}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: active }}
                  style={[
                    styles.filterPill,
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
                      fontSize: 12,
                      fontWeight: active ? '800' : '600',
                    }}
                  >
                    {lvl === 'ALL' ? 'All' : lvl}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {/* Expandable Rule Accordion List */}
          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.list}>
            {filtered.length === 0 ? (
              <View
                style={[
                  styles.emptyBox,
                  { backgroundColor: palette.surface, borderColor: palette.borderSubtle },
                ]}
              >
                <Text style={{ color: palette.ink, fontSize: 15, fontWeight: '800' }}>
                  No grammar rules matched “{query}”
                </Text>
                <Text style={{ color: palette.inkMuted, fontSize: 13, marginTop: 4 }}>
                  Try searching: past, article, could, prepositions, or conditional.
                </Text>
              </View>
            ) : (
              filtered.map((rule) => {
                const open = expandedId === rule.tipId;
                return (
                  <View
                    key={rule.tipId}
                    style={[
                      styles.ruleCard,
                      {
                        backgroundColor: palette.surface,
                        borderColor: open ? palette.primaryBright : palette.borderSubtle,
                      },
                    ]}
                  >
                    <Pressable
                      onPress={() => {
                        playTapPop();
                        setExpandedId((cur) => (cur === rule.tipId ? null : rule.tipId));
                      }}
                      accessibilityRole="button"
                      style={[
                        styles.ruleHeader,
                        Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
                      ]}
                    >
                      <View style={[styles.lvlBadge, { backgroundColor: palette.primarySoft }]}>
                        <Text style={{ color: palette.primarySoftText, fontSize: 11, fontWeight: '800' }}>
                          {rule.level}
                        </Text>
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={{ color: palette.ink, fontSize: 14.5, fontWeight: '800' }}>
                          {rule.title}
                        </Text>
                        <Text
                          style={{ color: palette.primaryInk, fontSize: 12, fontWeight: '700', marginTop: 2 }}
                          numberOfLines={1}
                        >
                          {rule.pattern}
                        </Text>
                      </View>
                      <ChevronRightIcon size={15} color={palette.inkMuted} />
                    </Pressable>

                    {open ? (
                      <View style={[styles.ruleBody, { borderTopColor: palette.borderSubtle }]}>
                        <Text style={{ color: palette.inkMuted, fontSize: 13, lineHeight: 19 }}>
                          {rule.l1Note ?? rule.coreRule}
                        </Text>

                        <View style={[styles.exampleBox, { backgroundColor: palette.surfaceAlt }]}>
                          <View style={styles.exampleHead}>
                            <Text style={{ color: palette.success, fontSize: 11.5, fontWeight: '800' }}>
                              NATURAL
                            </Text>
                            <Pressable
                              onPress={() => {
                                playTapPop();
                                void speakEnglish(rule.correctExample);
                              }}
                              style={styles.audioLink}
                            >
                              <AudioWaveIcon size={13} color={palette.primaryInk} />
                              <Text style={{ color: palette.primaryInk, fontSize: 11.5, fontWeight: '800' }}>
                                Listen
                              </Text>
                            </Pressable>
                          </View>

                          <TappableSentence
                            sentence={rule.correctExample}
                            palette={palette}
                            nativeLanguage={nativeLanguage}
                            fontSize={15}
                            defaultTranslated={nativeLanguage === 'id'}
                          />
                        </View>

                        {rule.wrongExample ? (
                          <View style={[styles.avoidBox, { backgroundColor: palette.dangerSoft }]}>
                            <Text style={{ color: palette.dangerSoftText, fontSize: 12.5, fontWeight: '700' }}>
                              Avoid: “{rule.wrongExample}”
                            </Text>
                          </View>
                        ) : null}

                        <ActionButton
                          label={`Practice in Step ${rule.stepNumber}`}
                          onPress={() => {
                            onClose();
                            onOpenStep(rule.stepId);
                          }}
                          palette={palette}
                          variant="primary"
                          fontSize={13.5}
                          style={{ minHeight: 44, paddingVertical: 10 }}
                        />
                      </View>
                    ) : null}
                  </View>
                );
              })
            )}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(14, 34, 58, 0.36)',
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  sheet: {
    width: '100%',
    maxWidth: 430,
    maxHeight: '90%',
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    borderWidth: 1,
    paddingHorizontal: 18,
    paddingTop: 10,
    paddingBottom: 20,
  },
  handle: {
    width: 38,
    height: 4,
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 10,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    ...(Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : {}),
  },
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 16,
    borderWidth: 1,
    paddingRight: 8,
    marginBottom: 10,
  },
  searchInput: {
    flex: 1,
    minHeight: 44,
    paddingHorizontal: 14,
    fontSize: 14,
  },
  clearBtn: {
    width: 30,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterBarRow: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: 10,
    flexShrink: 0,
  },
  filterPill: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  list: {
    gap: 8,
    paddingBottom: 14,
  },
  emptyBox: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 18,
    alignItems: 'center',
  },
  ruleCard: {
    borderRadius: 18,
    borderWidth: 1,
    overflow: 'hidden',
  },
  ruleHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 13,
  },
  lvlBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  ruleBody: {
    borderTopWidth: 1,
    padding: 13,
    gap: 10,
  },
  exampleBox: {
    borderRadius: 14,
    padding: 12,
  },
  exampleHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  audioLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  avoidBox: {
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
});
