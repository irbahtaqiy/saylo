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
import { AmbientAuraBackground } from '../../src/components/ui/AmbientAuraBackground';
import { LiveWaveform } from '../../src/components/ui/LiveWaveform';
import { MotionReveal } from '../../src/components/ui/MotionPrimitives';
import { ActionButton } from '../../src/components/ui/Primitives';
import {
  CheckMarkIcon,
  SlowPaceIcon,
} from '../../src/components/ui/SayloIcons';
import { LIVE_SCENES, rankScenesForLearner } from '../../src/data/scenes';
import { triggerHaptic } from '../../src/services/haptics';
import { playTapPop } from '../../src/services/sound';
import { speakEnglish } from '../../src/services/speech';
import { useSayloStore } from '../../src/store/useSayloStore';
import { getPalette, getTypography, RADII } from '../../src/theme/tokens';

export default function ScenesPracticeScreen() {
  const router = useRouter();
  const profile = useSayloStore((s) => s.profile);
  const lessonProgress = useSayloStore((s) => s.lessonProgress);

  const palette = getPalette(profile.themeMode);
  const type = getTypography(profile.fontScale);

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

  const isStamped =
    lessonProgress[`scene-${activeScene.id}`]?.status === 'completed';

  const stampedCount = LIVE_SCENES.filter(
    (s) => lessonProgress[`scene-${s.id}`]?.status === 'completed'
  ).length;

  const playPreview = (slow: boolean) => {
    playTapPop();
    triggerHaptic('light');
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
        <View style={styles.heroWrap}>
          <AmbientAuraBackground palette={palette} height={300} />

          <View style={styles.headerRow}>
            <View>
              <Text style={{ color: palette.ink, fontSize: type.h1, fontWeight: '800', letterSpacing: -0.5 }}>
                Live scenes
              </Text>
              <Text style={{ color: palette.inkMuted, fontSize: type.bodySmall, marginTop: 2 }}>
                Side practice: rehearse real conversations ({stampedCount}/{LIVE_SCENES.length} stamped)
              </Text>
            </View>
          </View>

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
                  onPress={() => {
                    playTapPop();
                    triggerHaptic('light');
                    setSelectedSceneId(scene.id);
                  }}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: active }}
                  style={({ pressed }) => [
                    styles.sceneTab,
                    { opacity: pressed ? 0.72 : 1 },
                    Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
                  ]}
                >
                  <View style={styles.tabLabelRow}>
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
                      <View style={[styles.doneDot, { backgroundColor: palette.primaryBright }]} />
                    ) : null}
                  </View>
                  <View
                    style={[
                      styles.underline,
                      {
                        backgroundColor: active ? palette.accentPop : 'transparent',
                      },
                    ]}
                  />
                </Pressable>
              );
            })}
          </ScrollView>

          <MotionReveal key={activeScene.id} durationMs={200} distance={6} style={styles.padded}>
            <View
              style={[
                styles.sceneCard,
                {
                  backgroundColor: palette.surfaceGlass,
                  borderColor: palette.borderSubtle,
                },
                Platform.OS === 'web'
                  ? ({
                      backdropFilter: 'blur(16px)',
                      WebkitBackdropFilter: 'blur(16px)',
                      boxShadow:
                        palette.mode === 'dark'
                          ? '0 14px 34px rgba(0,0,0,0.3)'
                          : '0 14px 34px rgba(2, 119, 189, 0.10)',
                    } as unknown as ViewStyle)
                  : null,
              ]}
            >
              <View style={styles.metaRow}>
                <Text style={{ color: palette.primaryInk, fontSize: 13, fontWeight: '700' }}>
                  {activeScene.locationLabel} ({activeScene.cefr})
                </Text>
                {isStamped ? (
                  <View style={[styles.stampedBadge, { backgroundColor: palette.primarySoft }]}>
                    <CheckMarkIcon size={13} color={palette.primaryInk} />
                    <Text style={{ color: palette.primaryInk, fontSize: 11.5, fontWeight: '700' }}>
                      Stamped
                    </Text>
                  </View>
                ) : null}
              </View>

              <Text
                style={{
                  color: palette.ink,
                  fontSize: type.h1,
                  fontWeight: '800',
                  letterSpacing: -0.5,
                  marginTop: 8,
                }}
              >
                {activeScene.title}
              </Text>
              <Text
                style={{
                  color: palette.inkMuted,
                  fontSize: type.bodySmall + 0.5,
                  lineHeight: type.lineHeightBody - 1,
                  marginTop: 5,
                }}
              >
                {activeScene.realWorldOutcome}
              </Text>

              <View style={[styles.quoteBox, { backgroundColor: palette.surfaceAlt }]}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Text style={{ color: palette.primaryInk, fontSize: 12.5, fontWeight: '700' }}>
                    {activeScene.partnerRole} opens with:
                  </Text>
                  <LiveWaveform active={playingAudio} palette={palette} barCount={5} height={13} />
                </View>
                <Text style={{ color: palette.ink, fontSize: type.body, fontWeight: '600', marginTop: 4 }}>
                  "{activeScene.openingPreviewLine}"
                </Text>

                <View style={styles.audioRow}>
                  <Pressable
                    onPress={() => playPreview(false)}
                    accessibilityRole="button"
                    style={[styles.audioBtn, { backgroundColor: palette.surface }]}
                  >
                    <Text style={{ color: palette.primaryInk, fontSize: 13, fontWeight: '700' }}>
                      {playingAudio ? 'Playing...' : 'Hear line'}
                    </Text>
                  </Pressable>
                  <Pressable
                    onPress={() => playPreview(true)}
                    accessibilityRole="button"
                    style={[styles.audioBtn, { backgroundColor: palette.surface }]}
                  >
                    <SlowPaceIcon size={15} color={palette.inkMuted} />
                    <Text style={{ color: palette.inkMuted, fontSize: 13, fontWeight: '700' }}>
                      0.7x slow
                    </Text>
                  </Pressable>
                </View>
              </View>

              <ActionButton
                label={
                  isStamped
                    ? `Rehearse again (${activeScene.turns.length} turns)`
                    : `Step into conversation (${activeScene.estimatedMinutes} min)`
                }
                onPress={() => router.push(`/scene/${activeScene.id}`)}
                palette={palette}
                variant="primary"
                fontSize={type.body}
                style={{ marginTop: 16 }}
              />
            </View>
          </MotionReveal>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scrollContent: {
    paddingBottom: 110,
  },
  heroWrap: {
    position: 'relative',
  },
  headerRow: {
    paddingHorizontal: 22,
    paddingTop: 18,
    paddingBottom: 8,
  },
  sceneStrip: {
    paddingHorizontal: 22,
    gap: 20,
    paddingBottom: 8,
  },
  sceneTab: {
    paddingVertical: 8,
    minHeight: 44,
  },
  tabLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  doneDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  underline: {
    height: 2.5,
    borderRadius: 2,
    marginTop: 6,
  },
  padded: {
    paddingHorizontal: 20,
    marginTop: 8,
  },
  sceneCard: {
    borderRadius: RADII.card,
    borderWidth: 1,
    padding: 20,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  stampedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 10,
  },
  quoteBox: {
    borderRadius: 16,
    padding: 15,
    marginTop: 16,
  },
  audioRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 12,
  },
  audioBtn: {
    minHeight: 36,
    paddingHorizontal: 12,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
});
