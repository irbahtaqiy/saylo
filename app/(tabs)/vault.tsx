import React, { useMemo, useState } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type ViewStyle,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { WhyGrammarCard } from '../../src/components/lesson/WhyGrammarCard';
import { LiveWaveform } from '../../src/components/ui/LiveWaveform';
import { MotionReveal } from '../../src/components/ui/MotionPrimitives';
import { ActionButton } from '../../src/components/ui/Primitives';
import { AudioWaveIcon, CloseIcon, SlowPaceIcon, WhyInfoIcon } from '../../src/components/ui/SayloIcons';
import { LIVE_SCENES } from '../../src/data/scenes';
import { getCardRetrievability, isCardDue } from '../../src/engine/fsrs';
import { OfflineVocabSearchEngine } from '../../src/engine/search';
import { triggerHaptic } from '../../src/services/haptics';
import { playGentleRetry, playSuccessChime, playTapPop } from '../../src/services/sound';
import { speakEnglish } from '../../src/services/speech';
import { useSayloStore } from '../../src/store/useSayloStore';
import { getPalette, getTypography, RADII } from '../../src/theme/tokens';
import type { FsrsGrade } from '../../src/types/saylo';

type VaultFilter = 'all' | 'learned' | 'due';

export default function VaultScreen() {
  const profile = useSayloStore((s) => s.profile);
  const srsCards = useSayloStore((s) => s.srsCards);
  const reviewSrsCard = useSayloStore((s) => s.reviewSrsCard);

  const palette = getPalette(profile.themeMode);
  const type = getTypography(profile.fontScale);
  const nowMs = Date.now();

  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<VaultFilter>('all');
  const [recallOpen, setRecallOpen] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const [showWhy, setShowWhy] = useState(false);
  const [speakingCard, setSpeakingCard] = useState(false);

  const sceneLabels = useMemo(() => {
    const map: Record<string, string> = {};
    for (const s of LIVE_SCENES) map[s.id] = s.shortTab;
    return map;
  }, []);

  const searchEngine = useMemo(() => {
    return new OfflineVocabSearchEngine(
      srsCards.map((c) => ({
        id: c.cardId,
        title: c.term,
        body: `${c.meaning} ${c.exampleSentence}`,
        tags: [c.unitId, sceneLabels[c.unitId] ?? ''],
      }))
    );
  }, [srsCards, sceneLabels]);

  const dueCards = useMemo(
    () =>
      srsCards
        .filter((c) => isCardDue(c, nowMs))
        .sort(
          (a, b) =>
            getCardRetrievability(a, nowMs) - getCardRetrievability(b, nowMs)
        ),
    [srsCards, nowMs]
  );

  const recallDeck = useMemo(() => {
    if (dueCards.length > 0) return dueCards;
    const learned = srsCards.filter((c) => c.reps > 0);
    return learned.length > 0 ? learned : srsCards;
  }, [dueCards, srsCards]);

  const activeRecallCard = recallDeck[0] ?? null;

  const { visiblePhrases, correctedQuery } = useMemo(() => {
    const byId = new Map(srsCards.map((c) => [c.cardId, c]));
    let list = srsCards;
    let corrected: string | null = null;

    if (query.trim().length > 0) {
      const res = searchEngine.search(query);
      corrected = res.correctedQuery;
      list = res.hits
        .map((h) => byId.get(h.id))
        .filter((c): c is NonNullable<typeof c> => Boolean(c));
    }

    if (filter === 'learned') {
      list = list.filter((c) => c.reps > 0);
    } else if (filter === 'due') {
      list = list.filter((c) => isCardDue(c, nowMs));
    }

    return { visiblePhrases: list, correctedQuery: corrected };
  }, [query, filter, srsCards, searchEngine, nowMs]);

  const handleGrade = async (grade: FsrsGrade) => {
    if (!activeRecallCard) return;
    if (grade >= 3) {
      playSuccessChime();
      triggerHaptic('success');
    } else if (grade === 1) {
      playGentleRetry();
      triggerHaptic('error');
    } else {
      playTapPop();
      triggerHaptic('light');
    }
    await reviewSrsCard(activeRecallCard.cardId, grade);
    setRevealed(false);
    setShowWhy(false);
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: palette.canvas }]}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.headerRow}>
          <View>
            <Text style={{ color: palette.ink, fontSize: type.h1, fontWeight: '800', letterSpacing: -0.5 }}>
              Vault
            </Text>
            <Text style={{ color: palette.inkMuted, fontSize: type.bodySmall, marginTop: 2 }}>
              {dueCards.length > 0
                ? `${dueCards.length} fading phrases ready to sharpen`
                : `${srsCards.filter((c) => c.reps > 0).length} practiced phrases offline`}
            </Text>
          </View>

          <Pressable
            onPress={() => {
              setRecallOpen((v) => !v);
              setRevealed(false);
              setShowWhy(false);
            }}
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.recallTogglePill,
              {
                backgroundColor: recallOpen
                  ? palette.surfaceAlt
                  : dueCards.length > 0
                  ? palette.primary
                  : palette.primarySoft,
                opacity: pressed ? 0.85 : 1,
              },
              Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
            ]}
          >
            <Text
              style={{
                color: recallOpen
                  ? palette.ink
                  : dueCards.length > 0
                  ? palette.primaryText
                  : palette.primarySoftText,
                fontSize: 13,
                fontWeight: '700',
              }}
            >
              {recallOpen
                ? 'Close drill'
                : dueCards.length > 0
                ? `Refresh (${dueCards.length})`
                : 'Quick recall'}
            </Text>
          </Pressable>
        </View>

        {/* Inline FSRS Spaced-Recall Studio Card */}
        {(recallOpen || dueCards.length > 0) && activeRecallCard ? (
          <View style={[styles.recallCard, { backgroundColor: palette.surfaceAlt }]}>
            {/* LookUp-inspired Editorial Word Recall Card with Calm FSRS Retrievability Meter */}
            <View style={styles.recallMeta}>
              <Text style={{ color: palette.primaryInk, fontSize: 12.5, fontWeight: '700' }}>
                {dueCards.length > 0 ? 'Fading memory' : 'Memory warm-up'}
              </Text>
              <Text style={{ color: palette.inkMuted, fontSize: 12.5, fontWeight: '600', fontVariant: ['tabular-nums'] }}>
                {activeRecallCard.reps === 0
                  ? 'New phrase'
                  : `${Math.round(getCardRetrievability(activeRecallCard, nowMs) * 100)}% recall · ${activeRecallCard.stability.toFixed(1)}d`}
              </Text>
            </View>

            <View style={[styles.memoryBarTrack, { backgroundColor: palette.surface }]}>
              <View
                style={[
                  styles.memoryBarFill,
                  {
                    backgroundColor: dueCards.length > 0 ? palette.accentPop : palette.primaryBright,
                    width: `${Math.max(10, Math.round(getCardRetrievability(activeRecallCard, nowMs) * 100))}%`,
                  },
                ]}
              />
            </View>

            <Text
              style={{
                color: palette.ink,
                fontSize: type.display - 2,
                fontWeight: '800',
                letterSpacing: -0.6,
                marginTop: 12,
              }}
            >
              {activeRecallCard.term}
            </Text>
            {activeRecallCard.phonetic ? (
              <Text style={{ color: palette.primaryInk, fontSize: 14, fontWeight: '600', marginTop: 2 }}>
                {activeRecallCard.phonetic}
              </Text>
            ) : null}

            <View style={styles.recallAudioRow}>
              <Pressable
                onPress={() => {
                  playTapPop();
                  setSpeakingCard(true);
                  void speakEnglish(activeRecallCard.exampleSentence, {
                    onDone: () => setSpeakingCard(false),
                  });
                }}
                accessibilityRole="button"
                style={[styles.audioMiniPill, { backgroundColor: palette.surface }]}
              >
                <LiveWaveform active={speakingCard} palette={palette} barCount={5} height={13} />
                <Text style={{ color: palette.primaryInk, fontSize: 13, fontWeight: '700' }}>
                  {speakingCard ? 'Playing...' : 'Listen'}
                </Text>
              </Pressable>
              <Pressable
                onPress={() => {
                  playTapPop();
                  setSpeakingCard(true);
                  void speakEnglish(activeRecallCard.exampleSentence, {
                    slow: true,
                    onDone: () => setSpeakingCard(false),
                  });
                }}
                accessibilityRole="button"
                style={[styles.audioMiniPill, { backgroundColor: palette.surface }]}
              >
                <SlowPaceIcon size={15} color={palette.inkMuted} />
                <Text style={{ color: palette.inkMuted, fontSize: 13, fontWeight: '700' }}>
                  0.7x
                </Text>
              </Pressable>
            </View>

            {!revealed ? (
              <ActionButton
                label="Reveal meaning"
                onPress={() => setRevealed(true)}
                palette={palette}
                variant="primary"
                fontSize={14.5}
                style={{ marginTop: 14 }}
              />
            ) : (
              <MotionReveal durationMs={200} distance={6} style={{ marginTop: 14, gap: 10 }}>
                <View style={[styles.revealInner, { backgroundColor: palette.surface }]}>
                  <Text style={{ color: palette.ink, fontSize: type.body, fontWeight: '700' }}>
                    {activeRecallCard.meaning}
                  </Text>
                  <Text style={{ color: palette.inkMuted, fontSize: type.bodySmall, marginTop: 4, fontStyle: 'italic' }}>
                    "{activeRecallCard.exampleSentence}"
                  </Text>
                </View>

                <Pressable
                  onPress={() => setShowWhy((v) => !v)}
                  accessibilityRole="button"
                  style={styles.whyInline}
                >
                  <WhyInfoIcon size={16} color={palette.primaryInk} />
                  <Text style={{ color: palette.primaryInk, fontSize: 13, fontWeight: '700' }}>
                    {showWhy ? 'Hide grammar note' : 'Why does this work?'}
                  </Text>
                </Pressable>

                {showWhy ? (
                  <WhyGrammarCard
                    tipId={activeRecallCard.grammarTag}
                    nativeLanguage={profile.nativeLanguage}
                    palette={palette}
                    bodyFontSize={type.body}
                    smallFontSize={type.bodySmall}
                  />
                ) : null}

                <View style={styles.gradeRow}>
                  {(
                    [
                      { g: 1, label: 'Again', variant: 'danger' },
                      { g: 2, label: 'Hard', variant: 'outline' },
                      { g: 3, label: 'Good', variant: 'primary' },
                      { g: 4, label: 'Easy', variant: 'sky' },
                    ] as const
                  ).map((btn) => (
                    <ActionButton
                      key={btn.g}
                      label={btn.label}
                      onPress={() => void handleGrade(btn.g)}
                      palette={palette}
                      variant={btn.variant}
                      fontSize={13}
                      style={{ flex: 1, minHeight: 42, paddingHorizontal: 8 }}
                    />
                  ))}
                </View>
              </MotionReveal>
            )}
          </View>
        ) : null}

        {/* Minimalist Offline TF-IDF + Norvig Search Input with 1-tap Clear */}
        <View style={[styles.searchFieldWrap, { backgroundColor: palette.surfaceAlt }]}>
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search offline phrases (try 'cofee' or 'hotel')..."
            placeholderTextColor={palette.inkMuted}
            accessibilityLabel="Search offline phrases"
            style={[
              styles.searchField,
              {
                color: palette.ink,
                fontSize: type.body,
              },
            ]}
          />
          {query.length > 0 ? (
            <Pressable
              onPress={() => {
                playTapPop();
                setQuery('');
              }}
              accessibilityRole="button"
              accessibilityLabel="Clear search query"
              style={({ pressed }) => [
                styles.clearSearchBtn,
                { backgroundColor: palette.surface, opacity: pressed ? 0.75 : 1 },
                Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
              ]}
            >
              <CloseIcon size={14} color={palette.inkMuted} />
            </Pressable>
          ) : null}
        </View>

        {correctedQuery ? (
          <View style={[styles.typoNote, { backgroundColor: palette.accentSoft }]}>
            <Text style={{ color: palette.accentSoftText, fontSize: 13, fontWeight: '700' }}>
              Auto-corrected typo: showing matches for "{correctedQuery}"
            </Text>
          </View>
        ) : null}

        {/* Minimal Swiss Filter Underline Tabs */}
        <View style={[styles.filterRow, { borderBottomColor: palette.borderSubtle }]}>
          {(
            [
              { id: 'all', label: `All (${srsCards.length})` },
              {
                id: 'learned',
                label: `Practiced (${srsCards.filter((c) => c.reps > 0).length})`,
              },
              { id: 'due', label: `Due (${dueCards.length})` },
            ] as const
          ).map((t) => {
            const active = filter === t.id;
            return (
              <Pressable
                key={t.id}
                onPress={() => setFilter(t.id)}
                accessibilityRole="tab"
                accessibilityState={{ selected: active }}
                style={styles.filterTab}
              >
                <Text
                  style={{
                    color: active ? palette.ink : palette.inkMuted,
                    fontSize: 13.5,
                    fontWeight: active ? '700' : '600',
                  }}
                >
                  {t.label}
                </Text>
                <View
                  style={[
                    styles.filterUnderline,
                    { backgroundColor: active ? palette.accentPop : 'transparent' },
                  ]}
                />
              </Pressable>
            );
          })}
        </View>

        {/* Swiss-Ruled Phrase Stream (Zero boxy card clutter) */}
        {visiblePhrases.length === 0 ? (
          <View style={styles.emptyBlock}>
            <Text style={{ color: palette.ink, fontSize: type.h2, fontWeight: '700' }}>
              No matching phrases
            </Text>
            <Text style={{ color: palette.inkMuted, fontSize: type.bodySmall, marginTop: 4 }}>
              {filter === 'learned'
                ? 'Complete any live scene on Stage to start filling your personal Vault.'
                : 'Try another search term or clear your filter.'}
            </Text>
            {(query.length > 0 || filter !== 'all') ? (
              <ActionButton
                label="Show all phrases"
                onPress={() => {
                  setQuery('');
                  setFilter('all');
                }}
                palette={palette}
                variant="secondary"
                fontSize={13.5}
                style={{ marginTop: 12, alignSelf: 'flex-start' }}
              />
            ) : null}
          </View>
        ) : (
          <View>
            {visiblePhrases.map((card) => {
              const due = isCardDue(card, nowMs);
              return (
                <View
                  key={card.cardId}
                  style={[styles.phraseRow, { borderBottomColor: palette.borderSubtle }]}
                >
                  <View style={{ flex: 1 }}>
                    <View style={styles.termLine}>
                      <Text style={{ color: palette.ink, fontSize: type.body + 0.5, fontWeight: '700' }}>
                        {card.term}
                      </Text>
                      {due ? (
                        <View style={[styles.hotPinkDot, { backgroundColor: palette.accentPop }]} />
                      ) : null}
                    </View>
                    <Text style={{ color: palette.inkMuted, fontSize: type.bodySmall, marginTop: 2 }}>
                      {card.meaning}
                    </Text>
                    <Text style={{ color: palette.primaryInk, fontSize: 12.5, marginTop: 4, fontWeight: '600' }}>
                      {sceneLabels[card.unitId] ?? card.unitId}
                      {card.phonetic ? `  ${card.phonetic}` : ''}
                    </Text>
                  </View>

                  <Pressable
                    onPress={() => void speakEnglish(card.exampleSentence)}
                    accessibilityRole="button"
                    accessibilityLabel={`Listen to ${card.term}`}
                    style={({ pressed }) => [
                      styles.playCircle,
                      { backgroundColor: palette.primarySoft, opacity: pressed ? 0.78 : 1 },
                      Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
                    ]}
                  >
                    <AudioWaveIcon size={17} color={palette.primaryInk} />
                  </Pressable>
                </View>
              );
            })}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scrollContent: {
    paddingHorizontal: 22,
    paddingTop: 16,
    paddingBottom: 110,
    gap: 14,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  recallTogglePill: {
    minHeight: 40,
    paddingHorizontal: 14,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  recallCard: {
    borderRadius: RADII.card,
    padding: 18,
  },
  recallMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  memoryBarTrack: {
    height: 4,
    borderRadius: 2,
    overflow: 'hidden',
    marginTop: 8,
  },
  memoryBarFill: {
    height: '100%',
    borderRadius: 2,
  },
  recallAudioRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 12,
  },
  audioMiniPill: {
    minHeight: 36,
    paddingHorizontal: 12,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  revealInner: {
    borderRadius: 14,
    padding: 14,
  },
  whyInline: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 4,
  },
  gradeRow: {
    flexDirection: 'row',
    gap: 6,
    marginTop: 4,
  },
  searchFieldWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 16,
    paddingRight: 8,
  },
  searchField: {
    flex: 1,
    minHeight: 48,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  clearSearchBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  typoNote: {
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  filterRow: {
    flexDirection: 'row',
    gap: 20,
    borderBottomWidth: 1,
  },
  filterTab: {
    paddingVertical: 8,
  },
  filterUnderline: {
    height: 2,
    borderRadius: 1,
    marginTop: 6,
  },
  emptyBlock: {
    paddingVertical: 20,
  },
  phraseRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 15,
    borderBottomWidth: 1,
  },
  termLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  hotPinkDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
  },
  playCircle: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
