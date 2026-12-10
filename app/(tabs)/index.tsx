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
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { SloCompanion } from '../../src/components/companion/SloCompanion';
import { ActionButton } from '../../src/components/ui/Primitives';
import {
  AudioWaveIcon,
  CheckMarkIcon,
  SlowPaceIcon,
  ThemeToggleIcon,
} from '../../src/components/ui/SayloIcons';
import { LIVE_SCENES, rankScenesForLearner } from '../../src/data/scenes';
import { isCardDue } from '../../src/engine/fsrs';
import { speakEnglish } from '../../src/services/speech';
import { useSayloStore } from '../../src/store/useSayloStore';
import { getPalette, getTypography, RADII } from '../../src/theme/tokens';

export default function StageHomeScreen() {
  const router = useRouter();
  const profile = useSayloStore((s) => s.profile);
  const lessonProgress = useSayloStore((s) => s.lessonProgress);
  const srsCards = useSayloStore((s) => s.srsCards);
  const updateProfile = useSayloStore((s) => s.updateProfile);

  const palette = getPalette(profile.themeMode);
  const type = getTypography(profile.fontScale);
  const nowMs = Date.now();

  const orderedScenes = useMemo(
    () => rankScenesForLearner(LIVE_SCENES, profile.goals, profile.cefrLevel),
    [profile.goals, profile.cefrLevel]
  );

  const [selectedSceneId, setSelectedSceneId] = useState<string>(
    orderedScenes[0]?.id ?? LIVE_SCENES[0].id
  );
  const [playingAudio, setPlayingAudio] = useState(false);

  const activeScene =
    orderedScenes.find((s) => s.id === selectedSceneId) ?? orderedScenes[0];

  const isSceneStamped =
    lessonProgress[`scene-${activeScene.id}`]?.status === 'completed';

  const stampedCount = useMemo(
    () =>
      LIVE_SCENES.filter(
        (scene) => lessonProgress[`scene-${scene.id}`]?.status === 'completed'
      ).length,
    [lessonProgress]
  );

  const dueCount = useMemo(
    () => srsCards.filter((c) => isCardDue(c, nowMs)).length,
    [srsCards, nowMs]
  );

  const playPreview = (slow: boolean) => {
    setPlayingAudio(true);
    void speakEnglish(activeScene.openingPreviewLine, {
      slow,
      onDone: () => setPlayingAudio(false),
    });
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: palette.canvas }]}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Minimal Swiss Header: Brand with unexpected Hot Pink period + quiet controls */}
        <View style={styles.headerRow}>
          <View style={styles.brandRow}>
            <Text style={{ color: palette.ink, fontSize: 22, fontWeight: '800', letterSpacing: -0.6 }}>
              Saylo<Text style={{ color: palette.accentPop, fontWeight: '900' }}>.</Text>
            </Text>
          </View>

          <View style={styles.headerRight}>
            <Text style={{ color: palette.inkMuted, fontSize: 13, fontWeight: '600' }}>
              {stampedCount}/{LIVE_SCENES.length} ready
            </Text>
            <Pressable
              onPress={() =>
                void updateProfile({
                  themeMode: palette.mode === 'dark' ? 'light' : 'dark',
                })
              }
              accessibilityRole="button"
              accessibilityLabel={`Switch to ${palette.mode === 'dark' ? 'light' : 'dark'} theme`}
              style={({ pressed }) => [
                styles.iconCircle,
                { backgroundColor: palette.surfaceAlt, opacity: pressed ? 0.78 : 1 },
                Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
              ]}
            >
              <ThemeToggleIcon
                size={17}
                color={palette.ink}
                isDark={palette.mode === 'dark'}
              />
            </Pressable>
          </View>
        </View>

        {/* Whisper-Clean Scene Strip with 2px unexpected Hot Pink underline */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.sceneStrip}
        >
          {orderedScenes.map((scene) => {
            const active = scene.id === activeScene.id;
            const stamped =
              lessonProgress[`scene-${scene.id}`]?.status === 'completed';
            return (
              <Pressable
                key={scene.id}
                onPress={() => setSelectedSceneId(scene.id)}
                accessibilityRole="tab"
                accessibilityState={{ selected: active }}
                style={({ pressed }) => [
                  styles.sceneTab,
                  { opacity: pressed ? 0.72 : 1 },
                  Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
                ]}
              >
                <View style={styles.sceneTabLabelRow}>
                  <Text
                    style={{
                      color: active ? palette.ink : palette.inkMuted,
                      fontSize: 15,
                      fontWeight: active ? '800' : '600',
                    }}
                  >
                    {scene.shortTab}
                  </Text>
                  {stamped ? (
                    <View
                      style={[
                        styles.stampedTinyDot,
                        { backgroundColor: palette.primaryBright },
                      ]}
                    />
                  ) : null}
                </View>
                <View
                  style={[
                    styles.activeUnderline,
                    {
                      backgroundColor: active
                        ? palette.accentPop
                        : 'transparent',
                    },
                  ]}
                />
              </Pressable>
            );
          })}
        </ScrollView>

        {/* THE EDITORIAL LIVE MOMENT CARD: Airy Sky Blue stage + Hot Pink Slo + Crisp White canvas */}
        <View style={styles.stageContainer}>
          <View
            style={[
              styles.skyHeroCard,
              {
                backgroundColor: palette.surfaceAlt,
              },
            ]}
          >
            <View style={styles.skyWashFill} pointerEvents="none">
              <Svg width="100%" height="100%" preserveAspectRatio="none" viewBox="0 0 380 230">
                <Defs>
                  <LinearGradient id="stageSky" x1="0" y1="0" x2="0" y2="1">
                    <Stop offset="0%" stopColor={palette.skyGradTop} />
                    <Stop offset="100%" stopColor={palette.surfaceAlt} />
                  </LinearGradient>
                </Defs>
                <Rect x="0" y="0" width="380" height="230" fill="url(#stageSky)" />
              </Svg>
            </View>

            <View style={styles.heroTopMeta}>
              <Text style={{ color: palette.primarySoftText, fontSize: 12.5, fontWeight: '700' }}>
                {activeScene.locationLabel}
              </Text>
              <View style={styles.levelBadgeRow}>
                {isSceneStamped ? (
                  <View style={[styles.stampedBadge, { backgroundColor: palette.surface }]}>
                    <CheckMarkIcon size={13} color={palette.primaryInk} />
                    <Text style={{ color: palette.primaryInk, fontSize: 11.5, fontWeight: '700' }}>
                      Stamped
                    </Text>
                  </View>
                ) : null}
                <View style={[styles.levelPill, { backgroundColor: palette.surface }]}>
                  <Text style={{ color: palette.ink, fontSize: 11.5, fontWeight: '700' }}>
                    {activeScene.cefr}
                  </Text>
                </View>
              </View>
            </View>

            {/* Iconic Hot Pink Slo floating freely against pale Sky Blue */}
            <SloCompanion
              cards={srsCards}
              palette={palette}
              size="hero"
              mood={isSceneStamped ? 'happy' : 'calm'}
              showOrbit
              onPress={() => router.push(`/scene/${activeScene.id}`)}
            />
          </View>

          {/* Editorial Situation Content directly on stark Pure White (no nested card) */}
          <View style={styles.editorialBody}>
            <Text
              style={{
                color: palette.ink,
                fontSize: type.display - 2,
                fontWeight: '800',
                letterSpacing: -0.7,
                lineHeight: (type.display - 2) * 1.15,
              }}
            >
              {activeScene.title}
            </Text>

            <Text
              style={{
                color: palette.inkMuted,
                fontSize: type.body,
                lineHeight: type.lineHeightBody,
                marginTop: 8,
              }}
            >
              {activeScene.realWorldOutcome}
            </Text>

            {/* Live Partner Opening Preview with 1-tap Audio */}
            <View
              style={[
                styles.quoteStrip,
                { backgroundColor: palette.surfaceAlt },
              ]}
            >
              <Text style={{ color: palette.primaryInk, fontSize: 12.5, fontWeight: '700' }}>
                {activeScene.partnerRole} opens with:
              </Text>
              <Text
                style={{
                  color: palette.ink,
                  fontSize: type.body,
                  fontWeight: '600',
                  lineHeight: type.lineHeightBody,
                  marginTop: 4,
                }}
              >
                "{activeScene.openingPreviewLine}"
              </Text>

              <View style={styles.previewAudioRow}>
                <Pressable
                  onPress={() => playPreview(false)}
                  accessibilityRole="button"
                  accessibilityLabel={`Hear ${activeScene.partnerRole}`}
                  style={({ pressed }) => [
                    styles.audioMiniBtn,
                    {
                      backgroundColor: palette.surface,
                      opacity: pressed ? 0.8 : 1,
                    },
                    Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
                  ]}
                >
                  <AudioWaveIcon size={16} color={palette.primaryInk} />
                  <Text style={{ color: palette.primaryInk, fontSize: 13, fontWeight: '700' }}>
                    {playingAudio ? 'Playing...' : 'Hear line'}
                  </Text>
                </Pressable>

                <Pressable
                  onPress={() => playPreview(true)}
                  accessibilityRole="button"
                  accessibilityLabel="Hear line slowly"
                  style={({ pressed }) => [
                    styles.audioMiniBtn,
                    {
                      backgroundColor: palette.surface,
                      opacity: pressed ? 0.8 : 1,
                    },
                    Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
                  ]}
                >
                  <SlowPaceIcon size={16} color={palette.inkMuted} />
                  <Text style={{ color: palette.inkMuted, fontSize: 13, fontWeight: '700' }}>
                    0.7x slow
                  </Text>
                </Pressable>
              </View>
            </View>

            {/* ONE Unexpected Electric Hot Pink Action Pill */}
            <View style={styles.ctaArea}>
              <ActionButton
                label={
                  isSceneStamped
                    ? `Rehearse again (${activeScene.turns.length} turns)`
                    : `Step into scene (${activeScene.estimatedMinutes} min)`
                }
                onPress={() => router.push(`/scene/${activeScene.id}`)}
                palette={palette}
                variant="accent"
                fontSize={type.body}
              />

              {dueCount > 0 ? (
                <Pressable
                  onPress={() => router.push('/(tabs)/vault')}
                  accessibilityRole="button"
                  style={({ pressed }) => [
                    styles.dueWhisper,
                    { opacity: pressed ? 0.7 : 1 },
                    Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
                  ]}
                >
                  <View style={[styles.dueWhisperDot, { backgroundColor: palette.accentPop }]} />
                  <Text style={{ color: palette.inkMuted, fontSize: 13.5, fontWeight: '600' }}>
                    {dueCount} phrases in Vault ready for a quick refresh
                  </Text>
                </Pressable>
              ) : (
                <Text
                  style={{
                    color: palette.inkMuted,
                    fontSize: 13,
                    textAlign: 'center',
                    marginTop: 10,
                  }}
                >
                  Speak, type, or tap tiles inside. Free and offline forever.
                </Text>
              )}
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scrollContent: {
    paddingBottom: 108,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 22,
    paddingTop: 14,
    paddingBottom: 10,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sceneStrip: {
    paddingHorizontal: 22,
    gap: 22,
    paddingBottom: 6,
  },
  sceneTab: {
    paddingVertical: 8,
    minHeight: 44,
    justifyContent: 'space-between',
  },
  sceneTabLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  stampedTinyDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  activeUnderline: {
    height: 2.5,
    borderRadius: 2,
    marginTop: 6,
  },
  stageContainer: {
    paddingHorizontal: 20,
    paddingTop: 8,
  },
  skyHeroCard: {
    borderRadius: RADII.card,
    overflow: 'hidden',
    position: 'relative',
    paddingTop: 14,
    paddingBottom: 8,
  },
  skyWashFill: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  heroTopMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginBottom: -4,
  },
  levelBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  stampedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 10,
  },
  levelPill: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 10,
  },
  editorialBody: {
    paddingTop: 22,
    paddingHorizontal: 4,
  },
  quoteStrip: {
    borderRadius: 18,
    padding: 16,
    marginTop: 18,
  },
  previewAudioRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 12,
  },
  audioMiniBtn: {
    minHeight: 38,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  ctaArea: {
    marginTop: 20,
  },
  dueWhisper: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
  },
  dueWhisperDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
  },
});
