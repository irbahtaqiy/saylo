import type { CefrLevel } from '../types/saylo';

export interface PodcastLine {
  speaker: string;
  text: string;
}

export interface ListeningPodcastClip {
  id: string;
  level: CefrLevel;
  title: string;
  durationLabel: string;
  context: string;
  lines: PodcastLine[];
  question: string;
  options: string[];
  correctOption: string;
  takeaway: string;
}

export const LISTENING_PODCAST_CLIPS: ListeningPodcastClip[] = [
  {
    id: 'pod-a1-cafe',
    level: 'A1',
    title: 'Morning Coffee Run',
    durationLabel: '25 sec',
    context: 'Ordering iced coffee politely at a neighborhood cafe.',
    lines: [
      { speaker: 'Maya', text: 'Good morning! What can I get started for you today?' },
      { speaker: 'Rafi', text: 'Hi! Could I have an iced oat latte to go, please?' },
      { speaker: 'Maya', text: 'Of course. Would you like any sugar or syrup in that?' },
      { speaker: 'Rafi', text: 'No sugar, thanks. That is all for today.' },
    ],
    question: 'How does Rafi want his oat latte?',
    options: [
      'Iced, to go, with no sugar',
      'Hot, for here, with extra syrup',
      'Iced, for here, with two sugars',
    ],
    correctOption: 'Iced, to go, with no sugar',
    takeaway: 'Notice how "to go" + "no sugar, thanks" keeps cafe English crisp and polite.',
  },
  {
    id: 'pod-a2-hotel',
    level: 'A2',
    title: 'Quiet Room Upgrade',
    durationLabel: '30 sec',
    context: 'Asking for a quieter hotel room and late checkout.',
    lines: [
      { speaker: 'Desk', text: 'Welcome to Harbor Hotel. Checking in under Nadia?' },
      { speaker: 'Nadia', text: 'Yes, thank you. Do you happen to have a quieter room away from the street?' },
      { speaker: 'Desk', text: 'Let me check. Yes, room 604 faces the garden and is much quieter.' },
      { speaker: 'Nadia', text: 'That sounds wonderful. Could we also request a late checkout tomorrow?' },
    ],
    question: 'Why is room 604 better for Nadia?',
    options: [
      'It faces the garden and is quieter',
      'It is on the ground floor near the street',
      'It includes a free airport shuttle',
    ],
    correctOption: 'It faces the garden and is quieter',
    takeaway: '"Do you happen to have..." is an ultra-polite A2/B1 upgrade over "Give me...".',
  },
  {
    id: 'pod-b1-cinema',
    level: 'B1',
    title: 'After the Plot Twist',
    durationLabel: '32 sec',
    context: 'Two friends catching up outside a movie theater.',
    lines: [
      { speaker: 'Kenji', text: 'So glad we finally caught up! What did you think of the ending?' },
      { speaker: 'Sari', text: 'Honestly, the movie that we watched had the wildest plot twist I have seen all year.' },
      { speaker: 'Kenji', text: 'Right? I did not figure it out until the final ten minutes.' },
      { speaker: 'Sari', text: 'Definitely worth watching again. Let us grab dinner and talk about it.' },
    ],
    question: 'When did Kenji figure out the plot twist?',
    options: [
      'Only in the final ten minutes',
      'Right at the beginning of the movie',
      'He never understood the ending',
    ],
    correctOption: 'Only in the final ten minutes',
    takeaway: 'Real friends mix phrasal verbs naturally: "caught up", "figure it out", "worth watching".',
  },
  {
    id: 'pod-b2-launch',
    level: 'B2',
    title: 'Tight Launch Trade-Off',
    durationLabel: '36 sec',
    context: 'Handling deadline pushback calmly in a product review.',
    lines: [
      { speaker: 'Elena', text: 'If we had started testing on Monday, we would have more buffer before Friday.' },
      { speaker: 'Tariq', text: 'I see your point, though the core billing issue has already been resolved this morning.' },
      { speaker: 'Elena', text: 'That helps a lot. Would you recommend shipping the core flow first?' },
      { speaker: 'Tariq', text: 'Yes—despite the tight timeline, shipping clean core features keeps quality high.' },
    ],
    question: 'What does Tariq recommend doing?',
    options: [
      'Shipping the clean core features first',
      'Delaying the launch by two months',
      'Ignoring the billing issue until next week',
    ],
    correctOption: 'Shipping the clean core features first',
    takeaway: 'Notice B2 softening ("I see your point, though...") + "despite" before a noun phrase.',
  },
  {
    id: 'pod-c1-strategy',
    level: 'C1',
    title: 'Executive Debrief',
    durationLabel: '38 sec',
    context: 'High-clarity C1 leadership framing and decision making.',
    lines: [
      { speaker: 'Director', text: 'Having reviewed the user feedback, let us cut to the chase.' },
      { speaker: 'Lead', text: 'What matters most is keeping the app 100% free while raising daily speaking practice.' },
      { speaker: 'Director', text: 'Not only did retention climb, but learners finished twice as many speaking drills.' },
      { speaker: 'Lead', text: 'Before we finalize next quarter, let us weigh the pros and cons together.' },
    ],
    question: 'What surprised the Director in the results?',
    options: [
      'Both retention climbed and speaking drills doubled',
      'Users stopped completing speaking drills',
      'Subscription prices needed to increase',
    ],
    correctOption: 'Both retention climbed and speaking drills doubled',
    takeaway: 'C1 power triad: Participle opening ("Having reviewed..."), Cleft ("What matters most is..."), and Inversion ("Not only did...").',
  },
];
