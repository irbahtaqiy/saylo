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
  {
    id: 'story-b2-remote',
    level: 'B2',
    title: 'Across Three Time Zones',
    readTime: '2 min',
    paragraphs: [
      'Raka leads a remote engineering call connecting Jakarta, London, and Austin. Before diving into code, he checks in warmly: "Could everyone hear me clearly?"',
      'When a teammate raises a tricky edge case, Raka does not rush. He replies, "That is a sharp catch — let us factor that into next week’s release rather than cutting corners today."',
    ],
    glossary: {
      remote: { meaning: 'Kerja jarak jauh / daring' },
      diving: { meaning: '"diving into" = langsung masuk ke inti topik' },
      tricky: { meaning: 'Rumit / menjebak' },
      catch: { meaning: 'Temuan penting (kesalahan yang sempat tertangkap)' },
      factor: { meaning: 'Memperhitungkan / memasukkan ke rencana' },
      corners: { meaning: '"cutting corners" = mengambil jalan pintas yang mengorbankan kualitas' },
    },
    speakSummaryPrompt: 'Say Raka’s calm leadership reply aloud:',
    sampleSummary: 'Let us factor that into next week’s release rather than cutting corners.',
  },
  {
    id: 'story-c1-pitch',
    level: 'C1',
    title: 'The Quiet Pitch That Won',
    readTime: '2 min',
    paragraphs: [
      'Most founders filled the boardroom with loud buzzwords, yet Sari opened with a single honest question. "Had we ignored offline learners, half our students would have been left behind."',
      'Her understated confidence shifted the room immediately. By focusing on measurable clarity rather than hype, her team secured full backing before the afternoon ended.',
    ],
    glossary: {
      buzzwords: { meaning: 'Istilah tren keren yang kadang kurang substantif' },
      ignored: { meaning: 'Mengabaikan (inverted 3rd conditional: "Had we ignored...")' },
      understated: { meaning: 'Tenang, elegan, tidak berlebihan' },
      shifted: { meaning: 'Mengubah suasana secara nyata' },
      measurable: { meaning: 'Terukur secara objektif' },
      backing: { meaning: 'Dukungan penuh / pendanaan' },
    },
    speakSummaryPrompt: 'Practice Sari’s crisp C1 conditional line:',
    sampleSummary: 'Had we ignored offline learners, half our students would have been left behind.',
  },
];
