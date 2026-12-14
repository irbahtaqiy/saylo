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
import { PHONEME_DRILLS } from '../../data/phonemeCoach';
import { ShadowingExercise } from '../lesson/ShadowingExercise';
import { TappableSentence } from '../lesson/TappableSentence';
import { ActionButton } from '../ui/Primitives';
import { AudioWaveIcon, CheckMarkIcon } from '../ui/SayloIcons';
import { VoiceWaveBars } from '../ui/VoiceWaveBars';
import { scorePronunciation } from '../../engine/pronunciation';
import { triggerHaptic } from '../../services/haptics';
import { playGentleRetry, playSuccessChime, playTapPop } from '../../services/sound';
import { speakEnglish } from '../../services/speech';
import type { SayloPalette } from '../../theme/tokens';
import type { NativeLanguage } from '../../types/saylo';

interface SoundLabPanelProps {
  palette: SayloPalette;
  nativeLanguage: NativeLanguage;
  bodyFontSize: number;
  onActivityReward: (xp: number) => void;
}

const DISPLAY_FONT =
  Platform.OS === 'web'
    ? "'Bricolage Grotesque', 'Plus Jakarta Sans', sans-serif"
    : undefined;

/**
 * ELSA Speak-Inspired Offline Phoneme & Minimal-Pair Sound Lab (100% Free).
 * Teaches exact mouth/tongue placement, minimal-pair ear distinction, and voice shadowing.
 */
export function SoundLabPanel({
  palette,
  nativeLanguage,
  bodyFontSize,
  onActivityReward,
}: SoundLabPanelProps) {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [mysteryChoice, setMysteryChoice] = useState<'A' | 'B'>('A');
  const [mysteryPlayed, setMysteryPlayed] = useState(false);
  const [earGuess, setEarGuess] = useState<'A' | 'B' | null>(null);
  const [earStreak, setEarStreak] = useState(0);
  const [playingAudio, setPlayingAudio] = useState(false);
  const [shadowTranscript, setShadowTranscript] = useState('');
  const [shadowConfirmed, setShadowConfirmed] = useState(false);

  const drill = PHONEME_DRILLS[selectedIdx] ?? PHONEME_DRILLS[0];

  const shadowScore = useMemo(
    () =>
      shadowTranscript.trim().length > 0
        ? scorePronunciation(shadowTranscript, drill.practiceSentence)
        : null,
    [shadowTranscript, drill.practiceSentence]
  );

  const handleSelectDrill = (idx: number) => {
    playTapPop();
    triggerHaptic('light');
    setSelectedIdx(idx);
    setMysteryChoice(idx % 2 === 0 ? 'A' : 'B');
    setMysteryPlayed(false);
    setEarGuess(null);
    setShadowTranscript('');
    setShadowConfirmed(false);
  };

  const handlePlayMystery = () => {
    playTapPop();
    const nextSide: 'A' | 'B' = Math.random() < 0.5 ? 'A' : 'B';
    setMysteryChoice(nextSide);
    setEarGuess(null);
    setMysteryPlayed(true);
    const wordToSpeak = nextSide === 'A' ? drill.pairA.word : drill.pairB.word;
    setPlayingAudio(true);
    void speakEnglish(wordToSpeak.replace(/\s*\([^)]*\)/g, ''), {
      slow: true,
      onDone: () => setPlayingAudio(false),
    });
  };

  const handleGuessEar = (side: 'A' | 'B') => {
    if (!mysteryPlayed) {
      const word = side === 'A' ? drill.pairA.word : drill.pairB.word;
      playTapPop();
      setPlayingAudio(true);
      void speakEnglish(word.replace(/\s*\([^)]*\)/g, ''), {
        slow: true,
        onDone: () => setPlayingAudio(false),
      });
      return;
    }
    setEarGuess(side);
    if (side === mysteryChoice) {
      playSuccessChime();
      triggerHaptic('success');
      setEarStreak((s) => s + 1);
      onActivityReward(15);
    } else {
      playGentleRetry();
      triggerHaptic('error');
      setEarStreak(0);
    }
  };

  return (
    <View style={styles.wrap}>
      {/* Compact Horizontal IPA Sound Selector */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.ipaStrip}
      >
        {PHONEME_DRILLS.map((item, idx) => {
          const active = idx === selectedIdx;
          return (
            <Pressable
              key={item.id}
              onPress={() => handleSelectDrill(idx)}
              accessibilityRole="tab"
              accessibilityState={{ selected: active }}
              style={[
                styles.ipaChip,
                {
                  backgroundColor: active ? palette.primary : palette.surface,
                  borderColor: active ? palette.primaryDeep : palette.borderSubtle,
                },
                Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
              ]}
            >
              <Text
                style={{
                  color: active ? palette.primaryText : palette.primaryInk,
                  fontSize: 13.5,
                  fontWeight: '800',
                }}
              >
                {item.ipa}
              </Text>
              <Text
                style={{
                  color: active ? palette.primaryText : palette.inkMuted,
                  fontSize: 11,
                  fontWeight: '700',
                }}
              >
                {item.shortLabel}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {/* Card 1: Editorial Phoneme Studio & Minimal-Pair Ear Check */}
      <View
        style={[
          styles.card,
          { backgroundColor: palette.surface, borderColor: palette.borderSubtle, position: 'relative', overflow: 'hidden' },
        ]}
      >
        <Text
          pointerEvents="none"
          style={[
            styles.ipaWatermark,
            {
              color:
                palette.mode === 'dark'
                  ? 'rgba(56, 189, 248, 0.10)'
                  : 'rgba(56, 189, 248, 0.16)',
              fontFamily: DISPLAY_FONT,
            },
          ]}
        >
          {drill.ipa}
        </Text>

        <View style={styles.cardTopRow}>
          <View style={[styles.ipaHeroBadge, { backgroundColor: palette.primarySoft }]}>
            <Text
              style={{
                color: palette.primarySoftText,
                fontSize: 20,
                fontWeight: '800',
                fontFamily: DISPLAY_FONT,
              }}
            >
              {drill.ipa}
            </Text>
          </View>
          <View style={{ flex: 1 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <View style={[styles.pinkDot, { backgroundColor: palette.accentPop }]} />
              <Text style={{ color: palette.primaryInk, fontSize: 11.5, fontWeight: '800', letterSpacing: 0.4 }}>
                SOUND LAB · {drill.level}
              </Text>
              <VoiceWaveBars
                active={playingAudio}
                compact
                skyColor={palette.primaryBright}
                pinkColor={palette.accentPop}
              />
            </View>
            <Text style={{ color: palette.ink, fontSize: 17, fontWeight: '800', marginTop: 2 }}>
              {drill.title}
            </Text>
          </View>
        </View>

        <View style={[styles.cueHairline, { borderTopColor: palette.borderSubtle }]}>
          <Text style={{ color: palette.primarySoftText, fontSize: 11, fontWeight: '800', letterSpacing: 0.5 }}>
            {nativeLanguage === 'id' ? 'POSISI LIDAH & BIBIR' : 'MOUTH & TONGUE CUE'}
          </Text>
          <Text
            style={{
              color: palette.inkMuted,
              fontSize: 13.5,
              lineHeight: 20,
              fontWeight: '500',
              marginTop: 4,
            }}
          >
            {nativeLanguage === 'id' ? drill.mouthCueId : drill.mouthCueEn}
          </Text>
        </View>

        {/* Minimal Pair Ear Distinction Test */}
        <View style={styles.earHeaderRow}>
          <Text style={{ color: palette.ink, fontSize: 14, fontWeight: '800' }}>
            Minimal Pair Ear Check
          </Text>
          {earStreak > 0 ? (
            <Text style={{ color: palette.accentPop, fontSize: 12, fontWeight: '800' }}>
              {earStreak}x sharp ear!
            </Text>
          ) : (
            <Text style={{ color: palette.inkMuted, fontSize: 12, fontWeight: '600' }}>
              Tap word or test ear
            </Text>
          )}
        </View>

        <View style={styles.pairRow}>
          {(
            [
              { side: 'A' as const, data: drill.pairA },
              { side: 'B' as const, data: drill.pairB },
            ]
          ).map(({ side, data }) => {
            const guessed = earGuess === side;
            const correct = mysteryPlayed && earGuess !== null && side === mysteryChoice;
            const wrong = guessed && side !== mysteryChoice;
            return (
              <Pressable
                key={side}
                onPress={() => handleGuessEar(side)}
                accessibilityRole="button"
                style={({ pressed }) => [
                  styles.pairTile,
                  {
                    backgroundColor: correct
                      ? palette.successSoft
                      : wrong
                      ? palette.dangerSoft
                      : palette.surfaceAlt,
                    borderColor: correct
                      ? palette.success
                      : wrong
                      ? palette.danger
                      : mysteryPlayed
                      ? palette.primaryBright
                      : palette.borderSubtle,
                    opacity: pressed ? 0.84 : 1,
                  },
                  Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
                ]}
              >
                <View style={styles.pairWordTop}>
                  <Text style={{ color: palette.ink, fontSize: 16.5, fontWeight: '800' }}>
                    {data.word}
                  </Text>
                  {correct ? (
                    <CheckMarkIcon size={15} color={palette.success} />
                  ) : (
                    <AudioWaveIcon size={14} color={palette.primaryInk} />
                  )}
                </View>
                <Text style={{ color: palette.primaryInk, fontSize: 12.5, fontWeight: '700', marginTop: 2 }}>
                  {data.ipa}
                </Text>
                {nativeLanguage === 'id' ? (
                  <Text style={{ color: palette.inkMuted, fontSize: 11.5, marginTop: 3 }}>
                    {data.meaningId}
                  </Text>
                ) : null}
              </Pressable>
            );
          })}
        </View>

        <ActionButton
          label={mysteryPlayed ? 'Play another mystery word' : 'Test my ear (+15 XP)'}
          onPress={handlePlayMystery}
          palette={palette}
          variant="primary"
          fontSize={14}
          icon={<AudioWaveIcon size={15} color={palette.primaryText} />}
          style={{ marginTop: 12 }}
        />

        {earGuess !== null ? (
          <Text
            style={{
              color: earGuess === mysteryChoice ? palette.success : palette.danger,
              fontSize: 12.5,
              fontWeight: '800',
              textAlign: 'center',
              marginTop: 8,
            }}
          >
            {earGuess === mysteryChoice
              ? `Spot on! You heard “${mysteryChoice === 'A' ? drill.pairA.word : drill.pairB.word}” (+15 XP)`
              : `Close! Slo said “${mysteryChoice === 'A' ? drill.pairA.word : drill.pairB.word}”. Tap both words to compare.`}
          </Text>
        ) : null}
      </View>

      {/* Card 2: Practice Sentence + Voice Shadowing */}
      <View
        style={[
          styles.card,
          { backgroundColor: palette.surface, borderColor: palette.borderSubtle },
        ]}
      >
        <Text style={{ color: palette.primaryInk, fontSize: 11.5, fontWeight: '800', marginBottom: 6 }}>
          SAY IT IN CONTEXT
        </Text>

        <TappableSentence
          sentence={drill.practiceSentence}
          palette={palette}
          nativeLanguage={nativeLanguage}
          fontSize={17}
          defaultTranslated={nativeLanguage === 'id'}
          customTranslation={nativeLanguage === 'id' ? drill.practiceTranslationId : undefined}
        />

        <View style={{ marginTop: 12 }}>
          <ShadowingExercise
            targetSentence={drill.practiceSentence}
            phonetic={drill.ipa}
            focusTip={nativeLanguage === 'id' ? drill.mouthCueId : drill.mouthCueEn}
            transcript={shadowTranscript}
            guidedConfirmed={shadowConfirmed}
            onTranscriptCaptured={(t: string) => {
              setShadowTranscript(t);
              if (t.trim()) {
                onActivityReward(15);
              }
            }}
            onGuidedConfirm={() => {
              setShadowConfirmed(true);
              onActivityReward(15);
            }}
            disabled={false}
            palette={palette}
            bodyFontSize={bodyFontSize}
            smallFontSize={Math.max(12, bodyFontSize - 2)}
          />
        </View>

        {shadowScore ? (
          <View style={[styles.scoreBar, { backgroundColor: palette.primarySoft }]}>
            <Text style={{ color: palette.primarySoftText, fontSize: 13, fontWeight: '800' }}>
              {shadowScore.tier} ({shadowScore.scorePercent}%) · {shadowScore.coachTip}
            </Text>
          </View>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    paddingHorizontal: 20,
    gap: 14,
  },
  ipaStrip: {
    gap: 8,
    paddingBottom: 2,
  },
  ipaChip: {
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: 'center',
    minWidth: 74,
  },
  card: {
    borderRadius: 22,
    borderWidth: 1,
    padding: 16,
  },
  cardTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  ipaWatermark: {
    position: 'absolute',
    right: 12,
    top: 4,
    fontSize: 58,
    fontWeight: '800',
    letterSpacing: -2,
  },
  pinkDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  cueHairline: {
    borderTopWidth: 1,
    paddingTop: 12,
    marginTop: 12,
  },
  ipaHeroBadge: {
    minWidth: 54,
    height: 54,
    borderRadius: 18,
    paddingHorizontal: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cueBox: {
    borderRadius: 14,
    padding: 12,
    marginTop: 12,
  },
  earHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 16,
    marginBottom: 8,
  },
  pairRow: {
    flexDirection: 'row',
    gap: 10,
  },
  pairTile: {
    flex: 1,
    borderRadius: 16,
    borderWidth: 1.25,
    padding: 13,
  },
  pairWordTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  scoreBar: {
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 9,
    marginTop: 10,
  },
});
