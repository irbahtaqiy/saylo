import type { CefrLevel } from '../types/saylo';

export interface StoryWordGlossary {
  meaning: string;
  note?: string;
}

export interface InteractiveStory {
  id: string;
  level: CefrLevel;
  title: string;
  readTime: string;
  paragraphs: string[];
  glossary: Record<string, StoryWordGlossary>;
  speakSummaryPrompt: string;
  sampleSummary: string;
}

export const INTERACTIVE_STORIES: InteractiveStory[] = [
  {
    id: 'story-a1-tokyo',
    level: 'A1',
    title: 'Rainy Morning at Cafe Sora',
    readTime: '1 min',
    paragraphs: [
      'It is raining outside, and the street is quiet. Nadia walks into a small cafe near the station.',
      'She smiles at the barista and says, "Could I have an iced latte to go, please?" The barista laughs because the coffee is hot today, and hands her a warm cup instead.',
    ],
    glossary: {
      raining: { meaning: 'Sedang hujan (present continuous)', note: 'Always use "It is raining".' },
      quiet: { meaning: 'Tenang / sepi' },
      station: { meaning: 'Stasiun kereta' },
      barista: { meaning: 'Peracik kopi di kafe' },
      could: { meaning: 'Bolehkah (sopan)', note: 'Polite request opener.' },
      iced: { meaning: 'Dingin dengan es', note: 'Starts with vowel sound -> "an iced".' },
      instead: { meaning: 'Sebagai gantinya' },
    },
    speakSummaryPrompt: 'Say aloud what Nadia ordered at the cafe:',
    sampleSummary: 'Could I have an iced latte to go, please?',
  },
  {
    id: 'story-a2-gate',
    level: 'A2',
    title: 'The Quiet Top Floor',
    readTime: '1 min',
    paragraphs: [
      'Kenji arrives at the boutique hotel after a long flight. He tells the receptionist, "Hello, I have a reservation under my name."',
      'She offers two choices. Kenji picks the top floor because it is quieter than the street floor, and politely asks if he can request a late checkout tomorrow.',
    ],
    glossary: {
      arrives: { meaning: 'Tiba (he/she + -s)' },
      flight: { meaning: 'Penerbangan pesawat' },
      reservation: { meaning: 'Pemesanan kamar / meja' },
      quieter: { meaning: 'Lebih tenang', note: 'Short adjective + -er (no "more").' },
      politely: { meaning: 'Dengan sopan' },
      checkout: { meaning: 'Waktu keluar dari hotel' },
    },
    speakSummaryPrompt: 'Say aloud why Kenji chose the top floor:',
    sampleSummary: 'The top floor is quieter than the street floor.',
  },
  {
    id: 'story-b1-launch',
    level: 'B1',
    title: 'Before Friday Launch',
    readTime: '2 min',
    paragraphs: [
      'Although the timeline is tight, the small design team stays calm. Maya says, "Let us make sure everyone is on the same page before launch."',
      'They weigh the pros and cons of shipping early. In the end, the final proposal is approved, and everyone celebrates with hot coffee.',
    ],
    glossary: {
      although: { meaning: 'Walaupun / meskipun', note: 'Never add "but" in the same sentence.' },
      timeline: { meaning: 'Jadwal pengerjaan' },
      tight: { meaning: 'Ketat / mepet' },
      page: { meaning: '"on the same page" = sepemahaman' },
      weigh: { meaning: 'Menimbang (diucapkan seperti "way")' },
      approved: { meaning: 'Disetujui (passive voice)' },
    },
    speakSummaryPrompt: 'Say Maya’s leadership line aloud:',
    sampleSummary: 'Although the timeline is tight, we will deliver on Friday.',
  },
];
