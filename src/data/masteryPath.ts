import type { CefrLevel, ExerciseType, LessonProgress, MatchPair } from '../types/saylo';
import {
  COURSE_PHASES,
  PHASE_1_FOUNDATION_SPECS,
  type CoursePhase,
  type FoundationStepSpec,
  type VocabIntroCard,
} from './phaseFoundations';
import { PHASE_BOSS_EXPANSIONS } from './phaseExpansions';
import { lookupWordGloss } from './wordDictionary';

export { COURSE_PHASES, type CoursePhase, type VocabIntroCard };

export interface StepPracticeItem {
  id: string;
  mode: ExerciseType;
  prompt: string;
  spokenText: string;
  expectedAnswer: string;
  acceptedVariants: string[];
  wordBank?: string[];
  options?: string[];
  pairs?: MatchPair[];
  hint: string;
  cardIds: string[];
}

export interface MasteryStep {
  id: string;
  phaseNumber: number;
  stepNumber: number;
  level: CefrLevel;
  unitId: string;
  unitNumber: number;
  unitTitle: string;
  unitTitleId: string;
  shortLabel: string;
  isBoss?: boolean;
  cefrCanDo: string;
  title: string;
  subtitle: string;
  achievementName: string;
  estimatedMinutes: number;
  xpReward: number;
  grammarTipId: string;
  conceptSummary: string;
  keyTakeaways: string[];
  vocabCards: VocabIntroCard[];
  practiceItems: StepPracticeItem[];
}

export interface MasteryUnitGroup {
  unitId: string;
  unitNumber: number;
  unitTitle: string;
  unitTitleId: string;
  phaseNumber: number;
  level: CefrLevel;
  steps: MasteryStep[];
}

export interface LevelTrackGoal {
  level: CefrLevel;
  label: string;
  cambridgeExam: string;
  guidedHours: string;
  cefrCanDo: string;
  goalTitle: string;
  goalDescription: string;
}

// Aligned with Cambridge English Qualifications & English Profile CEFR Guided Learning Hours
export const LEVEL_TRACK_GOALS: Record<CefrLevel, LevelTrackGoal> = {
  A1: {
    level: 'A1',
    label: 'A1 Breakthrough',
    cambridgeExam: 'A1 Starters / Movers',
    guidedHours: '90–100h CEFR',
    cefrCanDo: 'Introduce yourself, order food, ask simple questions, and describe daily routines.',
    goalTitle: 'Build Clean English Sentences from Zero',
    goalDescription:
      '12 structured lessons across 3 units: articles, to be, pronouns, present simple, questions, prepositions, continuous, past simple, and future plans.',
  },
  A2: {
    level: 'A2',
    label: 'A2 Waystage',
    cambridgeExam: 'A2 Key (KET)',
    guidedHours: '180–200h CEFR',
    cefrCanDo: 'Handle travel, shopping, work routines, past stories, comparisons, and real plans.',
    goalTitle: 'Speak Smoothly in Travel & Daily Life',
    goalDescription:
      '10 structured lessons across 3 units: past continuous, comparatives, quantifiers, future contrast, obligations, indirect questions, present perfect, and first conditionals.',
  },
  B1: {
    level: 'B1',
    label: 'B1 Threshold',
    cambridgeExam: 'B1 Preliminary (PET)',
    guidedHours: '350–400h CEFR',
    cefrCanDo: 'Connect opinions clearly, narrate timelines, handle meetings, and debate everyday topics.',
    goalTitle: 'Sound Natural at Work & With Friends',
    goalDescription:
      '10 structured lessons across 3 units: present perfect continuous, past perfect, used to, relative clauses, gerunds/infinitives, phrasal verbs, passive voice, reported speech, and deduction.',
  },
  B2: {
    level: 'B2',
    label: 'B2 Vantage',
    cambridgeExam: 'B2 First (FCE)',
    guidedHours: '500–600h CEFR',
    cefrCanDo: 'Interact fluently with native speakers, defend arguments, and lead professional discussions.',
    goalTitle: 'Express Complex Ideas & Lead Meetings',
    goalDescription:
      '10 structured lessons across 3 units: 2nd/3rd/mixed conditionals, wishes, past deduction, causatives, narrative mastery, concession clauses, future perfect, and Q&A persuasion.',
  },
  C1: {
    level: 'C1',
    label: 'C1 Effective Proficiency',
    cambridgeExam: 'C1 Advanced (CAE)',
    guidedHours: '700–800h CEFR',
    cefrCanDo: 'Speak spontaneously with executive rhetoric, nuanced idioms, and native-like precision.',
    goalTitle: 'Speak with Executive Nuance & Command',
    goalDescription:
      '8 structured lessons across 2 units: executive connectors, negative inversion, cleft emphasis, formal subjunctive, participle clauses, ellipsis, pragmatic idioms, and strategic framing.',
  },
};

interface CompactStepSpec {
  id: string;
  stepNumber: number;
  level: CefrLevel;
  unitId: string;
  unitNumber: number;
  unitTitle: string;
  cefrCanDo: string;
  title: string;
  subtitle: string;
  achievementName: string;
  estimatedMinutes: number;
  xpReward: number;
  grammarTipId: string;
  conceptSummary: string;
  keyTakeaways: [string, string, string];
  sentence: string;
  variants: string[];
  distractors: [string, string];
  wordBank?: string[];
  hint: string;
  cardId: string;
  secondSentence?: string;
  secondVariants?: string[];
}

const LEVEL_TO_PHASE: Record<CefrLevel, number> = {
  A1: 2,
  A2: 3,
  B1: 4,
  B2: 5,
  C1: 6,
};

const UNIT_TITLE_ID_MAP: Record<string, string> = {
  'Core Foundations': 'Fondasi Kalimat Dasar',
  'Daily Routines & Questions': 'Rutinitas & Tanya-Jawab',
  'Actions, Past & Future': 'Aksi, Lampau & Rencana',
  'Stories & Comparisons': 'Cerita & Perbandingan',
  'Future & Real-World Interaction': 'Rencana & Interaksi Harian',
  'Experience & Conditions': 'Pengalaman & Pengandaian',
  'Time & Narrative Depth': 'Alur Cerita & Pengalaman',
  'Fluent Connectors & Phrasals': 'Konektor & Phrasal Verbs',
  'Workplace & Reporting': 'Kerja & Laporan',
  'Hypotheticals & Regrets': 'Pengandaian & Refleksi',
  'Analytical Mastery': 'Analisis & Logika',
  'Persuasion & Nuance': 'Persuasi & Nuansa',
  'Executive Rhetoric': 'Retorika Eksekutif',
  'Near-Native Fluency': 'Kelancaran Tingkat Native',
};

function makeShortLabel(title: string): string {
  const cleaned = title.replace(/\s*\([^)]*\)/g, '').trim();
  const words = cleaned.split(/\s+/);
  return words.slice(0, 3).join(' ');
}

function extractAutoVocabAndPairs(
  stepId: string,
  sentence: string
): { vocabCards: VocabIntroCard[]; matchPairs: MatchPair[] } {
  const stop = new Set([
    'a', 'an', 'the', 'is', 'am', 'are', 'to', 'of', 'in', 'on', 'at', 'i', 'you',
    'he', 'she', 'it', 'we', 'they', 'my', 'your', 'and', 'or', 'for', 'by', 'as',
  ]);
  const tokens = sentence
    .replace(/[^a-zA-Z'\s-]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 3);

  const seen = new Set<string>();
  const vocabCards: VocabIntroCard[] = [];
  const matchPairs: MatchPair[] = [];

  for (const raw of tokens) {
    const low = raw.toLowerCase();
    if (seen.has(low) || stop.has(low)) continue;
    const gloss = lookupWordGloss(low, 'id');
    if (!gloss.found) continue;
    seen.add(low);
    const label = raw.charAt(0).toUpperCase() + raw.slice(1).toLowerCase();
    const shortMeaning = gloss.id.split(/[,/;]/)[0].trim();
    vocabCards.push({
      english: label,
      meaningId: shortMeaning,
      meaningEn: gloss.en,
    });
    matchPairs.push({
      id: `${stepId}-mp-${matchPairs.length}`,
      english: label,
      meaning: shortMeaning,
    });
    if (vocabCards.length >= 4) break;
  }

  return { vocabCards, matchPairs };
}

function buildStep(spec: CompactStepSpec): MasteryStep {
  const words =
    spec.wordBank ??
    spec.sentence
      .replace(/[?.!,]/g, '')
      .split(/\s+/)
      .filter(Boolean);

  const auto = extractAutoVocabAndPairs(spec.id, spec.sentence);

  const practiceItems: StepPracticeItem[] = [];

  if (auto.matchPairs.length >= 3) {
    practiceItems.push({
      id: `${spec.id}-p0`,
      mode: 'match_pairs',
      prompt: 'Match each English word with its meaning:',
      spokenText: spec.sentence,
      expectedAnswer: spec.sentence,
      acceptedVariants: [spec.sentence],
      pairs: auto.matchPairs,
      hint: 'Tap an English word to hear it, then tap its matching meaning.',
      cardIds: [spec.cardId],
    });
  }

  practiceItems.push(
    {
      id: `${spec.id}-p1`,
      mode: 'listen_choose',
      prompt: 'Listen carefully and choose the natural English sentence:',
      spokenText: spec.sentence,
      expectedAnswer: spec.sentence,
      acceptedVariants: [spec.sentence.replace(/[?.!]/g, ''), ...spec.variants],
      options: [spec.sentence, spec.distractors[0], spec.distractors[1]],
      hint: spec.hint,
      cardIds: [spec.cardId],
    },
    {
      id: `${spec.id}-p2`,
      mode: words.length <= 10 ? 'word_bank' : 'type_translate',
      prompt:
        words.length <= 10
          ? 'Arrange the words in natural English order:'
          : `Type the natural sentence cleanly: "${spec.secondSentence ?? spec.sentence}"`,
      spokenText: spec.secondSentence ?? spec.sentence,
      expectedAnswer: spec.secondSentence ?? spec.sentence,
      acceptedVariants:
        spec.secondVariants ?? [spec.sentence.replace(/[?.!]/g, ''), ...spec.variants],
      wordBank: words.length <= 10 ? words : undefined,
      hint: spec.hint,
      cardIds: [spec.cardId],
    }
  );

  return {
    id: spec.id,
    phaseNumber: LEVEL_TO_PHASE[spec.level],
    stepNumber: spec.stepNumber,
    level: spec.level,
    unitId: spec.unitId,
    unitNumber: spec.unitNumber,
    unitTitle: spec.unitTitle,
    unitTitleId: UNIT_TITLE_ID_MAP[spec.unitTitle] ?? spec.unitTitle,
    shortLabel: makeShortLabel(spec.title),
    cefrCanDo: spec.cefrCanDo,
    title: spec.title,
    subtitle: spec.subtitle,
    achievementName: spec.achievementName,
    estimatedMinutes: spec.estimatedMinutes,
    xpReward: spec.xpReward,
    grammarTipId: spec.grammarTipId,
    conceptSummary: spec.conceptSummary,
    keyTakeaways: spec.keyTakeaways,
    vocabCards: auto.vocabCards,
    practiceItems,
  };
}

function buildFoundationStep(spec: FoundationStepSpec): MasteryStep {
  const words =
    spec.wordBank ??
    spec.sentence
      .replace(/[?.!,]/g, '')
      .split(/\s+/)
      .filter(Boolean);

  const practiceItems: StepPracticeItem[] = [
    {
      id: `${spec.id}-p0`,
      mode: 'match_pairs',
      prompt: 'Match each English word with its meaning:',
      spokenText: spec.sentence,
      expectedAnswer: spec.sentence,
      acceptedVariants: [spec.sentence],
      pairs: spec.matchPairs,
      hint: 'Tap the English word, then tap its matching Bahasa Indonesia meaning.',
      cardIds: [spec.cardId],
    },
    {
      id: `${spec.id}-p1`,
      mode: 'listen_choose',
      prompt: 'Listen and choose the right English phrase:',
      spokenText: spec.sentence,
      expectedAnswer: spec.sentence,
      acceptedVariants: [spec.sentence.replace(/[?.!]/g, ''), ...spec.variants],
      options: [spec.sentence, spec.distractors[0], spec.distractors[1]],
      hint: spec.hint,
      cardIds: [spec.cardId],
    },
    {
      id: `${spec.id}-p2`,
      mode: 'word_bank',
      prompt: 'Build the sentence in natural English order:',
      spokenText: spec.sentence,
      expectedAnswer: spec.sentence,
      acceptedVariants: [spec.sentence.replace(/[?.!]/g, ''), ...spec.variants],
      wordBank: words,
      hint: spec.hint,
      cardIds: [spec.cardId],
    },
  ];

  return {
    id: spec.id,
    phaseNumber: spec.phaseNumber,
    stepNumber: spec.stepNumber,
    level: spec.level,
    unitId: spec.unitId,
    unitNumber: spec.unitNumber,
    unitTitle: spec.unitTitle,
    unitTitleId: spec.unitTitleId,
    shortLabel: spec.shortLabel,
    isBoss: spec.isBoss,
    cefrCanDo: spec.cefrCanDo,
    title: spec.title,
    subtitle: spec.subtitle,
    achievementName: spec.achievementName,
    estimatedMinutes: spec.estimatedMinutes,
    xpReward: spec.xpReward,
    grammarTipId: spec.grammarTipId,
    conceptSummary: spec.conceptSummary,
    keyTakeaways: spec.keyTakeaways,
    vocabCards: spec.vocabCards,
    practiceItems,
  };
}

const RAW_SPECS: CompactStepSpec[] = [
  // =========================================================================
  // A1 BREAKTHROUGH — 12 STEPS ACROSS 3 UNITS (Cambridge A1 Starters/Movers)
  // =========================================================================
  {
    id: 'step-a1-1',
    stepNumber: 1,
    level: 'A1',
    unitId: 'u1',
    unitNumber: 1,
    unitTitle: 'Core Foundations',
    cefrCanDo: 'Name everyday items with accurate articles (a, an, the).',
    title: 'Core Words & Articles (a / an / the)',
    subtitle: 'Place a, an, or the naturally before everyday nouns',
    achievementName: 'Article Anchor',
    estimatedMinutes: 4,
    xpReward: 30,
    grammarTipId: 'articles_a_an_the',
    conceptSummary:
      'Singular countable nouns in English need a determiner. Use "a" before consonant sounds, "an" before vowel sounds, and "the" when both speakers know the exact item.',
    keyTakeaways: [
      'a + consonant sound -> a ticket, a table, a cup',
      'an + vowel sound -> an iced latte, an oat milk coffee',
      'the -> one specific thing both speakers see (the check)',
    ],
    sentence: 'One oat latte to go, please.',
    variants: ['One oat latte to go please', 'An oat latte to go please'],
    distractors: ['A oat latte to go, please.', 'One oat latte go, please.'],
    hint: 'Use "One" or "An" before the vowel sound "oat".',
    cardId: 'cafe-to-go',
    secondSentence: 'Excuse me, could we get the check?',
    secondVariants: ['Excuse me could we get the check', 'Could we get the check'],
  },
  {
    id: 'step-a1-2',
    stepNumber: 2,
    level: 'A1',
    unitId: 'u1',
    unitNumber: 1,
    unitTitle: 'Core Foundations',
    cefrCanDo: 'Describe people, things, and feelings using am, is, and are.',
    title: 'Linking Verb "to be" (am / is / are)',
    subtitle: 'Connect subjects to adjectives without dropping the verb',
    achievementName: 'Bridge Builder',
    estimatedMinutes: 4,
    xpReward: 30,
    grammarTipId: 'copula_be',
    conceptSummary:
      'English sentences cannot link a subject directly to an adjective. Always insert am (I), is (he/she/it), or are (you/we/they) as the bridge.',
    keyTakeaways: [
      'I am ready -> never "I ready"',
      'The coffee is hot -> never "The coffee hot"',
      'We are near the window -> plural uses "are"',
    ],
    sentence: 'The coffee is hot today.',
    variants: ['The coffee is hot today', "The coffee's hot today"],
    distractors: ['The coffee hot today.', 'The coffee are hot today.'],
    hint: 'Always keep "is" between "The coffee" and "hot".',
    cardId: 'cafe-warm-hot',
  },
  {
    id: 'step-a1-3',
    stepNumber: 3,
    level: 'A1',
    unitId: 'u1',
    unitNumber: 1,
    unitTitle: 'Core Foundations',
    cefrCanDo: 'Point out what exists around you using There is and There are.',
    title: 'Pronouns & "There is / There are"',
    subtitle: 'Introduce yourself and point out seats, places, and items',
    achievementName: 'Scene Spotter',
    estimatedMinutes: 4,
    xpReward: 30,
    grammarTipId: 'copula_be',
    conceptSummary:
      'Use "There is" for one singular item and "There are" for two or more items when describing what exists in a room, street, or cafe.',
    keyTakeaways: [
      'There is a free seat by the window',
      'There are two flights this morning',
      'Possessives: my bag, your seat, their table',
    ],
    sentence: 'There is a quiet seat by the window.',
    variants: ["There's a quiet seat by the window", 'There is a quiet seat by the window'],
    distractors: ['There are a quiet seat by the window.', 'Have a quiet seat by the window.'],
    hint: 'One seat -> singular "There is".',
    cardId: 'cafe-seat-window',
  },
  {
    id: 'step-a1-4',
    stepNumber: 4,
    level: 'A1',
    unitId: 'u1',
    unitNumber: 1,
    unitTitle: 'Core Foundations',
    cefrCanDo: 'Specify near and far items accurately using this, that, these, and those.',
    title: 'This / That / These / Those & Plurals',
    subtitle: 'Point cleanly to singular and plural objects around you',
    achievementName: 'Clear Pointer',
    estimatedMinutes: 4,
    xpReward: 35,
    grammarTipId: 'articles_a_an_the',
    conceptSummary:
      'Match distance and number together: "this/these" for things close to you, "that/those" for things farther away, and add -s/-es for regular plurals.',
    keyTakeaways: [
      'Near: this key card (1) / these key cards (2+)',
      'Far: that gate (1) / those gates (2+)',
      'Keep verb matched: this is / these are',
    ],
    sentence: 'This key card works for the elevator.',
    variants: ['This key card works for the elevator'],
    distractors: ['These key card works for the elevator.', 'This key cards work for the elevator.'],
    hint: 'One card near you -> "This key card".',
    cardId: 'hotel-key-card',
  },
  {
    id: 'step-a1-5',
    stepNumber: 5,
    level: 'A1',
    unitId: 'u2',
    unitNumber: 2,
    unitTitle: 'Daily Routines & Questions',
    cefrCanDo: 'Talk about schedules and daily habits with Present Simple.',
    title: 'Present Simple & Third-Person -s',
    subtitle: 'Describe routines, timetables, and facts accurately',
    achievementName: 'Routine Master',
    estimatedMinutes: 4,
    xpReward: 35,
    grammarTipId: 'third_person_s',
    conceptSummary:
      'Present Simple expresses daily habits and fixed timetables. When the subject is he, she, or it (the train, the cafe), add -s to the verb.',
    keyTakeaways: [
      'I / you / we / they + base verb -> We leave at nine',
      'He / she / it + verb-s -> The train leaves at nine',
      'Pronounce final -s clearly when speaking aloud',
    ],
    sentence: 'The next train leaves at ten fifteen.',
    variants: ['The next train leaves at 10 15', 'The next train leaves at ten fifteen'],
    distractors: ['The next train leave at ten fifteen.', 'The next train leaving at ten fifteen.'],
    hint: '"The next train" is singular (it) -> "leaves".',
    cardId: 'plaza-leaves-at',
  },
  {
    id: 'step-a1-6',
    stepNumber: 6,
    level: 'A1',
    unitId: 'u2',
    unitNumber: 2,
    unitTitle: 'Daily Routines & Questions',
    cefrCanDo: 'Ask clear everyday questions using Do, Does, and WH-words.',
    title: 'Everyday Questions (Do / Does / WH)',
    subtitle: 'Ask about hours, passwords, prices, and locations',
    achievementName: 'Curious Asker',
    estimatedMinutes: 4,
    xpReward: 35,
    grammarTipId: 'third_person_s',
    conceptSummary:
      'Form Present Simple questions with Do (I/you/we/they) or Does (he/she/it) + base verb. Notice the main verb returns to base form after "does".',
    keyTakeaways: [
      'Do you have oat milk? -> auxiliary "Do" + base verb',
      'Does this room include Wi-Fi? -> "include", never "includes"',
      'WH-word goes first: What is the Wi-Fi password?',
    ],
    sentence: 'Do you have oat milk available today?',
    variants: ['Do you have oat milk available today', 'Do you have oat milk'],
    distractors: ['Are you have oat milk available today?', 'Does you have oat milk available today?'],
    hint: 'With "you" + action verb "have", start with "Do you...".',
    cardId: 'cafe-oat-milk',
  },
  {
    id: 'step-a1-7',
    stepNumber: 7,
    level: 'A1',
    unitId: 'u2',
    unitNumber: 2,
    unitTitle: 'Daily Routines & Questions',
    cefrCanDo: 'State exact times, days, and locations with at, on, and in.',
    title: 'Time & Place Prepositions (at / on / in)',
    subtitle: 'Stop guessing between at, on, and in for time and streets',
    achievementName: 'Time & Map Pin',
    estimatedMinutes: 5,
    xpReward: 35,
    grammarTipId: 'directions_prepositions',
    conceptSummary:
      'Think narrow to wide: "at" for exact clock times and specific points, "on" for days and streets/surfaces, and "in" for months, cities, and enclosed spaces.',
    keyTakeaways: [
      'at -> at 9:00, at the entrance, at the corner',
      'on -> on Monday, on the left, on Main Street',
      'in -> in the morning, in Tokyo, in the lobby',
    ],
    sentence: 'Turn left at the corner and walk straight.',
    variants: ['Turn left at the corner and walk straight'],
    distractors: ['Turn left in the corner and walk straight.', 'Turn left on corner and walk straight.'],
    hint: 'An exact point like a corner takes "at".',
    cardId: 'plaza-turn-left',
  },
  {
    id: 'step-a1-8',
    stepNumber: 8,
    level: 'A1',
    unitId: 'u2',
    unitNumber: 2,
    unitTitle: 'Daily Routines & Questions',
    cefrCanDo: 'Express daily frequency and clear negatives with do not / does not.',
    title: 'Negatives & Daily Frequency Adverbs',
    subtitle: 'Place always, usually, often, and never in the right slot',
    achievementName: 'Habit Tracker',
    estimatedMinutes: 4,
    xpReward: 35,
    grammarTipId: 'third_person_s',
    conceptSummary:
      'Place frequency adverbs (always, usually, sometimes, never) BEFORE regular verbs ("I usually take...") but AFTER "be" ("I am always on time").',
    keyTakeaways: [
      'Before main verbs -> I usually take medicine after meals',
      'After "to be" -> The lobby is always clean',
      'Negative -> I do not take sugar / She does not drink coffee',
    ],
    sentence: 'Take one tablet after meals every day.',
    variants: ['Take one tablet after meals every day'],
    distractors: ['Taking one tablet after meals every day.', 'Take one tablet after meal every days.'],
    hint: 'Clear instruction uses base verb "Take" + plural "meals".',
    cardId: 'pharmacy-after-meals',
  },
  {
    id: 'step-a1-9',
    stepNumber: 9,
    level: 'A1',
    unitId: 'u3',
    unitNumber: 3,
    unitTitle: 'Real-World Survival',
    cefrCanDo: 'Make warm, polite requests in cafes, hotels, and shops.',
    title: 'Polite Requests (Can / Could / Would like)',
    subtitle: 'Order food and ask for help warmly like a native speaker',
    achievementName: 'Polite Speaker',
    estimatedMinutes: 4,
    xpReward: 40,
    grammarTipId: 'polite_could',
    conceptSummary:
      'Saying "I want..." to staff sounds abrupt in English. Swap in "Could I have...?" or "I would like..." to sound immediately warm and confident.',
    keyTakeaways: [
      'Could I have + item + please?',
      'I would like a seat by the window, please.',
      'Can I check in early today?',
    ],
    sentence: 'Could I have an iced oat latte, please?',
    variants: ['Could I have an iced oat latte please', 'Can I have an iced oat latte please'],
    distractors: ['I want iced oat latte now.', 'Could I having an iced oat latte, please?'],
    hint: '"Could I have..." is followed by base verb and polite "please".',
    cardId: 'cafe-could-i-have',
  },
  {
    id: 'step-a1-10',
    stepNumber: 10,
    level: 'A1',
    unitId: 'u3',
    unitNumber: 3,
    unitTitle: 'Real-World Survival',
    cefrCanDo: 'Describe what is happening right now with Present Continuous.',
    title: 'Present Continuous (am / is / are + -ing)',
    subtitle: 'Talk about actions happening right this second',
    achievementName: 'Live Narrator',
    estimatedMinutes: 5,
    xpReward: 40,
    grammarTipId: 'present_continuous',
    conceptSummary:
      'Use am/is/are + verb-ing for actions happening right now. Never drop the auxiliary "am/is/are" before an -ing verb.',
    keyTakeaways: [
      'I am checking in at the front desk right now',
      'She is waiting near gate twelve',
      'Never say "I waiting" -> always "I am waiting"',
    ],
    sentence: 'I am checking in for my reservation now.',
    variants: ["I'm checking in for my reservation now", 'I am checking in for my reservation now'],
    distractors: ['I checking in for my reservation now.', 'I am check in for my reservation now.'],
    hint: 'Always pair "am" + "checking" for an action in progress.',
    cardId: 'hotel-reservation',
  },
  {
    id: 'step-a1-11',
    stepNumber: 11,
    level: 'A1',
    unitId: 'u3',
    unitNumber: 3,
    unitTitle: 'Real-World Survival',
    cefrCanDo: 'Tell short stories about yesterday using regular and irregular Past Simple.',
    title: 'Past Simple (Regular -ed & Irregular)',
    subtitle: 'Share what you did yesterday without staying stuck in present tense',
    achievementName: 'Time Traveler',
    estimatedMinutes: 5,
    xpReward: 40,
    grammarTipId: 'past_simple_irregular',
    conceptSummary:
      'For finished past actions, English changes the verb itself: add -ed for regular verbs (walked) and memorize high-frequency irregular verbs (go -> went, buy -> bought).',
    keyTakeaways: [
      'go -> went ("I went to the market yesterday")',
      'buy -> bought ("I bought fresh fruit")',
      'Questions return to base verb -> "Did you go?"',
    ],
    sentence: 'I went to the street market yesterday.',
    variants: ['I went to the street market yesterday'],
    distractors: ['I go to the street market yesterday.', 'I was go to the street market yesterday.'],
    hint: '"go" changes to "went" for yesterday.',
    cardId: 'plaza-went-yesterday',
    secondSentence: 'I bought two cold drinks for us.',
    secondVariants: ['I bought two cold drinks for us'],
  },
  {
    id: 'step-a1-12',
    stepNumber: 12,
    level: 'A1',
    unitId: 'u3',
    unitNumber: 3,
    unitTitle: 'Real-World Survival',
    cefrCanDo: 'Share upcoming plans using going to and pass the A1 Survival Checkpoint.',
    title: 'Future Plans ("going to") & A1 Milestone',
    subtitle: 'Talk about tomorrow and complete A1 Breakthrough',
    achievementName: 'A1 Breakthrough Graduate',
    estimatedMinutes: 5,
    xpReward: 55,
    grammarTipId: 'future_going_to',
    conceptSummary:
      'Talk about decided plans with am/is/are + going to + base verb. Combine polite phrasing, past tense, and future plans to handle everyday A1 conversations.',
    keyTakeaways: [
      'I am going to stay for three nights',
      'Always keep am/is/are before "going to"',
      'Short natural speech -> "I\'m going to pick up my bag"',
    ],
    sentence: 'I am going to stay for three nights.',
    variants: ["I'm going to stay for three nights", 'I am going to stay for three nights'],
    distractors: ['I going to stay for three nights.', 'I am going stay for three nights.'],
    hint: 'Include "am" + "going to" + base verb "stay".',
    cardId: 'hotel-going-to-stay',
  },

  // =========================================================================
  // A2 WAYSTAGE — 10 STEPS ACROSS 3 UNITS (Cambridge A2 Key KET)
  // =========================================================================
  {
    id: 'step-a2-1',
    stepNumber: 1,
    level: 'A2',
    unitId: 'u4',
    unitNumber: 4,
    unitTitle: 'Past Stories & Comparisons',
    cefrCanDo: 'Give and follow step-by-step street directions accurately.',
    title: 'Exact Directions & Landmarks',
    subtitle: 'Navigate across from, next to, and walking distance smoothly',
    achievementName: 'City Navigator',
    estimatedMinutes: 4,
    xpReward: 40,
    grammarTipId: 'directions_prepositions',
    conceptSummary:
      'Use "across from" for the opposite side of a street and "within walking distance" to express easy proximity cleanly.',
    keyTakeaways: [
      'across from -> directly opposite across the road',
      'on the left / on the right -> street side',
      'within walking distance -> easy to reach on foot',
    ],
    sentence: 'The pharmacy is right across from the station.',
    variants: ['The pharmacy is right across from the station', 'The pharmacy is across from the station'],
    distractors: ['The pharmacy is across the station from.', 'The pharmacy across from the station.'],
    hint: 'Keep "is" + "across from" together.',
    cardId: 'plaza-across-from',
  },
  {
    id: 'step-a2-2',
    stepNumber: 2,
    level: 'A2',
    unitId: 'u4',
    unitNumber: 4,
    unitTitle: 'Past Stories & Comparisons',
    cefrCanDo: 'State distance, weather, and travel time naturally with dummy subject It.',
    title: 'Mandatory Subject "It" (Time & Distance)',
    subtitle: 'Never start English time or weather sentences without a subject',
    achievementName: 'Subject Pro',
    estimatedMinutes: 4,
    xpReward: 40,
    grammarTipId: 'dummy_subject_it',
    conceptSummary:
      'English requires a grammatical subject even for time, distance, and weather. Always open with "It is..." or "It takes...".',
    keyTakeaways: [
      'It is within walking distance from here',
      'It takes ten minutes by train',
      'Never drop "It" -> avoid "Is raining today"',
    ],
    sentence: 'It is within walking distance from the hotel.',
    variants: ["It's within walking distance from the hotel", 'It is within walking distance from the hotel'],
    distractors: ['Is within walking distance from the hotel.', 'There is walking distance from the hotel.'],
    hint: 'Open with "It is..." for distance.',
    cardId: 'plaza-walking-distance',
  },
  {
    id: 'step-a2-3',
    stepNumber: 3,
    level: 'A2',
    unitId: 'u4',
    unitNumber: 4,
    unitTitle: 'Past Stories & Comparisons',
    cefrCanDo: 'Set the scene in past stories using Past Continuous + Past Simple.',
    title: 'Past Continuous vs Past Simple',
    subtitle: 'Combine background actions (was -ing) with sudden events',
    achievementName: 'Story Framer',
    estimatedMinutes: 5,
    xpReward: 45,
    grammarTipId: 'past_simple_irregular',
    conceptSummary:
      'Use Past Continuous (was/were + verb-ing) for the longer background scene and Past Simple for the shorter event that happened during it.',
    keyTakeaways: [
      'Background -> I was waiting at the gate',
      'Event -> when my flight status changed',
      'Combine smoothly -> "While we were checking in, the delay started"',
    ],
    sentence: 'My flight was delayed while I was waiting.',
    variants: ['My flight was delayed while I was waiting'],
    distractors: ['My flight delayed while I waiting.', 'My flight was delay while I was waiting.'],
    hint: 'Use "was delayed" + "was waiting".',
    cardId: 'airport-delayed',
  },
  {
    id: 'step-a2-4',
    stepNumber: 4,
    level: 'A2',
    unitId: 'u4',
    unitNumber: 4,
    unitTitle: 'Past Stories & Comparisons',
    cefrCanDo: 'Compare rooms, prices, and options using -er and more correctly.',
    title: 'Comparatives & Superlatives (-er / more)',
    subtitle: 'Ask for quieter rooms, faster routes, and better options',
    achievementName: 'Smart Comparer',
    estimatedMinutes: 4,
    xpReward: 45,
    grammarTipId: 'comparatives_er_more',
    conceptSummary:
      'Short adjectives add -er (quieter, faster). Long adjectives use "more" (more comfortable). Never combine both into "more quieter".',
    keyTakeaways: [
      '1–2 syllables -> quieter, faster, closer',
      '3+ syllables -> more comfortable, more convenient',
      'Superlatives -> the quietest room / the most direct route',
    ],
    sentence: 'Do you have a quieter room available?',
    variants: ['Do you have a quieter room available', 'Do you have a quieter room'],
    distractors: ['Do you have a more quieter room available?', 'Do you have a quietest room available?'],
    hint: 'Use "quieter", never "more quieter".',
    cardId: 'hotel-quieter-room',
    secondSentence: 'This aisle seat is much more comfortable.',
    secondVariants: ['This aisle seat is much more comfortable'],
  },
  {
    id: 'step-a2-5',
    stepNumber: 5,
    level: 'A2',
    unitId: 'u5',
    unitNumber: 5,
    unitTitle: 'Plans, Rules & Quantities',
    cefrCanDo: 'Talk about luggage, food, and time using much, many, some, and enough.',
    title: 'Quantifiers (much / many / some / enough)',
    subtitle: 'Handle countable and uncountable items without confusion',
    achievementName: 'Precision Counter',
    estimatedMinutes: 5,
    xpReward: 45,
    grammarTipId: 'articles_a_an_the',
    conceptSummary:
      'Use "many" for countable plurals (bags, bottles), "much" for uncountable nouns (time, water, luggage), and "enough" before nouns (enough time).',
    keyTakeaways: [
      'Countable -> How many carry-on bags can I bring?',
      'Uncountable -> How much time do we have left?',
      'Enough goes BEFORE nouns -> enough space, enough water',
    ],
    sentence: 'I only have one small carry-on bag.',
    variants: ['I only have one small carry-on bag', 'I have one small carry on bag'],
    distractors: ['I only have much carry-on bag.', 'I only having one small carry-on bag.'],
    hint: 'Countable bag -> "one small carry-on bag".',
    cardId: 'airport-carry-on',
  },
  {
    id: 'step-a2-6',
    stepNumber: 6,
    level: 'A2',
    unitId: 'u5',
    unitNumber: 5,
    unitTitle: 'Plans, Rules & Quantities',
    cefrCanDo: 'Choose naturally between will, going to, and Present Continuous for future plans.',
    title: 'Future Contrast (Will vs Going to)',
    subtitle: 'Distinguish quick decisions from already-planned errands',
    achievementName: 'Future Planner',
    estimatedMinutes: 5,
    xpReward: 45,
    grammarTipId: 'future_going_to',
    conceptSummary:
      'Use "going to" for plans you already decided before speaking, and "will" for quick decisions, promises, or offers made right on the spot.',
    keyTakeaways: [
      'Already planned -> I am going to pick up my medicine later',
      'Decided right now -> I will send you the confirmation now',
      'Fixed calendar -> We are meeting at three',
    ],
    sentence: 'I am going to pick up my prescription later.',
    variants: ["I'm going to pick up my prescription later", 'I am going to pick up my prescription later'],
    distractors: ['I going pick up my prescription later.', 'I will going to pick up my prescription later.'],
    hint: 'Decided plan -> "I am going to pick up...".',
    cardId: 'pharmacy-going-to-pick-up',
  },
  {
    id: 'step-a2-7',
    stepNumber: 7,
    level: 'A2',
    unitId: 'u5',
    unitNumber: 5,
    unitTitle: 'Plans, Rules & Quantities',
    cefrCanDo: 'Give warm advice and explain rules using should, must, and have to.',
    title: 'Advice & Rules (Should / Must / Have to)',
    subtitle: 'Give caring advice and follow travel or health rules clearly',
    achievementName: 'Clear Advisor',
    estimatedMinutes: 4,
    xpReward: 45,
    grammarTipId: 'modals_obligation',
    conceptSummary:
      'Use "should" for friendly advice, "have to" for external rules, and "must" for strong necessity. Never add "to" after should or must.',
    keyTakeaways: [
      'Advice -> You should rest and drink warm water',
      'Rule -> Passengers have to show a boarding pass',
      'Never say "should to rest" or "must to show"',
    ],
    sentence: 'You should rest and drink plenty of water.',
    variants: ['You should rest and drink plenty of water'],
    distractors: ['You should to rest and drink plenty of water.', 'You should resting and drink water.'],
    hint: 'After "should", use the base verb "rest".',
    cardId: 'pharmacy-should-rest',
  },
  {
    id: 'step-a2-8',
    stepNumber: 8,
    level: 'A2',
    unitId: 'u6',
    unitNumber: 6,
    unitTitle: 'Everyday Independence',
    cefrCanDo: 'Ask strangers polite indirect questions without awkward word order.',
    title: 'Polite Indirect Questions',
    subtitle: 'Master "Could you tell me where the gate is?" word order',
    achievementName: 'Polite Traveler',
    estimatedMinutes: 5,
    xpReward: 50,
    grammarTipId: 'indirect_questions',
    conceptSummary:
      'After polite openers like "Could you tell me..." or "Do you know...", switch back to normal statement order: subject first, verb second.',
    keyTakeaways: [
      'Direct -> Where is Gate 12?',
      'Indirect -> Could you tell me where Gate 12 is?',
      'Also works with "Do you know what time check-out is?"',
    ],
    sentence: 'Could you tell me where boarding gate twelve is?',
    variants: ['Could you tell me where gate 12 is', 'Could you tell me where boarding gate 12 is'],
    distractors: ['Could you tell me where is boarding gate twelve?', 'Could you telling me where gate twelve is?'],
    hint: 'Put "is" at the end: "...where boarding gate twelve is?"',
    cardId: 'airport-where-gate-is',
  },
  {
    id: 'step-a2-9',
    stepNumber: 9,
    level: 'A2',
    unitId: 'u6',
    unitNumber: 6,
    unitTitle: 'Everyday Independence',
    cefrCanDo: 'Share life experiences with Present Perfect (have/has + V3).',
    title: 'Present Perfect Experiences (ever / never)',
    subtitle: 'Talk about places visited and things you have tried',
    achievementName: 'Experience Sharer',
    estimatedMinutes: 5,
    xpReward: 50,
    grammarTipId: 'present_perfect_for_since',
    conceptSummary:
      'Use have/has + past participle (V3) to talk about life experiences without naming an exact past date ("Have you ever stayed here?").',
    keyTakeaways: [
      'Question -> Have you ever tried oat milk?',
      'Negative -> I have never requested a late checkout',
      'If you name a specific day ("yesterday"), use Past Simple instead',
    ],
    sentence: 'Could we request a late checkout tomorrow?',
    variants: ['Could we request a late checkout tomorrow', 'Can we request a late checkout'],
    distractors: ['Could we requested a late checkout tomorrow?', 'We requesting late checkout tomorrow?'],
    hint: 'Combine polite "Could we" + base verb "request".',
    cardId: 'hotel-late-checkout',
  },
  {
    id: 'step-a2-10',
    stepNumber: 10,
    level: 'A2',
    unitId: 'u6',
    unitNumber: 6,
    unitTitle: 'Everyday Independence',
    cefrCanDo: 'Connect real causes and results using First Conditional and complete A2.',
    title: 'First Conditional & A2 Waystage Gate',
    subtitle: 'Talk about real future possibilities (If + present, will)',
    achievementName: 'A2 Waystage Graduate',
    estimatedMinutes: 5,
    xpReward: 60,
    grammarTipId: 'future_going_to',
    conceptSummary:
      'First Conditional describes realistic future results: use Present Simple after "If" and "will + base verb" in the main result clause.',
    keyTakeaways: [
      'If + present simple, will + base verb',
      'Never put "will" right after "If" ("If I arrive early, I will...")',
      'Ideal for travel contingencies and everyday promises',
    ],
    sentence: 'If I have a sore throat, I will rest tonight.',
    variants: ["If I have a sore throat, I'll rest tonight", 'If I have a sore throat I will rest tonight'],
    distractors: ['If I will have a sore throat, I rest tonight.', 'If I had a sore throat, I will rest tonight.'],
    hint: 'Keep Present Simple ("have") after "If", and "will" in the result.',
    cardId: 'pharmacy-sore-throat',
  },

  // =========================================================================
  // B1 THRESHOLD — 10 STEPS ACROSS 3 UNITS (Cambridge B1 Preliminary PET)
  // =========================================================================
  {
    id: 'step-b1-1',
    stepNumber: 1,
    level: 'B1',
    unitId: 'u7',
    unitNumber: 7,
    unitTitle: 'Time Depth & Past Sequence',
    cefrCanDo: 'Describe ongoing duration from past to present with for and since.',
    title: 'Present Perfect Continuous (for / since)',
    subtitle: 'Explain how long you have been working, living, or studying',
    achievementName: 'Timeline Anchor',
    estimatedMinutes: 5,
    xpReward: 50,
    grammarTipId: 'present_perfect_for_since',
    conceptSummary:
      'Use have/has been + -ing (or have/has + V3) for actions that started in the past and continue right now. Pair "for" with duration and "since" with a start point.',
    keyTakeaways: [
      'for + duration -> for three years, for two hours',
      'since + start point -> since last year, since Monday',
      'Avoid using Present Simple ("I work here since 2022")',
    ],
    sentence: 'I have worked on this product since last year.',
    variants: ["I've worked on this product since last year", 'I have worked on this product since last year'],
    distractors: ['I work on this product since last year.', 'I am working on this product since last year.'],
    hint: 'Use "have worked" + "since last year".',
    cardId: 'studio-since-last-year',
  },
  {
    id: 'step-b1-2',
    stepNumber: 2,
    level: 'B1',
    unitId: 'u7',
    unitNumber: 7,
    unitTitle: 'Time Depth & Past Sequence',
    cefrCanDo: 'Clarify which past event happened first using Past Perfect (had + V3).',
    title: 'Past Perfect Sequence (had + V3)',
    subtitle: 'Keep complex past stories crystal clear in chronological order',
    achievementName: 'Timeline Architect',
    estimatedMinutes: 5,
    xpReward: 50,
    grammarTipId: 'past_perfect_sequence',
    conceptSummary:
      'When narrating two past moments, mark the earlier moment with "had + past participle" so listeners immediately grasp the timeline.',
    keyTakeaways: [
      'Earlier past -> had already checked in / had sent',
      'Later past -> arrived / called',
      'Example -> "I had already printed my boarding pass before arriving"',
    ],
    sentence: 'I had already printed my boarding pass before check-in.',
    variants: ["I'd already printed my boarding pass before check-in", 'I had already printed my boarding pass before check in'],
    distractors: ['I already printed my boarding pass before I had checked in.', 'I have already printed my boarding pass yesterday.'],
    hint: 'Mark the earlier event with "had already printed".',
    cardId: 'airport-boarding-pass',
  },
  {
    id: 'step-b1-3',
    stepNumber: 3,
    level: 'B1',
    unitId: 'u7',
    unitNumber: 7,
    unitTitle: 'Time Depth & Past Sequence',
    cefrCanDo: 'Compare old habits with present routines using used to and would.',
    title: 'Past Habits (used to vs would)',
    subtitle: 'Talk naturally about how things used to be in the past',
    achievementName: 'Memory Keeper',
    estimatedMinutes: 5,
    xpReward: 50,
    grammarTipId: 'past_simple_irregular',
    conceptSummary:
      'Use "used to + base verb" for both past habits and past states that are no longer true today. Use "would" only for repeated past actions, never states.',
    keyTakeaways: [
      'Past habit -> We used to hang out at that cafe every Friday',
      'Past state -> I used to live near the station (not "would live")',
      'Negative -> I did not use to enjoy early mornings',
    ],
    sentence: 'We used to hang out near the cinema every weekend.',
    variants: ['We used to hang out near the cinema every weekend'],
    distractors: ['We use to hang out near the cinema every weekend.', 'We used to hanging out near the cinema.'],
    hint: '"used to" is always followed by base verb "hang out".',
    cardId: 'cinema-hang-out',
  },
  {
    id: 'step-b1-4',
    stepNumber: 4,
    level: 'B1',
    unitId: 'u8',
    unitNumber: 8,
    unitTitle: 'Connected Clauses & Voice',
    cefrCanDo: 'Describe people, movies, and places smoothly using relative clauses.',
    title: 'Clean Relative Clauses (who / which / that)',
    subtitle: 'Connect ideas without repeating "it" at the end',
    achievementName: 'Smooth Connector',
    estimatedMinutes: 5,
    xpReward: 50,
    grammarTipId: 'relative_clause_clean',
    conceptSummary:
      'Use who (people), which/that (things), and where (places) to add detail cleanly. Never repeat the object pronoun ("it/them") at the end of the clause.',
    keyTakeaways: [
      'The movie that I watched last night was brilliant',
      'Never add extra "it" -> avoid "...that I watched it"',
      'Use "who" for people -> "The manager who led the call"',
    ],
    sentence: 'The movie that I watched last night had a great twist.',
    variants: ['The movie I watched last night had a great twist', 'The movie that I watched last night had a great twist'],
    distractors: ['The movie that I watched it last night had a great twist.', 'The movie who I watched last night had a twist.'],
    hint: 'Never add "it" after "watched".',
    cardId: 'cinema-that-i-watched',
  },
  {
    id: 'step-b1-5',
    stepNumber: 5,
    level: 'B1',
    unitId: 'u8',
    unitNumber: 8,
    unitTitle: 'Connected Clauses & Voice',
    cefrCanDo: 'Pair verbs naturally with gerunds (-ing) or to-infinitives.',
    title: 'Gerunds vs Infinitives (-ing vs to)',
    subtitle: 'Know when to say "worth watching" vs "plan to finish"',
    achievementName: 'Flow Builder',
    estimatedMinutes: 5,
    xpReward: 50,
    grammarTipId: 'relative_clause_clean',
    conceptSummary:
      'Certain expressions take -ing (enjoy, suggest, avoid, worth watching), while others take to + base verb (decide, promise, agree, plan to finish).',
    keyTakeaways: [
      'Gerund (-ing) -> worth watching, enjoy working, suggest trying',
      'Infinitive (to + V) -> plan to launch, decide to meet',
      'Prepositions always take -ing -> thank you for helping',
    ],
    sentence: 'That documentary is definitely worth watching tonight.',
    variants: ['That documentary is definitely worth watching tonight', 'It is worth watching tonight'],
    distractors: ['That documentary is definitely worth to watch tonight.', 'That documentary worth watch tonight.'],
    hint: '"worth" is always followed by verb-ing ("worth watching").',
    cardId: 'cinema-worth-watching',
  },
  {
    id: 'step-b1-6',
    stepNumber: 6,
    level: 'B1',
    unitId: 'u8',
    unitNumber: 8,
    unitTitle: 'Connected Clauses & Voice',
    cefrCanDo: 'Use high-frequency everyday phrasal verbs naturally in conversation.',
    title: 'Everyday Phrasal Verbs in Action',
    subtitle: 'Sound genuinely fluent with catch up, figure out, and walk through',
    achievementName: 'Phrasal Pro',
    estimatedMinutes: 5,
    xpReward: 55,
    grammarTipId: 'phrasal_verbs_natural',
    conceptSummary:
      'Native speakers prefer crisp phrasal verbs over heavy textbook verbs: "catch up" (reconnect), "figure out" (solve), "walk through" (explain step by step).',
    keyTakeaways: [
      'catch up -> Let us catch up over coffee this week',
      'figure out -> We can figure out the bug together',
      'walk through -> Let me walk you through the updated plan',
    ],
    sentence: 'Let us catch up soon and figure out the schedule.',
    variants: ["Let's catch up soon and figure out the schedule", 'Let us catch up soon and figure out the schedule'],
    distractors: ['Let us catching up soon and figuring out.', 'Let us catch on soon and figure up the schedule.'],
    hint: 'Combine "catch up" + "figure out" in base form after "Let us".',
    cardId: 'cinema-catch-up',
  },
  {
    id: 'step-b1-7',
    stepNumber: 7,
    level: 'B1',
    unitId: 'u8',
    unitNumber: 8,
    unitTitle: 'Connected Clauses & Voice',
    cefrCanDo: 'Report status updates cleanly using Present & Past Passive Voice.',
    title: 'Passive Voice for Status Updates',
    subtitle: 'Focus on results with "was approved" and "has been resolved"',
    achievementName: 'Status Reporter',
    estimatedMinutes: 5,
    xpReward: 55,
    grammarTipId: 'passive_natural',
    conceptSummary:
      'Use Passive Voice (be + past participle) when the result matters more than who performed the action, especially in updates and service notices.',
    keyTakeaways: [
      'Past Passive -> The final proposal was approved yesterday',
      'Present Perfect Passive -> The billing issue has been resolved',
      'Always keep "be" (was / has been) before V3',
    ],
    sentence: 'The technical issue has been resolved this morning.',
    variants: ['The technical issue has been resolved this morning', 'The issue has been resolved'],
    distractors: ['The technical issue has resolved this morning.', 'The technical issue was resolve this morning.'],
    hint: 'Include "has been" + past participle "resolved".',
    cardId: 'b2-has-been-resolved',
  },
  {
    id: 'step-b1-8',
    stepNumber: 8,
    level: 'B1',
    unitId: 'u9',
    unitNumber: 9,
    unitTitle: 'Work, Opinions & Deduction',
    cefrCanDo: 'Summarize what teammates or clients said using Reported Speech.',
    title: 'Reported Speech & Backshifting',
    subtitle: 'Pass along updates accurately without quoting word for word',
    achievementName: 'Clear Messenger',
    estimatedMinutes: 5,
    xpReward: 55,
    grammarTipId: 'reported_speech_rules',
    conceptSummary:
      'When summarizing what someone told you earlier, shift the tense one step back (will -> would, is -> was, can -> could) and adjust pronouns naturally.',
    keyTakeaways: [
      '"I will follow up" -> She said she would follow up by Friday',
      '"The deadline is tight" -> He noted the deadline was tight',
      'Use "told + person" vs "said (that)"',
    ],
    sentence: 'She said she would follow up before the deadline.',
    variants: ['She said that she would follow up before the deadline', 'She said she would follow up before the deadline'],
    distractors: ['She said she will follow up yesterday.', 'She told that she would follow up before deadline.'],
    hint: 'Backshift "will" to "would" after "She said".',
    cardId: 'studio-follow-up',
  },
  {
    id: 'step-b1-9',
    stepNumber: 9,
    level: 'B1',
    unitId: 'u9',
    unitNumber: 9,
    unitTitle: 'Work, Opinions & Deduction',
    cefrCanDo: 'Express logical certainty and possibility using must, might, and cannot.',
    title: 'Modal Deduction (must / might / can\'t)',
    subtitle: 'Guess smartly based on evidence in real conversations',
    achievementName: 'Sharp Thinker',
    estimatedMinutes: 5,
    xpReward: 55,
    grammarTipId: 'modals_obligation',
    conceptSummary:
      'Use "must be" when evidence makes something almost certain, "might/could be" when possible, and "cannot be" when logically impossible.',
    keyTakeaways: [
      'Almost sure -> That must be the main entrance',
      'Possible -> The plot twist might surprise everyone',
      'Impossible -> The flight cannot be boarding yet',
    ],
    sentence: 'That unexpected plot twist might surprise everyone.',
    variants: ['That unexpected plot twist might surprise everyone', 'The plot twist might surprise everyone'],
    distractors: ['That plot twist might to surprise everyone.', 'That plot twist might surprising everyone.'],
    hint: '"might" takes base verb "surprise" directly.',
    cardId: 'cinema-plot-twist',
  },
  {
    id: 'step-b1-10',
    stepNumber: 10,
    level: 'B1',
    unitId: 'u9',
    unitNumber: 9,
    unitTitle: 'Work, Opinions & Deduction',
    cefrCanDo: 'Disagree diplomatically in meetings and pass the B1 Threshold Gate.',
    title: 'Diplomatic Workplace Speech & B1 Gate',
    subtitle: 'Acknowledge first, then suggest an alternative with confidence',
    achievementName: 'B1 Threshold Graduate',
    estimatedMinutes: 5,
    xpReward: 65,
    grammarTipId: 'soft_disagreement',
    conceptSummary:
      'Direct rejection ("No, that is wrong") sounds harsh in English meetings. Acknowledge the other view ("I see your point, however...") before offering a path forward.',
    keyTakeaways: [
      'I see your point, and we could also test a faster option',
      'Let me walk you through why this deadline matters',
      'Calm acknowledgement keeps discussions collaborative',
    ],
    sentence: 'I see your point, though we need to protect the deadline.',
    variants: ['I see your point though we need to protect the deadline', 'I see your point, but we need to protect the deadline'],
    distractors: ['No you wrong about the deadline.', 'I seeing your point about protect deadline.'],
    hint: 'Start warmly with "I see your point...".',
    cardId: 'studio-see-your-point',
  },

  // =========================================================================
  // B2 VANTAGE — 10 STEPS ACROSS 3 UNITS (Cambridge B2 First FCE)
  // =========================================================================
  {
    id: 'step-b2-1',
    stepNumber: 1,
    level: 'B2',
    unitId: 'u10',
    unitNumber: 10,
    unitTitle: 'Hypotheticals & Precision',
    cefrCanDo: 'Discuss hypothetical proposals and trade-offs with Second Conditional.',
    title: 'Second Conditional Hypotheticals',
    subtitle: 'Explore "If I had more time, I would..." fluently',
    achievementName: 'Scenario Strategist',
    estimatedMinutes: 5,
    xpReward: 60,
    grammarTipId: 'conditionals_second',
    conceptSummary:
      'Use "If + past simple, would + base verb" to discuss unreal or hypothetical scenarios cleanly. Never place "would" inside the "If" clause.',
    keyTakeaways: [
      'If + V2 -> If I had two extra days...',
      'Result -> ...I would simplify the onboarding flow',
      'Formal preference -> "If I were in your position..."',
    ],
    sentence: 'If I had more time, I would redesign the whole screen.',
    variants: ["If I had more time, I'd redesign the whole screen", 'If I had more time I would redesign the whole screen'],
    distractors: ['If I would have more time, I redesign the screen.', 'If I have more time, I would redesign the screen.'],
    hint: 'Past simple ("had") after "If", "would" only in the result.',
    cardId: 'b2-if-i-had',
  },
  {
    id: 'step-b2-2',
    stepNumber: 2,
    level: 'B2',
    unitId: 'u10',
    unitNumber: 10,
    unitTitle: 'Hypotheticals & Precision',
    cefrCanDo: 'Connect past decisions to present outcomes using Third & Mixed Conditionals.',
    title: 'Third & Mixed Conditionals',
    subtitle: 'Analyze how past choices shaped today\'s reality',
    achievementName: 'Cause & Impact Pro',
    estimatedMinutes: 6,
    xpReward: 60,
    grammarTipId: 'conditionals_second',
    conceptSummary:
      'Third Conditional (If + had V3, would have V3) reflects on past outcomes. Mixed Conditional (If + had V3, would + base verb) links a past action to a present result.',
    keyTakeaways: [
      'Past -> Past: If we had tested earlier, we would have caught it',
      'Past -> Present: If we had booked earlier, we would have aisle seats now',
      'Keep "had + V3" strictly inside the "If" clause',
    ],
    sentence: 'If we had booked earlier, we would have better seats now.',
    variants: ['If we had booked earlier we would have better seats now', "If we'd booked earlier, we'd have better seats now"],
    distractors: ['If we would have booked earlier, we had better seats.', 'If we booked earlier, we would have had better seats now.'],
    hint: 'Past condition ("had booked") + present result ("would have").',
    cardId: 'airport-aisle-seat',
  },
  {
    id: 'step-b2-3',
    stepNumber: 3,
    level: 'B2',
    unitId: 'u10',
    unitNumber: 10,
    unitTitle: 'Hypotheticals & Precision',
    cefrCanDo: 'Express preferences and regrets smoothly with I wish, If only, and I\'d rather.',
    title: 'Wishes, Preferences & Regrets',
    subtitle: 'Use "I wish" and "I\'d rather" with natural tense shifts',
    achievementName: 'Nuance Speaker',
    estimatedMinutes: 5,
    xpReward: 60,
    grammarTipId: 'conditionals_second',
    conceptSummary:
      'Use "I wish + past simple" for present wishes ("I wish I had more time") and "I wish + had V3" for past regrets. Use "I\'d rather + base verb" for crisp preferences.',
    keyTakeaways: [
      'Present wish -> I wish we had a quieter meeting room',
      'Past regret -> I wish I had double-checked the gate',
      'Preference -> I would rather keep the interface clean',
    ],
    sentence: 'I would rather walk through the core features first.',
    variants: ["I'd rather walk through the core features first", 'I would rather walk through the core features first'],
    distractors: ['I would rather to walk through the core features first.', 'I rather walking through the core features first.'],
    hint: '"would rather" takes base verb directly ("walk through").',
    cardId: 'studio-walk-through',
  },
  {
    id: 'step-b2-4',
    stepNumber: 4,
    level: 'B2',
    unitId: 'u10',
    unitNumber: 10,
    unitTitle: 'Hypotheticals & Precision',
    cefrCanDo: 'Draw logical conclusions about past events using must have / might have.',
    title: 'Past Deduction (must have / might have)',
    subtitle: 'Speculate accurately about what probably happened earlier',
    achievementName: 'Evidence Analyst',
    estimatedMinutes: 5,
    xpReward: 60,
    grammarTipId: 'modals_obligation',
    conceptSummary:
      'To deduce what happened in the past, pair modal + have + V3: "must have been" (almost certain), "might have missed" (possible), "cannot have forgotten" (impossible).',
    keyTakeaways: [
      'High certainty -> They must have approved it already',
      'Possibility -> The update might have fixed the delay',
      'Always include "have + V3" for past deduction',
    ],
    sentence: 'They must have approved the proposal earlier today.',
    variants: ['They must have approved the proposal earlier today'],
    distractors: ['They must approved the proposal earlier today.', 'They must had approved the proposal earlier today.'],
    hint: 'Past deduction always follows "must + have + V3".',
    cardId: 'b2-was-approved',
  },
  {
    id: 'step-b2-5',
    stepNumber: 5,
    level: 'B2',
    unitId: 'u11',
    unitNumber: 11,
    unitTitle: 'Complex Structures',
    cefrCanDo: 'Describe services and delegated tasks using Passive & Causative structures.',
    title: 'Advanced Passive & Causative (have done)',
    subtitle: 'Say "have the contract reviewed" instead of translating literally',
    achievementName: 'Delegation Pro',
    estimatedMinutes: 5,
    xpReward: 60,
    grammarTipId: 'passive_natural',
    conceptSummary:
      'Use "have + object + V3" (causative) when someone else performs a task for you: "We had the proposal reviewed" instead of implying you did it yourself.',
    keyTakeaways: [
      'Causative -> I had my boarding pass printed at the desk',
      'Workplace -> We will have the design audited before release',
      'Passive -> The final proposal was approved yesterday morning',
    ],
    sentence: 'The final proposal was approved yesterday morning.',
    variants: ['The final proposal was approved yesterday morning'],
    distractors: ['The final proposal approved yesterday morning.', 'The final proposal was approve yesterday morning.'],
    hint: 'Use "was approved" (be + V3) for passive results.',
    cardId: 'b2-was-approved',
  },
  {
    id: 'step-b2-6',
    stepNumber: 6,
    level: 'B2',
    unitId: 'u11',
    unitNumber: 11,
    unitTitle: 'Complex Structures',
    cefrCanDo: 'Weave Past Simple, Continuous, and Perfect smoothly in rich narratives.',
    title: 'Narrative Tenses Combined',
    subtitle: 'Tell memorable client or travel stories with effortless flow',
    achievementName: 'Fluent Storyteller',
    estimatedMinutes: 6,
    xpReward: 65,
    grammarTipId: 'past_perfect_sequence',
    conceptSummary:
      'Fluent B2 storytellers layer three tenses together: Past Perfect sets what happened earlier, Past Continuous paints the atmosphere, and Past Simple drives the action.',
    keyTakeaways: [
      'Earlier setup -> We had worked for months on the demo',
      'Atmosphere -> Everyone was preparing for launch',
      'Turning point -> Then the client asked one brilliant question',
    ],
    sentence: 'We had worked on the plan all week before launch.',
    variants: ['We had worked on the plan all week before launch', "We'd worked on the plan all week before launch"],
    distractors: ['We worked on the plan since all week before launch.', 'We have worked on the plan before launch yesterday.'],
    hint: 'Use Past Perfect "had worked" for action completed before another past point.',
    cardId: 'studio-have-worked',
  },
  {
    id: 'step-b2-7',
    stepNumber: 7,
    level: 'B2',
    unitId: 'u11',
    unitNumber: 11,
    unitTitle: 'Complex Structures',
    cefrCanDo: 'Contrast complex points cleanly with despite, in spite of, and whereas.',
    title: 'Concession & Contrast (despite / whereas)',
    subtitle: 'Master noun-phrase vs full-clause contrast connectors',
    achievementName: 'Balanced Thinker',
    estimatedMinutes: 5,
    xpReward: 65,
    grammarTipId: 'nuance_connectors',
    conceptSummary:
      '"Despite" and "in spite of" are followed by a noun or -ing form (never a full clause with subject + verb), while "whereas" contrasts two full clauses cleanly.',
    keyTakeaways: [
      'Despite + noun/-ing -> Despite the tight deadline, we shipped',
      'Although + clause -> Although the deadline was tight, we shipped',
      'Never say "Despite of" -> it is either "Despite" or "In spite of"',
    ],
    sentence: 'Despite the tight deadline, the team delivered early.',
    variants: ['Despite the tight deadline the team delivered early', 'In spite of the tight deadline, the team delivered early'],
    distractors: ['Despite of the tight deadline, the team delivered early.', 'Despite the deadline was tight, but we delivered.'],
    hint: 'Use "Despite" directly before the noun phrase (no "of").',
    cardId: 'studio-deadline',
  },
  {
    id: 'step-b2-8',
    stepNumber: 8,
    level: 'B2',
    unitId: 'u12',
    unitNumber: 12,
    unitTitle: 'Professional Command',
    cefrCanDo: 'Commit to future milestones with Future Perfect (will have + V3).',
    title: 'Future Perfect & Deadlines',
    subtitle: 'State clearly what will be completed by a future checkpoint',
    achievementName: 'Milestone Leader',
    estimatedMinutes: 5,
    xpReward: 65,
    grammarTipId: 'future_going_to',
    conceptSummary:
      'Use "will have + V3" with "by Friday / by next month" to state confidently that a deliverable will already be complete before that point in time.',
    keyTakeaways: [
      'By Friday, we will have resolved every major bug',
      'Future Continuous -> At 3 PM, I will be presenting the deck',
      'Pair "by + deadline" with "will have + V3"',
    ],
    sentence: 'By Friday, we will have resolved the remaining issues.',
    variants: ['By Friday we will have resolved the remaining issues', "By Friday, we'll have resolved the remaining issues"],
    distractors: ['By Friday, we will resolved the remaining issues.', 'By Friday, we have resolved the remaining issues tomorrow.'],
    hint: 'Future milestone uses "will have + V3" ("will have resolved").',
    cardId: 'b2-has-been-resolved',
  },
  {
    id: 'step-b2-9',
    stepNumber: 9,
    level: 'B2',
    unitId: 'u12',
    unitNumber: 12,
    unitTitle: 'Professional Command',
    cefrCanDo: 'Present persuasive recommendations politely using would recommend -ing.',
    title: 'Persuasive Recommendations',
    subtitle: 'Propose winning strategies clearly in meetings and reviews',
    achievementName: 'Persuasive Voice',
    estimatedMinutes: 5,
    xpReward: 65,
    grammarTipId: 'modal_should',
    conceptSummary:
      'Use "I would recommend + verb-ing" or "I would suggest + that we + base verb" to sound authoritative yet collaborative in professional English.',
    keyTakeaways: [
      'I would recommend starting with the core user flow',
      'Avoid "recommend to start" -> use "recommend starting"',
      'Back up every recommendation with one clear reason',
    ],
    sentence: 'I would recommend starting with the simplest workflow.',
    variants: ["I'd recommend starting with the simplest workflow", 'I would recommend starting with the simplest workflow'],
    distractors: ['I would recommend to start with the simplest workflow.', 'I recommending start with the simplest workflow.'],
    hint: '"recommend" is followed by verb-ing ("starting").',
    cardId: 'b2-would-recommend',
  },
  {
    id: 'step-b2-10',
    stepNumber: 10,
    level: 'B2',
    unitId: 'u12',
    unitNumber: 12,
    unitTitle: 'Professional Command',
    cefrCanDo: 'Handle tough Q&A pushback calmly and pass the B2 Vantage Gate.',
    title: 'Handling Pushback & B2 Vantage Gate',
    subtitle: 'Bridge hard questions into clear, confident answers out loud',
    achievementName: 'B2 Vantage Graduate',
    estimatedMinutes: 6,
    xpReward: 75,
    grammarTipId: 'soft_disagreement',
    conceptSummary:
      'Under pressure in Q&A, pause calmly, validate the question ("That is a fair concern"), address the core risk directly, and offer a concrete next step.',
    keyTakeaways: [
      'Validate -> That is a fair concern, and here is how we handle it',
      'Pivot cleanly -> Let us figure out the lowest-risk path',
      'Maintain steady pace instead of rushing when challenged',
    ],
    sentence: 'That is a fair point, so let us figure out the safest option.',
    variants: ["That's a fair point, so let's figure out the safest option", 'That is a fair point so let us figure out the safest option'],
    distractors: ['That fair point, so we figuring safest option.', 'No, that is wrong point, figure out option.'],
    hint: 'Validate warmly ("That is a fair point") then propose collaboration.',
    cardId: 'cinema-figure-out',
  },

  // =========================================================================
  // C1 EFFECTIVE PROFICIENCY — 8 STEPS ACROSS 2 UNITS (Cambridge C1 Advanced)
  // =========================================================================
  {
    id: 'step-c1-1',
    stepNumber: 1,
    level: 'C1',
    unitId: 'u13',
    unitNumber: 13,
    unitTitle: 'Executive Rhetoric & Syntax',
    cefrCanDo: 'Weigh competing realities cleanly using Although, Even though, and Whereas.',
    title: 'Executive Contrast Mastery',
    subtitle: 'Frame constraints and commitments in one poised sentence',
    achievementName: 'Executive Voice',
    estimatedMinutes: 5,
    xpReward: 70,
    grammarTipId: 'nuance_connectors',
    conceptSummary:
      'Lead with the constraint ("Although the timeline is tight,") and land cleanly on the commitment (", we will deliver on Friday.") without ever inserting a redundant "but".',
    keyTakeaways: [
      'Although + clause, main clause (ZERO "but")',
      'Whereas -> contrasts two balanced facts cleanly',
      'Deliver the second clause with calm downward intonation',
    ],
    sentence: 'Although the timeline is tight, we will deliver on Friday.',
    variants: ['Although the timeline is tight we will deliver on Friday'],
    distractors: ['Although the timeline is tight, but we will deliver on Friday.', 'Although tight timeline, we delivering Friday.'],
    hint: 'Never add "but" after starting with "Although".',
    cardId: 'c1-although-tight',
  },
  {
    id: 'step-c1-2',
    stepNumber: 2,
    level: 'C1',
    unitId: 'u13',
    unitNumber: 13,
    unitTitle: 'Executive Rhetoric & Syntax',
    cefrCanDo: 'Deliver memorable emphasis using C1 Negative Inversion (Not only did...).',
    title: 'Stylistic Negative Inversion',
    subtitle: 'Elevate speeches and memos with "Not only did..." and "Rarely have..."',
    achievementName: 'Rhetoric Master',
    estimatedMinutes: 6,
    xpReward: 75,
    grammarTipId: 'negative_inversion',
    conceptSummary:
      'Fronting a negative or restrictive adverbial (Not only, Seldom, Never, Hardly) triggers auxiliary-subject inversion, giving formal speaking unmistakable C1 authority.',
    keyTakeaways: [
      'Not only did the team deliver early, but quality also rose',
      'Rarely have we seen such strong adoption',
      'Always invert auxiliary + subject after the opening adverbial',
    ],
    sentence: 'Not only did we hit the deadline, but we exceeded quality.',
    variants: ['Not only did we hit the deadline but we exceeded quality', 'Not only did we hit the deadline, we also exceeded quality'],
    distractors: ['Not only we hit the deadline, but we exceeded quality.', 'Not only did we hit deadline, but exceeded.'],
    hint: 'Invert "did we" right after "Not only".',
    cardId: 'studio-deadline',
  },
  {
    id: 'step-c1-3',
    stepNumber: 3,
    level: 'C1',
    unitId: 'u13',
    unitNumber: 13,
    unitTitle: 'Executive Rhetoric & Syntax',
    cefrCanDo: 'Spotlight key takeaways using What-cleft and It-cleft structures.',
    title: 'Emphatic Cleft Sentences',
    subtitle: 'Direct your listener\'s attention with "What matters most is..."',
    achievementName: 'Spotlight Speaker',
    estimatedMinutes: 5,
    xpReward: 75,
    grammarTipId: 'cleft_emphasis',
    conceptSummary:
      'Cleft sentences split one clause into two so your audience hears the priority instantly: "What matters most is clarity" or "It was the design that won them over."',
    keyTakeaways: [
      'What matters most is keeping everyone aligned',
      'It was clear communication that solved the bottleneck',
      'Never add extra "it" after "What matters most..."',
    ],
    sentence: 'What matters most is getting everyone on the same page.',
    variants: ['What matters most is getting everyone on the same page'],
    distractors: ['What matters most it is getting everyone on same page.', 'What matter most is get everyone on same page.'],
    hint: 'Go straight from "What matters most" to "is".',
    cardId: 'c1-on-the-same-page',
  },
  {
    id: 'step-c1-4',
    stepNumber: 4,
    level: 'C1',
    unitId: 'u13',
    unitNumber: 13,
    unitTitle: 'Executive Rhetoric & Syntax',
    cefrCanDo: 'Phrase formal proposals and urgent recommendations with the Subjunctive.',
    title: 'Formal Subjunctive & Proposals',
    subtitle: 'Master "It is vital that he be informed" and "suggest that we..."',
    achievementName: 'Boardroom Precision',
    estimatedMinutes: 6,
    xpReward: 75,
    grammarTipId: 'cleft_emphasis',
    conceptSummary:
      'In formal English proposals after verbs/adjectives of urgency (vital, essential, recommend, insist), use the bare base verb (be, review, approve) regardless of subject.',
    keyTakeaways: [
      'It is essential that every detail be verified before launch',
      'We recommend that the proposal be approved today',
      'Subjunctive uses base form ("be", "review") with zero -s',
    ],
    sentence: 'It is essential that the final proposal be reviewed today.',
    variants: ['It is essential that the final proposal be reviewed today'],
    distractors: ['It is essential that the final proposal is reviewing today.', 'It essential that proposal be review today.'],
    hint: 'Formal subjunctive uses base "be reviewed" after "essential that".',
    cardId: 'b2-was-approved',
  },
  {
    id: 'step-c1-5',
    stepNumber: 5,
    level: 'C1',
    unitId: 'u14',
    unitNumber: 14,
    unitTitle: 'Near-Native Fluency',
    cefrCanDo: 'Compress wordy clauses into crisp Participle Clauses.',
    title: 'Participle Clauses for Concise Flow',
    subtitle: 'Replace clunky sentences with "Having reviewed the data..."',
    achievementName: 'Concise Stylist',
    estimatedMinutes: 6,
    xpReward: 75,
    grammarTipId: 'nuance_connectors',
    conceptSummary:
      'Participle clauses ("Having reviewed...", "Built for speed...") pack context into half the words while sounding effortlessly polished in both writing and speaking.',
    keyTakeaways: [
      'Having reviewed the numbers, we cut to the chase',
      'Make sure the subject right after the comma matches the actor',
      'Ideal for executive summaries and storytelling openings',
    ],
    sentence: 'Having reviewed the numbers, let us cut to the chase.',
    variants: ["Having reviewed the numbers, let's cut to the chase", 'Having reviewed the numbers let us cut to the chase'],
    distractors: ['Have reviewed the numbers, let us cut to the chase.', 'Having review the numbers, cutting to the chase.'],
    hint: 'Open with "Having + V3" ("Having reviewed").',
    cardId: 'c1-cut-to-the-chase',
  },
  {
    id: 'step-c1-6',
    stepNumber: 6,
    level: 'C1',
    unitId: 'u14',
    unitNumber: 14,
    unitTitle: 'Near-Native Fluency',
    cefrCanDo: 'Avoid robotic repetition using natural C1 Ellipsis & Substitution.',
    title: 'Ellipsis & Substitution (do so / if not)',
    subtitle: 'Trim repeated words so your English breathes naturally',
    achievementName: 'Effortless Flow',
    estimatedMinutes: 5,
    xpReward: 75,
    grammarTipId: 'idiomatic_fluency',
    conceptSummary:
      'Native C1 speakers avoid repeating long verb phrases by substituting "do so", "if so", "if not", or dropping understood words ("Ready when you are").',
    keyTakeaways: [
      'We planned to ship Friday and managed to do so',
      'If not, we will follow up first thing Monday',
      'Eliminates heavy repetition in fast live speech',
    ],
    sentence: 'We aimed to ship early, and we managed to do so.',
    variants: ['We aimed to ship early and we managed to do so'],
    distractors: ['We aimed to ship early, and we managed to do it so.', 'We aimed ship early and managed do so.'],
    hint: 'Use crisp "managed to do so" without extra "it".',
    cardId: 'studio-follow-up',
  },
  {
    id: 'step-c1-7',
    stepNumber: 7,
    level: 'C1',
    unitId: 'u14',
    unitNumber: 14,
    unitTitle: 'Near-Native Fluency',
    cefrCanDo: 'Guide high-level conversations using pragmatic idioms cleanly.',
    title: 'Executive Idioms & Pragmatic Tone',
    subtitle: 'Anchor alignment with "on the same page" and "cut to the chase"',
    achievementName: 'Idiom Master',
    estimatedMinutes: 5,
    xpReward: 80,
    grammarTipId: 'idiomatic_fluency',
    conceptSummary:
      'High-fluency C1 speakers deploy crisp everyday idioms naturally as single rhythmic units—never forced slang—to keep meetings decisive and human.',
    keyTakeaways: [
      'on the same page -> shared understanding before action',
      'cut to the chase -> move directly to the core point',
      'Speak the full idiom smoothly as one connected phrase',
    ],
    sentence: 'Let us make sure everyone is on the same page before launch.',
    variants: ["Let's make sure everyone is on the same page before launch", 'Let us make sure everyone is on the same page before launch'],
    distractors: ['Let us make sure everyone on same page before launch.', 'Let us making sure everyone is in same page.'],
    hint: 'Keep "is on the same page" intact.',
    cardId: 'c1-on-the-same-page',
  },
  {
    id: 'step-c1-8',
    stepNumber: 8,
    level: 'C1',
    unitId: 'u14',
    unitNumber: 14,
    unitTitle: 'Near-Native Fluency',
    cefrCanDo: 'Weigh trade-offs spontaneously and pass the C1 Mastery Capstone.',
    title: 'Strategic Framing & C1 Mastery Capstone',
    subtitle: 'Weigh trade-offs calmly and speak with full near-native command',
    achievementName: 'C1 Mastery Graduate',
    estimatedMinutes: 6,
    xpReward: 100,
    grammarTipId: 'idiomatic_fluency',
    conceptSummary:
      'True C1 mastery means thinking directly in English—synthesizing evidence, weighing trade-offs with calm cadence, and speaking with zero hesitation.',
    keyTakeaways: [
      'Before we decide, let us weigh the pros and cons together',
      'Pair calm pacing with intentional pauses at natural clause breaks',
      '50/50 CEFR milestones complete across A1 -> C1',
    ],
    sentence: 'Before we decide, let us weigh the pros and cons together.',
    variants: ["Before we decide, let's weigh the pros and cons together", 'Before we decide let us weigh the pros and cons together'],
    distractors: ['Before we decide, let us count goods and bads together.', 'Before deciding, weighing pros and cons together.'],
    hint: 'Use the exact idiom "weigh the pros and cons together".',
    cardId: 'c1-pros-and-cons',
  },
];

// Assemble all 76 sequential stepping stones across 6 Phases (Pre-A1 -> C1),
// placing Unit Bosses right at the end of their respective Units!
function assembleFullCourse(): MasteryStep[] {
  const phase1 = PHASE_1_FOUNDATION_SPECS.map(buildFoundationStep);
  const coreSteps = RAW_SPECS.map(buildStep);
  const bosses = PHASE_BOSS_EXPANSIONS.map(buildFoundationStep);

  const combined = [...phase1];
  const bossByUnit = new Map<string, MasteryStep[]>();
  for (const b of bosses) {
    const arr = bossByUnit.get(b.unitId) ?? [];
    arr.push(b);
    bossByUnit.set(b.unitId, arr);
  }

  for (let i = 0; i < coreSteps.length; i++) {
    const cur = coreSteps[i];
    combined.push(cur);
    const next = coreSteps[i + 1];
    if (!next || next.unitId !== cur.unitId) {
      const unitBosses = bossByUnit.get(cur.unitId);
      if (unitBosses) {
        combined.push(...unitBosses);
        bossByUnit.delete(cur.unitId);
      }
    }
  }

  // Re-index stepNumber cleanly 1..N within each Phase
  const phaseCounters = new Map<number, number>();
  return combined.map((st) => {
    const nextNum = (phaseCounters.get(st.phaseNumber) ?? 0) + 1;
    phaseCounters.set(st.phaseNumber, nextNum);
    return { ...st, stepNumber: nextNum };
  });
}

export const MASTERY_STEPS: MasteryStep[] = assembleFullCourse();

export function getStepsForPhase(phaseNumber: number): MasteryStep[] {
  return MASTERY_STEPS.filter((s) => s.phaseNumber === phaseNumber);
}

export function getUnitsForPhase(phaseNumber: number): MasteryUnitGroup[] {
  const steps = getStepsForPhase(phaseNumber);
  const map = new Map<string, MasteryUnitGroup>();
  for (const step of steps) {
    const existing = map.get(step.unitId);
    if (existing) {
      existing.steps.push(step);
    } else {
      map.set(step.unitId, {
        unitId: step.unitId,
        unitNumber: step.unitNumber,
        unitTitle: step.unitTitle,
        unitTitleId: step.unitTitleId,
        phaseNumber: step.phaseNumber,
        level: step.level,
        steps: [step],
      });
    }
  }
  return Array.from(map.values());
}

const LEVEL_DEFAULT_UNLOCKED_PHASE: Record<CefrLevel, number> = {
  A1: 1,
  A2: 3,
  B1: 4,
  B2: 5,
  C1: 6,
};

export function isPhaseUnlocked(
  phaseNumber: number,
  lessonProgress: Record<string, LessonProgress>,
  userLevel: CefrLevel = 'A1'
): boolean {
  if (phaseNumber <= 1) return true;
  if (phaseNumber <= LEVEL_DEFAULT_UNLOCKED_PHASE[userLevel]) return true;
  if (lessonProgress[`phase-unlock-${phaseNumber}`]?.status === 'completed') return true;
  const prevSteps = getStepsForPhase(phaseNumber - 1);
  if (prevSteps.length === 0) return false;
  const lastPrev = prevSteps[prevSteps.length - 1];
  return lessonProgress[lastPrev.id]?.status === 'completed';
}

export function isStepUnlocked(
  step: MasteryStep,
  lessonProgress: Record<string, LessonProgress>,
  userLevel: CefrLevel = 'A1'
): boolean {
  if (lessonProgress[step.id]?.status === 'completed') return true;
  if (!isPhaseUnlocked(step.phaseNumber, lessonProgress, userLevel)) return false;
  const phaseSteps = getStepsForPhase(step.phaseNumber);
  const idx = phaseSteps.findIndex((s) => s.id === step.id);
  if (idx <= 0) return true;
  return lessonProgress[phaseSteps[idx - 1].id]?.status === 'completed';
}

export function getStepsForLevel(level: CefrLevel): MasteryStep[] {
  return MASTERY_STEPS.filter((s) => s.level === level);
}

export function getUnitsForLevel(level: CefrLevel): MasteryUnitGroup[] {
  const steps = getStepsForLevel(level);
  const map = new Map<string, MasteryUnitGroup>();
  for (const step of steps) {
    const existing = map.get(step.unitId);
    if (existing) {
      existing.steps.push(step);
    } else {
      map.set(step.unitId, {
        unitId: step.unitId,
        unitNumber: step.unitNumber,
        unitTitle: step.unitTitle,
        unitTitleId: step.unitTitleId,
        phaseNumber: step.phaseNumber,
        level: step.level,
        steps: [step],
      });
    }
  }
  return Array.from(map.values());
}

export function findMasteryStepById(stepId: string): MasteryStep | null {
  return MASTERY_STEPS.find((s) => s.id === stepId) ?? null;
}

export function getStepSpeakSentence(step: MasteryStep): string {
  const speakable = [...step.practiceItems]
    .reverse()
    .find((p) => p.mode !== 'match_pairs');
  return speakable?.spokenText ?? step.practiceItems[0]?.spokenText ?? step.title;
}
