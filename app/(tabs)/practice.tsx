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
  CloseIcon,
  MicIcon,
  SparkStarIcon,
} from '../../src/components/ui/SayloIcons';
import { SparkBurst } from '../../src/components/ui/SparkBurst';
import { getGrammarTip } from '../../src/data/grammarTips';
import { LISTENING_PODCAST_CLIPS } from '../../src/data/listeningClips';
import { buildChatCoachSummary } from '../../src/data/phonemeCoach';
import { LIVE_SCENES, rankScenesForLearner } from '../../src/data/scenes';
import { getShadowDrillsByLevel } from '../../src/data/speakDrills';
import { INTERACTIVE_STORIES } from '../../src/data/stories';
import { lookupWordGloss } from '../../src/data/wordDictionary';
import { isCardDue } from '../../src/engine/fsrs';
import { polishEnglishSentence, type EnglishPolishResult } from '../../src/engine/polisher';
import { scorePronunciation } from '../../src/engine/pronunciation';
import { OfflineVocabSearchEngine } from '../../src/engine/search';
import {
  generateSloChatReply,
  getTopicConfig,
  SLO_CHAT_TOPICS,
  type SloChatTopic,
  type SloChatTurn,
} from '../../src/engine/sloChat';
import { triggerHaptic } from '../../src/services/haptics';
import {
  playAchievementFanfare,
  playGentleRetry,
  playSuccessChime,
  playTapPop,
} from '../../src/services/sound';
import {
  isLiveSpeechRecognitionSupported,
  speakEnglish,
  startSpeechCapture,
} from '../../src/services/speech';
import { useSayloStore } from '../../src/store/useSayloStore';
import { getPalette, getTypography, RADII } from '../../src/theme/tokens';
import type { CefrLevel, FsrsGrade } from '../../src/types/saylo';

type PracticeMode = 'chat' | 'sounds' | 'listen' | 'mistakes' | 'speak' | 'fix' | 'blitz' | 'stories' | 'scenes' | 'words';
const LEVELS: CefrLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1'];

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

const FIX_SAMPLES = [
  'Yesterday I go to office and the coffee very hot',
  'Although it is tight, but you should to rest',
  'Give me a iced coffee',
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

  const [mode, setMode] = useState<PracticeMode>('chat');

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
        practiceTask: cfg.openingTask,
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
  const [chatSloMood, setChatSloMood] = useState<'calm' | 'happy' | 'curious' | 'encourage' | 'celebrate'>('happy');
  const [chatListening, setChatListening] = useState(false);
  const [coachReportOpen, setCoachReportOpen] = useState(false);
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

  // 2) AI Fix My English state
  const [fixInput, setFixInput] = useState('');
  const [fixResult, setFixResult] = useState<EnglishPolishResult | null>(null);
  const [fixListening, setFixListening] = useState(false);
  const stopFixMicRef = useRef<(() => void) | null>(null);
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

  // 5) Scenes state
  const orderedScenes = useMemo(
    () => rankScenesForLearner(LIVE_SCENES, profile.goals, profile.cefrLevel),
    [profile.goals, profile.cefrLevel]
  );
  const [selectedSceneId, setSelectedSceneId] = useState(orderedScenes[0]?.id ?? LIVE_SCENES[0].id);

  // 6) Words & Phrasebook state
  const [wordsSubTab, setWordsSubTab] = useState<'vocab' | 'phrasebook'>('vocab');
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

  const handleRunPolish = (text?: string) => {
    const raw = (text ?? fixInput).trim();
    if (!raw) return;
    const res = polishEnglishSentence(raw);
    setFixResult(res);
    playSuccessChime();
    triggerHaptic('success');
  };

  const toggleFixMic = () => {
    if (fixListening) {
      stopFixMicRef.current?.();
      setFixListening(false);
      return;
    }
    playTapPop();
    setFixListening(true);
    stopFixMicRef.current = startSpeechCapture({
      onInterim: (p) => setFixInput(p),
      onTranscript: (t) => {
        setFixInput(t);
        setFixListening(false);
        handleRunPolish(t);
      },
      onError: () => setFixListening(false),
      onEnd: () => setFixListening(false),
    });
  };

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
    setChatListening(false);
    setChatTopic(nextTopic);
    const cfg = getTopicConfig(nextTopic);
    setChatTurns([
      {
        id: `slo-init-${nextTopic}-${Date.now()}`,
        sender: 'slo',
        text: cfg.opening,
        teacherNote:
          profile.nativeLanguage === 'id' ? cfg.openingNoteId : cfg.openingNoteEn,
        practiceTask: cfg.openingTask,
        mood: 'happy',
        timestamp: Date.now(),
      },
    ]);
    setChatSuggestions(cfg.starters);
    setChatSloMood('happy');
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
      timestamp: now + 1,
    };

    setChatTurns((prev) => [...prev, userTurn, sloTurn]);
    setChatSuggestions(reply.quickSuggestions);
    setChatSloMood(reply.mood);
    if (!reply.polishedText) {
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

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: palette.canvas }]}>
      <ScrollView
        ref={practiceScrollRef}
        contentContainerStyle={[
          styles.scrollContent,
          mode === 'chat' ? { paddingBottom: 230 } : null,
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.topArea}>
          <LuminousBackdrop palette={palette} height={260} variant="subtle" />

          <View style={styles.topHeaderRow}>
            <Text style={[styles.pageTitle, { color: palette.ink, fontSize: type.h1 }]}>
              Practice<Text style={{ color: palette.accentPop }}>.</Text>
            </Text>

            {mode === 'chat' && chatCoachSummary.turnsSpoken > 0 ? (
              <Pressable
                onPress={() => {
                  playTapPop();
                  triggerHaptic('light');
                  setCoachReportOpen(true);
                }}
                accessibilityRole="button"
                accessibilityLabel="Open chat coach fluency report"
                style={[
                  styles.reportPill,
                  {
                    backgroundColor: palette.primarySoft,
                    borderColor: palette.primaryBright,
                  },
                  Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
                ]}
              >
                <SparkStarIcon size={13} color={palette.accentPop} />
                <Text style={{ color: palette.primarySoftText, fontSize: 12, fontWeight: '800' }}>
                  Report · {chatCoachSummary.fluencyScore}%
                </Text>
              </Pressable>
            ) : null}
          </View>

          {/* Ultra-Clean Scrollable Mode Strip (zero heavy instructional banner above) */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.modeStrip}
          >
            {(
              [
                { id: 'chat', label: 'Chat' },
                { id: 'sounds', label: 'Sounds' },
                { id: 'listen', label: 'Listen' },
                { id: 'speak', label: 'Speak' },
                { id: 'mistakes', label: mistakes.length > 0 ? `Mistakes (${mistakes.length})` : 'Mistakes' },
                { id: 'fix', label: 'Fix' },
                { id: 'blitz', label: 'Blitz' },
                { id: 'stories', label: 'Stories' },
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
                    styles.modePill,
                    {
                      backgroundColor: active ? palette.primary : palette.surfaceGlass,
                      borderColor: active ? palette.primary : palette.borderSubtle,
                    },
                    Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
                  ]}
                >
                  <Text
                    style={{
                      color: active ? palette.primaryText : palette.ink,
                      fontSize: 13,
                      fontWeight: '700',
                    }}
                  >
                    {tab.label}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>

        {/* MODE 0: TALK WITH SLO (Flagship Offline Voice & Text Coach) */}
        {mode === 'chat' ? (
          <View style={styles.sectionPad}>
            {/* Topic Selector */}
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.chatTopicStrip}
            >
              {SLO_CHAT_TOPICS.map((t) => {
                const selected = chatTopic === t.id;
                return (
                  <Pressable
                    key={t.id}
                    onPress={() => handleSwitchChatTopic(t.id)}
                    accessibilityRole="tab"
                    accessibilityState={{ selected }}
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
                      {t.label}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>

            {/* Living Articulated Hero Slo Talking Stage */}
            <View style={styles.chatSloStage}>
              <SloCompanion
                palette={palette}
                size="medium"
                mood={chatListening ? 'curious' : chatSloMood}
                isSpeaking={chatSloSpeaking}
                onPress={() => {
                  const lastSlo = [...chatTurns].reverse().find((c) => c.sender === 'slo');
                  if (lastSlo) {
                    setChatSloSpeaking(true);
                    void speakEnglish(lastSlo.text, {
                      onDone: () => setChatSloSpeaking(false),
                    });
                  }
                }}
              />
            </View>

            {/* Conversation Thread */}
            <View style={styles.chatThread}>
              {chatTurns.map((turn) => {
                const isSlo = turn.sender === 'slo';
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
                        {
                          backgroundColor: isSlo ? palette.surface : palette.primary,
                          borderColor: isSlo ? palette.borderSubtle : palette.primaryDeep,
                          maxWidth: isSlo ? '96%' : '85%',
                        },
                      ]}
                    >
                      {isSlo ? (
                        <>
                          {/* Teacher Header + Inline Audio Controls */}
                          <View style={styles.teacherBubbleHead}>
                            <View style={[styles.teacherRolePill, { backgroundColor: palette.primarySoft }]}>
                              <Text style={{ color: palette.primarySoftText, fontSize: 10.5, fontWeight: '800' }}>
                                {profile.nativeLanguage === 'id' ? 'GURU SLO' : 'TEACHER SLO'}
                              </Text>
                            </View>
                            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                              <Pressable
                                onPress={() => {
                                  playTapPop();
                                  setChatSloSpeaking(true);
                                  void speakEnglish(turn.text, {
                                    onDone: () => setChatSloSpeaking(false),
                                  });
                                }}
                                style={styles.chatAudioBtn}
                              >
                                <AudioWaveIcon size={13} color={palette.primaryInk} />
                                <Text style={{ color: palette.primaryInk, fontSize: 11.5, fontWeight: '800' }}>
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
                                style={styles.chatAudioBtn}
                              >
                                <Text style={{ color: palette.inkMuted, fontSize: 11.5, fontWeight: '700' }}>
                                  0.7x
                                </Text>
                              </Pressable>
                            </View>
                          </View>

                          <TappableSentence
                            sentence={turn.text}
                            palette={palette}
                            nativeLanguage={profile.nativeLanguage}
                            fontSize={type.body}
                            showTranslateToggle
                          />

                          {/* Structured Teacher Explanation Box */}
                          {turn.teacherNote ? (
                            <View style={[styles.teacherNoteBox, { backgroundColor: palette.surfaceAlt }]}>
                              <Text style={{ color: palette.primarySoftText, fontSize: 11, fontWeight: '800' }}>
                                {profile.nativeLanguage === 'id' ? 'CATATAN GURU' : 'TEACHER NOTE'}
                              </Text>
                              <Text
                                style={{
                                  color: palette.ink,
                                  fontSize: 13,
                                  lineHeight: 19,
                                  marginTop: 3,
                                  fontWeight: '500',
                                }}
                              >
                                {turn.teacherNote}
                              </Text>
                            </View>
                          ) : null}

                          {/* Guided Student Practice Task */}
                          {turn.practiceTask ? (
                            <View
                              style={[
                                styles.teacherTaskBox,
                                {
                                  backgroundColor: palette.primarySoft,
                                  borderLeftColor: palette.primaryBright,
                                },
                              ]}
                            >
                              <Text style={{ color: palette.primarySoftText, fontSize: 12, fontWeight: '800' }}>
                                {profile.nativeLanguage === 'id' ? 'Giliranmu: ' : 'Your turn: '}
                                <Text style={{ fontWeight: '600' }}>{turn.practiceTask}</Text>
                              </Text>
                            </View>
                          ) : null}
                        </>
                      ) : (
                        <Text
                          style={{
                            color: palette.primaryText,
                            fontSize: type.body,
                            lineHeight: 22,
                            fontWeight: '600',
                          }}
                        >
                          {turn.text}
                        </Text>
                      )}
                    </View>

                    {/* Gentle Inline Teacher Correction OR Natural Praise Badge */}
                    {!isSlo && turn.polishedText ? (
                      <View
                        style={[
                          styles.chatPolishCard,
                          {
                            backgroundColor: palette.surface,
                            borderColor: palette.primaryBright,
                          },
                        ]}
                      >
                        <View style={styles.polishHeadRow}>
                          <Text style={{ color: palette.primaryInk, fontSize: 11.5, fontWeight: '800' }}>
                            {profile.nativeLanguage === 'id' ? 'KOREKSI GURU' : 'TEACHER CORRECTION'}
                          </Text>
                          <Pressable
                            onPress={() => {
                              playTapPop();
                              void speakEnglish(turn.polishedText!);
                            }}
                            style={styles.chatAudioBtn}
                          >
                            <AudioWaveIcon size={12} color={palette.primaryInk} />
                            <Text style={{ color: palette.primaryInk, fontSize: 11.5, fontWeight: '800' }}>
                              Hear
                            </Text>
                          </Pressable>
                        </View>
                        <Text style={{ color: palette.ink, fontSize: 13.5, fontWeight: '800', marginTop: 3 }}>
                          “{turn.polishedText}”
                        </Text>
                        {turn.tipNote ? (
                          <Text style={{ color: palette.inkMuted, fontSize: 12, marginTop: 3, lineHeight: 17 }}>
                            {turn.tipNote}
                          </Text>
                        ) : null}
                      </View>
                    ) : !isSlo && turn.isNatural ? (
                      <View style={[styles.naturalCheckPill, { backgroundColor: palette.successSoft }]}>
                        <CheckMarkIcon size={12} color={palette.success} />
                        <Text style={{ color: palette.successSoftText, fontSize: 11.5, fontWeight: '800' }}>
                          {profile.nativeLanguage === 'id' ? 'Kalimat natural!' : 'Natural phrasing!'}
                        </Text>
                      </View>
                    ) : null}
                  </View>
                );
              })}
            </View>
          </View>
        ) : null}

        {/* MODE 0B-SOUNDS: ELSA-STYLE OFFLINE PHONEME SOUND LAB */}
        {mode === 'sounds' ? (
          <SoundLabPanel
            palette={palette}
            nativeLanguage={profile.nativeLanguage}
            bodyFontSize={type.body}
            onActivityReward={(xp) => {
              void logPracticeActivity({ minutes: 1, xp, reviewsDelta: 1 });
            }}
          />
        ) : null}

        {/* MODE 0C: LISTENING MICRO-PODCASTS (Ear Challenge + Speed Control) */}
        {mode === 'listen' && activePodcast ? (
          <View style={styles.sectionPad}>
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
                { backgroundColor: palette.surface, borderColor: palette.borderSubtle, marginTop: 10 },
              ]}
            >
              <View style={styles.podHeadRow}>
                <Text style={{ color: palette.primaryInk, fontSize: 12, fontWeight: '800' }}>
                  {activePodcast.level} AUDIO CLIP · {activePodcast.durationLabel}
                </Text>
                <Pressable
                  onPress={() => {
                    playTapPop();
                    setPodHideScript((h) => !h);
                  }}
                >
                  <Text style={{ color: palette.primaryInk, fontSize: 12, fontWeight: '800' }}>
                    {podHideScript ? 'Show Script' : 'Ear Challenge (Hide)'}
                  </Text>
                </Pressable>
              </View>

              <Text style={{ color: palette.ink, fontSize: 19, fontWeight: '800', marginTop: 4 }}>
                {activePodcast.title}
              </Text>
              <Text style={{ color: palette.inkMuted, fontSize: 13, marginTop: 2 }}>
                {activePodcast.context}
              </Text>

              {/* Speed + Play Controls */}
              <View style={styles.podControlRow}>
                <ActionButton
                  label={podPlayingLine !== null ? 'Stop Clip' : 'Play Full Clip'}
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

              {/* Live Highlighted Dialogue Script */}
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
                    Transcript hidden. Press “Play Full Clip” and test your listening ears!
                  </Text>
                </View>
              )}

              {/* Comprehension Check */}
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
          </View>
        ) : null}

        {/* MODE 0B: MISTAKE CLINIC (Targeted Error Remediation — Better than Lost Hearts!) */}
        {mode === 'mistakes' ? (
          <View style={styles.sectionPad}>
            {mistakes.length === 0 ? (
              <View
                style={[
                  styles.clinicCard,
                  { backgroundColor: palette.surface, borderColor: palette.borderSubtle },
                ]}
              >
                <Text style={{ color: palette.primaryInk, fontSize: 12, fontWeight: '800' }}>
                  ZERO UNRESOLVED MISTAKES
                </Text>
                <Text style={{ color: palette.ink, fontSize: 18, fontWeight: '800', marginTop: 6 }}>
                  Your Mistake Clinic is spotless!
                </Text>
                <Text style={{ color: palette.inkMuted, fontSize: 14, lineHeight: 21, marginTop: 6 }}>
                  Whenever you miss a challenge in a lesson, Saylo automatically captures it here with your Bahasa Indonesia grammar note so you can fix weak spots permanently—never losing hearts.
                </Text>
                <ActionButton
                  label="Try a quick 60s Blitz check"
                  onPress={() => setMode('blitz')}
                  palette={palette}
                  variant="primary"
                  style={{ marginTop: 16 }}
                />
              </View>
            ) : (
              <View style={{ gap: 12 }}>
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
                      <Text style={{ color: palette.danger, fontSize: 12, fontWeight: '800' }}>
                        You wrote: “{m.userAnswer}”
                      </Text>
                      <Text style={{ color: palette.ink, fontSize: 16, fontWeight: '800', marginTop: 6 }}>
                        Natural: “{m.expectedAnswer}”
                      </Text>
                      {tip ? (
                        <Text style={{ color: palette.inkMuted, fontSize: 13, lineHeight: 19, marginTop: 6 }}>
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
            )}
          </View>
        ) : null}

        {/* MODE 1: SPEAK */}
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

        {/* MODE 2: AI FIX MY ENGLISH (Offline Natural Sentence Polisher) */}
        {mode === 'fix' ? (
          <View style={styles.sectionPad}>
            <View style={[styles.card, { backgroundColor: palette.surface, borderColor: palette.borderSubtle }]}>
              <Text style={{ color: palette.ink, fontSize: type.h2, fontWeight: '800' }}>
                Fix My English
              </Text>
              <Text style={{ color: palette.inkMuted, fontSize: 13.5, marginTop: 3 }}>
                Type or speak any sentence. Get instant grammar fix + native & pro rewrites offline.
              </Text>

              <TextInput
                value={fixInput}
                onChangeText={setFixInput}
                multiline
                placeholder="Try: Yesterday I go to office and the coffee very hot"
                placeholderTextColor={palette.inkMuted}
                accessibilityLabel="Enter an English sentence to polish"
                style={[
                  styles.fixInput,
                  {
                    backgroundColor: palette.surfaceAlt,
                    color: palette.ink,
                    fontSize: type.body,
                  },
                ]}
              />

              <View style={styles.sampleRow}>
                {FIX_SAMPLES.map((s) => (
                  <Pressable
                    key={s}
                    onPress={() => {
                      playTapPop();
                      setFixInput(s);
                      handleRunPolish(s);
                    }}
                    style={[styles.sampleChip, { backgroundColor: palette.accentSoft }]}
                  >
                    <Text numberOfLines={1} style={{ color: palette.accentSoftText, fontSize: 11.5, fontWeight: '700' }}>
                      {s}
                    </Text>
                  </Pressable>
                ))}
              </View>

              <View style={styles.fixActions}>
                {supportsMic ? (
                  <ActionButton
                    label={fixListening ? 'Listening...' : 'Speak'}
                    onPress={toggleFixMic}
                    palette={palette}
                    variant="secondary"
                    fontSize={14}
                    icon={<MicIcon size={16} color={palette.primarySoftText} />}
                    style={{ flex: 0.7 }}
                  />
                ) : null}
                <ActionButton
                  label="Polish sentence"
                  onPress={() => handleRunPolish()}
                  disabled={fixInput.trim().length === 0}
                  palette={palette}
                  variant="primary"
                  fontSize={14.5}
                  style={{ flex: 1.3 }}
                />
              </View>
            </View>

            {fixResult ? (
              <MotionReveal durationMs={200} distance={6}>
                <View style={[styles.card, { backgroundColor: palette.surface, borderColor: palette.accentPop }]}>
                  <View style={styles.rowBetween}>
                    <Text style={{ color: palette.accent, fontSize: 13, fontWeight: '800' }}>
                      {fixResult.scoreLabel}
                    </Text>
                    <Pressable
                      onPress={() => {
                        playTapPop();
                        void speakEnglish(fixResult.naturalRewrite);
                      }}
                      style={[styles.miniAudio, { backgroundColor: palette.primarySoft }]}
                    >
                      <AudioWaveIcon size={15} color={palette.primaryInk} />
                      <Text style={{ color: palette.primaryInk, fontSize: 12.5, fontWeight: '700' }}>
                        Hear
                      </Text>
                    </Pressable>
                  </View>

                  <View style={[styles.rewriteBox, { backgroundColor: palette.successSoft }]}>
                    <Text style={{ color: palette.successSoftText, fontSize: 11.5, fontWeight: '700' }}>
                      Natural Native
                    </Text>
                    <Text style={{ color: palette.successSoftText, fontSize: 15.5, fontWeight: '800', marginTop: 2 }}>
                      {fixResult.naturalRewrite}
                    </Text>
                  </View>

                  {fixResult.proRewrite !== fixResult.naturalRewrite ? (
                    <View style={[styles.rewriteBox, { backgroundColor: palette.primarySoft }]}>
                      <Text style={{ color: palette.primarySoftText, fontSize: 11.5, fontWeight: '700' }}>
                        Professional Tone
                      </Text>
                      <Text style={{ color: palette.primarySoftText, fontSize: 15, fontWeight: '700', marginTop: 2 }}>
                        {fixResult.proRewrite}
                      </Text>
                    </View>
                  ) : null}

                  {fixResult.fixes.map((f, i) => (
                    <View key={i} style={[styles.fixItem, { backgroundColor: palette.surfaceAlt }]}>
                      <Text style={{ color: palette.ink, fontSize: 13, fontWeight: '700' }}>
                        "{f.original}" → "{f.fixed}"
                      </Text>
                      <Text style={{ color: palette.inkMuted, fontSize: 12, marginTop: 2 }}>
                        {f.reason}
                      </Text>
                    </View>
                  ))}
                </View>
              </MotionReveal>
            ) : null}
          </View>
        ) : null}

        {/* MODE 3: 60-SECOND BLITZ REFLEX CHALLENGE */}
        {mode === 'blitz' ? (
          <View style={styles.sectionPad}>
            {!blitzRunning ? (
              <View style={[styles.card, { backgroundColor: palette.surface, borderColor: palette.borderSubtle, alignItems: 'center' }]}>
                <View style={{ position: 'relative' }}>
                  <SparkBurst active={blitzDone} />
                  <SloCompanion palette={palette} size="medium" mood={blitzDone ? 'celebrate' : 'happy'} />
                </View>
                <Text style={{ color: palette.ink, fontSize: type.h1 - 1, fontWeight: '800', marginTop: 8 }}>
                  {blitzDone ? `Time's up! ${blitzScore} pts` : '60-Second English Blitz'}
                </Text>
                <Text style={{ color: palette.inkMuted, fontSize: 14, textAlign: 'center', marginTop: 4 }}>
                  {blitzDone
                    ? `Personal best: ${Math.max(blitzBest, blitzScore)} pts. Beat your reflex speed!`
                    : 'Spot natural English fast. Chain combos up to x4 before the pink bar runs out.'}
                </Text>
                <ActionButton
                  label={blitzDone ? 'Play Blitz again' : 'Start 60s Blitz'}
                  onPress={startBlitz}
                  palette={palette}
                  variant="primary"
                  fontSize={type.body}
                  style={{ marginTop: 18, width: '100%' }}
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
            )}
          </View>
        ) : null}

        {/* MODE 4: INTERACTIVE TAP-ANY-WORD STORIES */}
        {mode === 'stories' ? (
          <View style={styles.sectionPad}>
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
                  {activeStory.level} Story · {activeStory.readTime}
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
                      Read aloud
                    </Text>
                  </Pressable>
                </View>
              </View>

              <Text style={{ color: palette.ink, fontSize: type.h1 - 2, fontWeight: '800', marginTop: 6 }}>
                {activeStory.title}
              </Text>
              <Text style={{ color: palette.inkMuted, fontSize: 12.5, marginTop: 2, marginBottom: 12 }}>
                Tap any word for instant Bahasa Indonesia translation + audio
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

              {/* Speak Summary Line & Claim +20 XP */}
              <View style={[styles.storySummaryBox, { backgroundColor: palette.surfaceAlt, borderColor: palette.borderSubtle }]}>
                <Text style={{ color: palette.primaryInk, fontSize: 11.5, fontWeight: '800' }}>
                  KEY LINE TO SPEAK ALOUD
                </Text>
                <Text style={{ color: palette.inkMuted, fontSize: 12, marginTop: 2 }}>
                  {activeStory.speakSummaryPrompt}
                </Text>
                <Text style={{ color: palette.ink, fontSize: 14.5, fontWeight: '800', marginTop: 5 }}>
                  “{activeStory.sampleSummary}”
                </Text>
                <View style={{ flexDirection: 'row', gap: 8, marginTop: 10 }}>
                  <ActionButton
                    label="Hear key line"
                    onPress={() => void speakEnglish(activeStory.sampleSummary, { slow: storySlow })}
                    palette={palette}
                    variant="secondary"
                    fontSize={13}
                    style={{ flex: 1, minHeight: 42, paddingVertical: 8 }}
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
                    style={{ flex: 1.2, minHeight: 42, paddingVertical: 8 }}
                  />
                </View>
              </View>
            </View>
          </View>
        ) : null}

        {/* MODE 5: LIVE SCENES */}
        {mode === 'scenes' ? (
          <View style={styles.sectionPad}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.sceneChips}>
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
                    style={[
                      styles.sceneChip,
                      { backgroundColor: active ? palette.primary : palette.surfaceAlt },
                    ]}
                  >
                    <Text style={{ color: active ? palette.primaryText : palette.ink, fontSize: 13.5, fontWeight: '700' }}>
                      {scene.shortTab}
                    </Text>
                    {stamped ? (
                      <CheckMarkIcon size={13} color={active ? palette.primaryText : palette.accentPop} />
                    ) : null}
                  </Pressable>
                );
              })}
            </ScrollView>

            <View style={[styles.card, { backgroundColor: palette.surface, borderColor: palette.borderSubtle }]}>
              <Text style={{ color: palette.accent, fontSize: 12.5, fontWeight: '700' }}>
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
                <AudioWaveIcon size={18} color={palette.accent} />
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

        {/* MODE 6: WORDS & SURVIVAL PHRASEBOOK */}
        {mode === 'words' ? (
          <View style={styles.sectionPad}>
            {/* Clean iOS Segmented Switcher: My Words | Phrasebook (30) */}
            <View style={[styles.wordsSegment, { backgroundColor: palette.surfaceAlt }]}>
              {(
                [
                  { id: 'vocab', label: `My Words (${srsCards.length})` },
                  { id: 'phrasebook', label: 'Phrasebook (30)' },
                ] as const
              ).map((seg) => {
                const active = wordsSubTab === seg.id;
                return (
                  <Pressable
                    key={seg.id}
                    onPress={() => {
                      playTapPop();
                      setWordsSubTab(seg.id);
                    }}
                    accessibilityRole="tab"
                    accessibilityState={{ selected: active }}
                    style={[
                      styles.wordsSegBtn,
                      active
                        ? [
                            styles.wordsSegActive,
                            { backgroundColor: palette.surface },
                            Platform.OS === 'web'
                              ? ({
                                  boxShadow: '0 2px 8px rgba(14, 116, 178, 0.10)',
                                } as unknown as ViewStyle)
                              : null,
                          ]
                        : null,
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

            {wordsSubTab === 'phrasebook' ? (
              <PhrasebookPanel
                palette={palette}
                nativeLanguage={profile.nativeLanguage}
                onPracticePhrase={(xp) => {
                  void logPracticeActivity({ minutes: 1, xp, reviewsDelta: 1 });
                }}
              />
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

            <View style={{ gap: 8 }}>
              {visibleCards.map((card) => {
                const mastered = card.reps >= 2;
                return (
                  <Pressable
                    key={card.cardId}
                    onPress={() => {
                      playTapPop();
                      void speakEnglish(card.exampleSentence);
                    }}
                    style={({ pressed }) => [
                      styles.wordCardItem,
                      {
                        backgroundColor: palette.surface,
                        borderColor: mastered ? palette.primaryBright : palette.borderSubtle,
                        opacity: pressed ? 0.82 : 1,
                      },
                      Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
                    ]}
                  >
                    <View style={{ flex: 1 }}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                        <Text style={{ color: palette.ink, fontSize: type.body, fontWeight: '800' }}>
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

      {/* STICKY LIQUID-GLASS CHAT COMPOSER (Anchored smoothly above floating bottom dock!) */}
      {mode === 'chat' ? (
        <View
          style={[
            styles.stickyComposerWrap,
            {
              backgroundColor:
                palette.mode === 'dark'
                  ? 'rgba(8, 18, 33, 0.88)'
                  : 'rgba(255, 255, 255, 0.90)',
              borderTopColor: palette.borderSubtle,
            },
            Platform.OS === 'web'
              ? ({
                  backdropFilter: 'blur(20px) saturate(160%)',
                  WebkitBackdropFilter: 'blur(20px) saturate(160%)',
                } as unknown as ViewStyle)
              : null,
          ]}
        >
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
                    backgroundColor: palette.surface,
                    borderColor: palette.borderSubtle,
                    opacity: pressed ? 0.78 : 1,
                    transform: [{ scale: pressed ? 0.97 : 1 }],
                  },
                  Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null,
                ]}
              >
                <Text style={{ color: palette.ink, fontSize: 12.5, fontWeight: '600' }}>
                  {s}
                </Text>
              </Pressable>
            ))}
          </ScrollView>

          <View
            style={[
              styles.chatComposer,
              {
                backgroundColor: palette.surface,
                borderColor: chatListening ? palette.primaryBright : palette.borderControl,
              },
              Platform.OS === 'web'
                ? ({
                    boxShadow: '0 6px 20px rgba(14, 116, 178, 0.08)',
                  } as unknown as ViewStyle)
                : null,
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
                <MicIcon size={18} color={chatListening ? '#FFFFFF' : palette.primaryInk} />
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
                  ? 'Balas atau tanya Guru Slo...'
                  : 'Reply or ask Teacher Slo...'
              }
              placeholderTextColor={palette.inkMuted}
              style={[styles.chatInputField, { color: palette.ink, fontSize: type.body }]}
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
                  borderBottomWidth: chatInput.trim() && !pressed ? 2.5 : 0,
                  borderBottomColor: palette.primaryDeep,
                  transform: [{ scale: pressed && chatInput.trim() ? 0.95 : 1 }],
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
    paddingTop: 16,
    paddingBottom: 10,
  },
  topHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    marginBottom: 12,
  },
  pageTitle: {
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  reportPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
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
    gap: 10,
    marginTop: 4,
  },
  chatBubbleWrap: {
    gap: 6,
  },
  chatBubble: {
    maxWidth: '88%',
    borderRadius: 20,
    borderWidth: 1,
    paddingHorizontal: 14,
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
    paddingTop: 8,
    paddingBottom: 8,
    borderTopWidth: 1,
  },
  chatSuggestionChip: {
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
  },
  chatComposer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderRadius: 24,
    borderWidth: 1.25,
    padding: 6,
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
