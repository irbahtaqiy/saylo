import type { CefrLevel, ExerciseType } from '../types/saylo';

export interface StepPracticeItem {
  id: string;
  mode: ExerciseType;
  prompt: string;
  spokenText: string;
  expectedAnswer: string;
  acceptedVariants: string[];
  wordBank?: string[];
  options?: string[];
  hint: string;
  cardIds: string[];
}

export interface MasteryStep {
  id: string;
  stepNumber: number;
  level: CefrLevel;
  title: string;
  subtitle: string;
  achievementName: string;
  estimatedMinutes: number;
  xpReward: number;
  grammarTipId: string;
  conceptSummary: string;
  keyTakeaways: string[];
  practiceItems: StepPracticeItem[];
}

export interface LevelTrackGoal {
  level: CefrLevel;
  label: string;
  goalTitle: string;
  goalDescription: string;
}

export const LEVEL_TRACK_GOALS: Record<CefrLevel, LevelTrackGoal> = {
  A1: {
    level: 'A1',
    label: 'Foundation (A1)',
    goalTitle: 'Build Clean English Sentences from Zero',
    goalDescription:
      'Master core words, articles (a/an/the), linking verbs (am/is/are), polite requests, past tense, and future plans step by step.',
  },
  A2: {
    level: 'A2',
    label: 'Builder (A2)',
    goalTitle: 'Speak Smoothly in Travel & Daily Life',
    goalDescription:
      'Master exact location prepositions (at/on/in), mandatory subject "It", polite indirect questions, and natural comparisons.',
  },
  B1: {
    level: 'B1',
    label: 'Conversational (B1)',
    goalTitle: 'Sound Natural at Work & With Friends',
    goalDescription:
      'Master Present Perfect (for/since), diplomatic workplace speech, clean relative clauses, phrasal verbs, and warm advice.',
  },
  B2: {
    level: 'B2',
    label: 'Fluent Pro (B2)',
    goalTitle: 'Express Complex Ideas & Lead Meetings',
    goalDescription:
      'Master hypothetical second conditionals, professional passive updates, and persuasive recommendations out loud.',
  },
  C1: {
    level: 'C1',
    label: 'Near-Native (C1)',
    goalTitle: 'Speak with Executive Nuance & Idioms',
    goalDescription:
      'Master contrast connectors (although/whereas), natural leadership idioms, and confident strategic speaking.',
  },
};

export const MASTERY_STEPS: MasteryStep[] = [
  // A1 Beginner Path (5 Sequential Milestones)
  {
    id: 'step-a1-1',
    stepNumber: 1,
    level: 'A1',
    title: 'Core Words & Articles (a / an / the)',
    subtitle: 'Understand basic nouns and when to put a, an, or the before them',
    achievementName: 'Word Foundation',
    estimatedMinutes: 3,
    xpReward: 30,
    grammarTipId: 'articles_a_an_the',
    conceptSummary:
      'In English, single countable nouns rarely stand alone. Use "a" before consonant sounds (a latte), "an" before vowel sounds (an iced coffee), and "the" when both speakers know the exact item.',
    keyTakeaways: [
      'a + consonant sound -> a table, a ticket',
      'an + vowel sound (a, e, i, o, u) -> an oat latte, an iced coffee',
      'the -> one specific thing both people see (the check, the window)',
    ],
    practiceItems: [
      {
        id: 'a1-1-p1',
        mode: 'listen_choose',
        prompt: 'Listen and choose the sentence with the right article:',
        spokenText: 'One oat latte to go, please.',
        expectedAnswer: 'One oat latte to go, please.',
        acceptedVariants: ['One oat latte to go please'],
        options: [
          'One oat latte to go, please.',
          'An coffee hot to go, please.',
          'A iced latte to go, please.',
        ],
        hint: 'Listen for "One oat latte to go, please."',
        cardIds: ['cafe-to-go'],
      },
      {
        id: 'a1-1-p2',
        mode: 'word_bank',
        prompt: 'Build the polite sentence using "the" for a specific item:',
        spokenText: 'Excuse me, could we get the check?',
        expectedAnswer: 'Excuse me, could we get the check?',
        acceptedVariants: ['Excuse me could we get the check', 'Could we get the check'],
        wordBank: ['Excuse', 'me', 'could', 'we', 'get', 'the', 'check', 'a'],
        hint: 'Both you and the waiter know which bill -> "the check".',
        cardIds: ['cafe-check-please'],
      },
      {
        id: 'a1-1-p3',
        mode: 'type_translate',
        prompt: 'Type cleanly in English: "Could I have an iced coffee, please?" (extra polite words welcome)',
        spokenText: 'Could I have an iced coffee, please?',
        expectedAnswer: 'Could I have an iced coffee, please?',
        acceptedVariants: ['Could I have an iced coffee please', 'Can I have an iced coffee please'],
        hint: '"iced" starts with a vowel sound, so use "an iced coffee".',
        cardIds: ['cafe-could-i-have'],
      },
    ],
  },
  {
    id: 'step-a1-2',
    stepNumber: 2,
    level: 'A1',
    title: 'Sentence Glue: am / is / are',
    subtitle: 'Connect subjects and adjectives properly without skipping the verb',
    achievementName: 'Sentence Builder',
    estimatedMinutes: 3,
    xpReward: 30,
    grammarTipId: 'copula_be',
    conceptSummary:
      'Every English sentence needs a verb. When describing a thing or person with an adjective (hot, free, ready), place "am" (I), "is" (he/she/it/singular), or "are" (you/we/they) in the middle.',
    keyTakeaways: [
      'I am ready -> never "I ready"',
      'The coffee is hot -> never "The coffee hot"',
      'Questions flip it to the front -> "Is the table free?"',
    ],
    practiceItems: [
      {
        id: 'a1-2-p1',
        mode: 'word_bank',
        prompt: 'Ask if the seat next to the window is available:',
        spokenText: 'Is the table by the window free?',
        expectedAnswer: 'Is the table by the window free?',
        acceptedVariants: ['Is the table by the window free'],
        wordBank: ['Is', 'the', 'table', 'by', 'the', 'window', 'free', 'are'],
        hint: '"The table" is singular -> start the question with "Is".',
        cardIds: ['cafe-seat-window'],
      },
      {
        id: 'a1-2-p2',
        mode: 'type_translate',
        prompt: 'Write the full English sentence: "The coffee is hot today."',
        spokenText: 'The coffee is hot today.',
        expectedAnswer: 'The coffee is hot today.',
        acceptedVariants: ['The coffee is hot today', 'Coffee is hot today'],
        hint: 'Place "is" right between "The coffee" and "hot".',
        cardIds: ['cafe-warm-hot'],
      },
      {
        id: 'a1-2-p3',
        mode: 'shadow_speak',
        prompt: 'Hear the stress on "is", then say it aloud:',
        spokenText: 'Careful, the tea is hot.',
        expectedAnswer: 'Careful, the tea is hot.',
        acceptedVariants: ['Careful the tea is hot'],
        hint: 'Keep a clear short pause after "Careful".',
        cardIds: ['cafe-warm-hot'],
      },
    ],
  },
  {
    id: 'step-a1-3',
    stepNumber: 3,
    level: 'A1',
    title: 'Polite Everyday Requests',
    subtitle: 'Ask naturally with "Could I have..." and "I would like..."',
    achievementName: 'Polite Speaker',
    estimatedMinutes: 3,
    xpReward: 35,
    grammarTipId: 'polite_could',
    conceptSummary:
      'Direct translations like "I want coffee" or "Give me water" sound abrupt in English. Switching to "Could I have..." or "I would like..." instantly makes you sound warm and fluent.',
    keyTakeaways: [
      'Could I have + [item], please? -> polite everywhere',
      'I would like (or I\'d like) + [item] -> calm & friendly',
      'Contractions like "I\'d like" mean the exact same as "I would like"',
    ],
    practiceItems: [
      {
        id: 'a1-3-p1',
        mode: 'word_bank',
        prompt: 'Order politely instead of saying "Give me iced coffee":',
        spokenText: 'Could I have an iced coffee, please?',
        expectedAnswer: 'Could I have an iced coffee, please?',
        acceptedVariants: ['Could I have an iced coffee please'],
        wordBank: ['Could', 'I', 'have', 'an', 'iced', 'coffee', 'please', 'want'],
        hint: 'Start with "Could I have".',
        cardIds: ['cafe-could-i-have'],
      },
      {
        id: 'a1-3-p2',
        mode: 'type_translate',
        prompt: 'Type politely: "I would like a latte with oat milk." ("I\'d like" also works)',
        spokenText: 'I would like a latte with oat milk.',
        expectedAnswer: 'I would like a latte with oat milk.',
        acceptedVariants: ["I'd like a latte with oat milk", 'I would like a latte with oat milk'],
        hint: 'Contractions and minor typos are handled automatically.',
        cardIds: ['cafe-oat-milk'],
      },
    ],
  },
  {
    id: 'step-a1-4',
    stepNumber: 4,
    level: 'A1',
    title: 'Daily Schedules & Third-Person "-s"',
    subtitle: 'Add "-s" to present verbs when talking about he, she, or a single thing',
    achievementName: 'Habit Master',
    estimatedMinutes: 3,
    xpReward: 35,
    grammarTipId: 'third_person_s',
    conceptSummary:
      'For I / you / we / they, the verb stays simple ("I leave at nine"). For he / she / it or one singular noun (the bus, the train), add "-s" ("The bus leaves at nine").',
    keyTakeaways: [
      'I leave / You leave / They leave -> no -s',
      'He leaves / She leaves / The bus leaves -> add -s',
      'Listen closely to the crisp /z/ sound at the end of "leaves"',
    ],
    practiceItems: [
      {
        id: 'a1-4-p1',
        mode: 'type_translate',
        prompt: 'Complete and type the schedule: "The next bus [leave -> ?] at nine."',
        spokenText: 'The next bus leaves at nine.',
        expectedAnswer: 'The next bus leaves at nine.',
        acceptedVariants: ['The next bus leaves at 9', 'The bus leaves at nine'],
        hint: '"The next bus" is singular, so "leave" becomes "leaves".',
        cardIds: ['plaza-leaves-at'],
      },
      {
        id: 'a1-4-p2',
        mode: 'shadow_speak',
        prompt: 'Pronounce the crisp ending of "leaves" aloud:',
        spokenText: 'The next bus leaves at nine.',
        expectedAnswer: 'The next bus leaves at nine.',
        acceptedVariants: ['The next bus leaves at 9'],
        hint: 'Notice how "leaves at" links smoothly together.',
        cardIds: ['plaza-leaves-at'],
      },
    ],
  },
  {
    id: 'step-a1-5',
    stepNumber: 5,
    level: 'A1',
    title: 'Past Tense: Talking About Yesterday',
    subtitle: 'Change irregular verbs cleanly (go -> went, buy -> bought)',
    achievementName: 'Time Traveler',
    estimatedMinutes: 4,
    xpReward: 40,
    grammarTipId: 'past_simple_irregular',
    conceptSummary:
      'In English, adding "yesterday" is not enough. The verb itself changes form to show the past. Memorize high-frequency irregular shifts like go -> went and buy -> bought.',
    keyTakeaways: [
      'go -> went ("Yesterday I went to the night market.")',
      'buy -> bought ("She bought fresh fruit.")',
      'One past form works for every subject: I went, she went, they went',
    ],
    practiceItems: [
      {
        id: 'a1-5-p1',
        mode: 'word_bank',
        prompt: 'Share where you went yesterday:',
        spokenText: 'Yesterday I went to the night market.',
        expectedAnswer: 'Yesterday I went to the night market.',
        acceptedVariants: ['Yesterday I went to the night market', 'I went to the night market yesterday'],
        wordBank: ['Yesterday', 'I', 'went', 'to', 'the', 'night', 'market', 'go'],
        hint: 'Choose "went", not "go".',
        cardIds: ['plaza-went-yesterday'],
      },
      {
        id: 'a1-5-p2',
        mode: 'type_translate',
        prompt: 'Type in the past tense: "She [buy -> ?] fresh fruit near the station."',
        spokenText: 'She bought fresh fruit near the station.',
        expectedAnswer: 'She bought fresh fruit near the station.',
        acceptedVariants: ['She bought fresh fruit near the station'],
        hint: 'Past tense of "buy" is "bought".',
        cardIds: ['plaza-bought'],
      },
    ],
  },

  // A2 Elementary Path (3 Sequential Milestones)
  {
    id: 'step-a2-1',
    stepNumber: 1,
    level: 'A2',
    title: 'Location Prepositions: at / on / in',
    subtitle: 'Pinpoint corners, streets, and cities accurately',
    achievementName: 'City Navigator',
    estimatedMinutes: 3,
    xpReward: 35,
    grammarTipId: 'directions_prepositions',
    conceptSummary:
      'English splits location into three levels of zoom: "at" for an exact spot (at the corner), "on" for streets and surfaces (on the left), and "in" for enclosed areas or cities (in Jakarta).',
    keyTakeaways: [
      'at -> exact point (at the corner, at gate twelve)',
      'on -> street or side (on your right, on Main Street)',
      'across from -> directly on the opposite side',
    ],
    practiceItems: [
      {
        id: 'a2-1-p1',
        mode: 'word_bank',
        prompt: 'Give clear directions to an exact corner:',
        spokenText: 'Turn left at the corner.',
        expectedAnswer: 'Turn left at the corner.',
        acceptedVariants: ['Turn left at the corner'],
        wordBank: ['Turn', 'left', 'at', 'the', 'corner', 'in'],
        hint: 'Use "at" for a specific point.',
        cardIds: ['plaza-turn-left'],
      },
      {
        id: 'a2-1-p2',
        mode: 'type_translate',
        prompt: 'Type cleanly: "The library is across from the park."',
        spokenText: 'The library is across from the park.',
        expectedAnswer: 'The library is across from the park.',
        acceptedVariants: ['The library is across from the park'],
        hint: 'Remember both "is" and "across from".',
        cardIds: ['plaza-across-from'],
      },
    ],
  },
  {
    id: 'step-a2-2',
    stepNumber: 2,
    level: 'A2',
    title: 'Mandatory Subject "It"',
    subtitle: 'Talk about schedules, weather, and flight status cleanly',
    achievementName: 'Clear Reporter',
    estimatedMinutes: 3,
    xpReward: 35,
    grammarTipId: 'dummy_subject_it',
    conceptSummary:
      'Even when no person is acting (weather, clock time, flight delays), English still requires a subject before the verb. Always start with "It is..." or "It\'s...".',
    keyTakeaways: [
      'It is delayed by twenty minutes -> never "Is delayed"',
      'It is raining -> never "Is raining"',
      'Contraction "It\'s" is natural in spoken English',
    ],
    practiceItems: [
      {
        id: 'a2-2-p1',
        mode: 'type_translate',
        prompt: 'Report the flight status: "It is delayed by twenty minutes."',
        spokenText: 'It is delayed by twenty minutes.',
        expectedAnswer: 'It is delayed by twenty minutes.',
        acceptedVariants: ["It's delayed by twenty minutes", 'It is delayed by 20 minutes'],
        hint: 'Start with "It is" or "It\'s".',
        cardIds: ['airport-delayed'],
      },
    ],
  },
  {
    id: 'step-a2-3',
    stepNumber: 3,
    level: 'A2',
    title: 'Polite Indirect Questions',
    subtitle: 'Keep normal word order after "Could you tell me..."',
    achievementName: 'Smooth Traveler',
    estimatedMinutes: 3,
    xpReward: 40,
    grammarTipId: 'indirect_questions',
    conceptSummary:
      'Direct question: "Where is the gate?" Polite indirect question: "Could you tell me where the gate is?" Notice how the verb moves back to normal statement order at the end.',
    keyTakeaways: [
      'Direct -> Where IS the gate?',
      'Polite indirect -> Could you tell me where the gate IS?',
      'Works for "Do you know where..." and "Can you tell me what..."',
    ],
    practiceItems: [
      {
        id: 'a2-3-p1',
        mode: 'word_bank',
        prompt: 'Ask an airport agent politely where the gate is:',
        spokenText: 'Could you tell me where the gate is?',
        expectedAnswer: 'Could you tell me where the gate is?',
        acceptedVariants: ['Could you tell me where the gate is'],
        wordBank: ['Could', 'you', 'tell', 'me', 'where', 'the', 'gate', 'is'],
        hint: 'End with "the gate is", not "is the gate".',
        cardIds: ['airport-where-gate-is'],
      },
      {
        id: 'a2-3-p2',
        mode: 'shadow_speak',
        prompt: 'Practice asking with smooth rising politeness:',
        spokenText: 'Could you tell me where the gate is?',
        expectedAnswer: 'Could you tell me where the gate is?',
        acceptedVariants: ['Could you tell me where the gate is'],
        hint: 'Link "Could you" smoothly.',
        cardIds: ['airport-where-gate-is'],
      },
    ],
  },

  // B1 Intermediate Path (3 Sequential Milestones)
  {
    id: 'step-b1-1',
    stepNumber: 1,
    level: 'B1',
    title: 'Present Perfect Duration (for / since)',
    subtitle: 'Connect past actions that are still true right now',
    achievementName: 'Timeline Pro',
    estimatedMinutes: 4,
    xpReward: 40,
    grammarTipId: 'present_perfect_for_since',
    conceptSummary:
      'When something started in the past and continues today, use "have/has + past participle". Pair "for" with a length of time (for three years) and "since" with a start point (since last year).',
    keyTakeaways: [
      'I have worked here FOR three years (duration)',
      'She has led the team SINCE last year (starting point)',
      'Never use simple present ("I work here since...")',
    ],
    practiceItems: [
      {
        id: 'b1-1-p1',
        mode: 'word_bank',
        prompt: 'Describe ongoing work experience accurately:',
        spokenText: 'I have worked here for three years.',
        expectedAnswer: 'I have worked here for three years.',
        acceptedVariants: ['I have worked here for three years', "I've worked here for three years"],
        wordBank: ['I', 'have', 'worked', 'here', 'for', 'three', 'years', 'since'],
        hint: '"three years" is a duration -> use "for".',
        cardIds: ['studio-have-worked'],
      },
      {
        id: 'b1-1-p2',
        mode: 'type_translate',
        prompt: 'Type using "since": "She has led the design team since last year."',
        spokenText: 'She has led the design team since last year.',
        expectedAnswer: 'She has led the design team since last year.',
        acceptedVariants: ['She has led the design team since last year'],
        hint: '"last year" is a starting point -> use "since".',
        cardIds: ['studio-since-last-year'],
      },
    ],
  },
  {
    id: 'step-b1-2',
    stepNumber: 2,
    level: 'B1',
    title: 'Diplomatic Meetings & Soft Disagreement',
    subtitle: 'Push back respectfully and close with clear action items',
    achievementName: 'Calm Leader',
    estimatedMinutes: 4,
    xpReward: 40,
    grammarTipId: 'soft_disagreement',
    conceptSummary:
      'In global English meetings, acknowledging your teammate first ("I see your point") before offering an alternative ("though we need more time") builds trust and keeps dialogue productive.',
    keyTakeaways: [
      'Acknowledge first -> "I see your point..."',
      'Bridge gently -> "...though we need more time."',
      'Close with ownership -> "I will follow up with the notes."',
    ],
    practiceItems: [
      {
        id: 'b1-2-p1',
        mode: 'type_translate',
        prompt: 'Type the polite meeting pushback: "I see your point, though we need more time."',
        spokenText: 'I see your point, though we need more time.',
        expectedAnswer: 'I see your point, though we need more time.',
        acceptedVariants: ['I see your point though we need more time', 'I see your point, but we need more time'],
        hint: 'Start with "I see your point".',
        cardIds: ['studio-see-your-point'],
      },
      {
        id: 'b1-2-p2',
        mode: 'type_translate',
        prompt: 'Type your follow-up promise: "I will follow up with the notes this afternoon."',
        spokenText: 'I will follow up with the notes this afternoon.',
        expectedAnswer: 'I will follow up with the notes this afternoon.',
        acceptedVariants: ["I'll follow up with the notes this afternoon"],
        hint: '"I\'ll" is accepted automatically too.',
        cardIds: ['studio-follow-up'],
      },
    ],
  },
  {
    id: 'step-b1-3',
    stepNumber: 3,
    level: 'B1',
    title: 'Clean Relative Clauses & Phrasal Verbs',
    subtitle: 'Drop redundant pronouns and speak casually like a native',
    achievementName: 'Native Flow',
    estimatedMinutes: 4,
    xpReward: 45,
    grammarTipId: 'relative_clause_clean',
    conceptSummary:
      'When "that" already links back to the noun ("The series that I watched"), never repeat "it" afterward. Combine this with two-word phrasal verbs like "figure out" and "hang out".',
    keyTakeaways: [
      'The series that I watched was brilliant -> never "watched it"',
      'figure out -> understand or solve',
      'hang out / catch up -> natural everyday friend speech',
    ],
    practiceItems: [
      {
        id: 'b1-3-p1',
        mode: 'word_bank',
        prompt: 'Build the clean relative clause with no extra pronoun:',
        spokenText: 'The series that I watched last night was brilliant.',
        expectedAnswer: 'The series that I watched last night was brilliant.',
        acceptedVariants: ['The series I watched last night was brilliant'],
        wordBank: ['The', 'series', 'that', 'I', 'watched', 'last', 'night', 'was', 'brilliant', 'it'],
        hint: 'Leave out the decoy tile "it".',
        cardIds: ['cinema-that-i-watched'],
      },
      {
        id: 'b1-3-p2',
        mode: 'type_translate',
        prompt: 'Type naturally: "I could not figure out the ending." ("couldn\'t" works too)',
        spokenText: 'I could not figure out the ending.',
        expectedAnswer: 'I could not figure out the ending.',
        acceptedVariants: ["I couldn't figure out the ending"],
        hint: 'Use the phrasal verb "figure out".',
        cardIds: ['cinema-figure-out'],
      },
    ],
  },
  // Expanded Sequential Milestones across A1, A2, and B1
  {
    id: 'step-a1-6',
    stepNumber: 6,
    level: 'A1',
    title: 'Future Plans ("am / is / are going to")',
    subtitle: 'Talk naturally about upcoming trips, meals, and daily plans',
    achievementName: 'Future Planner',
    estimatedMinutes: 3,
    xpReward: 35,
    grammarTipId: 'future_going_to',
    conceptSummary:
      'To share plans you have already decided, connect "am / is / are" + "going to" + the clean base verb. Never skip the linking verb or add -ed after "going to".',
    keyTakeaways: [
      'I am going to + base verb -> I am going to stay for three nights',
      'Always keep am/is/are -> never "I going to stay"',
      'Base verb stays clean -> "going to pick up", not "going to picked up"',
    ],
    practiceItems: [
      {
        id: 'a1-6-p1',
        mode: 'word_bank',
        prompt: 'Build the future plan sentence cleanly:',
        spokenText: 'I am going to stay for three nights.',
        expectedAnswer: 'I am going to stay for three nights.',
        acceptedVariants: ["I'm going to stay for three nights"],
        wordBank: ['I', 'am', 'going', 'to', 'stay', 'for', 'three', 'nights', 'stayed'],
        hint: 'Use "am going to stay" (leave out "stayed").',
        cardIds: ['hotel-going-to-stay'],
      },
      {
        id: 'a1-6-p2',
        mode: 'type_translate',
        prompt: 'Type your upcoming plan: "I am going to pick up my prescription at noon."',
        spokenText: 'I am going to pick up my prescription at noon.',
        expectedAnswer: 'I am going to pick up my prescription at noon.',
        acceptedVariants: [
          "I'm going to pick up my prescription at noon",
          'I am going to pick up my prescription at noon',
        ],
        hint: 'Remember "am going to pick up".',
        cardIds: ['pharmacy-going-to-pick-up'],
      },
    ],
  },
  {
    id: 'step-a2-4',
    stepNumber: 4,
    level: 'A2',
    title: 'Natural Comparisons (-er / more ... than)',
    subtitle: 'Compare rooms, travel options, and comfort without doubling up',
    achievementName: 'Sharp Comparer',
    estimatedMinutes: 3,
    xpReward: 40,
    grammarTipId: 'comparatives_er_more',
    conceptSummary:
      'Use "-er than" for short adjectives (quieter than, faster than) and "more ... than" for longer adjectives (more comfortable than). Never combine both in one phrase.',
    keyTakeaways: [
      'Short adjective + -er -> The top floor is quieter than the street floor',
      'more + long adjective -> Warm tea makes my throat more comfortable',
      'Never double up -> avoid "more quieter" or "more faster"',
    ],
    practiceItems: [
      {
        id: 'a2-4-p1',
        mode: 'word_bank',
        prompt: 'Compare the two hotel floors cleanly:',
        spokenText: 'The top floor is quieter than the street floor.',
        expectedAnswer: 'The top floor is quieter than the street floor.',
        acceptedVariants: ['Top floor is quieter than the street floor'],
        wordBank: ['The', 'top', 'floor', 'is', 'quieter', 'than', 'the', 'street', 'floor', 'more'],
        hint: 'Leave out the decoy tile "more".',
        cardIds: ['hotel-quieter-room'],
      },
      {
        id: 'a2-4-p2',
        mode: 'type_translate',
        prompt: 'Type the natural comparison: "Warm tea makes my throat more comfortable."',
        spokenText: 'Warm tea makes my throat more comfortable.',
        expectedAnswer: 'Warm tea makes my throat more comfortable.',
        acceptedVariants: ['Warm tea makes my throat more comfortable'],
        hint: '"comfortable" is a long adjective, so put "more" before it.',
        cardIds: ['pharmacy-more-comfortable'],
      },
    ],
  },
  {
    id: 'step-b1-4',
    stepNumber: 4,
    level: 'B1',
    title: 'Warm Advice with "should"',
    subtitle: 'Offer helpful suggestions cleanly without adding "to"',
    achievementName: 'Trusted Advisor',
    estimatedMinutes: 3,
    xpReward: 45,
    grammarTipId: 'modal_should',
    conceptSummary:
      'Modal verbs like "should" connect straight to the base verb with zero "to" in between. Use "You should..." to sound supportive and natural in health, travel, or work chats.',
    keyTakeaways: [
      'should + base verb -> You should rest and drink warm water today',
      'Never add "to" -> avoid "You should to take this tablet"',
      'Clear timing phrases -> You should take this tablet after meals',
    ],
    practiceItems: [
      {
        id: 'b1-4-p1',
        mode: 'word_bank',
        prompt: 'Give warm dosing advice cleanly without "to":',
        spokenText: 'You should take this tablet after meals.',
        expectedAnswer: 'You should take this tablet after meals.',
        acceptedVariants: ['You should take this tablet after meals'],
        wordBank: ['You', 'should', 'take', 'this', 'tablet', 'after', 'meals', 'to'],
        hint: 'Leave out the decoy tile "to".',
        cardIds: ['pharmacy-after-meals'],
      },
      {
        id: 'b1-4-p2',
        mode: 'type_translate',
        prompt: 'Type the friendly advice: "You should rest and drink warm water today."',
        spokenText: 'You should rest and drink warm water today.',
        expectedAnswer: 'You should rest and drink warm water today.',
        acceptedVariants: ['You should rest and drink warm water today'],
        hint: 'Put "should" directly before "rest".',
        cardIds: ['pharmacy-should-rest'],
      },
    ],
  },
  // B2 Fluent Pro Track (3 Sequential Milestones)
  {
    id: 'step-b2-1',
    stepNumber: 1,
    level: 'B2',
    title: 'Hypotheticals ("If + past, would...")',
    subtitle: 'Discuss imagined ideas and bold possibilities fluently',
    achievementName: 'Visionary Thinker',
    estimatedMinutes: 4,
    xpReward: 50,
    grammarTipId: 'conditionals_second',
    conceptSummary:
      'To imagine an alternative present or future, pair "If + past simple" with "would + base verb". Keep "would" strictly in the result clause, never right after "If".',
    keyTakeaways: [
      'If + past simple -> If I had more time, I would launch a podcast',
      'Polite expert advice -> If you asked me, I would recommend starting small',
      'Never double "would" -> avoid "If I would have..."',
    ],
    practiceItems: [
      {
        id: 'b2-1-p1',
        mode: 'word_bank',
        prompt: 'Build the clean second conditional sentence:',
        spokenText: 'If I had more time, I would launch a podcast.',
        expectedAnswer: 'If I had more time, I would launch a podcast.',
        acceptedVariants: ['If I had more time I would launch a podcast'],
        wordBank: ['If', 'I', 'had', 'more', 'time', 'I', 'would', 'launch', 'a', 'podcast'],
        hint: 'Use past simple "had" after "If", then "would launch".',
        cardIds: ['b2-if-i-had'],
      },
      {
        id: 'b2-1-p2',
        mode: 'type_translate',
        prompt: 'Type the fluent recommendation: "If you asked me, I would recommend starting small."',
        spokenText: 'If you asked me, I would recommend starting small.',
        expectedAnswer: 'If you asked me, I would recommend starting small.',
        acceptedVariants: [
          'If you asked me I would recommend starting small',
          "If you asked me, I'd recommend starting small",
        ],
        hint: 'Pair "asked" with "would recommend".',
        cardIds: ['b2-would-recommend'],
      },
    ],
  },
  {
    id: 'step-b2-2',
    stepNumber: 2,
    level: 'B2',
    title: 'Professional Passive Updates',
    subtitle: 'Report approvals and resolved issues with executive clarity',
    achievementName: 'Clear Reporter',
    estimatedMinutes: 4,
    xpReward: 50,
    grammarTipId: 'passive_natural',
    conceptSummary:
      'In work updates, put the outcome first using "was / were / has been + past participle". This keeps reports objective, concise, and immediately clear.',
    keyTakeaways: [
      'Past decision -> The final proposal was approved yesterday morning',
      'Recent fix -> The payment issue has been resolved for all users',
      'Always keep "be" -> never "The proposal approved yesterday"',
    ],
    practiceItems: [
      {
        id: 'b2-2-p1',
        mode: 'word_bank',
        prompt: 'Build the professional status update:',
        spokenText: 'The final proposal was approved yesterday morning.',
        expectedAnswer: 'The final proposal was approved yesterday morning.',
        acceptedVariants: ['The final proposal was approved yesterday morning'],
        wordBank: ['The', 'final', 'proposal', 'was', 'approved', 'yesterday', 'morning'],
        hint: 'Connect "proposal" with "was approved".',
        cardIds: ['b2-was-approved'],
      },
      {
        id: 'b2-2-p2',
        mode: 'type_translate',
        prompt: 'Type the resolved-issue report: "The payment issue has been resolved for all users."',
        spokenText: 'The payment issue has been resolved for all users.',
        expectedAnswer: 'The payment issue has been resolved for all users.',
        acceptedVariants: ['The payment issue has been resolved for all users'],
        hint: 'Use "has been resolved".',
        cardIds: ['b2-has-been-resolved'],
      },
    ],
  },
  {
    id: 'step-b2-3',
    stepNumber: 3,
    level: 'B2',
    title: 'Persuasive Speaking & Recommendations',
    subtitle: 'Combine soft framing with concrete recommendations aloud',
    achievementName: 'Fluent Pro',
    estimatedMinutes: 4,
    xpReward: 55,
    grammarTipId: 'conditionals_second',
    conceptSummary:
      'Fluent B2 speakers soften strong opinions with "I would recommend..." and back them with clear results so teams feel respected and convinced.',
    keyTakeaways: [
      'Soften authority -> I would recommend starting small',
      'Acknowledge + pivot -> I see your point, though we need more time',
      'Report outcome -> The final proposal was approved yesterday morning',
    ],
    practiceItems: [
      {
        id: 'b2-3-p1',
        mode: 'listen_choose',
        prompt: 'Listen and pick the most natural B2 recommendation:',
        spokenText: 'If you asked me, I would recommend starting small.',
        expectedAnswer: 'If you asked me, I would recommend starting small.',
        acceptedVariants: ['If you asked me I would recommend starting small'],
        options: [
          'If you asked me, I would recommend starting small.',
          'If you would ask me, I recommend start small.',
          'You must starting small right now.',
        ],
        hint: 'Listen for "If you asked me, I would recommend..."',
        cardIds: ['b2-would-recommend'],
      },
    ],
  },
  // C1 Near-Native Mastery Track (3 Sequential Milestones)
  {
    id: 'step-c1-1',
    stepNumber: 1,
    level: 'C1',
    title: 'Executive Contrast ("Although...")',
    subtitle: 'Balance constraints and commitments in one sharp sentence',
    achievementName: 'Nuance Master',
    estimatedMinutes: 4,
    xpReward: 60,
    grammarTipId: 'nuance_connectors',
    conceptSummary:
      'Start with "Although" to acknowledge a constraint gracefully, then land your main commitment cleanly after the comma without ever inserting "but".',
    keyTakeaways: [
      'Although + constraint, commitment -> Although the timeline is tight, we will deliver on Friday',
      'Never pair "Although" with "but" in the same sentence',
      'Pause briefly at the comma when speaking aloud for natural emphasis',
    ],
    practiceItems: [
      {
        id: 'c1-1-p1',
        mode: 'word_bank',
        prompt: 'Build the executive contrast sentence without adding "but":',
        spokenText: 'Although the timeline is tight, we will deliver on Friday.',
        expectedAnswer: 'Although the timeline is tight, we will deliver on Friday.',
        acceptedVariants: ['Although the timeline is tight we will deliver on Friday'],
        wordBank: ['Although', 'the', 'timeline', 'is', 'tight', 'we', 'will', 'deliver', 'on', 'Friday', 'but'],
        hint: 'Leave out the decoy tile "but".',
        cardIds: ['c1-although-tight'],
      },
    ],
  },
  {
    id: 'step-c1-2',
    stepNumber: 2,
    level: 'C1',
    title: 'Leadership Idioms in Action',
    subtitle: 'Align teams effortlessly with natural high-fluency expressions',
    achievementName: 'Idiomatic Voice',
    estimatedMinutes: 4,
    xpReward: 60,
    grammarTipId: 'idiomatic_fluency',
    conceptSummary:
      'High-fluency C1 speakers use crisp everyday idioms like "on the same page" and "cut to the chase" to guide discussions naturally without jargon.',
    keyTakeaways: [
      'on the same page -> Let us make sure everyone is on the same page before launch',
      'cut to the chase -> Let us cut to the chase and review the core numbers',
      'Speak idioms smoothly as a single connected rhythm unit',
    ],
    practiceItems: [
      {
        id: 'c1-2-p1',
        mode: 'type_translate',
        prompt: 'Type the natural alignment line: "Let us make sure everyone is on the same page before launch."',
        spokenText: 'Let us make sure everyone is on the same page before launch.',
        expectedAnswer: 'Let us make sure everyone is on the same page before launch.',
        acceptedVariants: [
          "Let's make sure everyone is on the same page before launch",
          'Let us make sure everyone is on the same page before launch',
        ],
        hint: 'Include the idiom "on the same page".',
        cardIds: ['c1-on-the-same-page'],
      },
      {
        id: 'c1-2-p2',
        mode: 'word_bank',
        prompt: 'Build the crisp focus phrase:',
        spokenText: 'Let us cut to the chase and review the core numbers.',
        expectedAnswer: 'Let us cut to the chase and review the core numbers.',
        acceptedVariants: ["Let's cut to the chase and review the core numbers"],
        wordBank: ['Let', 'us', 'cut', 'to', 'the', 'chase', 'and', 'review', 'the', 'core', 'numbers'],
        hint: '"cut to the chase" means jump directly to the main point.',
        cardIds: ['c1-cut-to-the-chase'],
      },
    ],
  },
  {
    id: 'step-c1-3',
    stepNumber: 3,
    level: 'C1',
    title: 'Strategic Decision & Near-Native Flow',
    subtitle: 'Weigh trade-offs calmly and speak with full command',
    achievementName: 'Near-Native Master',
    estimatedMinutes: 5,
    xpReward: 75,
    grammarTipId: 'idiomatic_fluency',
    conceptSummary:
      'True mastery means thinking directly in English, framing trade-offs clearly with "weigh the pros and cons", and delivering your point aloud with calm cadence.',
    keyTakeaways: [
      'weigh the pros and cons -> Before we decide, let us weigh the pros and cons together',
      'Combine calm pacing, clear word stress, and natural pauses at commas',
      'You are ready to converse across daily life, travel, and global leadership',
    ],
    practiceItems: [
      {
        id: 'c1-3-p1',
        mode: 'type_translate',
        prompt: 'Type the C1 decision line: "Before we decide, let us weigh the pros and cons together."',
        spokenText: 'Before we decide, let us weigh the pros and cons together.',
        expectedAnswer: 'Before we decide, let us weigh the pros and cons together.',
        acceptedVariants: [
          "Before we decide, let's weigh the pros and cons together",
          'Before we decide let us weigh the pros and cons together',
        ],
        hint: 'Use "weigh the pros and cons together".',
        cardIds: ['c1-pros-and-cons'],
      },
    ],
  },
];

export function getStepsForLevel(level: CefrLevel): MasteryStep[] {
  return MASTERY_STEPS.filter((s) => s.level === level);
}

export function findMasteryStepById(stepId: string): MasteryStep | null {
  return MASTERY_STEPS.find((s) => s.id === stepId) ?? null;
}

export function getStepSpeakSentence(step: MasteryStep): string {
  const last = step.practiceItems[step.practiceItems.length - 1];
  return last?.spokenText ?? step.practiceItems[0]?.spokenText ?? step.title;
}
