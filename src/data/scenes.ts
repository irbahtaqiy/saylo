import type { CefrLevel, LearningGoal } from '../types/saylo';

export interface DialogueTurn {
  id: string;
  speakerName: string;
  speakerLine: string;
  situationCue: string;
  goalInstruction: string;
  expectedReply: string;
  acceptedVariants: string[];
  wordTiles: string[];
  hint: string;
  grammarTipId: string;
  cardIds: string[];
}

export interface LiveScene {
  id: string;
  shortTab: string;
  title: string;
  partnerRole: string;
  locationLabel: string;
  cefr: CefrLevel;
  estimatedMinutes: number;
  goalTags: LearningGoal[];
  openingPreviewLine: string;
  realWorldOutcome: string;
  xpReward: number;
  turns: DialogueTurn[];
}

export const LIVE_SCENES: LiveScene[] = [
  {
    id: 'cafe',
    shortTab: 'Cafe',
    title: 'Order like a regular',
    partnerRole: 'Maya, Barista',
    locationLabel: 'Corner Coffee Counter',
    cefr: 'A1',
    estimatedMinutes: 2,
    goalTags: ['everyday', 'travel'],
    openingPreviewLine: 'Morning! What can I get started for you today?',
    realWorldOutcome: 'Order drinks politely, customize milk, and ask for the check without freezing.',
    xpReward: 30,
    turns: [
      {
        id: 'cafe-t1',
        speakerName: 'Maya',
        speakerLine: 'Morning! What can I get started for you today?',
        situationCue: 'You want an iced coffee and want to sound polite and natural.',
        goalInstruction: 'Ask politely for an iced coffee.',
        expectedReply: 'Could I have an iced coffee, please?',
        acceptedVariants: [
          'Could I have an iced coffee please',
          'Can I have an iced coffee please',
          'I would like an iced coffee please',
        ],
        wordTiles: ['Could', 'I', 'have', 'an', 'iced', 'coffee', 'please', 'give'],
        hint: 'Start warmly with "Could I have..."',
        grammarTipId: 'polite_could',
        cardIds: ['cafe-could-i-have'],
      },
      {
        id: 'cafe-t2',
        speakerName: 'Maya',
        speakerLine: 'Sure thing! Anything else, or taking it to go?',
        situationCue: 'You also want one oat latte packed to carry out.',
        goalInstruction: 'Order one oat latte to go.',
        expectedReply: 'One oat latte to go, please.',
        acceptedVariants: [
          'One oat latte to go please',
          'An oat latte to go please',
          'I would like one oat latte to go',
        ],
        wordTiles: ['One', 'oat', 'latte', 'to', 'go', 'please', 'stay'],
        hint: 'Use "to go" for takeaway drinks.',
        grammarTipId: 'articles_a_an_the',
        cardIds: ['cafe-to-go', 'cafe-oat-milk'],
      },
      {
        id: 'cafe-t3',
        speakerName: 'Maya',
        speakerLine: 'All set! Careful with the cup, by the way.',
        situationCue: 'You agree and comment that the tea is hot too, then ask for the check.',
        goalInstruction: 'Say "The coffee is hot today." (remember the linking verb).',
        expectedReply: 'The coffee is hot today.',
        acceptedVariants: ['The coffee is hot today', 'Coffee is hot today'],
        wordTiles: ['The', 'coffee', 'is', 'hot', 'today', 'are'],
        hint: 'English always needs "is" before an adjective.',
        grammarTipId: 'copula_be',
        cardIds: ['cafe-warm-hot', 'cafe-check-please'],
      },
    ],
  },
  {
    id: 'plaza',
    shortTab: 'Street',
    title: 'Navigate the city',
    partnerRole: 'Leo, Local Runner',
    locationLabel: 'Main Square Crosswalk',
    cefr: 'A1',
    estimatedMinutes: 2,
    goalTags: ['everyday', 'travel'],
    openingPreviewLine: 'Hey! Looking for the library or the bus stop?',
    realWorldOutcome: 'Confirm directions, talk about bus schedules, and share where you went yesterday.',
    xpReward: 30,
    turns: [
      {
        id: 'plaza-t1',
        speakerName: 'Leo',
        speakerLine: 'Hey! Looking for the library or the bus stop?',
        situationCue: 'Confirm that you know to turn left at the corner.',
        goalInstruction: 'Say "Turn left at the corner."',
        expectedReply: 'Turn left at the corner.',
        acceptedVariants: ['Turn left at the corner', 'I turn left at the corner'],
        wordTiles: ['Turn', 'left', 'at', 'the', 'corner', 'in'],
        hint: 'Exact spots take "at", not "in".',
        grammarTipId: 'directions_prepositions',
        cardIds: ['plaza-turn-left', 'plaza-across-from'],
      },
      {
        id: 'plaza-t2',
        speakerName: 'Leo',
        speakerLine: 'Exactly, right across from the park. Do you know when the next bus comes?',
        situationCue: 'Tell Leo the scheduled departure time.',
        goalInstruction: 'Say "The next bus leaves at nine."',
        expectedReply: 'The next bus leaves at nine.',
        acceptedVariants: [
          'The next bus leaves at nine',
          'The next bus leaves at 9',
          'The bus leaves at nine',
        ],
        wordTiles: ['The', 'next', 'bus', 'leaves', 'at', 'nine', 'leave'],
        hint: '"The next bus" is singular, so add "-s" to leave.',
        grammarTipId: 'third_person_s',
        cardIds: ['plaza-leaves-at'],
      },
      {
        id: 'plaza-t3',
        speakerName: 'Leo',
        speakerLine: 'Nice, plenty of time. Have you explored the night market yet?',
        situationCue: 'Tell him you visited yesterday using the past tense.',
        goalInstruction: 'Say "Yesterday I went to the night market."',
        expectedReply: 'Yesterday I went to the night market.',
        acceptedVariants: [
          'Yesterday I went to the night market',
          'I went to the night market yesterday',
        ],
        wordTiles: ['Yesterday', 'I', 'went', 'to', 'the', 'night', 'market', 'go'],
        hint: 'Pair "yesterday" with the irregular past form "went".',
        grammarTipId: 'past_simple_irregular',
        cardIds: ['plaza-went-yesterday', 'plaza-bought'],
      },
    ],
  },
  {
    id: 'airport',
    shortTab: 'Airport',
    title: 'Breeze through the gate',
    partnerRole: 'Hana, Gate Agent',
    locationLabel: 'Terminal B Check-in',
    cefr: 'A2',
    estimatedMinutes: 3,
    goalTags: ['travel'],
    openingPreviewLine: 'Welcome aboard! May I see your passport and boarding pass?',
    realWorldOutcome: 'Handle check-in, ask indirect gate questions, and handle flight delays calmly.',
    xpReward: 35,
    turns: [
      {
        id: 'airport-t1',
        speakerName: 'Hana',
        speakerLine: 'Welcome! May I see your travel documents today?',
        situationCue: 'Hand over your passport and boarding pass naturally.',
        goalInstruction: 'Say "Here is my passport and boarding pass."',
        expectedReply: 'Here is my passport and boarding pass.',
        acceptedVariants: [
          'Here is my passport and boarding pass',
          "Here's my passport and boarding pass",
        ],
        wordTiles: ['Here', 'is', 'my', 'passport', 'and', 'boarding', 'pass'],
        hint: 'Use "Here is..." when handing something over.',
        grammarTipId: 'articles_a_an_the',
        cardIds: ['airport-boarding-pass', 'airport-carry-on'],
      },
      {
        id: 'airport-t2',
        speakerName: 'Hana',
        speakerLine: 'All checked in! Just one carry-on bag, right? Need help finding anything?',
        situationCue: 'Ask politely where the gate is located.',
        goalInstruction: 'Ask "Could you tell me where the gate is?"',
        expectedReply: 'Could you tell me where the gate is?',
        acceptedVariants: [
          'Could you tell me where the gate is',
          'Can you tell me where the gate is',
        ],
        wordTiles: ['Could', 'you', 'tell', 'me', 'where', 'the', 'gate', 'is'],
        hint: 'Keep statement order at the end: "where the gate is".',
        grammarTipId: 'indirect_questions',
        cardIds: ['airport-where-gate-is'],
      },
      {
        id: 'airport-t3',
        speakerName: 'Hana',
        speakerLine: 'Gate twelve is straight ahead. Quick heads-up on the departure board:',
        situationCue: 'Confirm that the flight is delayed by twenty minutes.',
        goalInstruction: 'Say "It is delayed by twenty minutes."',
        expectedReply: 'It is delayed by twenty minutes.',
        acceptedVariants: [
          'It is delayed by twenty minutes',
          "It's delayed by twenty minutes",
          'It is delayed by 20 minutes',
        ],
        wordTiles: ['It', 'is', 'delayed', 'by', 'twenty', 'minutes', 'are'],
        hint: 'Always open with the mandatory subject "It".',
        grammarTipId: 'dummy_subject_it',
        cardIds: ['airport-delayed', 'airport-check-in'],
      },
    ],
  },
  {
    id: 'studio',
    shortTab: 'Work',
    title: 'Speak clearly in meetings',
    partnerRole: 'Sam, Product Lead',
    locationLabel: 'Morning Stand-up',
    cefr: 'B1',
    estimatedMinutes: 3,
    goalTags: ['career', 'school'],
    openingPreviewLine: 'Great having you on the project. How long have you been with the team?',
    realWorldOutcome: 'Share experience accurately, push back respectfully, and close with crisp follow-ups.',
    xpReward: 40,
    turns: [
      {
        id: 'studio-t1',
        speakerName: 'Sam',
        speakerLine: 'Great having you on the project. How long have you been here?',
        situationCue: 'Share ongoing work duration using Present Perfect + for.',
        goalInstruction: 'Say "I have worked here for three years."',
        expectedReply: 'I have worked here for three years.',
        acceptedVariants: [
          'I have worked here for three years',
          "I've worked here for three years",
          'I have worked here for 3 years',
        ],
        wordTiles: ['I', 'have', 'worked', 'here', 'for', 'three', 'years', 'since'],
        hint: 'Use "have worked" + "for" for length of time.',
        grammarTipId: 'present_perfect_for_since',
        cardIds: ['studio-have-worked', 'studio-since-last-year'],
      },
      {
        id: 'studio-t2',
        speakerName: 'Sam',
        speakerLine: 'Awesome. I think we should ship the new design by tomorrow morning. Thoughts?',
        situationCue: 'Disagree politely without sounding abrupt.',
        goalInstruction: 'Say "I see your point, though we need more time."',
        expectedReply: 'I see your point, though we need more time.',
        acceptedVariants: [
          'I see your point though we need more time',
          'I see your point, but we need more time',
        ],
        wordTiles: ['I', 'see', 'your', 'point', 'though', 'we', 'need', 'more', 'time'],
        hint: 'Acknowledge first ("I see your point"), then suggest gently.',
        grammarTipId: 'soft_disagreement',
        cardIds: ['studio-see-your-point', 'studio-deadline'],
      },
      {
        id: 'studio-t3',
        speakerName: 'Sam',
        speakerLine: 'Fair call, let us add one extra day. Can you send the summary after this?',
        situationCue: 'Commit clearly to sending the notes this afternoon.',
        goalInstruction: 'Say "I will follow up with the notes this afternoon."',
        expectedReply: 'I will follow up with the notes this afternoon.',
        acceptedVariants: [
          'I will follow up with the notes this afternoon',
          "I'll follow up with the notes this afternoon",
        ],
        wordTiles: ['I', 'will', 'follow', 'up', 'with', 'the', 'notes', 'this', 'afternoon'],
        hint: '"follow up" means check back or send an update.',
        grammarTipId: 'phrasal_verbs_natural',
        cardIds: ['studio-follow-up', 'studio-walk-through'],
      },
    ],
  },
  {
    id: 'cinema',
    shortTab: 'Cinema',
    title: 'Chat after the credits',
    partnerRole: 'Kai, Movie Friend',
    locationLabel: 'Theater Lobby',
    cefr: 'B1',
    estimatedMinutes: 3,
    goalTags: ['media', 'everyday'],
    openingPreviewLine: 'That ending caught me totally off guard! What did you watch last night?',
    realWorldOutcome: 'Use clean relative clauses and everyday phrasal verbs like a native friend.',
    xpReward: 40,
    turns: [
      {
        id: 'cinema-t1',
        speakerName: 'Kai',
        speakerLine: 'That plot twist was wild! What was that show you mentioned yesterday?',
        situationCue: 'Recommend the series without repeating an extra pronoun.',
        goalInstruction: 'Say "The series that I watched last night was brilliant."',
        expectedReply: 'The series that I watched last night was brilliant.',
        acceptedVariants: [
          'The series that I watched last night was brilliant',
          'The series I watched last night was brilliant',
        ],
        wordTiles: ['The', 'series', 'that', 'I', 'watched', 'last', 'night', 'was', 'brilliant', 'it'],
        hint: 'Skip the extra "it" right after "watched".',
        grammarTipId: 'relative_clause_clean',
        cardIds: ['cinema-that-i-watched', 'cinema-plot-twist'],
      },
      {
        id: 'cinema-t2',
        speakerName: 'Kai',
        speakerLine: 'Adding it to my list right now. Did you guess how the mystery ended?',
        situationCue: 'Say you could not solve the ending using a natural phrasal verb.',
        goalInstruction: 'Say "I could not figure out the ending."',
        expectedReply: 'I could not figure out the ending.',
        acceptedVariants: [
          'I could not figure out the ending',
          "I couldn't figure out the ending",
        ],
        wordTiles: ['I', 'could', 'not', 'figure', 'out', 'the', 'ending'],
        hint: '"figure out" means solve or understand.',
        grammarTipId: 'phrasal_verbs_natural',
        cardIds: ['cinema-figure-out', 'cinema-worth-watching'],
      },
      {
        id: 'cinema-t3',
        speakerName: 'Kai',
        speakerLine: 'Same here! Hey, are you free later this week?',
        situationCue: 'Invite Kai casually to hang out this Friday.',
        goalInstruction: 'Ask "Do you want to hang out this Friday?"',
        expectedReply: 'Do you want to hang out this Friday?',
        acceptedVariants: [
          'Do you want to hang out this Friday',
          'Let us catch up this Friday',
        ],
        wordTiles: ['Do', 'you', 'want', 'to', 'hang', 'out', 'this', 'Friday'],
        hint: '"hang out" is the natural way friends say spend relaxed time together.',
        grammarTipId: 'phrasal_verbs_natural',
        cardIds: ['cinema-hang-out', 'cinema-catch-up'],
      },
    ],
  },
  {
    id: 'hotel',
    shortTab: 'Hotel',
    title: 'Check In Smoothly',
    locationLabel: 'Front Desk, Boutique Hotel',
    cefr: 'A2',
    goalTags: ['travel', 'everyday'],
    partnerRole: 'Elena, Receptionist',
    openingPreviewLine: 'Welcome! Are you checking in with us today?',
    realWorldOutcome: 'Confirm a reservation, request a quieter room, and arrange late checkout.',
    estimatedMinutes: 3,
    xpReward: 40,
    turns: [
      {
        id: 'hotel-t1',
        speakerName: 'Elena',
        speakerLine: 'Welcome! Are you checking in with us today?',
        situationCue: 'Tell Elena you already have a reservation for three nights.',
        goalInstruction: 'Say "Hello, I have a reservation under my name."',
        expectedReply: 'Hello, I have a reservation under my name.',
        acceptedVariants: [
          'Hello I have a reservation under my name',
          'Hi I have a reservation under my name',
          'I have a reservation under my name',
        ],
        wordTiles: ['Hello', 'I', 'have', 'a', 'reservation', 'under', 'my', 'name'],
        hint: 'Use "a reservation" with the article "a".',
        grammarTipId: 'articles_a_an_the',
        cardIds: ['hotel-reservation'],
      },
      {
        id: 'hotel-t2',
        speakerName: 'Elena',
        speakerLine: 'Found it! Would you prefer a room on the second floor or the top floor?',
        situationCue: 'Explain that the top floor is quieter than the street floor.',
        goalInstruction: 'Say "The top floor is quieter than the street floor."',
        expectedReply: 'The top floor is quieter than the street floor.',
        acceptedVariants: [
          'The top floor is quieter than the street floor',
          'Top floor is quieter than the street floor',
        ],
        wordTiles: ['The', 'top', 'floor', 'is', 'quieter', 'than', 'the', 'street', 'floor', 'more'],
        hint: 'Short adjective "quiet" becomes "quieter than" (leave out "more").',
        grammarTipId: 'comparatives_er_more',
        cardIds: ['hotel-quieter-room'],
      },
      {
        id: 'hotel-t3',
        speakerName: 'Elena',
        speakerLine: 'Top floor is all yours! Here is your key card. Anything else for tomorrow?',
        situationCue: 'Politely ask if you can request a late checkout.',
        goalInstruction: 'Ask "Could we request a late checkout tomorrow?"',
        expectedReply: 'Could we request a late checkout tomorrow?',
        acceptedVariants: [
          'Could we request a late checkout tomorrow',
          'Could I request a late checkout tomorrow',
          'Can we request a late checkout tomorrow',
        ],
        wordTiles: ['Could', 'we', 'request', 'a', 'late', 'checkout', 'tomorrow'],
        hint: 'Start politely with "Could we request...".',
        grammarTipId: 'polite_could',
        cardIds: ['hotel-late-checkout', 'hotel-key-card'],
      },
    ],
  },
  {
    id: 'pharmacy',
    shortTab: 'Pharmacy',
    title: 'Visit the Pharmacy',
    locationLabel: 'Neighborhood Pharmacy Counter',
    cefr: 'B1',
    goalTags: ['everyday', 'travel'],
    partnerRole: 'Ben, Pharmacist',
    openingPreviewLine: 'Hi there! How can I help you feel better today?',
    realWorldOutcome: 'Describe symptoms clearly, understand dosing advice, and confirm pickup plans.',
    estimatedMinutes: 3,
    xpReward: 45,
    turns: [
      {
        id: 'pharmacy-t1',
        speakerName: 'Ben',
        speakerLine: 'Hi there! How can I help you feel better today?',
        situationCue: 'Explain that you have a sore throat and a mild cough.',
        goalInstruction: 'Say "I have a sore throat and a mild cough."',
        expectedReply: 'I have a sore throat and a mild cough.',
        acceptedVariants: [
          'I have a sore throat and a mild cough',
          'I have a sore throat',
        ],
        wordTiles: ['I', 'have', 'a', 'sore', 'throat', 'and', 'a', 'mild', 'cough'],
        hint: 'Include "a" before both "sore throat" and "mild cough".',
        grammarTipId: 'articles_a_an_the',
        cardIds: ['pharmacy-sore-throat'],
      },
      {
        id: 'pharmacy-t2',
        speakerName: 'Ben',
        speakerLine: 'These lozenges help quickly. Do you remember when you should take the tablets?',
        situationCue: 'Confirm that you should take them after meals.',
        goalInstruction: 'Say "I should take this tablet after meals."',
        expectedReply: 'I should take this tablet after meals.',
        acceptedVariants: [
          'I should take this tablet after meals',
          'You should take this tablet after meals',
          'I should take them after meals',
        ],
        wordTiles: ['I', 'should', 'take', 'this', 'tablet', 'after', 'meals', 'to'],
        hint: 'Never put "to" after "should" (leave out "to").',
        grammarTipId: 'modal_should',
        cardIds: ['pharmacy-after-meals', 'pharmacy-should-rest'],
      },
      {
        id: 'pharmacy-t3',
        speakerName: 'Ben',
        speakerLine: 'Exactly right! When are you picking up the refill pack?',
        situationCue: 'Tell Ben you are going to pick up your prescription at noon.',
        goalInstruction: 'Say "I am going to pick up my prescription at noon."',
        expectedReply: 'I am going to pick up my prescription at noon.',
        acceptedVariants: [
          "I'm going to pick up my prescription at noon",
          'I am going to pick up my prescription at noon',
        ],
        wordTiles: ['I', 'am', 'going', 'to', 'pick', 'up', 'my', 'prescription', 'at', 'noon'],
        hint: 'Use "am going to pick up" for your confirmed plan.',
        grammarTipId: 'future_going_to',
        cardIds: ['pharmacy-going-to-pick-up'],
      },
    ],
  },
];

export function findSceneById(sceneId: string): LiveScene | null {
  return LIVE_SCENES.find((s) => s.id === sceneId) ?? null;
}

export function rankScenesForLearner(
  scenes: LiveScene[],
  goals: LearningGoal[],
  cefrLevel: CefrLevel
): LiveScene[] {
  const rank: Record<CefrLevel, number> = { A1: 1, A2: 2, B1: 3, B2: 4, C1: 5 };
  const goalSet = new Set(goals);
  return [...scenes].sort((a, b) => {
    const scoreA =
      a.goalTags.filter((t) => goalSet.has(t)).length * 3 +
      Math.max(0, 2 - Math.abs(rank[a.cefr] - rank[cefrLevel]));
    const scoreB =
      b.goalTags.filter((t) => goalSet.has(t)).length * 3 +
      Math.max(0, 2 - Math.abs(rank[b.cefr] - rank[cefrLevel]));
    return scoreB - scoreA;
  });
}
