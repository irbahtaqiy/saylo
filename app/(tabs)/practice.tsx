import React, { useEffect, useMemo, useRef, useState } from 'react';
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
import { TappableSentence } from '../../src/components/lesson/TappableSentence';
import { ChatCoachReportModal } from '../../src/components/practice/ChatCoachReportModal';
import { PhrasebookPanel } from '../../src/components/practice/PhrasebookPanel';
import { SoundLabPanel } from '../../src/components/practice/SoundLabPanel';
import { LuminousBackdrop } from '../../src/components/ui/LuminousBackdrop';
import { MotionReveal } from '../../src/components/ui/MotionPrimitives';
import { ActionButton } from '../../src/components/ui/Primitives';
import {
  AudioWaveIcon,
  CheckMarkIcon,
  ChevronRightIcon,
  CloseIcon,
  MicIcon,
  SparkStarIcon,
} from '../../src/components/ui/SayloIcons';
import { SparkBurst } from '../../src/components/ui/SparkBurst';
import { VoiceWaveBars } from '../../src/components/ui/VoiceWaveBars';
import { getGrammarTip } from '../../src/data/grammarTips';
import { LISTENING_PODCAST_CLIPS } from '../../src/data/listeningClips';
import { buildChatCoachSummary } from '../../src/data/phonemeCoach';
import { LIVE_SCENES, rankScenesForLearner } from '../../src/data/scenes';
import { getShadowDrillsByLevel } from '../../src/data/speakDrills';
import { INTERACTIVE_STORIES } from '../../src/data/stories';
import { lookupWordGloss } from '../../src/data/wordDictionary';
import { isCardDue } from '../../src/engine/fsrs';
import { scorePronunciation } from '../../src/engine/pronunciation';
import { OfflineVocabSearchEngine } from '../../src/engine/search';
import {
  generateSloChatReply,
  getTopicConfig,
  SLO_CHAT_TOPICS,
  type SloChatMood,
  type SloChatTopic,
  type SloChatTurn,
} from '../../src/engine/sloChat';
import { triggerHaptic } from '../../src/services/haptics';
import {
  playAchievementFanfare,
  playGentleRetry,
  playSloGiggle,
  playSloGrumble,
  playSloPout,
  playSuccessChime,
  playTapPop,
} from '../../src/services/sound';
import {
  isLiveSpeechRecognitionSupported,
  speakEnglish,
  startSpeechCapture,
  stopSpeaking,
} from '../../src/services/speech';
import { useSayloStore } from '../../src/store/useSayloStore';
import { getPalette, getTypography, RADII } from '../../src/theme/tokens';
import type { CefrLevel, FsrsGrade } from '../../src/types/saylo';

type PracticeMode = 'tutor' | 'speak' | 'read' | 'review';
type SpeakSubMode = 'shadow' | 'sounds' | 'listen';
type ReadSubMode = 'stories' | 'blitz';
type ReviewSubMode = 'words' | 'phrases' | 'mistakes';
const LEVELS: CefrLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1'];

const DISPLAY_FONT =
  Platform.OS === 'web'
    ? "'Bricolage Grotesque', 'Plus Jakarta Sans', sans-serif"
    : undefined;

const BLITZ_DECK = [
  {
    prompt: 'Pick the natural polite order:',
    options: ['Could I have an iced coffee, please?', 'Give me a iced coffee.'],
    answer: 'Could I have an iced coffee, please?',
  },
  {
    prompt: 'Spot the correct linking verb:',
    options: ['The coffee hot today.', 'The coffee is hot today.'],
    answer: 'The coffee is hot today.',
  },
  {
    prompt: 'Fix the comparative:',
    options: ['This floor is quieter than the street.', 'This floor is more quieter than the street.'],
    answer: 'This floor is quieter than the street.',
  },
  {
    prompt: 'Pick the clean modal verb:',
    options: ['You should to rest today.', 'You should rest today.'],
    answer: 'You should rest today.',
  },
  {
    prompt: 'Pick the natural past tense:',
    options: ['Yesterday I went to the cafe.', 'Yesterday I goed to the cafe.'],
    answer: 'Yesterday I went to the cafe.',
  },
  {
    prompt: 'Pick the executive contrast (no "but"):',
    options: ['Although it is tight, we will deliver.', 'Although it is tight, but we will deliver.'],
    answer: 'Although it is tight, we will deliver.',
  },
  {
    prompt: 'Pick the clean relative clause:',
    options: ['The movie that I watched was great.', 'The movie that I watched it was great.'],
    answer: 'The movie that I watched was great.',
  },
  {
    prompt: 'Pick the right duration preposition:',
    options: ['I have worked here for two years.', 'I have worked here since two years.'],
    answer: 'I have worked here for two years.',
  },
  {
    prompt: 'Spot the natural indirect question:',
    options: ['Could you tell me where the gate is?', 'Could you tell me where is the gate?'],
    answer: 'Could you tell me where the gate is?',
  },
  {
    prompt: 'Pick the natural second conditional:',
    options: ['If I had more time, I would travel.', 'If I would have more time, I travel.'],
    answer: 'If I had more time, I would travel.',
  },
  {
    prompt: 'Pick the correct uncountable noun:',
    options: ['She gave me great advice today.', 'She gave me many advices today.'],
    answer: 'She gave me great advice today.',
  },
  {
    prompt: 'Pick the natural workplace phrase:',
    options: ['Let me get back to you by Friday.', 'Let me return back you in Friday.'],
    answer: 'Let me get back to you by Friday.',
  },
  {
    prompt: 'Pick the natural past passive voice:',
    options: ['The final proposal was approved.', 'The final proposal approved yesterday.'],
    answer: 'The final proposal was approved.',
  },
  {
    prompt: 'Spot the crisp C1 inverted conditional:',
    options: ['Had we rushed, we would have missed it.', 'Had we rushed, we will miss it.'],
    answer: 'Had we rushed, we would have missed it.',
  },
];

export default function UnifiedPracticeScreen() {
  const router = useRouter();
  const profile = useSayloStore((s) => s.profile);
  const lessonProgress = useSayloStore((s) => s.lessonProgress);
  const srsCards = useSayloStore((s) => s.srsCards);
  const mistakes = useSayloStore((s) => s.mistakes);
  const reviewSrsCard = useSayloStore((s) => s.reviewSrsCard);
  const logPracticeActivity = useSayloStore((s) => s.logPracticeActivity);
  const resolveMistake = useSayloStore((s) => s.resolveMistake);

  const palette = getPalette(profile.themeMode);
  const type = getTypography(profile.fontScale);

  const [mode, setMode] = useState<PracticeMode>('tutor');
  const [speakSub, setSpeakSub] = useState<SpeakSubMode>('shadow');
  const [readSub, setReadSub] = useState<ReadSubMode>('stories');
  const [reviewSub, setReviewSub] = useState<ReviewSubMode>('words');
  const [topicSheetOpen, setTopicSheetOpen] = useState(false);

  // 0) Talk with Slo (Live Offline Personal English Teacher)
  const [chatTopic, setChatTopic] = useState<SloChatTopic>('daily');
  const [chatTurns, setChatTurns] = useState<SloChatTurn[]>(() => {
    const cfg = getTopicConfig('daily');
    return [
      {
        id: 'slo-init-daily',
        sender: 'slo',
        text: cfg.opening,
        teacherNote:
          profile.nativeLanguage === 'id' ? cfg.openingNoteId : cfg.openingNoteEn,
        practiceTask:
          profile.nativeLanguage === 'id' ? cfg.openingTask : cfg.openingTaskEn,
        mood: 'happy',
        timestamp: Date.now(),
      },
    ];
  });
  const [chatInput, setChatInput] = useState('');
  const [chatSuggestions, setChatSuggestions] = useState<string[]>(
    () => getTopicConfig('daily').starters
  );
  const [chatSloSpeaking, setChatSloSpeaking] = useState(false);
  const [chatSloMood, setChatSloMood] = useState<SloChatMood>('happy');
  const [chatReactionLabel, setChatReactionLabel] = useState<string | null>(null);
  const [chatListening, setChatListening] = useState(false);
  const [coachReportOpen, setCoachReportOpen] = useState(false);
  const [expandedTips, setExpandedTips] = useState<Record<string, boolean>>({});
  const [showQuickReplies, setShowQuickReplies] = useState(true);
  const stopChatMicRef = useRef<(() => void) | null>(null);
  const practiceScrollRef = useRef<React.ComponentRef<typeof ScrollView> | null>(null);
  const chatInputRef = useRef('');
  const sendLockRef = useRef(false);
  const lastSentRef = useRef<{ norm: string; at: number }>({ norm: '', at: 0 });
  const turnSeqRef = useRef(1);
  const chatCoachSummary = useMemo(() => buildChatCoachSummary(chatTurns), [chatTurns]);

  // 0C) Listening Micro-Podcasts state
  const [podIdx, setPodIdx] = useState(0);
  const [podRate, setPodRate] = useState<0.7 | 0.95 | 1.15>(0.95);
  const [podPlayingLine, setPodPlayingLine] = useState<number | null>(null);
  const [podHideScript, setPodHideScript] = useState(false);
  const [podAnswer, setPodAnswer] = useState<string | null>(null);
  const podCancelRef = useRef<boolean>(false);

  // 1) Speak state
  const [speakLevel, setSpeakLevel] = useState<CefrLevel>(profile.cefrLevel);
  const [drillIdx, setDrillIdx] = useState(0);
  const [transcript, setTranscript] = useState('');
  const [guidedDone, setGuidedDone] = useState(false);
  const supportsMic = isLiveSpeechRecognitionSupported();

  // 3) 60s Blitz state
  const [blitzRunning, setBlitzRunning] = useState(false);
  const [blitzSeconds, setBlitzSeconds] = useState(60);
  const [blitzScore, setBlitzScore] = useState(0);
  const [blitzCombo, setBlitzCombo] = useState(0);
  const [blitzBest, setBlitzBest] = useState(0);
  const [blitzIdx, setBlitzIdx] = useState(0);
  const [blitzDone, setBlitzDone] = useState(false);

  // 4) Interactive Stories state
  const [storyIdx, setStoryIdx] = useState(0);
  const [storySlow, setStorySlow] = useState(false);
  const [storyCompletedIds, setStoryCompletedIds] = useState<string[]>([]);
  const [tappedWord, setTappedWord] = useState<{ word: string; meaning: string; note?: string } | null>(null);

  // 5) Scenes & Review state
  const orderedScenes = useMemo(
    () => rankScenesForLearner(LIVE_SCENES, profile.goals, profile.cefrLevel),
    [profile.goals, profile.cefrLevel]
  );

  // 6) Words & Phrasebook state
  const [query, setQuery] = useState('');
  const [recallOpen, setRecallOpen] = useState(false);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    if (!blitzRunning) return;
    if (blitzSeconds <= 0) {
      setBlitzRunning(false);
      setBlitzDone(true);
      setBlitzBest((prev) => Math.max(prev, blitzScore));
      playAchievementFanfare();
      void logPracticeActivity({
        minutes: 1,
        xp: Math.max(15, Math.round(blitzScore / 4)),
        reviewsDelta: 2,
      });
      return;
    }
    const id = setTimeout(() => setBlitzSeconds((s) => s - 1), 1000);
    return () => clearTimeout(id);
  }, [blitzRunning, blitzSeconds, blitzScore, logPracticeActivity]);

  const drills = useMemo(() => getShadowDrillsByLevel(speakLevel), [speakLevel]);
  const activeDrill = drills[drillIdx % drills.length] ?? drills[0];
  const speakScore =
    transcript.trim() && activeDrill
      ? scorePronunciation(transcript, activeDrill.sentence)
      : null;

  const activeStory = INTERACTIVE_STORIES[storyIdx % INTERACTIVE_STORIES.length];
  const activeTopicCfg = useMemo(() => getTopicConfig(chatTopic), [chatTopic]);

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

  const startBlitz = () => {
    playTapPop();
    triggerHaptic('medium');
    setBlitzScore(0);
    setBlitzCombo(0);
    setBlitzIdx(0);
    setBlitzSeconds(60);
    setBlitzDone(false);
    setBlitzRunning(true);
  };

  const answerBlitz = (choice: string) => {
    const item = BLITZ_DECK[blitzIdx % BLITZ_DECK.length];
    if (choice === item.answer) {
      const nextCombo = blitzCombo + 1;
      setBlitzCombo(nextCombo);
      setBlitzScore((sc) => sc + 10 * Math.min(4, nextCombo));
      playSuccessChime();
      triggerHaptic('success');
    } else {
      setBlitzCombo(0);
      playGentleRetry();
      triggerHaptic('error');
    }
    setBlitzIdx((i) => i + 1);
  };

  const handleTapStoryWord = (rawWord: string) => {
    const clean = rawWord.toLowerCase().replace(/[^a-z']/g, '');
    if (!clean) return;
    playTapPop();
    void speakEnglish(clean, { slow: storySlow });
    const entry = activeStory.glossary[clean];
    if (entry) {
      setTappedWord({
        word: clean,
        meaning: entry.meaning,
        note: entry.note,
      });
      return;
    }
    const gloss = lookupWordGloss(clean, profile.nativeLanguage);
    setTappedWord({
      word: gloss.word,
      meaning: profile.nativeLanguage === 'id' ? gloss.id : gloss.en,
      note: gloss.pos ? `(${gloss.pos})` : undefined,
    });
  };

  const handleSwitchChatTopic = (nextTopic: SloChatTopic) => {
    playTapPop();
    triggerHaptic('light');
    stopChatMicRef.current?.();
    stopChatMicRef.current = null;
    void stopSpeaking();
    setChatListening(false);
    setTopicSheetOpen(false);
    setChatTopic(nextTopic);
    setExpandedTips({});
    setShowQuickReplies(true);
    const cfg = getTopicConfig(nextTopic);
    setChatTurns([
      {
        id: `slo-init-${nextTopic}-${Date.now()}`,
        sender: 'slo',
        text: cfg.opening,
        teacherNote:
          profile.nativeLanguage === 'id' ? cfg.openingNoteId : cfg.openingNoteEn,
        practiceTask:
          profile.nativeLanguage === 'id' ? cfg.openingTask : cfg.openingTaskEn,
        mood: 'happy',
        timestamp: Date.now(),
      },
    ]);
    setChatSuggestions(cfg.starters);
    setChatSloMood('happy');
    setChatReactionLabel(null);
    setTimeout(() => {
      practiceScrollRef.current?.scrollTo({ y: 0, animated: false });
    }, 40);
    setChatSloSpeaking(true);
    void speakEnglish(cfg.opening, {
      onDone: () => setChatSloSpeaking(false),
    });
  };

  const handleSendChat = (overrideText?: string) => {
    if (sendLockRef.current) return;
    const text = (overrideText ?? chatInputRef.current ?? chatInput).trim();
    if (!text) return;

    const now = Date.now();
    const norm = text.toLowerCase().replace(/\s+/g, ' ');
    if (lastSentRef.current.norm === norm && now - lastSentRef.current.at < 900) {
      return;
    }

    sendLockRef.current = true;
    lastSentRef.current = { norm, at: now };
    chatInputRef.current = '';
    setChatInput('');
    setTimeout(() => {
      sendLockRef.current = false;
    }, 320);

    playTapPop();
    triggerHaptic('light');

    const userTurnsSoFar = chatTurns.filter((t) => t.sender === 'user').length;
    const reply = generateSloChatReply({
      userText: text,
      topic: chatTopic,
      cefrLevel: profile.cefrLevel,
      turnCount: userTurnsSoFar,
      nativeLanguage: profile.nativeLanguage,
      history: chatTurns,
    });

    const seq = turnSeqRef.current++;
    const userTurn: SloChatTurn = {
      id: `u-${now}-${seq}`,
      sender: 'user',
      text,
      polishedText: reply.polishedText,
      tipNote: reply.tipNote,
      isNatural: reply.isNatural,
      timestamp: now,
    };
    const sloTurn: SloChatTurn = {
      id: `s-${now}-${seq}`,
      sender: 'slo',
      text: reply.replyText,
      teacherNote: reply.teacherNote,
      practiceTask: reply.practiceTask,
      mood: reply.mood,
      reactionLabel: reply.reactionLabel,
      timestamp: now + 1,
    };

    setChatTurns((prev) => [...prev, userTurn, sloTurn]);
    setChatSuggestions(reply.quickSuggestions);
    setShowQuickReplies(false);
    setChatSloMood(reply.mood);
    setChatReactionLabel(reply.reactionLabel ?? null);
    if (reply.mood === 'laugh') {
      playSloGiggle();
      triggerHaptic('light');
    } else if (reply.mood === 'angry') {
      playSloGrumble();
      triggerHaptic('error');
    } else if (reply.mood === 'pout') {
      playSloPout();
      triggerHaptic('medium');
    } else if (reply.mood === 'celebrate' || !reply.polishedText) {
      playSuccessChime();
    }
    // Every real conversation turn keeps the user's daily streak alive & logs +10 XP!
    void logPracticeActivity({ minutes: 1, xp: 10, reviewsDelta: 1 });
    setTimeout(() => {
      practiceScrollRef.current?.scrollToEnd({ animated: true });
    }, 90);
    setChatSloSpeaking(true);
    void speakEnglish(reply.replyText, {
      onDone: () => setChatSloSpeaking(false),
    });
  };

  const handleToggleChatMic = () => {
    if (chatListening) {
      stopChatMicRef.current?.();
      stopChatMicRef.current = null;
      setChatListening(false);
      return;
    }
    playTapPop();
    setChatListening(true);
    stopChatMicRef.current = startSpeechCapture({
      onInterim: (partial) => {
        chatInputRef.current = partial;
        setChatInput(partial);
      },
      onTranscript: (finalText) => {
        setChatListening(false);
        stopChatMicRef.current = null;
        if (finalText.trim()) {
          handleSendChat(finalText);
        }
      },
      onError: () => {
        setChatListening(false);
        stopChatMicRef.current = null;
      },
      onEnd: () => {
        setChatListening(false);
      },
    });
  };

  const activePodcast = LISTENING_PODCAST_CLIPS[podIdx % LISTENING_PODCAST_CLIPS.length];

  const handlePlayPodcast = (startLine = 0) => {
    podCancelRef.current = false;
    const playLine = (idx: number) => {
      if (podCancelRef.current || idx >= activePodcast.lines.length) {
        setPodPlayingLine(null);
        return;
      }
      setPodPlayingLine(idx);
      void speakEnglish(activePodcast.lines[idx].text, {
        rate: podRate,
        onDone: () => {
          if (!podCancelRef.current) {
            playLine(idx + 1);
          }
        },
      });
    };
    playLine(startLine);
  };

  const handleStopPodcast = () => {
    podCancelRef.current = true;
    setPodPlayingLine(null);
  };

  const handleGradeRecall = async (grade: FsrsGrade) => {
    if (!recallCard) return;
    if (grade >= 3) playSuccessChime();
    await reviewSrsCard(recallCard.cardId, grade);
    setRevealed(false);
  };

  const handleReplayLastSlo = () => {
    const lastSlo = [...chatTurns].reverse().find((t) => t.sender === 'slo');
    if (!lastSlo) return;
    setChatSloSpeaking(true);
    void speakEnglish(lastSlo.text, {
      onDone: () => setChatSloSpeaking(false),
    });
  };

  const sloStageCaption = useMemo(() => {
    const isId = profile.nativeLanguage === 'id';
    if (chatListening) return isId ? 'Lagi dengerin...' : 'Listening...';
    if (chatSloSpeaking) return isId ? 'Lagi ngomong...' : 'Speaking...';
    if (chatSloMood === 'angry') return isId ? 'Eh, jaga omongan dong!' : 'Whoa, watch your language!';
    if (chatSloMood === 'pout') return isId ? 'Hmph... minta maaf dulu.' : 'Hmph... say sorry first.';
    if (chatSloMood === 'laugh') return isId ? 'Hehe, ketangkep barusan!' : 'Hehe, caught that slip!';
    if (chatSloMood === 'celebrate') return isId ? 'Keren, lanjut ngobrol!' : 'Nice, keep going!';
    return isId ? 'Ketuk Slo untuk dengar suara' : 'Tap Slo to replay voice';
  }, [chatListening, chatSloSpeaking, chatSloMood, profile.nativeLanguage]);

  const sloIsExpressive =
    chatSloMood === 'angry' || chatSloMood === 'pout' || chatSloMood === 'laugh';

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: palette.canvas }]}>
      <LuminousBackdrop palette={palette} height={210} variant="subtle" />

      <View style={styles.topArea}>
        <View style={styles.topHeaderRow}>
          <Text
            style={{
              color: palette.ink,
              fontSize: 22,
              fontWeight: '800',
              letterSpacing: -0.7,
              fontFamily: DISPLAY_FONT,
            }}
          >
            Saylo<Text style={{ color: palette.accentPop, fontWeight: '900' }}>.</Text>
          </Text>

          {mode === 'tutor' ? (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Pressable
                onPress={() => {
                  playTapPop();
                  triggerHaptic('light');
                  setTopicSheetOpen(true);
                }}
                accessibilityRole="button"
                accessibilityLabel="Switch tutor topic or launch roleplay scene"
                style={({ pressed }) => [
                  styles.topicTriggerPill,
                  {
                    backgroundColor: palette.surface,
                    borderColor: palette.borderSubtle,
                    opacity: pressed ? 0.78 : 1,
                  },
                  Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
                ]}
              >
                <Text style={{ color: palette.ink, fontSize: 12.5, fontWeight: '700' }}>
                  {activeTopicCfg.label} ▾
                </Text>
              </Pressable>

              {chatCoachSummary.turnsSpoken > 0 ? (
                <Pressable
                  onPress={() => {
                    playTapPop();
                    triggerHaptic('light');
                    setCoachReportOpen(true);
                  }}
                  accessibilityRole="button"
                  accessibilityLabel="Open chat coach fluency report"
                  style={({ pressed }) => [
                    styles.reportPill,
                    {
                      backgroundColor: palette.primarySoft,
                      borderColor: 'transparent',
                      opacity: pressed ? 0.78 : 1,
                    },
                    Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
                  ]}
                >
                  <Text style={{ color: palette.primarySoftText, fontSize: 12, fontWeight: '800' }}>
                    {chatCoachSummary.fluencyScore}%
                  </Text>
                </Pressable>
              ) : null}
            </View>
          ) : null}
        </View>

        {/* Minimalist Hairline 4-Tab Bar (Zero heavy segmented chrome) */}
        <View style={[styles.pillarTabsRow, { borderBottomColor: palette.borderSubtle }]}>
          {(
            [
              { id: 'tutor', label: 'Tutor' },
              { id: 'speak', label: 'Speak' },
              { id: 'read', label: 'Read' },
              {
                id: 'review',
                label: mistakes.length > 0 ? `Review (${mistakes.length})` : 'Review',
              },
            ] as const
          ).map((tab) => {
            const active = mode === tab.id;
            return (
              <Pressable
                key={tab.id}
                onPress={() => {
                  playTapPop();
                  triggerHaptic('light');
                  setTopicSheetOpen(false);
                  setMode(tab.id);
                }}
                accessibilityRole="tab"
                accessibilityState={{ selected: active }}
                style={[
                  styles.pillarTabBtn,
                  {
                    borderBottomColor: active ? palette.primaryBright : 'transparent',
                  },
                  Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
                ]}
              >
                <Text
                  numberOfLines={1}
                  style={{
                    color: active ? palette.ink : palette.inkMuted,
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

      {/* GALLERY-CLEAN PINNED LIVING SLO STAGE (Always visible above chat in Tutor mode) */}
      {mode === 'tutor' ? (
        <View
          style={[
            styles.pinnedSloStage,
            { borderBottomColor: palette.borderSubtle },
          ]}
        >
          <SloCompanion
            palette={palette}
            size="stage"
            mood={chatListening ? 'curious' : chatSloMood}
            isSpeaking={chatSloSpeaking}
            onPress={handleReplayLastSlo}
          />
          <View style={styles.pinnedSloInfo}>
            <View style={styles.pinnedSloNameRow}>
              <Text style={{ color: palette.ink, fontSize: 16, fontWeight: '800', letterSpacing: -0.2 }}>
                Slo
              </Text>
              {chatListening || chatReactionLabel ? (
                <View
                  style={[
                    styles.reactionPill,
                    {
                      backgroundColor:
                        sloIsExpressive || chatListening ? palette.accentSoft : palette.primarySoft,
                    },
                  ]}
                >
                  <Text
                    style={{
                      color:
                        sloIsExpressive || chatListening ? palette.accentPop : palette.primarySoftText,
                      fontSize: 11.5,
                      fontWeight: '800',
                    }}
                  >
                    {chatListening
                      ? profile.nativeLanguage === 'id'
                        ? 'Dengerin...'
                        : 'Listening...'
                      : chatReactionLabel}
                  </Text>
                </View>
              ) : null}
            </View>
            <View style={styles.pinnedSloCaptionRow}>
              {chatSloSpeaking || chatListening ? (
                <VoiceWaveBars
                  active
                  compact
                  skyColor={palette.primaryBright}
                  pinkColor={palette.accentPop}
                />
              ) : null}
              <Text
                numberOfLines={1}
                style={{ color: palette.inkMuted, fontSize: 12.5, lineHeight: 17, flexShrink: 1 }}
              >
                {sloStageCaption}
              </Text>
            </View>
          </View>
        </View>
      ) : null}

      <ScrollView
        ref={practiceScrollRef}
        style={{ flex: 1 }}
        contentContainerStyle={[
          styles.scrollContent,
          mode === 'tutor' ? { paddingTop: 12, paddingBottom: 210 } : { paddingTop: 6 },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >

        {/* PILLAR 1: TUTOR (Human-Like Minimalist Chat with Living Slo) */}
        {mode === 'tutor' ? (
          <View style={styles.sectionPad}>
            <View style={styles.chatThread}>
              {chatTurns.map((turn, idx) => {
                const isSlo = turn.sender === 'slo';
                const prevTurn = idx > 0 ? chatTurns[idx - 1] : null;
                const prevHadInlineFix = Boolean(prevTurn && prevTurn.sender === 'user' && prevTurn.polishedText);
                const hasNote = Boolean((!prevHadInlineFix && turn.teacherNote) || turn.practiceTask);
                const tipOpen = Boolean(expandedTips[turn.id]);

                return (
                  <View
                    key={turn.id}
                    style={[
                      styles.chatBubbleWrap,
                      { alignItems: isSlo ? 'flex-start' : 'flex-end' },
                    ]}
                  >
                    <View
                      style={[
                        styles.chatBubble,
                        isSlo
                          ? {
                              backgroundColor: palette.surfaceAlt,
                              borderColor: 'transparent',
                              borderTopLeftRadius: 6,
                              maxWidth: '90%',
                            }
                          : {
                              backgroundColor: palette.primary,
                              borderColor: 'transparent',
                              borderTopRightRadius: 6,
                              maxWidth: '82%',
                            },
                      ]}
                    >
                      {isSlo ? (
                        <>
                          <TappableSentence
                            sentence={turn.text}
                            palette={palette}
                            nativeLanguage={profile.nativeLanguage}
                            fontSize={15.5}
                            fontWeight="500"
                            showTranslateToggle
                            compactToggle
                          />

                          {/* Quiet 1-line utility bar: Listen · 0.7x · optional Tip */}
                          <View style={styles.sloMicroBar}>
                            <Pressable
                              onPress={() => {
                                playTapPop();
                                setChatSloSpeaking(true);
                                void speakEnglish(turn.text, {
                                  onDone: () => setChatSloSpeaking(false),
                                });
                              }}
                              accessibilityRole="button"
                              accessibilityLabel="Listen to Slo"
                              style={styles.chatAudioBtn}
                            >
                              <AudioWaveIcon size={12.5} color={palette.primaryInk} />
                              <Text style={{ color: palette.primaryInk, fontSize: 11.5, fontWeight: '700' }}>
                                Listen
                              </Text>
                            </Pressable>

                            <Pressable
                              onPress={() => {
                                playTapPop();
                                setChatSloSpeaking(true);
                                void speakEnglish(turn.text, {
                                  slow: true,
                                  onDone: () => setChatSloSpeaking(false),
                                });
                              }}
                              accessibilityRole="button"
                              accessibilityLabel="Listen slowly"
                              style={styles.chatAudioBtn}
                            >
                              <Text style={{ color: palette.inkMuted, fontSize: 11.5, fontWeight: '600' }}>
                                0.7x
                              </Text>
                            </Pressable>

                            {hasNote ? (
                              <Pressable
                                onPress={() => {
                                  playTapPop();
                                  setExpandedTips((prev) => ({
                                    ...prev,
                                    [turn.id]: !prev[turn.id],
                                  }));
                                }}
                                accessibilityRole="button"
                                style={styles.chatAudioBtn}
                              >
                                <Text
                                  style={{
                                    color: tipOpen ? palette.primaryInk : palette.inkMuted,
                                    fontSize: 11.5,
                                    fontWeight: tipOpen ? '700' : '600',
                                  }}
                                >
                                  {tipOpen
                                    ? profile.nativeLanguage === 'id'
                                      ? 'Tutup tip'
                                      : 'Hide tip'
                                    : 'Tip'}
                                </Text>
                              </Pressable>
                            ) : null}
                          </View>

                          {hasNote && tipOpen ? (
                            <View
                              style={[
                                styles.cleanTeacherFooter,
                                { borderTopColor: palette.borderSubtle },
                              ]}
                            >
                              {!prevHadInlineFix && turn.teacherNote ? (
                                <Text
                                  style={{
                                    color: palette.inkMuted,
                                    fontSize: 12.5,
                                    lineHeight: 18,
                                    marginBottom: turn.practiceTask ? 5 : 0,
                                  }}
                                >
                                  {turn.teacherNote}
                                </Text>
                              ) : null}
                              {turn.practiceTask ? (
                                <Text style={{ color: palette.primarySoftText, fontSize: 12.5, lineHeight: 18, fontWeight: '600' }}>
                                  {turn.practiceTask}
                                </Text>
                              ) : null}
                            </View>
                          ) : null}
                        </>
                      ) : (
                        <Text
                          style={{
                            color: palette.primaryText,
                            fontSize: 15.5,
                            lineHeight: 22,
                            fontWeight: '600',
                          }}
                        >
                          {turn.text}
                        </Text>
                      )}
                    </View>

                    {/* Clean Minimal Borderless Inline Correction (Zero colored left stripe) */}
                    {!isSlo && turn.polishedText ? (
                      <View
                        style={[
                          styles.cleanFixStrip,
                          {
                            backgroundColor: palette.surface,
                            borderColor: palette.borderSubtle,
                          },
                        ]}
                      >
                        <View style={styles.polishHeadRow}>
                          <Text style={{ color: palette.ink, fontSize: 13, fontWeight: '700', flex: 1 }}>
                            “{turn.polishedText}”
                          </Text>
                          <Pressable
                            onPress={() => {
                              playTapPop();
                              void speakEnglish(turn.polishedText!);
                            }}
                            style={styles.chatAudioBtn}
                          >
                            <AudioWaveIcon size={13} color={palette.primaryInk} />
                          </Pressable>
                        </View>
                        {turn.tipNote ? (
                          <Text style={{ color: palette.inkMuted, fontSize: 12, marginTop: 3, lineHeight: 17 }}>
                            {turn.tipNote}
                          </Text>
                        ) : null}
                      </View>
                    ) : !isSlo && turn.isNatural ? (
                      <View style={styles.naturalMicroRow}>
                        <CheckMarkIcon size={12} color={palette.success} />
                        <Text style={{ color: palette.successSoftText, fontSize: 11.5, fontWeight: '700' }}>
                          {profile.nativeLanguage === 'id' ? 'Natural' : 'Natural'}
                        </Text>
                      </View>
                    ) : null}
                  </View>
                );
              })}
            </View>
          </View>
        ) : null}

        {/* PILLAR 2: SPEAK (Unified Voice & Audio Studio: Shadow | Sounds | Listen) */}
        {mode === 'speak' ? (
          <View style={styles.sectionPad}>
            <View style={[styles.subSegment, { borderBottomColor: palette.borderSubtle }]}>
              {(
                [
                  { id: 'shadow', label: 'Shadow' },
                  { id: 'sounds', label: 'Sounds' },
                  { id: 'listen', label: 'Listen' },
                ] as const
              ).map((seg) => {
                const active = speakSub === seg.id;
                return (
                  <Pressable
                    key={seg.id}
                    onPress={() => {
                      playTapPop();
                      setSpeakSub(seg.id);
                    }}
                    accessibilityRole="tab"
                    accessibilityState={{ selected: active }}
                    style={[
                      styles.subSegBtn,
                      {
                        borderBottomColor: active ? palette.primaryBright : 'transparent',
                      },
                      Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
                    ]}
                  >
                    <Text
                      style={{
                        color: active ? palette.primarySoftText : palette.inkMuted,
                        fontSize: 13,
                        fontWeight: active ? '800' : '600',
                      }}
                    >
                      {seg.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            {speakSub === 'sounds' ? (
              <View style={{ marginHorizontal: -20 }}>
                <SoundLabPanel
                  palette={palette}
                  nativeLanguage={profile.nativeLanguage}
                  bodyFontSize={type.body}
                  onActivityReward={(xp) => {
                    void logPracticeActivity({ minutes: 1, xp, reviewsDelta: 1 });
                  }}
                />
              </View>
            ) : null}

            {speakSub === 'listen' && activePodcast ? (
              <>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.chatTopicStrip}
                >
                  {LISTENING_PODCAST_CLIPS.map((clip, i) => {
                    const selected = podIdx === i;
                    return (
                      <Pressable
                        key={clip.id}
                        onPress={() => {
                          handleStopPodcast();
                          playTapPop();
                          setPodIdx(i);
                          setPodAnswer(null);
                        }}
                        style={[
                          styles.chatTopicChip,
                          {
                            backgroundColor: selected ? palette.surfaceAlt : palette.surface,
                            borderColor: selected ? palette.primaryBright : palette.borderSubtle,
                          },
                          Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
                        ]}
                      >
                        <Text
                          style={{
                            color: selected ? palette.ink : palette.inkMuted,
                            fontSize: 12.5,
                            fontWeight: selected ? '800' : '600',
                          }}
                        >
                          {clip.level} · {clip.title}
                        </Text>
                      </Pressable>
                    );
                  })}
                </ScrollView>

                <View
                  style={[
                    styles.clinicCard,
                    { backgroundColor: palette.surface, borderColor: palette.borderSubtle },
                  ]}
                >
                  <View style={styles.podHeadRow}>
                    <Text style={{ color: palette.primaryInk, fontSize: 12, fontWeight: '800' }}>
                      {activePodcast.level} · {activePodcast.durationLabel}
                    </Text>
                    <Pressable
                      onPress={() => {
                        playTapPop();
                        setPodHideScript((h) => !h);
                      }}
                    >
                      <Text style={{ color: palette.primaryInk, fontSize: 12, fontWeight: '800' }}>
                        {podHideScript ? 'Show Script' : 'Hide Script'}
                      </Text>
                    </Pressable>
                  </View>

                  <Text style={{ color: palette.ink, fontSize: 19, fontWeight: '800', marginTop: 4 }}>
                    {activePodcast.title}
                  </Text>
                  <Text style={{ color: palette.inkMuted, fontSize: 13, marginTop: 2 }}>
                    {activePodcast.context}
                  </Text>

                  <View style={styles.podControlRow}>
                    <ActionButton
                      label={podPlayingLine !== null ? 'Stop Clip' : 'Play Clip'}
                      onPress={() =>
                        podPlayingLine !== null ? handleStopPodcast() : handlePlayPodcast(0)
                      }
                      palette={palette}
                      variant="primary"
                      fontSize={14}
                      style={{ flex: 1, minHeight: 44 }}
                    />
                    {([0.7, 0.95, 1.15] as const).map((r) => {
                      const active = podRate === r;
                      return (
                        <Pressable
                          key={r}
                          onPress={() => {
                            playTapPop();
                            setPodRate(r);
                          }}
                          style={[
                            styles.podSpeedBtn,
                            {
                              backgroundColor: active ? palette.surfaceAlt : palette.surface,
                              borderColor: active ? palette.primaryBright : palette.borderSubtle,
                            },
                          ]}
                        >
                          <Text
                            style={{
                              color: active ? palette.ink : palette.inkMuted,
                              fontSize: 12,
                              fontWeight: '800',
                              fontVariant: ['tabular-nums'],
                            }}
                          >
                            {r === 0.95 ? '1.0x' : `${r}x`}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>

                  {!podHideScript ? (
                    <View style={{ gap: 8, marginTop: 14 }}>
                      {activePodcast.lines.map((line, i) => {
                        const active = podPlayingLine === i;
                        return (
                          <Pressable
                            key={`${activePodcast.id}-${i}`}
                            onPress={() => handlePlayPodcast(i)}
                            style={[
                              styles.podLine,
                              {
                                backgroundColor: active ? palette.primarySoft : palette.surfaceAlt,
                                borderColor: active ? palette.primaryBright : 'transparent',
                              },
                            ]}
                          >
                            <Text style={{ color: palette.primaryInk, fontSize: 11.5, fontWeight: '800', marginBottom: 4 }}>
                              {line.speaker}
                            </Text>
                            <TappableSentence
                              sentence={line.text}
                              palette={palette}
                              nativeLanguage={profile.nativeLanguage}
                              fontSize={14}
                              showTranslateToggle={false}
                            />
                          </Pressable>
                        );
                      })}
                    </View>
                  ) : (
                    <View style={[styles.podLine, { backgroundColor: palette.surfaceAlt, marginTop: 14 }]}>
                      <Text style={{ color: palette.inkMuted, fontSize: 13, textAlign: 'center' }}>
                        Transcript hidden. Press Play Clip to test your listening!
                      </Text>
                    </View>
                  )}

                  <View style={{ marginTop: 16, gap: 8 }}>
                    <Text style={{ color: palette.ink, fontSize: 14.5, fontWeight: '800' }}>
                      Quick Check: {activePodcast.question}
                    </Text>
                    {activePodcast.options.map((opt) => {
                      const picked = podAnswer === opt;
                      const isCorrect = opt === activePodcast.correctOption;
                      return (
                        <Pressable
                          key={opt}
                          onPress={() => {
                            setPodAnswer(opt);
                            if (isCorrect) {
                              playSuccessChime();
                              triggerHaptic('success');
                              void logPracticeActivity({ minutes: 1, xp: 20, reviewsDelta: 1 });
                            } else {
                              playGentleRetry();
                            }
                          }}
                          style={[
                            styles.podOption,
                            {
                              backgroundColor: picked
                                ? isCorrect
                                  ? palette.successSoft
                                  : palette.dangerSoft
                                : palette.surfaceAlt,
                              borderColor: picked
                                ? isCorrect
                                  ? palette.success
                                  : palette.danger
                                : palette.borderSubtle,
                            },
                          ]}
                        >
                          <Text
                            style={{
                              color: picked
                                ? isCorrect
                                  ? palette.successSoftText
                                  : palette.dangerSoftText
                                : palette.ink,
                              fontSize: 13.5,
                              fontWeight: picked ? '800' : '600',
                            }}
                          >
                            {opt}
                          </Text>
                        </Pressable>
                      );
                    })}
                    {podAnswer === activePodcast.correctOption ? (
                      <Text style={{ color: palette.primaryInk, fontSize: 12.5, fontWeight: '700', marginTop: 4 }}>
                        +20 XP & Streak lit! {activePodcast.takeaway}
                      </Text>
                    ) : null}
                  </View>
                </View>
              </>
            ) : null}

            {speakSub === 'shadow' && activeDrill ? (
              <>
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
                            color: selected ? palette.primarySoftText : palette.inkMuted,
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
                  label="Next phrase"
                  onPress={() => {
                    setDrillIdx((i) => (i + 1) % drills.length);
                    setTranscript('');
                    setGuidedDone(false);
                  }}
                  palette={palette}
                  variant="primary"
                  fontSize={type.body}
                />
              </>
            ) : null}
          </View>
        ) : null}

        {/* PILLAR 3: READ (Unified Reading & Reflex: Stories | 60s Blitz) */}
        {mode === 'read' ? (
          <View style={styles.sectionPad}>
            <View style={[styles.subSegment, { borderBottomColor: palette.borderSubtle }]}>
              {(
                [
                  { id: 'stories', label: 'Stories (A1–C1)' },
                  { id: 'blitz', label: '60s Blitz' },
                ] as const
              ).map((seg) => {
                const active = readSub === seg.id;
                return (
                  <Pressable
                    key={seg.id}
                    onPress={() => {
                      playTapPop();
                      setReadSub(seg.id);
                    }}
                    accessibilityRole="tab"
                    accessibilityState={{ selected: active }}
                    style={[
                      styles.subSegBtn,
                      {
                        borderBottomColor: active ? palette.primaryBright : 'transparent',
                      },
                      Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
                    ]}
                  >
                    <Text
                      style={{
                        color: active ? palette.primarySoftText : palette.inkMuted,
                        fontSize: 13,
                        fontWeight: active ? '800' : '600',
                      }}
                    >
                      {seg.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            {readSub === 'blitz' ? (
              !blitzRunning ? (
                <View style={[styles.card, { backgroundColor: palette.surface, borderColor: palette.borderSubtle, alignItems: 'center' }]}>
                  <View style={{ position: 'relative' }}>
                    <SparkBurst active={blitzDone} />
                    <SloCompanion palette={palette} size="compact" mood={blitzDone ? 'celebrate' : 'happy'} />
                  </View>
                  <Text style={{ color: palette.ink, fontSize: type.h1 - 2, fontWeight: '800', marginTop: 8 }}>
                    {blitzDone ? `Time's up! ${blitzScore} pts` : '60-Second Blitz'}
                  </Text>
                  <Text style={{ color: palette.inkMuted, fontSize: 13.5, textAlign: 'center', marginTop: 4 }}>
                    {blitzDone
                      ? `Best: ${Math.max(blitzBest, blitzScore)} pts`
                      : 'Spot natural English fast and build combo streaks.'}
                  </Text>
                  <ActionButton
                    label={blitzDone ? 'Play again' : 'Start 60s Blitz'}
                    onPress={startBlitz}
                    palette={palette}
                    variant="primary"
                    fontSize={type.body}
                    style={{ marginTop: 16, width: '100%' }}
                  />
                </View>
              ) : (
                <View style={[styles.card, { backgroundColor: palette.surface, borderColor: palette.accentPop }]}>
                  <View style={styles.rowBetween}>
                    <Text style={{ color: palette.accent, fontSize: 18, fontWeight: '800', fontVariant: ['tabular-nums'] }}>
                      {blitzSeconds}s
                    </Text>
                    <View style={styles.comboWrap}>
                      {blitzCombo >= 2 ? (
                        <View style={[styles.comboBadge, { backgroundColor: palette.accentSoft }]}>
                          <SparkStarIcon size={11} color={palette.accentPop} />
                          <Text style={{ color: palette.accent, fontSize: 12, fontWeight: '800' }}>
                            x{Math.min(4, blitzCombo)}
                          </Text>
                        </View>
                      ) : null}
                      <Text style={{ color: palette.ink, fontSize: 17, fontWeight: '800', fontVariant: ['tabular-nums'] }}>
                        {blitzScore} pts
                      </Text>
                    </View>
                  </View>

                  <View style={[styles.timerTrack, { backgroundColor: palette.surfaceAlt }]}>
                    <View
                      style={[
                        styles.timerFill,
                        {
                          backgroundColor: blitzSeconds <= 15 ? palette.accentPop : palette.primaryBright,
                          width: `${(blitzSeconds / 60) * 100}%`,
                        },
                      ]}
                    />
                  </View>

                  <Text style={{ color: palette.inkMuted, fontSize: 13, fontWeight: '700', marginTop: 16 }}>
                    {BLITZ_DECK[blitzIdx % BLITZ_DECK.length].prompt}
                  </Text>

                  <View style={{ gap: 10, marginTop: 12 }}>
                    {BLITZ_DECK[blitzIdx % BLITZ_DECK.length].options.map((opt) => (
                      <Pressable
                        key={opt}
                        onPress={() => answerBlitz(opt)}
                        accessibilityRole="button"
                        style={({ pressed }) => [
                          styles.blitzOpt,
                          {
                            backgroundColor: palette.surfaceAlt,
                            borderColor: palette.borderSubtle,
                            transform: [{ scale: pressed ? 0.97 : 1 }],
                          },
                          Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
                        ]}
                      >
                        <Text style={{ color: palette.ink, fontSize: 15.5, fontWeight: '700' }}>
                          {opt}
                        </Text>
                      </Pressable>
                    ))}
                  </View>
                </View>
              )
            ) : (
              <>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.sceneChips}>
                  {INTERACTIVE_STORIES.map((st, idx) => {
                    const active = idx === storyIdx;
                    return (
                      <Pressable
                        key={st.id}
                        onPress={() => {
                          playTapPop();
                          setStoryIdx(idx);
                          setTappedWord(null);
                        }}
                        style={[
                          styles.sceneChip,
                          { backgroundColor: active ? palette.primary : palette.surfaceAlt },
                        ]}
                      >
                        <Text style={{ color: active ? palette.primaryText : palette.ink, fontSize: 13, fontWeight: '700' }}>
                          {st.level} · {st.title.split(' ').slice(0, 2).join(' ')}
                        </Text>
                      </Pressable>
                    );
                  })}
                </ScrollView>

                <View style={[styles.card, { backgroundColor: palette.surface, borderColor: palette.borderSubtle }]}>
                  <View style={styles.rowBetween}>
                    <Text style={{ color: palette.primaryInk, fontSize: 12.5, fontWeight: '800' }}>
                      {activeStory.level} · {activeStory.readTime}
                    </Text>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                      <Pressable
                        onPress={() => {
                          playTapPop();
                          setStorySlow((s) => !s);
                        }}
                        style={[
                          styles.miniAudio,
                          {
                            backgroundColor: storySlow ? palette.primary : palette.surfaceAlt,
                          },
                        ]}
                      >
                        <Text
                          style={{
                            color: storySlow ? palette.primaryText : palette.inkMuted,
                            fontSize: 12,
                            fontWeight: '800',
                          }}
                        >
                          {storySlow ? '0.7x' : '1.0x'}
                        </Text>
                      </Pressable>
                      <Pressable
                        onPress={() => {
                          playTapPop();
                          void speakEnglish(activeStory.paragraphs.join(' '), { slow: storySlow });
                        }}
                        style={[styles.miniAudio, { backgroundColor: palette.primarySoft }]}
                      >
                        <AudioWaveIcon size={15} color={palette.primaryInk} />
                        <Text style={{ color: palette.primarySoftText, fontSize: 12.5, fontWeight: '800' }}>
                          Listen
                        </Text>
                      </Pressable>
                    </View>
                  </View>

                  <Text style={{ color: palette.ink, fontSize: type.h1 - 2, fontWeight: '800', marginTop: 6 }}>
                    {activeStory.title}
                  </Text>
                  <Text style={{ color: palette.inkMuted, fontSize: 12.5, marginTop: 2, marginBottom: 12 }}>
                    Tap any word to hear & translate
                  </Text>

                  {activeStory.paragraphs.map((para, pIdx) => (
                    <View key={pIdx} style={styles.storyWordFlow}>
                      {para.split(' ').map((word, wIdx) => {
                        const clean = word.toLowerCase().replace(/[^a-z']/g, '');
                        const hasGloss = Boolean(activeStory.glossary[clean]);
                        return (
                          <Pressable
                            key={`${pIdx}-${wIdx}`}
                            onPress={() => handleTapStoryWord(word)}
                            style={[
                              styles.storyWordBtn,
                              hasGloss ? { backgroundColor: palette.primarySoft } : null,
                            ]}
                          >
                            <Text
                              style={{
                                color: hasGloss ? palette.primarySoftText : palette.ink,
                                fontSize: type.body + 0.5,
                                fontWeight: hasGloss ? '700' : '500',
                              }}
                            >
                              {word}
                            </Text>
                          </Pressable>
                        );
                      })}
                    </View>
                  ))}

                  {tappedWord ? (
                    <MotionReveal durationMs={180} distance={4}>
                      <View style={[styles.glossBanner, { backgroundColor: palette.primarySoft }]}>
                        <Text style={{ color: palette.primarySoftText, fontSize: 14, fontWeight: '800' }}>
                          {tappedWord.word}: {tappedWord.meaning}
                        </Text>
                        {tappedWord.note ? (
                          <Text style={{ color: palette.primaryInk, fontSize: 12.5, marginTop: 2 }}>
                            {tappedWord.note}
                          </Text>
                        ) : null}
                      </View>
                    </MotionReveal>
                  ) : null}

                  <View style={[styles.storySummaryBox, { backgroundColor: palette.surfaceAlt, borderColor: palette.borderSubtle }]}>
                    <Text style={{ color: palette.primaryInk, fontSize: 11.5, fontWeight: '800' }}>
                      KEY LINE TO SPEAK
                    </Text>
                    <Text style={{ color: palette.ink, fontSize: 14.5, fontWeight: '800', marginTop: 4 }}>
                      “{activeStory.sampleSummary}”
                    </Text>
                    <View style={{ flexDirection: 'row', gap: 8, marginTop: 10 }}>
                      <ActionButton
                        label="Hear"
                        onPress={() => void speakEnglish(activeStory.sampleSummary, { slow: storySlow })}
                        palette={palette}
                        variant="secondary"
                        fontSize={13}
                        style={{ flex: 0.9, minHeight: 42, paddingVertical: 8 }}
                      />
                      <ActionButton
                        label={
                          storyCompletedIds.includes(activeStory.id)
                            ? 'Finished'
                            : 'Done (+20 XP)'
                        }
                        onPress={() => {
                          if (!storyCompletedIds.includes(activeStory.id)) {
                            setStoryCompletedIds((prev) => [...prev, activeStory.id]);
                            playSuccessChime();
                            triggerHaptic('success');
                            void logPracticeActivity({ minutes: 1, xp: 20, reviewsDelta: 1 });
                          }
                        }}
                        palette={palette}
                        variant={storyCompletedIds.includes(activeStory.id) ? 'outline' : 'primary'}
                        fontSize={13}
                        style={{ flex: 1.3, minHeight: 42, paddingVertical: 8 }}
                      />
                    </View>
                  </View>
                </View>
              </>
            )}
          </View>
        ) : null}

        {/* PILLAR 4: REVIEW (Unified Memory Hub: Words | Phrases | Mistakes) */}
        {mode === 'review' ? (
          <View style={styles.sectionPad}>
            <View style={[styles.subSegment, { borderBottomColor: palette.borderSubtle }]}>
              {(
                [
                  { id: 'words', label: `Words (${srsCards.length})` },
                  { id: 'phrases', label: 'Phrases' },
                  { id: 'mistakes', label: mistakes.length > 0 ? `Mistakes (${mistakes.length})` : 'Mistakes' },
                ] as const
              ).map((seg) => {
                const active = reviewSub === seg.id;
                return (
                  <Pressable
                    key={seg.id}
                    onPress={() => {
                      playTapPop();
                      setReviewSub(seg.id);
                    }}
                    accessibilityRole="tab"
                    accessibilityState={{ selected: active }}
                    style={[
                      styles.subSegBtn,
                      {
                        borderBottomColor: active ? palette.primaryBright : 'transparent',
                      },
                      Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
                    ]}
                  >
                    <Text
                      numberOfLines={1}
                      style={{
                        color: active ? palette.primarySoftText : palette.inkMuted,
                        fontSize: 13,
                        fontWeight: active ? '800' : '600',
                      }}
                    >
                      {seg.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            {reviewSub === 'phrases' ? (
              <PhrasebookPanel
                palette={palette}
                nativeLanguage={profile.nativeLanguage}
                onPracticePhrase={(xp) => {
                  void logPracticeActivity({ minutes: 1, xp, reviewsDelta: 1 });
                }}
              />
            ) : reviewSub === 'mistakes' ? (
              mistakes.length === 0 ? (
                <View
                  style={[
                    styles.clinicCard,
                    { backgroundColor: palette.surface, borderColor: palette.borderSubtle },
                  ]}
                >
                  <Text style={{ color: palette.primaryInk, fontSize: 12, fontWeight: '800' }}>
                    ALL CLEAR
                  </Text>
                  <Text style={{ color: palette.ink, fontSize: 17, fontWeight: '800', marginTop: 4 }}>
                    Zero unresolved mistakes
                  </Text>
                  <Text style={{ color: palette.inkMuted, fontSize: 13.5, lineHeight: 20, marginTop: 4 }}>
                    Missed answers from lessons appear here automatically with explanations so you can master weak spots.
                  </Text>
                  <ActionButton
                    label="Try 60s Blitz"
                    onPress={() => {
                      setMode('read');
                      setReadSub('blitz');
                    }}
                    palette={palette}
                    variant="primary"
                    style={{ marginTop: 14 }}
                  />
                </View>
              ) : (
                <View style={{ gap: 10 }}>
                  {mistakes.slice(0, 8).map((m) => {
                    const tip = m.grammarTipId ? getGrammarTip(m.grammarTipId) : null;
                    const note = tip?.l1Notes[profile.nativeLanguage];
                    return (
                      <View
                        key={`${m.challengeId}-${m.createdAt}`}
                        style={[
                          styles.clinicCard,
                          { backgroundColor: palette.surface, borderColor: palette.borderSubtle },
                        ]}
                      >
                        <Text style={{ color: palette.danger, fontSize: 12, fontWeight: '700' }}>
                          You wrote: “{m.userAnswer}”
                        </Text>
                        <Text style={{ color: palette.ink, fontSize: 15.5, fontWeight: '800', marginTop: 4 }}>
                          Natural: “{m.expectedAnswer}”
                        </Text>
                        {tip ? (
                          <Text style={{ color: palette.inkMuted, fontSize: 13, lineHeight: 19, marginTop: 4 }}>
                            {note ?? tip.coreRule}
                          </Text>
                        ) : null}
                        <View style={styles.clinicActions}>
                          <Pressable
                            onPress={() => {
                              playTapPop();
                              void speakEnglish(m.expectedAnswer);
                            }}
                            style={[styles.clinicListenBtn, { backgroundColor: palette.surfaceAlt }]}
                          >
                            <AudioWaveIcon size={15} color={palette.primaryInk} />
                            <Text style={{ color: palette.ink, fontSize: 12.5, fontWeight: '700' }}>
                              Hear
                            </Text>
                          </Pressable>
                          <Pressable
                            onPress={() => {
                              playSuccessChime();
                              triggerHaptic('success');
                              void resolveMistake(m.createdAt);
                            }}
                            style={[styles.clinicResolveBtn, { backgroundColor: palette.primary }]}
                          >
                            <CheckMarkIcon size={14} color={palette.primaryText} />
                            <Text style={{ color: palette.primaryText, fontSize: 12.5, fontWeight: '800' }}>
                              Got it (+15 XP)
                            </Text>
                          </Pressable>
                        </View>
                      </View>
                    );
                  })}
                </View>
              )
            ) : (
              <>
                {/* Compact Mastery Overview Bar */}
            <View
              style={[
                styles.wordSummaryCard,
                { backgroundColor: palette.surfaceAlt, borderColor: palette.borderSubtle },
              ]}
            >
              <View style={styles.wordSummaryTop}>
                <Text style={{ color: palette.ink, fontSize: 13.5, fontWeight: '800' }}>
                  {srsCards.filter((c) => c.reps > 0).length}/{srsCards.length} words practiced
                </Text>
                <Text style={{ color: palette.primaryInk, fontSize: 12, fontWeight: '800' }}>
                  {dueCards.length} due now
                </Text>
              </View>
              <View style={[styles.wordMasteryTrack, { backgroundColor: palette.surface }]}>
                <View
                  style={[
                    styles.wordMasteryFill,
                    {
                      backgroundColor: palette.primaryBright,
                      width: `${Math.max(
                        6,
                        Math.round(
                          (srsCards.filter((c) => c.reps > 0).length /
                            Math.max(1, srsCards.length)) *
                            100
                        )
                      )}%`,
                    },
                  ]}
                />
              </View>
            </View>

            <View style={styles.wordsTopRow}>
              <View
                style={[
                  styles.searchBox,
                  { backgroundColor: palette.surface, borderColor: palette.borderSubtle, borderWidth: 1 },
                ]}
              >
                <TextInput
                  value={query}
                  onChangeText={setQuery}
                  placeholder="Search offline words..."
                  placeholderTextColor={palette.inkMuted}
                  accessibilityLabel="Search offline words"
                  style={[styles.searchInput, { color: palette.ink, fontSize: type.body }]}
                />
                {query.length > 0 ? (
                  <Pressable onPress={() => setQuery('')} style={styles.clearBtn}>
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
                style={[
                  styles.recallBtn,
                  {
                    backgroundColor: recallOpen ? palette.surfaceAlt : palette.primary,
                    borderWidth: recallOpen ? 1 : 0,
                    borderColor: palette.borderSubtle,
                  },
                  Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
                ]}
              >
                <Text
                  style={{
                    color: recallOpen ? palette.ink : palette.primaryText,
                    fontSize: 13,
                    fontWeight: '800',
                  }}
                >
                  {recallOpen ? 'Close' : 'Flash Quiz'}
                </Text>
              </Pressable>
            </View>

            {recallOpen && recallCard ? (
              <View
                style={[
                  styles.recallCard,
                  {
                    backgroundColor: palette.surface,
                    borderColor: palette.primaryBright,
                    borderWidth: 1.5,
                  },
                ]}
              >
                <View style={styles.recallHead}>
                  <Text style={{ color: palette.primaryInk, fontSize: 11.5, fontWeight: '800' }}>
                    ACTIVE RECALL · FSRS
                  </Text>
                  <Pressable
                    onPress={() => {
                      playTapPop();
                      void speakEnglish(recallCard.term);
                    }}
                    style={[styles.recallAudioPill, { backgroundColor: palette.primarySoft }]}
                  >
                    <AudioWaveIcon size={13} color={palette.primaryInk} />
                    <Text style={{ color: palette.primarySoftText, fontSize: 11.5, fontWeight: '800' }}>
                      Listen
                    </Text>
                  </Pressable>
                </View>

                <Text style={{ color: palette.ink, fontSize: type.h1, fontWeight: '800', marginTop: 6 }}>
                  {recallCard.term}
                </Text>

                {!revealed ? (
                  <ActionButton
                    label="Flip to reveal meaning"
                    onPress={() => setRevealed(true)}
                    palette={palette}
                    variant="primary"
                    fontSize={14}
                    style={{ marginTop: 14 }}
                  />
                ) : (
                  <View style={{ marginTop: 10, gap: 10 }}>
                    <Text style={{ color: palette.ink, fontSize: type.body, fontWeight: '700' }}>
                      {recallCard.meaning}
                    </Text>
                    <View style={[styles.recallExampleBox, { backgroundColor: palette.surfaceAlt }]}>
                      <TappableSentence
                        sentence={recallCard.exampleSentence}
                        palette={palette}
                        nativeLanguage={profile.nativeLanguage}
                        fontSize={14}
                        defaultTranslated={profile.nativeLanguage === 'id'}
                      />
                    </View>
                    <View style={styles.gradeRow}>
                      <ActionButton
                        label="Again"
                        onPress={() => void handleGradeRecall(1)}
                        palette={palette}
                        variant="outline"
                        fontSize={13}
                        style={{ flex: 1, minHeight: 44 }}
                      />
                      <ActionButton
                        label="Good"
                        onPress={() => void handleGradeRecall(3)}
                        palette={palette}
                        variant="secondary"
                        fontSize={13}
                        style={{ flex: 1, minHeight: 44 }}
                      />
                      <ActionButton
                        label="Easy"
                        onPress={() => void handleGradeRecall(4)}
                        palette={palette}
                        variant="primary"
                        fontSize={13}
                        style={{ flex: 1, minHeight: 44 }}
                      />
                    </View>
                  </View>
                )}
              </View>
            ) : null}

            <View
              style={[
                styles.wordGroupCard,
                { backgroundColor: palette.surface, borderColor: palette.borderSubtle },
              ]}
            >
              {visibleCards.map((card, cIdx) => {
                const mastered = card.reps >= 2;
                return (
                  <Pressable
                    key={card.cardId}
                    onPress={() => {
                      playTapPop();
                      void speakEnglish(card.exampleSentence);
                    }}
                    style={({ pressed }) => [
                      styles.wordGroupRow,
                      cIdx > 0 ? { borderTopWidth: 1, borderTopColor: palette.borderSubtle } : null,
                      { opacity: pressed ? 0.72 : 1 },
                      Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
                    ]}
                  >
                    <View style={{ flex: 1 }}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                        <Text style={{ color: palette.ink, fontSize: type.body, fontWeight: '700' }}>
                          {card.term}
                        </Text>
                        {mastered ? (
                          <View style={[styles.masteredDot, { backgroundColor: palette.accentPop }]} />
                        ) : null}
                      </View>
                      <Text style={{ color: palette.inkMuted, fontSize: 13, marginTop: 2 }}>
                        {card.meaning}
                      </Text>
                    </View>
                    <View style={[styles.wordAudioBtn, { backgroundColor: palette.primarySoft }]}>
                      <AudioWaveIcon size={15} color={palette.primaryInk} />
                    </View>
                  </Pressable>
                );
              })}
            </View>
              </>
            )}
          </View>
        ) : null}
      </ScrollView>

      {/* CLEAN MINIMALIST CHAT COMPOSER (Zero heavy blur wall, disappearing starter chips!) */}
      {mode === 'tutor' && !topicSheetOpen ? (
        <View
          style={[
            styles.stickyComposerWrap,
            {
              backgroundColor: palette.canvas,
            },
          ]}
        >
          {showQuickReplies && chatSuggestions.length > 0 ? (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.chatSuggestionRow}
            >
              {chatSuggestions.map((s) => (
                <Pressable
                  key={s}
                  onPress={() => handleSendChat(s)}
                  style={({ pressed }) => [
                    styles.chatSuggestionChip,
                    {
                      backgroundColor: palette.surfaceAlt,
                      borderColor: 'transparent',
                      opacity: pressed ? 0.75 : 1,
                    },
                    Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
                  ]}
                >
                  <Text style={{ color: palette.ink, fontSize: 12, fontWeight: '600' }}>
                    {s}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>
          ) : null}

          <View
            style={[
              styles.chatComposer,
              {
                backgroundColor: palette.surface,
                borderColor: chatListening ? palette.primaryBright : palette.borderSubtle,
              },
            ]}
          >
            {supportsMic ? (
              <Pressable
                onPress={handleToggleChatMic}
                accessibilityRole="button"
                accessibilityLabel={chatListening ? 'Stop voice input' : 'Speak to Slo'}
                style={[
                  styles.chatMicBtn,
                  {
                    backgroundColor: chatListening ? palette.accentPop : palette.surfaceAlt,
                  },
                  Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
                ]}
              >
                <MicIcon size={17} color={chatListening ? '#FFFFFF' : palette.primaryInk} />
              </Pressable>
            ) : null}

            <TextInput
              value={chatInput}
              onChangeText={(next) => {
                chatInputRef.current = next;
                setChatInput(next);
              }}
              onSubmitEditing={() => handleSendChat()}
              blurOnSubmit={false}
              placeholder={
                chatListening
                  ? 'Listening...'
                  : profile.nativeLanguage === 'id'
                  ? 'Ngobrol sama Slo...'
                  : 'Chat with Slo...'
              }
              placeholderTextColor={palette.inkMuted}
              style={[styles.chatInputField, { color: palette.ink, fontSize: 15 }]}
              returnKeyType="send"
            />

            <Pressable
              onPress={() => handleSendChat()}
              disabled={!chatInput.trim()}
              accessibilityRole="button"
              accessibilityLabel="Send message to Slo"
              style={({ pressed }) => [
                styles.chatSendBtn,
                {
                  backgroundColor: chatInput.trim() ? palette.primary : palette.surfaceAlt,
                  opacity: pressed && chatInput.trim() ? 0.85 : 1,
                },
                Platform.OS === 'web'
                  ? ({ cursor: chatInput.trim() ? 'pointer' : 'default' } as ViewStyle)
                  : null,
              ]}
            >
              <Text
                style={{
                  color: chatInput.trim() ? palette.primaryText : palette.inkMuted,
                  fontSize: 13,
                  fontWeight: '800',
                }}
              >
                Send
              </Text>
            </Pressable>
          </View>
        </View>
      ) : null}

      <ChatCoachReportModal
        visible={coachReportOpen}
        onClose={() => setCoachReportOpen(false)}
        summary={chatCoachSummary}
        palette={palette}
      />

      {/* IN-FRAME TOPIC & ROLEPLAY BOTTOM SHEET (100% locked inside mobile frame, zero modal escape!) */}
      {topicSheetOpen ? (
        <View style={styles.inFrameOverlay}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Close topic sheet backdrop"
            style={StyleSheet.absoluteFill}
            onPress={() => setTopicSheetOpen(false)}
          />
          <View
            style={[
              styles.sheetCard,
              { backgroundColor: palette.surface, borderColor: palette.borderSubtle },
            ]}
          >
            <View style={[styles.sheetHandle, { backgroundColor: palette.borderControl }]} />
            <View style={styles.sheetHead}>
              <Text style={{ color: palette.ink, fontSize: 17, fontWeight: '800', fontFamily: DISPLAY_FONT }}>
                {profile.nativeLanguage === 'id' ? 'Fokus & Roleplay' : 'Topic & Roleplay'}
              </Text>
              <Pressable
                onPress={() => {
                  playTapPop();
                  setTopicSheetOpen(false);
                }}
                accessibilityRole="button"
                accessibilityLabel="Close topic selector"
                style={[
                  styles.sheetCloseBtn,
                  { backgroundColor: palette.surfaceAlt },
                  Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
                ]}
              >
                <CloseIcon size={16} color={palette.ink} />
              </Pressable>
            </View>

            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ gap: 16, paddingBottom: 16 }}
            >
              <View style={{ gap: 8 }}>
                <Text style={{ color: palette.inkMuted, fontSize: 11, fontWeight: '800', letterSpacing: 0.6 }}>
                  TOPICS
                </Text>
                <View style={styles.topicChipGrid}>
                  {SLO_CHAT_TOPICS.map((t) => {
                    const selected = chatTopic === t.id;
                    return (
                      <Pressable
                        key={t.id}
                        onPress={() => handleSwitchChatTopic(t.id)}
                        accessibilityRole="button"
                        accessibilityState={{ selected }}
                        style={({ pressed }) => [
                          styles.sheetTopicChip,
                          {
                            backgroundColor: selected ? palette.primarySoft : palette.surfaceAlt,
                            borderColor: selected ? palette.primaryBright : 'transparent',
                            opacity: pressed ? 0.78 : 1,
                          },
                          Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
                        ]}
                      >
                        <Text
                          style={{
                            color: selected ? palette.primarySoftText : palette.ink,
                            fontSize: 13,
                            fontWeight: selected ? '800' : '600',
                          }}
                        >
                          {t.label}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>

              <View style={{ gap: 8 }}>
                <Text style={{ color: palette.inkMuted, fontSize: 11, fontWeight: '800', letterSpacing: 0.6 }}>
                  ROLEPLAY SCENES ({orderedScenes.length})
                </Text>
                <View style={[styles.sceneGroupBox, { borderColor: palette.borderSubtle }]}>
                  {orderedScenes.map((scene, sIdx) => {
                    const stamped = lessonProgress[`scene-${scene.id}`]?.status === 'completed';
                    return (
                      <Pressable
                        key={scene.id}
                        onPress={() => {
                          playTapPop();
                          setTopicSheetOpen(false);
                          router.push(`/scene/${scene.id}`);
                        }}
                        style={({ pressed }) => [
                          styles.sceneListRow,
                          sIdx > 0 ? { borderTopWidth: 1, borderTopColor: palette.borderSubtle } : null,
                          { opacity: pressed ? 0.72 : 1 },
                          Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
                        ]}
                      >
                        <View style={{ flex: 1 }}>
                          <Text style={{ color: palette.ink, fontSize: 14, fontWeight: '700' }}>
                            {scene.shortTab}
                          </Text>
                          <Text style={{ color: palette.inkMuted, fontSize: 12, marginTop: 1 }}>
                            {scene.locationLabel} · {scene.cefr}
                          </Text>
                        </View>
                        {stamped ? (
                          <CheckMarkIcon size={14} color={palette.accentPop} />
                        ) : (
                          <ChevronRightIcon size={15} color={palette.inkMuted} />
                        )}
                      </Pressable>
                    );
                  })}
                </View>
              </View>
            </ScrollView>
          </View>
        </View>
      ) : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scrollContent: {
    paddingBottom: 112,
  },
  topArea: {
    position: 'relative',
    paddingTop: 14,
    paddingBottom: 0,
  },
  topHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    marginBottom: 8,
  },
  pageTitle: {
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  reportPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
  },
  topicTriggerPill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
  },
  pillarTabsRow: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    borderBottomWidth: 1,
  },
  pillarTabBtn: {
    flex: 1,
    minHeight: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderBottomWidth: 2,
    marginBottom: -1,
  },
  pillarActiveDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
  },
  fixPinkDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  subSegment: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    gap: 18,
    marginBottom: 2,
  },
  subSegBtn: {
    paddingVertical: 8,
    borderBottomWidth: 2,
    marginBottom: -1,
  },
  wordGroupCard: {
    borderRadius: 20,
    borderWidth: 1,
    overflow: 'hidden',
  },
  wordGroupRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 15,
    paddingVertical: 13,
  },
  tutorCompactHero: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 2,
  },
  pinnedSloStage: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 2,
    gap: 12,
    borderBottomWidth: 1,
  },
  pinnedSloInfo: {
    flex: 1,
    gap: 3,
  },
  pinnedSloNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  reactionPill: {
    paddingHorizontal: 9,
    paddingVertical: 2.5,
    borderRadius: 999,
  },
  pinnedSloCaptionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  sloMicroBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginTop: 8,
  },
  cleanTeacherFooter: {
    borderTopWidth: 1,
    marginTop: 9,
    paddingTop: 8,
  },
  cleanFixStrip: {
    maxWidth: '86%',
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  naturalMicroRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 4,
  },
  inFrameOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 120,
    backgroundColor: 'rgba(7, 43, 71, 0.28)',
    justifyContent: 'flex-end',
    paddingHorizontal: 12,
    paddingBottom: Platform.OS === 'ios' ? 96 : 86,
  },
  sheetCard: {
    maxHeight: '76%',
    width: '100%',
    borderRadius: 26,
    borderWidth: 1,
    paddingHorizontal: 18,
    paddingTop: 10,
    paddingBottom: 6,
    ...(Platform.OS === 'web'
      ? ({ boxShadow: '0 18px 44px rgba(7, 43, 71, 0.16)' } as unknown as ViewStyle)
      : {}),
  },
  sheetHandle: {
    width: 38,
    height: 4,
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 12,
  },
  sheetHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  sheetCloseBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  topicChipGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  sheetTopicChip: {
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: 12,
    borderWidth: 1,
  },
  sceneGroupBox: {
    borderRadius: 16,
    borderWidth: 1,
    overflow: 'hidden',
  },
  sceneListRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  modeStrip: {
    paddingHorizontal: 20,
    gap: 8,
    paddingVertical: 2,
  },
  modePill: {
    minHeight: 38,
    paddingHorizontal: 15,
    borderRadius: 19,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionPad: {
    paddingHorizontal: 20,
    gap: 14,
    marginTop: 6,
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
  card: {
    borderRadius: RADII.card,
    borderWidth: 1,
    padding: 18,
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  fixInput: {
    minHeight: 82,
    borderRadius: 16,
    padding: 14,
    marginTop: 12,
    textAlignVertical: 'top',
  },
  sampleRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 10,
  },
  sampleChip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    maxWidth: '100%',
  },
  fixActions: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 12,
  },
  miniAudio: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
  },
  rewriteBox: {
    borderRadius: 14,
    padding: 12,
    marginTop: 10,
  },
  fixItem: {
    borderRadius: 12,
    padding: 10,
    marginTop: 8,
  },
  comboWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  comboBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },
  timerTrack: {
    height: 7,
    borderRadius: 4,
    overflow: 'hidden',
    marginTop: 10,
  },
  timerFill: {
    height: '100%',
    borderRadius: 4,
  },
  blitzOpt: {
    borderRadius: 16,
    borderWidth: 1.25,
    padding: 15,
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
  storyWordFlow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
    marginBottom: 10,
  },
  storyWordBtn: {
    paddingHorizontal: 4,
    paddingVertical: 2,
    borderRadius: 6,
  },
  glossBanner: {
    borderRadius: 14,
    padding: 12,
    marginTop: 8,
  },
  storySummaryBox: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 13,
    marginTop: 12,
  },
  wordsSegment: {
    flexDirection: 'row',
    borderRadius: 14,
    padding: 3,
  },
  wordsSegBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  wordsSegActive: {
    borderRadius: 11,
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
  wordSummaryCard: {
    borderRadius: 18,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
    gap: 8,
  },
  wordSummaryTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  wordMasteryTrack: {
    height: 5,
    borderRadius: 3,
    overflow: 'hidden',
  },
  wordMasteryFill: {
    height: '100%',
    borderRadius: 3,
  },
  recallHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  recallAudioPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  recallExampleBox: {
    borderRadius: 14,
    padding: 11,
  },
  wordCardItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  masteredDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  wordAudioBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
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
  chatTopicStrip: {
    gap: 8,
    paddingBottom: 6,
  },
  chatTopicChip: {
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
  },
  chatSloStage: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 4,
  },
  chatThread: {
    gap: 14,
    marginTop: 2,
  },
  chatBubbleWrap: {
    gap: 6,
  },
  chatBubble: {
    maxWidth: '88%',
    borderRadius: 20,
    borderWidth: 0,
    paddingHorizontal: 15,
    paddingVertical: 11,
  },
  chatAudioRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginTop: 8,
  },
  chatAudioBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  chatPolishCard: {
    maxWidth: '90%',
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  teacherBubbleHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  teacherRolePill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  teacherNoteBox: {
    borderRadius: 12,
    paddingHorizontal: 11,
    paddingVertical: 9,
    marginTop: 10,
  },
  teacherTaskBox: {
    borderRadius: 10,
    borderLeftWidth: 3,
    paddingHorizontal: 10,
    paddingVertical: 8,
    marginTop: 8,
  },
  polishHeadRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  naturalCheckPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  chatSuggestionRow: {
    gap: 8,
    paddingBottom: 8,
    paddingHorizontal: 16,
  },
  stickyComposerWrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: Platform.OS === 'ios' ? 92 : 82,
    paddingTop: 6,
    paddingBottom: 6,
  },
  chatSuggestionChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 0,
  },
  chatComposer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderRadius: 26,
    borderWidth: 1,
    padding: 5,
    marginHorizontal: 16,
  },
  chatMicBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chatInputField: {
    flex: 1,
    minHeight: 40,
    paddingHorizontal: 8,
  },
  chatSendBtn: {
    minHeight: 40,
    paddingHorizontal: 16,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  clinicCard: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 16,
  },
  clinicActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 12,
  },
  clinicListenBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: 14,
  },
  clinicResolveBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 9,
    borderRadius: 14,
  },
  podHeadRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  podControlRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 14,
  },
  podSpeedBtn: {
    minHeight: 44,
    paddingHorizontal: 11,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  podLine: {
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  podOption: {
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 13,
    paddingVertical: 11,
  },
});
