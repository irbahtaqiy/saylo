import type { CefrLevel } from '../types/saylo';

export interface SpeakShadowDrill {
  id: string;
  level: CefrLevel;
  category: string;
  sentence: string;
  stressGuide: string;
  phonetic: string;
  focusTip: string;
  cardId: string;
}

export interface SpeakVoicePrompt {
  id: string;
  level: CefrLevel;
  speakerName: string;
  question: string;
  goalCue: string;
  expectedReply: string;
  acceptedVariants: string[];
  partnerFollowUp: string;
  hint: string;
}

export const SPEAK_SHADOW_DRILLS: SpeakShadowDrill[] = [
  // A1 Foundation
  {
    id: 'spk-a1-1',
    level: 'A1',
    category: 'Polite Order',
    sentence: 'Could I have an iced coffee, please?',
    stressGuide: 'Could I HAVE an ICED COF-fee, PLEASE?',
    phonetic: '/kʊd aɪ hæv ən aɪst ˈkɒfi pliːz/',
    focusTip: 'Link "an iced" smoothly like "a-niced" and lift your tone gently on "please".',
    cardId: 'cafe-could-i-have',
  },
  {
    id: 'spk-a1-2',
    level: 'A1',
    category: 'Daily Clarity',
    sentence: 'The coffee is hot today.',
    stressGuide: 'The COF-fee is HOT to-DAY.',
    phonetic: '/ðə ˈkɒfi ɪz hɒt təˈdeɪ/',
    focusTip: 'Make sure "is" is clearly heard between "coffee" and "hot".',
    cardId: 'cafe-warm-hot',
  },
  {
    id: 'spk-a1-3',
    level: 'A1',
    category: 'Future Plan',
    sentence: 'I am going to stay for three nights.',
    stressGuide: 'I am GO-ing to STAY for THREE NIGHTS.',
    phonetic: '/aɪ æm ˈɡoʊɪŋ tuː steɪ fɔːr θriː naɪts/',
    focusTip: 'Place your tongue lightly between your teeth for the "th" in "three".',
    cardId: 'hotel-going-to-stay',
  },
  // A2 Daily Builder
  {
    id: 'spk-a2-1',
    level: 'A2',
    category: 'Hotel & Travel',
    sentence: 'The top floor is quieter than the street floor.',
    stressGuide: 'The TOP FLOOR is QUI-et-er than the STREET FLOOR.',
    phonetic: '/ðə tɒp flɔːr ɪz ˈkwaɪətər ðæn ðə striːt flɔːr/',
    focusTip: 'Give "qui-et-er" three crisp beats without rushing the ending "-er".',
    cardId: 'hotel-quieter-room',
  },
  {
    id: 'spk-a2-2',
    level: 'A2',
    category: 'Polite Request',
    sentence: 'Could we request a late checkout tomorrow?',
    stressGuide: 'Could we re-QUEST a LATE CHECK-out to-MOR-row?',
    phonetic: '/kʊd wiː rɪˈkwɛst ə leɪt ˈtʃɛkaʊt təˈmɒroʊ/',
    focusTip: 'Stress the second syllable of "re-QUEST" and "to-MOR-row".',
    cardId: 'hotel-late-checkout',
  },
  {
    id: 'spk-a2-3',
    level: 'A2',
    category: 'Directions',
    sentence: 'Could you tell me where the station is?',
    stressGuide: 'Could you TELL me where the STA-tion is?',
    phonetic: '/kʊd juː tɛl miː wɛr ðə ˈsteɪʃən ɪz/',
    focusTip: 'Keep "station is" smooth with a gentle upward question inflection.',
    cardId: 'plaza-excuse-me',
  },
  // B1 Conversational
  {
    id: 'spk-b1-1',
    level: 'B1',
    category: 'Warm Advice',
    sentence: 'You should take this tablet after meals.',
    stressGuide: 'You should TAKE this TAB-let AF-ter MEALS.',
    phonetic: '/juː ʃʊd teɪk ðɪs ˈtæblət ˈæftər miːlz/',
    focusTip: 'Keep "should" soft (/ʃʊd/, silent "l") and stress "TAKE" and "MEALS".',
    cardId: 'pharmacy-after-meals',
  },
  {
    id: 'spk-b1-2',
    level: 'B1',
    category: 'Diplomatic Work',
    sentence: 'I see your point, though we need more time.',
    stressGuide: 'I SEE your POINT, though we NEED more TIME.',
    phonetic: '/aɪ siː jʊr pɔɪnt ðoʊ wiː niːd mɔːr taɪm/',
    focusTip: 'Pause briefly at the comma so "though" sounds calm and collaborative.',
    cardId: 'studio-see-your-point',
  },
  {
    id: 'spk-b1-3',
    level: 'B1',
    category: 'Natural Speech',
    sentence: 'I could not figure out the ending.',
    stressGuide: 'I could NOT FIG-ure OUT the END-ing.',
    phonetic: '/aɪ kʊd nɒt ˈfɪɡjər aʊt ðə ˈɛndɪŋ/',
    focusTip: 'Link "figure out" together smoothly as one rhythmic phrase.',
    cardId: 'cinema-figure-out',
  },
  // B2 Fluent Pro
  {
    id: 'spk-b2-1',
    level: 'B2',
    category: 'Hypotheticals',
    sentence: 'If I had more time, I would launch a podcast.',
    stressGuide: 'If I HAD more TIME, I would LAUNCH a POD-cast.',
    phonetic: '/ɪf aɪ hæd mɔːr taɪm aɪ wʊd lɔːntʃ ə ˈpɒdkæst/',
    focusTip: 'Keep "would" silent-L (/wʊd/) and land clearly on "LAUNCH" and "POD-cast".',
    cardId: 'b2-if-i-had',
  },
  {
    id: 'spk-b2-2',
    level: 'B2',
    category: 'Professional Update',
    sentence: 'The final proposal was approved yesterday morning.',
    stressGuide: 'The FI-nal pro-PO-sal was ap-PROVED YES-ter-day MOR-ning.',
    phonetic: '/ðə ˈfaɪnəl prəˈpoʊzəl wəz əˈpruːvd ˈjɛstərdeɪ ˈmɔːrnɪŋ/',
    focusTip: 'Pronounce the crisp "-d" at the end of "approved" before "yesterday".',
    cardId: 'b2-was-approved',
  },
  {
    id: 'spk-b2-3',
    level: 'B2',
    category: 'Status Report',
    sentence: 'The payment issue has been resolved for all users.',
    stressGuide: 'The PAY-ment IS-sue has been re-SOLVED for all U-sers.',
    phonetic: '/ðə ˈpeɪmənt ˈɪʃuː hæz biːn rɪˈzɒlvd fɔːr ɔːl ˈjuːzərz/',
    focusTip: 'Keep "has been" light and punch the main verb "re-SOLVED".',
    cardId: 'b2-has-been-resolved',
  },
  // C1 Near-Native Mastery
  {
    id: 'spk-c1-1',
    level: 'C1',
    category: 'Executive Contrast',
    sentence: 'Although the timeline is tight, we will deliver on Friday.',
    stressGuide: 'Al-THOUGH the TIME-line is TIGHT, we will de-LIV-er on FRI-day.',
    phonetic: '/ɔːlˈðoʊ ðə ˈtaɪmlaɪn ɪz taɪt wiː wɪl dɪˈlɪvər ɒn ˈfraɪdeɪ/',
    focusTip: 'Use a confident downward pitch on "Friday" to project leadership certainty.',
    cardId: 'c1-although-tight',
  },
  {
    id: 'spk-c1-2',
    level: 'C1',
    category: 'Leadership Alignment',
    sentence: 'Let us make sure everyone is on the same page before launch.',
    stressGuide: 'Let us make SURE EV-ery-one is on the SAME PAGE be-fore LAUNCH.',
    phonetic: '/lɛt ʌs meɪk ʃʊr ˈɛvriwʌn ɪz ɒn ðə seɪm peɪdʒ bɪˈfɔːr lɔːntʃ/',
    focusTip: 'Group "on the same page" into one smooth melodic unit.',
    cardId: 'c1-on-the-same-page',
  },
  {
    id: 'spk-c1-3',
    level: 'C1',
    category: 'Strategic Decision',
    sentence: 'Before we decide, let us weigh the pros and cons together.',
    stressGuide: 'Be-FORE we de-CIDE, let us WEIGH the PROS and CONS to-GETH-er.',
    phonetic: '/bɪˈfɔːr wiː dɪˈsaɪd lɛt ʌs weɪ ðə proʊz ænd kɒnz təˈɡɛðər/',
    focusTip: 'Keep "weigh" identical in sound to "way" (/weɪ/) with a warm pause at the comma.',
    cardId: 'c1-pros-and-cons',
  },
];

export const SPEAK_VOICE_PROMPTS: SpeakVoicePrompt[] = [
  {
    id: 'vq-a1-1',
    level: 'A1',
    speakerName: 'Slo (Cafe Coach)',
    question: 'Good morning! What can I get started for you today?',
    goalCue: 'Order an iced coffee politely out loud.',
    expectedReply: 'Could I have an iced coffee, please?',
    acceptedVariants: ['Can I have an iced coffee please', 'I would like an iced coffee please'],
    partnerFollowUp: 'Coming right up! One iced coffee, fresh and cold.',
    hint: 'Start with "Could I have an iced coffee, please?"',
  },
  {
    id: 'vq-a2-1',
    level: 'A2',
    speakerName: 'Slo (Hotel Host)',
    question: 'Welcome! Do you prefer the second floor or the top floor?',
    goalCue: 'Say the top floor is quieter than the street floor.',
    expectedReply: 'The top floor is quieter than the street floor.',
    acceptedVariants: ['Top floor is quieter than the street floor', 'The top floor is quieter'],
    partnerFollowUp: 'Great choice! Top floor is peaceful all night.',
    hint: 'Use "quieter than" without adding "more".',
  },
  {
    id: 'vq-b1-1',
    level: 'B1',
    speakerName: 'Slo (Teammate)',
    question: 'Do you think we can ship the redesign by tonight?',
    goalCue: 'Push back diplomatically and ask for more time.',
    expectedReply: 'I see your point, though we need more time.',
    acceptedVariants: ['I see your point but we need more time', 'I see your point though we need more time'],
    partnerFollowUp: 'Fair enough! Let us aim for tomorrow morning instead.',
    hint: 'Start with "I see your point, though..."',
  },
  {
    id: 'vq-b2-1',
    level: 'B2',
    speakerName: 'Slo (Product Lead)',
    question: 'What is the status of the final proposal from yesterday?',
    goalCue: 'Report clearly using passive voice that it was approved yesterday morning.',
    expectedReply: 'The final proposal was approved yesterday morning.',
    acceptedVariants: ['The proposal was approved yesterday morning', 'It was approved yesterday morning'],
    partnerFollowUp: 'Awesome news! We can kick off implementation right away.',
    hint: 'Use "was approved yesterday morning".',
  },
  {
    id: 'vq-c1-1',
    level: 'C1',
    speakerName: 'Slo (Executive Mentor)',
    question: 'Should we pick vendor A right now or review the trade-offs first?',
    goalCue: 'Suggest weighing the pros and cons together before deciding.',
    expectedReply: 'Before we decide, let us weigh the pros and cons together.',
    acceptedVariants: [
      "Before we decide let's weigh the pros and cons together",
      'Let us weigh the pros and cons together',
    ],
    partnerFollowUp: 'Smart call. Let us lay out both options side by side.',
    hint: 'Use the idiom "weigh the pros and cons together".',
  },
];

export function getShadowDrillsByLevel(level: CefrLevel): SpeakShadowDrill[] {
  return SPEAK_SHADOW_DRILLS.filter((d) => d.level === level);
}

export function getVoicePromptForLevel(level: CefrLevel): SpeakVoicePrompt {
  return SPEAK_VOICE_PROMPTS.find((p) => p.level === level) ?? SPEAK_VOICE_PROMPTS[0];
}
