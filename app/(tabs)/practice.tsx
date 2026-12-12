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
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { SloCompanion } from '../../src/components/companion/SloCompanion';
import { ShadowingExercise } from '../../src/components/lesson/ShadowingExercise';
import { AmbientAuraBackground } from '../../src/components/ui/AmbientAuraBackground';
import { ActionButton } from '../../src/components/ui/Primitives';
import { AudioWaveIcon, CheckMarkIcon, CloseIcon } from '../../src/components/ui/SayloIcons';
import { LIVE_SCENES, rankScenesForLearner } from '../../src/data/scenes';
import { getShadowDrillsByLevel } from '../../src/data/speakDrills';
import { isCardDue } from '../../src/engine/fsrs';
import { scorePronunciation } from '../../src/engine/pronunciation';
import { OfflineVocabSearchEngine } from '../../src/engine/search';
import { triggerHaptic } from '../../src/services/haptics';
import { playSuccessChime, playTapPop } from '../../src/services/sound';
import { speakEnglish } from '../../src/services/speech';
import { useSayloStore } from '../../src/store/useSayloStore';
import { getPalette, getTypography, RADII } from '../../src/theme/tokens';
import type { CefrLevel, FsrsGrade } from '../../src/types/saylo';

type PracticeMode = 'speak' | 'scenes' | 'words';
const LEVELS: CefrLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1'];

export default function UnifiedPracticeScreen() {
  const router = useRouter();
  const profile = useSayloStore((s) => s.profile);
  const lessonProgress = useSayloStore((s) => s.lessonProgress);
  const srsCards = useSayloStore((s) => s.srsCards);
  const reviewSrsCard = useSayloStore((s) => s.reviewSrsCard);

  const palette = getPalette(profile.themeMode);
  const type = getTypography(profile.fontScale);

  const [mode, setMode] = useState<PracticeMode>('speak');

  // Speak state
  const [speakLevel, setSpeakLevel] = useState<CefrLevel>(profile.cefrLevel);
  const [drillIdx, setDrillIdx] = useState(0);
  const [transcript, setTranscript] = useState('');
  const [guidedDone, setGuidedDone] = useState(false);

  // Scenes state
  const orderedScenes = useMemo(
    () => rankScenesForLearner(LIVE_SCENES, profile.goals, profile.cefrLevel),
    [profile.goals, profile.cefrLevel]
  );
  const [selectedSceneId, setSelectedSceneId] = useState(orderedScenes[0]?.id ?? LIVE_SCENES[0].id);

  // Words state
  const [query, setQuery] = useState('');
  const [recallOpen, setRecallOpen] = useState(false);
  const [revealed, setRevealed] = useState(false);

  const drills = useMemo(() => getShadowDrillsByLevel(speakLevel), [speakLevel]);
  const activeDrill = drills[drillIdx % drills.length] ?? drills[0];
  const speakScore = transcript.trim() && activeDrill
    ? scorePronunciation(transcript, activeDrill.sentence)
    : null;

  const activeScene =
    orderedScenes.find((s) => s.id === selectedSceneId) ?? orderedScenes[0];
  const isSceneStamped = lessonProgress[`scene-${activeScene.id}`]?.status === 'completed';

  const nowMs = Date.now();
  const dueCards = useMemo(() => srsCards.filter((c) => isCardDue(c, nowMs)), [srsCards, nowMs]);
  const recallCard = dueCards[0] ?? srsCards[0] ?? null;

  const searchEngine = useMemo(
    () =>
      new OfflineVocabSearchEngine(
        srsCards.map((c) => ({
          id: c.cardId,
          title: c.term,
          body: `${c.meaning} ${c.exampleSentence}`,
          tags: [c.unitId],
        }))
      ),
    [srsCards]
  );

  const visibleCards = useMemo(() => {
    if (!query.trim()) return srsCards.slice(0, 24);
    const byId = new Map(srsCards.map((c) => [c.cardId, c]));
    return searchEngine
      .search(query)
      .hits.map((h) => byId.get(h.id))
      .filter((c): c is NonNullable<typeof c> => Boolean(c));
  }, [query, srsCards, searchEngine]);

  const handleGradeRecall = async (grade: FsrsGrade) => {
    if (!recallCard) return;
    if (grade >= 3) playSuccessChime();
    await reviewSrsCard(recallCard.cardId, grade);
    setRevealed(false);
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: palette.canvas }]}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.topArea}>
          <AmbientAuraBackground palette={palette} height={260} />

          <Text style={[styles.pageTitle, { color: palette.ink, fontSize: type.h1 }]}>
            Practice
          </Text>

          {/* ONE Clean 3-Mode Switch: Speak | Scenes | Words */}
          <View style={[styles.modeBar, { backgroundColor: palette.surfaceAlt }]}>
            {(
              [
                { id: 'speak', label: 'Speak' },
                { id: 'scenes', label: 'Scenes' },
                { id: 'words', label: 'Words' },
              ] as const
            ).map((tab) => {
              const active = mode === tab.id;
              return (
                <Pressable
                  key={tab.id}
                  onPress={() => {
                    playTapPop();
                    triggerHaptic('light');
                    setMode(tab.id);
                  }}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: active }}
                  style={[
                    styles.modeBtn,
                    { backgroundColor: active ? palette.surface : 'transparent' },
                    Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
                  ]}
                >
                  <Text
                    style={{
                      color: active ? palette.primaryInk : palette.inkMuted,
                      fontSize: 13.5,
                      fontWeight: active ? '800' : '600',
                    }}
                  >
                    {tab.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* TAB 1: SPEAK (Pronunciation & Shadowing) */}
        {mode === 'speak' && activeDrill ? (
          <View style={styles.sectionPad}>
            <View style={styles.sloMiniRow}>
              <SloCompanion
                palette={palette}
                size="medium"
                mood={speakScore?.passed || guidedDone ? 'celebrate' : 'curious'}
              />
            </View>

            <View style={[styles.levelRow, { backgroundColor: palette.surfaceAlt }]}>
              {LEVELS.map((lvl) => {
                const selected = speakLevel === lvl;
                return (
                  <Pressable
                    key={lvl}
                    onPress={() => {
                      playTapPop();
                      setSpeakLevel(lvl);
                      setDrillIdx(0);
                      setTranscript('');
                      setGuidedDone(false);
                    }}
                    accessibilityRole="tab"
                    accessibilityState={{ selected }}
                    style={[
                      styles.levelBtn,
                      { backgroundColor: selected ? palette.surface : 'transparent' },
                      Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
                    ]}
                  >
                    <Text
                      style={{
                        color: selected ? palette.primaryInk : palette.inkMuted,
                        fontSize: 12.5,
                        fontWeight: selected ? '800' : '600',
                      }}
                    >
                      {lvl}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <ShadowingExercise
              targetSentence={activeDrill.sentence}
              phonetic={activeDrill.phonetic}
              stressGuide={activeDrill.stressGuide}
              transcript={transcript}
              guidedConfirmed={guidedDone}
              onTranscriptCaptured={setTranscript}
              onGuidedConfirm={() => {
                playSuccessChime();
                setGuidedDone(true);
              }}
              disabled={false}
              palette={palette}
              bodyFontSize={type.body}
              smallFontSize={type.bodySmall}
            />

            <ActionButton
              label="Next phrase →"
              onPress={() => {
                setDrillIdx((i) => (i + 1) % drills.length);
                setTranscript('');
                setGuidedDone(false);
              }}
              palette={palette}
              variant="primary"
              fontSize={type.body}
            />
          </View>
        ) : null}

        {/* TAB 2: SCENES (Real-World 3-Turn Roleplay) */}
        {mode === 'scenes' ? (
          <View style={styles.sectionPad}>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.sceneChips}
            >
              {orderedScenes.map((scene) => {
                const active = scene.id === activeScene.id;
                const stamped = lessonProgress[`scene-${scene.id}`]?.status === 'completed';
                return (
                  <Pressable
                    key={scene.id}
                    onPress={() => {
                      playTapPop();
                      setSelectedSceneId(scene.id);
                    }}
                    accessibilityRole="tab"
                    accessibilityState={{ selected: active }}
                    style={[
                      styles.sceneChip,
                      {
                        backgroundColor: active ? palette.primary : palette.surfaceAlt,
                      },
                      Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
                    ]}
                  >
                    <Text
                      style={{
                        color: active ? palette.primaryText : palette.ink,
                        fontSize: 13.5,
                        fontWeight: '700',
                      }}
                    >
                      {scene.shortTab}
                    </Text>
                    {stamped ? (
                      <CheckMarkIcon size={13} color={active ? palette.primaryText : palette.accentPop} />
                    ) : null}
                  </Pressable>
                );
              })}
            </ScrollView>

            <View
              style={[
                styles.sceneCard,
                {
                  backgroundColor: palette.surface,
                  borderColor: palette.borderSubtle,
                },
              ]}
            >
              <Text style={{ color: palette.primaryInk, fontSize: 12.5, fontWeight: '700' }}>
                {activeScene.locationLabel} · {activeScene.cefr}
              </Text>
              <Text style={{ color: palette.ink, fontSize: type.h1 - 2, fontWeight: '800', marginTop: 6 }}>
                {activeScene.title}
              </Text>
              <Text style={{ color: palette.inkMuted, fontSize: type.bodySmall, marginTop: 4, lineHeight: 20 }}>
                {activeScene.realWorldOutcome}
              </Text>

              <Pressable
                onPress={() => {
                  playTapPop();
                  void speakEnglish(activeScene.openingPreviewLine);
                }}
                accessibilityRole="button"
                style={[styles.quoteTapBox, { backgroundColor: palette.surfaceAlt }]}
              >
                <View style={{ flex: 1 }}>
                  <Text style={{ color: palette.inkMuted, fontSize: 12, fontWeight: '600' }}>
                    {activeScene.partnerRole}
                  </Text>
                  <Text style={{ color: palette.ink, fontSize: type.body, fontWeight: '700', marginTop: 3 }}>
                    "{activeScene.openingPreviewLine}"
                  </Text>
                </View>
                <AudioWaveIcon size={18} color={palette.primaryInk} />
              </Pressable>

              <ActionButton
                label={isSceneStamped ? 'Practice again' : 'Start conversation'}
                onPress={() => router.push(`/scene/${activeScene.id}`)}
                palette={palette}
                variant="primary"
                fontSize={type.body}
                style={{ marginTop: 16 }}
              />
            </View>
          </View>
        ) : null}

        {/* TAB 3: WORDS (Offline Search & Flash Recall) */}
        {mode === 'words' ? (
          <View style={styles.sectionPad}>
            <View style={styles.wordsTopRow}>
              <View style={[styles.searchBox, { backgroundColor: palette.surfaceAlt }]}>
                <TextInput
                  value={query}
                  onChangeText={setQuery}
                  placeholder="Search words..."
                  placeholderTextColor={palette.inkMuted}
                  accessibilityLabel="Search offline words"
                  style={[styles.searchInput, { color: palette.ink, fontSize: type.body }]}
                />
                {query.length > 0 ? (
                  <Pressable
                    onPress={() => setQuery('')}
                    accessibilityRole="button"
                    accessibilityLabel="Clear search"
                    style={styles.clearBtn}
                  >
                    <CloseIcon size={14} color={palette.inkMuted} />
                  </Pressable>
                ) : null}
              </View>

              <Pressable
                onPress={() => {
                  playTapPop();
                  setRecallOpen((v) => !v);
                  setRevealed(false);
                }}
                accessibilityRole="button"
                style={[
                  styles.recallBtn,
                  { backgroundColor: recallOpen ? palette.surfaceAlt : palette.primary },
                ]}
              >
                <Text
                  style={{
                    color: recallOpen ? palette.ink : palette.primaryText,
                    fontSize: 13,
                    fontWeight: '700',
                  }}
                >
                  {recallOpen ? 'Close' : 'Quiz'}
                </Text>
              </Pressable>
            </View>

            {recallOpen && recallCard ? (
              <View style={[styles.recallCard, { backgroundColor: palette.surfaceAlt }]}>
                <Text style={{ color: palette.ink, fontSize: type.h1, fontWeight: '800' }}>
                  {recallCard.term}
                </Text>
                {!revealed ? (
                  <ActionButton
                    label="Show meaning"
                    onPress={() => setRevealed(true)}
                    palette={palette}
                    variant="primary"
                    fontSize={14}
                    style={{ marginTop: 12 }}
                  />
                ) : (
                  <View style={{ marginTop: 10, gap: 10 }}>
                    <Text style={{ color: palette.ink, fontSize: type.body, fontWeight: '600' }}>
                      {recallCard.meaning}
                    </Text>
                    <View style={styles.gradeRow}>
                      <ActionButton
                        label="Again"
                        onPress={() => void handleGradeRecall(1)}
                        palette={palette}
                        variant="outline"
                        fontSize={13.5}
                        style={{ flex: 1 }}
                      />
                      <ActionButton
                        label="Got it"
                        onPress={() => void handleGradeRecall(3)}
                        palette={palette}
                        variant="primary"
                        fontSize={13.5}
                        style={{ flex: 1 }}
                      />
                    </View>
                  </View>
                )}
              </View>
            ) : null}

            <View>
              {visibleCards.map((card) => (
                <Pressable
                  key={card.cardId}
                  onPress={() => {
                    playTapPop();
                    void speakEnglish(card.exampleSentence);
                  }}
                  accessibilityRole="button"
                  accessibilityLabel={`Hear ${card.term}`}
                  style={({ pressed }) => [
                    styles.wordRow,
                    { borderBottomColor: palette.borderSubtle, opacity: pressed ? 0.72 : 1 },
                    Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
                  ]}
                >
                  <View style={{ flex: 1 }}>
                    <Text style={{ color: palette.ink, fontSize: type.body, fontWeight: '700' }}>
                      {card.term}
                    </Text>
                    <Text style={{ color: palette.inkMuted, fontSize: 13, marginTop: 2 }}>
                      {card.meaning}
                    </Text>
                  </View>
                  <AudioWaveIcon size={17} color={palette.primaryInk} />
                </Pressable>
              ))}
            </View>
          </View>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scrollContent: {
    paddingBottom: 110,
  },
  topArea: {
    position: 'relative',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 12,
  },
  pageTitle: {
    fontWeight: '800',
    letterSpacing: -0.5,
    marginBottom: 14,
  },
  modeBar: {
    flexDirection: 'row',
    borderRadius: 14,
    padding: 4,
    gap: 4,
  },
  modeBtn: {
    flex: 1,
    minHeight: 40,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionPad: {
    paddingHorizontal: 20,
    gap: 14,
  },
  sloMiniRow: {
    alignItems: 'center',
  },
  levelRow: {
    flexDirection: 'row',
    borderRadius: 12,
    padding: 3,
    gap: 3,
  },
  levelBtn: {
    flex: 1,
    minHeight: 34,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sceneChips: {
    gap: 8,
    paddingVertical: 2,
  },
  sceneChip: {
    minHeight: 38,
    paddingHorizontal: 14,
    borderRadius: 19,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  sceneCard: {
    borderRadius: RADII.card,
    borderWidth: 1,
    padding: 18,
  },
  quoteTapBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 16,
    padding: 14,
    marginTop: 14,
  },
  wordsTopRow: {
    flexDirection: 'row',
    gap: 8,
  },
  searchBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 14,
    paddingRight: 8,
  },
  searchInput: {
    flex: 1,
    minHeight: 46,
    paddingHorizontal: 14,
  },
  clearBtn: {
    width: 30,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  recallBtn: {
    minWidth: 68,
    minHeight: 46,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 14,
  },
  recallCard: {
    borderRadius: 20,
    padding: 16,
  },
  gradeRow: {
    flexDirection: 'row',
    gap: 8,
  },
  wordRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
});
