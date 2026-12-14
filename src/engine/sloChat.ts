import { GRAMMAR_TIPS } from '../data/grammarTips';
import { lookupWordGloss } from '../data/wordDictionary';
import { polishEnglishSentence } from './polisher';
import type { CefrLevel, NativeLanguage } from '../types/saylo';

export type SloChatTopic = 'daily' | 'travel' | 'career' | 'free';
export type SloChatMood =
  | 'calm'
  | 'happy'
  | 'curious'
  | 'encourage'
  | 'celebrate'
  | 'laugh'
  | 'angry'
  | 'pout';

export interface SloChatTurn {
  id: string;
  sender: 'slo' | 'user';
  text: string;
  polishedText?: string;
  tipNote?: string;
  teacherNote?: string;
  practiceTask?: string;
  isNatural?: boolean;
  mood?: SloChatMood;
  reactionLabel?: string;
  timestamp: number;
}

export interface SloChatReply {
  replyText: string;
  teacherNote: string;
  practiceTask: string;
  mood: SloChatMood;
  reactionLabel?: string;
  polishedText?: string;
  tipNote?: string;
  isNatural: boolean;
  quickSuggestions: string[];
}

interface TopicConfig {
  id: SloChatTopic;
  label: string;
  opening: string;
  openingNoteId: string;
  openingNoteEn: string;
  openingTask: string;
  openingTaskEn: string;
  starters: string[];
}

export const SLO_CHAT_TOPICS: TopicConfig[] = [
  {
    id: 'daily',
    label: 'Daily Coach',
    opening: "Hey! I'm Slo. Let's just chat like friends: what's your name, and how's your day going?",
    openingNoteId: 'Ngobrol santai aja kayak sama teman! Salah atau typo gak apa-apa, paling aku ketawain dikit sambil dibenerin.',
    openingNoteEn: 'Chat casually like with a friend! Typos and slips are totally welcome.',
    openingTask: 'Kenalan santai atau ceritain harimu dalam bahasa Inggris',
    openingTaskEn: 'Say hi or tell Slo how your day is going in English',
    starters: [
      'My name is Budi and I am feeling great today.',
      'Yesterday I go to cafe with friend',
      'Kasih aku kuis 5 soal!',
    ],
  },
  {
    id: 'free',
    label: 'Grammar Tutor',
    opening: 'Welcome to Grammar Clinic! Ask me any grammar question (have vs has, past tense, in/on/at, bored vs boring) or write a sentence to check.',
    openingNoteId: 'Bisa tanya langsung pakai Bahasa Indonesia! Misal: "apa bedanya have dan has?", "bahasa inggrisnya saya mau tidur", atau "apa arti reliable?"',
    openingNoteEn: 'Ask about any grammar comparison, word meaning, or type a sentence for instant teacher feedback.',
    openingTask: 'Tanya 1 materi grammar, terjemahan, arti kata, atau tulis 1 kalimat untuk dicek',
    openingTaskEn: 'Ask a grammar question, word meaning, or write a sentence to polish',
    starters: [
      'Apa bedanya have dan has?',
      'Gimana cara pakai past tense?',
      'Yesterday I go to cafe with friend',
    ],
  },
  {
    id: 'travel',
    label: 'Cafe & Travel',
    opening: 'Let us roleplay! Imagine you just walked into a cafe in Tokyo. How would you politely order a drink?',
    openingNoteId: 'Tips Guru: Hindari "Give me...". Pakai pembuka sopan "Could I have ... , please?"',
    openingNoteEn: 'Teacher tip: Open politely with "Could I have ..., please?" instead of "Give me...".',
    openingTask: 'Pesan 1 minuman favoritmu dengan sopan',
    openingTaskEn: 'Politely order your favorite drink',
    starters: [
      'Could I have an iced oat latte to go, please?',
      'Excuse me, could you tell me where Gate 12 is?',
      'I have a reservation under my name.',
    ],
  },
  {
    id: 'career',
    label: 'Work & Interview',
    opening: 'Welcome to interview practice! Tell me briefly what you are studying or working on right now.',
    openingNoteId: 'Tips Guru: Gunakan pola "Right now I am working on..." atau "I am studying ... because..."',
    openingNoteEn: 'Teacher tip: Use "Right now I am working on..." + a short reason with "because".',
    openingTask: 'Ceritakan aktivitas belajar/kerjamu dalam 1-2 kalimat',
    openingTaskEn: 'Share what you are studying or building in 1-2 sentences',
    starters: [
      'Right now I am building a mobile app project.',
      'I am studying English so I can work with international teams.',
      'My main goal this year is to speak English fluently.',
    ],
  },
];

export function getTopicConfig(topic: SloChatTopic): TopicConfig {
  return SLO_CHAT_TOPICS.find((t) => t.id === topic) ?? SLO_CHAT_TOPICS[0];
}

function hasAny(lower: string, words: string[]): boolean {
  return words.some((w) => {
    if (w.includes(' ')) return lower.includes(w);
    return new RegExp(`\\b${w}\\b`, 'i').test(lower);
  });
}

// =============================================================================
// 1. INTERACTIVE MULTI-TURN TEACHER QUIZ DECK
// =============================================================================
interface ChatQuizItem {
  id: number;
  question: string;
  optionA: string;
  optionB: string;
  correctLetter: 'A' | 'B';
  correctPhrase: string;
  explainId: string;
  explainEn: string;
}

const CHAT_QUIZ_DECK: ChatQuizItem[] = [
  {
    id: 0,
    question: 'Quiz 1/5: Which sentence is grammatically natural? (A) "Yesterday I go to the cafe." or (B) "Yesterday I went to the cafe."',
    optionA: 'Yesterday I go to the cafe.',
    optionB: 'Yesterday I went to the cafe.',
    correctLetter: 'B',
    correctPhrase: 'Yesterday I went to the cafe.',
    explainId: 'Karena ada "yesterday" (waktu lampau), kata kerja "go" wajib berubah ke V2 yaitu "went".',
    explainEn: '"Yesterday" signals finished past time, so "go" must change to irregular past "went".',
  },
  {
    id: 1,
    question: 'Quiz 2/5: Choose the natural feeling: (A) "I am bored today." or (B) "I am boring today."',
    optionA: 'I am bored today.',
    optionB: 'I am boring today.',
    correctLetter: 'A',
    correctPhrase: 'I am bored today.',
    explainId: '"Bored" (-ed) = perasaan bosan pada orang. "Boring" (-ing) = sifat sesuatu yang membosankan.',
    explainEn: '"-ed" (bored) describes how a person feels; "-ing" (boring) describes what causes boredom.',
  },
  {
    id: 2,
    question: 'Quiz 3/5: Which negative sentence is right? (A) "She doesn\'t like spicy food." or (B) "She don\'t like spicy food."',
    optionA: "She doesn't like spicy food.",
    optionB: "She don't like spicy food.",
    correctLetter: 'A',
    correctPhrase: "She doesn't like spicy food.",
    explainId: 'Untuk subjek tunggal he/she/it, kalimat negatif selalu memakai "doesn\'t + V1".',
    explainEn: 'For he/she/it in simple present negatives, always use "doesn\'t" + base verb.',
  },
  {
    id: 3,
    question: 'Quiz 4/5: Pick the natural duration sentence: (A) "I have lived here since 3 years." or (B) "I have lived here for 3 years."',
    optionA: 'I have lived here since 3 years.',
    optionB: 'I have lived here for 3 years.',
    correctLetter: 'B',
    correctPhrase: 'I have lived here for 3 years.',
    explainId: 'Gunakan "for" untuk durasi/lama waktu ("for 3 years"), sedangkan "since" untuk titik awal ("since 2023").',
    explainEn: 'Use "for" with durations (for 3 years) and "since" with a starting point (since 2023).',
  },
  {
    id: 4,
    question: 'Quiz 5/5: Which polite question has the right word order? (A) "Could you tell me where the station is?" or (B) "Could you tell me where is the station?"',
    optionA: 'Could you tell me where the station is?',
    optionB: 'Could you tell me where is the station?',
    correctLetter: 'A',
    correctPhrase: 'Could you tell me where the station is?',
    explainId: 'Dalam indirect question ("Could you tell me where..."), urutan kembali normal: subjek dulu baru "is".',
    explainEn: 'In indirect questions ("Could you tell me where..."), keep normal subject + verb order.',
  },
];

// =============================================================================
// 2. COMPREHENSIVE BILINGUAL GRAMMAR KNOWLEDGE BASE (20+ TOPICS)
// =============================================================================
interface GrammarLessonEntry {
  pattern: RegExp;
  replyEn: string;
  noteId: string;
  noteEn: string;
  taskId: string;
  taskEn: string;
  starters: string[];
}

const GRAMMAR_LESSONS: GrammarLessonEntry[] = [
  {
    pattern: /\b(have\s+(dan|vs|sama|atau|and|or)\s+has|has\s+(dan|vs|sama|atau|and|or)\s+have|bedanya\s+have|perbedaan\s+have|pakai\s+has)\b/i,
    replyEn: 'Great question! Use "have" with I, you, we, they ("I have a cat"). Use "has" with he, she, it ("She has a great idea"). For past tense, everyone uses "had"!',
    noteId: 'Rumus cepat Have vs Has: I / You / We / They -> HAVE. He / She / It / 1 orang -> HAS. Contoh: "I have time" vs "He has time". Untuk lampau, semua subjek pakai HAD.',
    noteEn: 'Quick rule: I/you/we/they -> have; he/she/it -> has. Past tense uses "had" for all subjects.',
    taskId: 'Coba buat 1 kalimat memakai "She has..." atau "I have..."!',
    taskEn: 'Try writing 1 sentence with "She has..." or "I have..."!',
    starters: [
      'I have a new goal this month.',
      'She has a very busy schedule today.',
      'We have two meetings on Monday.',
    ],
  },
  {
    pattern: /\b(do\s+(dan|vs|sama|atau|and|or)\s+does|does\s+(dan|vs|sama|atau|and|or)\s+do|bedanya\s+do|perbedaan\s+do|don't\s+(dan|vs|sama)\s+doesn't)\b/i,
    replyEn: 'Easy rule! Use "do / don\'t" with I, you, we, they ("Do you like coffee?"). Use "does / doesn\'t" with he, she, it ("Does she live here?"). After do/does, the main verb stays in base form V1!',
    noteId: 'Do vs Does: I/You/We/They -> DO / DON\'T. He/She/It -> DOES / DOESN\'T. Penting: setelah "does/doesn\'t", kata kerja TIDAK ditambah -s lagi ("She doesn\'t like", bukan "doesn\'t likes").',
    noteEn: 'I/you/we/they take "do/don\'t"; he/she/it take "does/doesn\'t" + base verb V1 (no -s).',
    taskId: 'Coba buat 1 kalimat tanya atau negatif pakai "Does he/she..." atau "She doesn\'t..."!',
    taskEn: 'Try 1 question or negative using "Does she..." or "He doesn\'t..."!',
    starters: [
      'Does he work in Jakarta?',
      "She doesn't drink coffee at night.",
      'Do you enjoy learning English?',
    ],
  },
  {
    pattern: /\b(bored\s+(dan|vs|sama|atau|and|or)\s+boring|boring\s+(dan|vs|sama|atau|and|or)\s+bored|-ed\s+(dan|vs)\s+-ing|bedanya\s+bored|bedanya\s+boring|bedanya\s+tired)\b/i,
    replyEn: 'Classic distinction! "-ed" adjectives describe how a PERSON feels ("I am bored / tired / excited"). "-ing" adjectives describe the THING causing that feeling ("The movie is boring / exciting").',
    noteId: 'Ingat ini: akhiran -ED = perasaan orang ("I am bored" = saya bosan, "I am excited" = saya semangat). Akhiran -ING = sifat hal/benda ("The class is interesting" = kelasnya menarik).',
    noteEn: '-ED = how someone feels (I am bored). -ING = what causes the feeling (This movie is boring).',
    taskId: 'Coba buat 1 kalimat pakai "I am excited..." atau "The movie is interesting..."!',
    taskEn: 'Try 1 sentence using an -ed or -ing adjective!',
    starters: [
      'I am really excited to visit Japan.',
      'That documentary was very interesting.',
      'I feel a little tired after work today.',
    ],
  },
  {
    pattern: /\b(much\s+(dan|vs|sama|atau|and|or)\s+many|many\s+(dan|vs|sama|atau|and|or)\s+much|bedanya\s+much|bedanya\s+many|countable)\b/i,
    replyEn: 'Simple! Use "many" for things you can count ("many friends, many books"). Use "much" for uncountable things ("much water, much time, much money"). In positive sentences, "a lot of" works naturally for BOTH!',
    noteId: 'Many = benda bisa dihitung (many friends, many books). Much = tidak bisa dihitung (much time, much money, much coffee). Bonus pro: di kalimat positif, "a lot of" paling natural untuk keduanya!',
    noteEn: 'Many = countable nouns (books, friends). Much = uncountable (water, time). "A lot of" works for both!',
    taskId: 'Coba buat 1 kalimat pakai "many", "much", atau "a lot of"!',
    taskEn: 'Try 1 sentence using "many", "much", or "a lot of"!',
    starters: [
      'I have many friends who love gaming.',
      'I do not have much free time today.',
      'She gave me a lot of great advice.',
    ],
  },
  {
    pattern: /\b(will\s+(dan|vs|sama|atau|and|or)\s+going to|going to\s+(dan|vs|sama)\s+will|future tense|masa depan|bedanya\s+will)\b/i,
    replyEn: 'Use "going to" for plans you already decided ("Tonight I am going to study"). Use "will" for spontaneous decisions or promises made right now ("Sure, I will help you!").',
    noteId: 'Future Tense: pakai "am/is/are going to + V1" untuk rencana yang sudah diniatkan ("Tomorrow I am going to gym"). Pakai "will + V1" untuk keputusan spontan atau janji ("I will call you later!").',
    noteEn: '"Going to" = pre-planned intentions. "Will" = on-the-spot decisions, offers, and promises.',
    taskId: 'Tulis 1 rencanamu nanti malam atau besok pakai "I am going to..."!',
    taskEn: 'Write 1 plan for tonight or tomorrow using "I am going to..."!',
    starters: [
      'Tonight I am going to practice English for ten minutes.',
      'Tomorrow I am going to meet my friends.',
      'I will send you the update as soon as I finish.',
    ],
  },
  {
    pattern: /\b(make\s+(dan|vs|sama|atau|and|or)\s+do|do\s+(dan|vs|sama)\s+make|bedanya\s+make)\b/i,
    replyEn: 'Use "make" when you create or produce something ("make coffee, make a plan, make a mistake"). Use "do" for tasks, duties, or general work ("do homework, do laundry, do my best").',
    noteId: 'Make = menciptakan/menghasilkan sesuatu (make coffee, make a decision, make a mistake). Do = mengerjakan tugas/aktivitas rutin (do homework, do exercise, do my best).',
    noteEn: 'Make = creating/producing (make coffee, make a plan). Do = tasks/activities (do homework, do your best).',
    taskId: 'Coba buat 1 kalimat pakai "make a..." atau "do my..."!',
    taskEn: 'Try 1 sentence using "make" or "do"!',
    starters: [
      'I always make coffee in the morning.',
      'I will do my best on this project.',
      'Making mistakes helps me learn faster.',
    ],
  },
  {
    pattern: /\b(say\s+(dan|vs|sama)\s+tell|tell\s+(dan|vs|sama)\s+say|bedanya\s+say|bedanya\s+tell|speak\s+(dan|vs|sama)\s+talk)\b/i,
    replyEn: 'Key difference: "tell" ALWAYS needs a person right after it ("Tell ME the truth", not "Tell the truth to me"). "Say" focuses on the words ("He said hello" or "He said to me...").',
    noteId: 'Say vs Tell: setelah TELL wajib langsung orang ("Tell me / Tell her"). Setelah SAY langsung ucapannya ("She said hello" — kalau mau sebut orang pakai "say to me").',
    noteEn: '"Tell" always takes a listener directly ("tell me"). "Say" focuses on the words ("say hello").',
    taskId: 'Coba buat 1 kalimat memakai "Tell me..." atau "She said..."!',
    taskEn: 'Try 1 sentence with "Tell me..." or "She said..."!',
    starters: [
      'Could you tell me your favorite English movie?',
      'My friend said the new cafe is really cozy.',
      'Please tell me if I make any mistakes.',
    ],
  },
  {
    pattern: /\b(hear\s+(dan|vs|sama)\s+listen|listen\s+(dan|vs|sama)\s+hear|see\s+(dan|vs|sama)\s+watch|bedanya\s+hear|bedanya\s+listen)\b/i,
    replyEn: '"Hear" happens naturally without trying ("I heard a noise"). "Listen to" means paying active attention ("I listen to podcasts"). Same with "see" (passive) vs "watch" (active, like a movie)!',
    noteId: 'Hear = terdengar otomatis tanpa sengaja. Listen to = mendengarkan dengan fokus (jangan lupa "to"!). Begitu juga See (terlihat) vs Watch (menonton dengan fokus, seperti film).',
    noteEn: 'Hear/See = passive perception. Listen to/Watch = active focus.',
    taskId: 'Coba buat 1 kalimat pakai "listen to" atau "watch"!',
    taskEn: 'Try 1 sentence with "listen to" or "watch"!',
    starters: [
      'I listen to English podcasts every morning.',
      'Last night I watched a great movie.',
      'Can you hear me clearly?',
    ],
  },
  {
    pattern: /\b(some\s+(dan|vs|sama)\s+any|any\s+(dan|vs|sama)\s+some|bedanya\s+some|bedanya\s+any)\b/i,
    replyEn: 'Use "some" in positive sentences and polite offers ("I have some questions" / "Would you like some water?"). Use "any" in negatives and open questions ("I don\'t have any plans" / "Do you have any tips?").',
    noteId: 'Some = kalimat positif & tawaran sopan ("I bought some coffee"). Any = kalimat negatif & tanya umum ("I don\'t have any time" / "Do you have any questions?").',
    noteEn: 'Some = positive sentences & polite offers. Any = negatives & open questions.',
    taskId: 'Coba buat 1 kalimat pakai "some" atau "any"!',
    taskEn: 'Try 1 sentence using "some" or "any"!',
    starters: [
      'I have some questions about English grammar.',
      "I don't have any plans this weekend.",
      'Would you like some iced tea?',
    ],
  },
  {
    pattern: /\b(present continuous|sedang|verb[- ]?ing|bedanya\s+present\s+simple)\b/i,
    replyEn: 'Use Present Continuous (am/is/are + V-ing) for actions happening RIGHT NOW ("I am studying English now"). Use Present Simple for daily habits ("I study English every day").',
    noteId: 'Present Continuous = am/is/are + V-ing untuk hal yang SEDANG terjadi sekarang ("I am learning English right now"). Present Simple = kebiasaan rutin ("I learn every morning").',
    noteEn: 'Present Continuous (be + V-ing) = happening now. Present Simple = regular habits.',
    taskId: 'Ceritakan 1 hal yang SEDANG kamu lakukan sekarang pakai "Right now I am + V-ing"!',
    taskEn: 'Tell me what you are doing right now using "Right now I am + V-ing"!',
    starters: [
      'Right now I am practicing English with Slo.',
      'I am drinking coffee while studying.',
      'I study English for ten minutes every day.',
    ],
  },
  {
    pattern: /\b(conditional|kalimat pengandaian|if\s+i\s+were|if\s+clause|andaikan)\b/i,
    replyEn: 'Two super useful conditionals: Real future = "If + Present, will + V1" ("If it rains, I will stay home"). Imaginary dream = "If + Past, would + V1" ("If I had more time, I would travel to Japan").',
    noteId: 'Rumus If Clause: 1) Kemungkinan nyata -> "If I practice every day, I will speak fluently." 2) Pengandaian -> "If I had a million dollars, I would travel the world."',
    noteEn: 'Type 1 (real): If + Present, will + V1. Type 2 (imaginary): If + Past, would + V1.',
    taskId: 'Coba lengkapi: "If I had more free time, I would..."!',
    taskEn: 'Complete this: "If I had more free time, I would..."!',
    starters: [
      'If I had more free time, I would travel to Japan.',
      'If I practice every day, I will become fluent.',
      'If it rains tonight, I will stay home and read.',
    ],
  },
  {
    pattern: /\b(passive voice|kalimat pasif|di-?lakukan|was\s+made|is\s+made)\b/i,
    replyEn: 'Passive Voice formula: "be (am/is/are/was/were) + V3 (past participle)". Example: "The proposal was approved yesterday" or "Coffee is grown in Indonesia."',
    noteId: 'Rumus Passive Voice (kalimat "di-"): to be + V3. Contoh: "This app was built for free" (Aplikasi ini dibuat gratis) / "English is spoken worldwide."',
    noteEn: 'Passive voice = be + V3 (past participle): "The project was finished early."',
    taskId: 'Coba buat 1 kalimat pasif memakai "is/was + V3"!',
    taskEn: 'Try 1 passive sentence with "is/was + V3"!',
    starters: [
      'Indonesian coffee is loved around the world.',
      'The final report was approved yesterday.',
      'This song was written ten years ago.',
    ],
  },
  {
    pattern: /\b(tenses|12 tenses|16 tenses|semua tenses|bingung tenses|belajar tenses)\b/i,
    replyEn: 'Do not stress about 12 tenses! 85% of daily English only uses 3 core tenses: Present Simple (habits: "I work"), Past Simple (finished past: "Yesterday I went"), and Future ("Tomorrow I am going to..."). Master these 3 first!',
    noteId: 'Rahasia cepat Tenses: jangan hafalkan 16 rumus sekaligus! Kuasai 3 inti dulu: 1) Rutinitas = V1 ("I drink coffee"), 2) Lampau = V2 ("Yesterday I drank coffee"), 3) Rencana = going to + V1 ("Tomorrow I am going to drink coffee").',
    noteEn: 'Focus on the big 3 first: Present Simple (habits), Past Simple (finished past), and Going To (plans).',
    taskId: 'Kita mulai dari yang paling sering dipakai: tulis 1 kalimat tentang kebiasaanmu tiap hari!',
    taskEn: 'Let us start simple: write 1 sentence about your daily habit!',
    starters: [
      'Every morning I drink coffee and check my phone.',
      'Yesterday I studied English for ten minutes.',
      'Tomorrow I am going to finish my project.',
    ],
  },
];

// Direct grammar topic matcher mapped to GRAMMAR_TIPS
const GRAMMAR_TOPIC_MATCHERS: {
  pattern: RegExp;
  tipId: string;
  taskId: string;
  taskEn: string;
  starters: string[];
}[] = [
  {
    pattern: /\b(past tense|past simple|lampau|verb 2|v2|irregular verb)\b/i,
    tipId: 'past_simple_irregular',
    taskId: 'Coba buat 1 kalimat tentang hal yang kamu lakukan kemarin (mulai dengan "Yesterday I...")!',
    taskEn: 'Try writing 1 sentence about what you did yesterday (start with "Yesterday I...").',
    starters: [
      'Yesterday I went to a quiet cafe.',
      'Last night I watched a great movie.',
      'Yesterday I studied English for ten minutes.',
    ],
  },
  {
    pattern: /\b(am[\s,/]+is|is[\s,/]+are|to be|linking verb|bedanya am|pakai am|pakai is|pakai are)\b/i,
    tipId: 'copula_be',
    taskId: 'Coba buat 1 kalimat pakai "am", "is", atau "are" + kata sifat (misal: hot, busy, happy)!',
    taskEn: 'Try making 1 sentence with am/is/are + an adjective!',
    starters: [
      'The coffee is hot today.',
      'I am ready to learn English.',
      'My friends are very kind.',
    ],
  },
  {
    pattern: /\b(article|a\/an|a[\s,/]+an|bedanya a dan an|pakai the|a dan an|a vs an)\b/i,
    tipId: 'articles_a_an_the',
    taskId: 'Coba buat 1 kalimat yang memakai "a" atau "an" di depan benda!',
    taskEn: 'Try 1 sentence using "a" or "an" before a noun!',
    starters: [
      'I ordered an iced oat latte.',
      'She has an interesting idea.',
      'I bought a new book yesterday.',
    ],
  },
  {
    pattern: /\b(preposition|in[\s,/]+on|on[\s,/]+at|at[\s,/]+on|in on at|preposisi)\b/i,
    tipId: 'directions_prepositions',
    taskId: 'Coba buat 1 kalimat tentang lokasi atau jadwal pakai "at", "on", atau "in"!',
    taskEn: 'Try 1 sentence about a place or time using at, on, or in!',
    starters: [
      'I live in Jakarta and study in the morning.',
      'Our meeting is on Monday at nine.',
      'The cafe is on the left corner.',
    ],
  },
  {
    pattern: /\b(for\s+(and|vs|dan|sama)\s+since|since\s+(and|vs|dan|sama)\s+for|present perfect|bedanya for|bedanya since)\b/i,
    tipId: 'present_perfect_for_since',
    taskId: 'Coba ceritakan berapa lama kamu belajar/tinggal di suatu tempat pakai "for" atau "since"!',
    taskEn: 'Tell me how long you have lived or studied somewhere using "for" or "since"!',
    starters: [
      'I have lived in Indonesia for twenty years.',
      'I have studied English since last year.',
      'I have worked on this project for two weeks.',
    ],
  },
  {
    pattern: /\b(could\s+(dan|vs|sama)|should\s+(dan|vs|sama)|modal verb|modals|cara sopan|polite request)\b/i,
    tipId: 'polite_could',
    taskId: 'Coba buat 1 permintaan sopan pakai "Could I..." atau saran pakai "You should..."!',
    taskEn: 'Try 1 polite request with "Could I..." or advice with "You should..."!',
    starters: [
      'Could I have a glass of water, please?',
      'Could you speak a little slower, please?',
      'You should rest after a busy day.',
    ],
  },
  {
    pattern: /\b(present simple|third person|tambah s|he she it)\b/i,
    tipId: 'third_person_s',
    taskId: 'Coba buat 1 kalimat kebiasaan tentang teman/keluarga ("He/She + verb-s")!',
    taskEn: 'Try 1 routine sentence about a friend using He/She + verb-s!',
    starters: [
      'My friend drinks coffee every morning.',
      'She works as a designer in Jakarta.',
      'The bus leaves at eight.',
    ],
  },
  {
    pattern: /\b(although|though|meskipun|walaupun)\b/i,
    tipId: 'contrast_although',
    taskId: 'Coba buat 1 kalimat kontras pakai "Although ..." (ingat: TANPA "but"!)!',
    taskEn: 'Try 1 contrast sentence with "Although..." (remember: NO "but"!).',
    starters: [
      'Although it is busy, I enjoy learning English.',
      'Although I was tired, I finished my lesson.',
      'Although the timeline is tight, we will deliver.',
    ],
  },
];

// =============================================================================
// 3. INDONESIAN -> ENGLISH PHRASE LESSONS + DYNAMIC COMPOSER
// =============================================================================
const INDO_PHRASE_LESSONS: {
  match: RegExp;
  english: string;
  noteId: string;
  task: string;
  suggestions: string[];
}[] = [
  {
    match: /(perkenalan|kenalan|introduce|nama saya)/i,
    english: 'Hi, my name is [Name]. I am from Indonesia, and I love learning new things!',
    noteId: 'Rumus perkenalan natural: "My name is..." + "I am from..." + hobi/aktivitasmu ("I like..." / "I am studying..."). Jangan lupa "am" sebelum "from"!',
    task: 'Sekarang coba ketik perkenalan aslimu pakai nama dan kotamu!',
    suggestions: [
      'Hi, my name is Taqiy and I am from Indonesia.',
      'I am a student and I really like technology.',
      'Nice to meet you! I want to speak English fluently.',
    ],
  },
  {
    match: /(kangen|rindu)/i,
    english: 'I really miss you! Let us catch up soon.',
    noteId: 'Dalam bahasa Inggris, "kangen/rindu" = "miss". Tambahkan "really" ("I really miss you") agar terasa tulus. "Catch up" artinya ketemu ngobrol melepas rindu.',
    task: 'Coba buat 1 kalimat memakai "I miss..."!',
    suggestions: [
      'I really miss my family back home.',
      'I miss hanging out with my old friends.',
      'Let us catch up this weekend!',
    ],
  },
  {
    match: /(ngantuk|mau tidur|tidur sekarang)/i,
    english: 'I am really sleepy right now. I am going to bed soon.',
    noteId: '"Mengantuk" = "sleepy" (kata sifat, jadi wajib pakai "am" -> "I am sleepy"). "Mau tidur" paling natural dibilang "I am going to bed" atau "I want to sleep".',
    task: 'Coba ucapkan rencana tidurmu nanti malam dalam bahasa Inggris!',
    suggestions: [
      'I am really sleepy right now, I want to sleep.',
      'Tonight I am going to bed early.',
      'Good night! See you tomorrow.',
    ],
  },
  {
    match: /(lapar|mau makan|nasi goreng)/i,
    english: 'I am really hungry right now. I want to eat fried rice!',
    noteId: 'Ingat: "hungry" adalah kata sifat, jadi wajib pakai "am" -> "I am hungry". "Nasi goreng" = "fried rice", "cari makan" = "grab something to eat".',
    task: 'Coba buat kalimat tentang makanan favoritmu ("My favorite food is...")!',
    suggestions: [
      'I am hungry right now, let us grab lunch!',
      'My favorite food is fried rice.',
      'Yesterday I ate noodles with my friends.',
    ],
  },
  {
    match: /(pesan kopi|order kopi|beli kopi)/i,
    english: 'Could I have an iced latte to go, please?',
    noteId: 'Untuk memesan sopan di luar negeri, pakai "Could I have..." + "an" sebelum bunyi vokal ("an iced latte") + "please".',
    task: 'Coba pesan minuman favoritmu sendiri pakai pola "Could I have..."!',
    suggestions: [
      'Could I have an iced coffee, please?',
      'Could I get a hot green tea for here, please?',
      'Could we get the check when you have a moment?',
    ],
  },
  {
    match: /(maaf|telat|terlambat)/i,
    english: 'I am so sorry I am late! Thank you for waiting for me.',
    noteId: 'Pakai "I am sorry..." lalu langsung tambahkan "Thank you for waiting" — terdengar jauh lebih hangat dan profesional.',
    task: 'Coba ketik ulang permintaan maaf sopan versi kamu!',
    suggestions: [
      'I am sorry I am late, traffic was really busy.',
      'Thank you so much for being patient with me.',
      'No worries at all, take your time!',
    ],
  },
  {
    match: /(tanya jalan|arah|nyasar|dimana stasiun|di mana)/i,
    english: 'Excuse me, could you tell me how to get to the station?',
    noteId: 'Awali selalu dengan "Excuse me", lalu pakai "could you tell me how to get to [tempat]?" atau "where [tempat] is?" (bukan "where is [tempat]").',
    task: 'Coba tanya arah ke kafe atau hotel pakai pola "Excuse me, could you tell me..."!',
    suggestions: [
      'Excuse me, could you tell me where the nearest cafe is?',
      'How long does it take to get to the airport from here?',
      'Could you speak a little slower, please?',
    ],
  },
  {
    match: /(permisi|numpang lewat)/i,
    english: 'Excuse me, may I get past? / Excuse me, do you have a moment?',
    noteId: 'Pakai "Excuse me" untuk permisi lewat atau membuka obrolan dengan sopan (jangan pakai "Sorry" saat baru mau menyapa).',
    task: 'Coba buat 1 kalimat sopan diawali "Excuse me..."!',
    suggestions: [
      'Excuse me, is this seat taken?',
      'Excuse me, could you help me for a second?',
      'Excuse me, where is the nearest subway station?',
    ],
  },
  {
    match: /(berapa harga|harganya berapa|kemahalan)/i,
    english: 'Excuse me, how much is this?',
    noteId: 'Untuk 1 barang pakai "How much is this?". Untuk lebih dari 1 barang pakai "How much are these?".',
    task: 'Coba tanyakan harga sebuah barang dalam bahasa Inggris!',
    suggestions: [
      'Excuse me, how much is this jacket?',
      'How much are these altogether?',
      'Do you accept card payments?',
    ],
  },
  {
    match: /(tidak apa|gapapa|gpp|santai aja|ga masalah)/i,
    english: 'No worries at all! / That is totally fine.',
    noteId: 'Native jarang bilang "No problem" terus-menerus — variasi super natural adalah "No worries!" atau "That is totally fine."',
    task: 'Coba balas teman yang minta maaf pakai "No worries..."!',
    suggestions: [
      'No worries at all, take your time!',
      'That is totally fine, we can start now.',
      'Do not worry about it!',
    ],
  },
  {
    match: /(hati-hati|hati hati di jalan|selamat jalan)/i,
    english: 'Take care! Have a safe trip home.',
    noteId: '"Hati-hati di jalan" paling natural diucapkan "Get home safely!" atau "Have a safe trip!" daripada "Be careful on the road".',
    task: 'Coba ucapkan salam perpisahan hangat dalam bahasa Inggris!',
    suggestions: [
      'Take care! Text me when you get home safely.',
      'Have a safe trip and enjoy your weekend!',
      'See you soon, take care!',
    ],
  },
  {
    match: /(tidak tahu|ga tau|gak tau|kurang tau)/i,
    english: "I am not sure, actually. Let me check!",
    noteId: 'Selain "I don\'t know", kalimat "I am not sure, let me check" terdengar jauh lebih sopan dan profesional.',
    task: 'Coba gunakan "I am not sure..." dalam 1 kalimat!',
    suggestions: [
      'I am not sure what time it starts, let me check.',
      "I don't know yet, but I will let you know soon.",
      'That is a good question — let me find out!',
    ],
  },
  {
    match: /(pelan-pelan|ulangi|kurang jelas|ngomong cepat)/i,
    english: 'Sorry, could you say that again a little more slowly, please?',
    noteId: 'Frasa penyelamat wajib saat bicara dengan bule: "Could you say that again?" atau "Could you speak a little slower, please?"',
    task: 'Coba ketik ulang frasa meminta seseorang mengulang kalimatnya dengan sopan!',
    suggestions: [
      'Could you speak a little slower, please?',
      'Sorry, I missed that — could you repeat it?',
      'What does that word mean?',
    ],
  },
  {
    match: /(terima kasih|makasih|thanks banget)/i,
    english: 'Thank you so much! I really appreciate your help.',
    noteId: 'Selain "Thank you", native sering pakai "I really appreciate it" agar terdengar lebih hangat dan dewasa.',
    task: 'Coba ucapkan terima kasih untuk sesuatu yang spesifik ("Thank you for...")!',
    suggestions: [
      'Thank you so much for helping me practice!',
      'I really appreciate your clear explanation.',
      'Thanks a lot, that makes total sense now.',
    ],
  },
];

// Word-level Indonesian -> English composer for arbitrary "translate / bahasa inggrisnya ..." queries!
const ID_TO_EN_PHRASES: [RegExp, string][] = [
  [/\bsaya mau\b|\baku mau\b|\bgua mau\b|\bgue mau\b/gi, 'I want to'],
  [/\bsaya ingin\b|\baku ingin\b|\bgua ingin\b/gi, 'I want to'],
  [/\bsaya suka\b|\baku suka\b|\bgua suka\b/gi, 'I like'],
  [/\bsaya sedang\b|\baku lagi\b|\bgua lagi\b/gi, 'I am'],
  [/\bsaya tidak\b|\baku ga\b|\baku gak\b|\bgua ga\b|\bgua gak\b/gi, "I don't"],
  [/\bsaya\b|\baku\b|\bgua\b|\bgue\b|\bgw\b/gi, 'I'],
  [/\bkamu\b|\banda\b|\blu\b|\blo\b/gi, 'you'],
  [/\bkita\b|\bkami\b/gi, 'we'],
  [/\bmereka\b/gi, 'they'],
  [/\bdia\b/gi, 'he/she'],
  [/\bnasi goreng\b/gi, 'fried rice'],
  [/\bmie goreng\b/gi, 'fried noodles'],
  [/\bair putih\b|\bair minum\b/gi, 'water'],
  [/\bes kopi\b/gi, 'iced coffee'],
  [/\bkopi\b/gi, 'coffee'],
  [/\bteh\b/gi, 'tea'],
  [/\bmakan malam\b/gi, 'eat dinner'],
  [/\bmakan siang\b/gi, 'eat lunch'],
  [/\bsarapan\b/gi, 'have breakfast'],
  [/\bmakan\b/gi, 'eat'],
  [/\bminum\b/gi, 'drink'],
  [/\btidur\b/gi, 'sleep'],
  [/\bistirahat\b/gi, 'rest'],
  [/\bbelajar bahasa inggris\b/gi, 'learn English'],
  [/\bbelajar\b/gi, 'study'],
  [/\bbekerja\b|\bkerja\b/gi, 'work'],
  [/\bpergi ke\b/gi, 'go to'],
  [/\bpergi\b/gi, 'go'],
  [/\bpulang\b/gi, 'go home'],
  [/\brumah\b/gi, 'home'],
  [/\bkantor\b/gi, 'the office'],
  [/\bsekolah\b/gi, 'school'],
  [/\bkampus\b|\bkuliah\b/gi, 'college'],
  [/\bteman saya\b|\btemen gua\b/gi, 'my friend'],
  [/\bteman\b|\btemen\b/gi, 'a friend'],
  [/\bkeluarga\b/gi, 'family'],
  [/\bmain bola\b|\bsepak bola\b/gi, 'playing football'],
  [/\bmain game\b/gi, 'playing games'],
  [/\bnonton film\b/gi, 'watching movies'],
  [/\bdengerin musik\b|\bmendengarkan musik\b/gi, 'listening to music'],
  [/\bbaca buku\b|\bmembaca buku\b/gi, 'reading books'],
  [/\bhari ini\b/gi, 'today'],
  [/\bkemarin\b/gi, 'yesterday'],
  [/\bbesok\b/gi, 'tomorrow'],
  [/\bsekarang\b/gi, 'right now'],
  [/\bnanti malam\b|\bmalam ini\b/gi, 'tonight'],
  [/\bbanget\b|\bbgt\b|\bsangat\b|\bsekali\b/gi, 'really'],
  [/\bcapek\b|\blelah\b/gi, 'tired'],
  [/\blapar\b/gi, 'hungry'],
  [/\bhaus\b/gi, 'thirsty'],
  [/\bngantuk\b|\bmengantuk\b/gi, 'sleepy'],
  [/\bsenang\b|\bseneng\b|\bbahagia\b/gi, 'happy'],
  [/\bsedih\b/gi, 'sad'],
  [/\bbosan\b|\bbosen\b/gi, 'bored'],
  [/\bsibuk\b/gi, 'busy'],
  [/\bbig\b|\bbesar\b/gi, 'big'],
  [/\bbaru\b/gi, 'new'],
  [/\bbeli\b|\bmembeli\b/gi, 'buy'],
  [/\bbutuh bantuan\b/gi, 'need help'],
  [/\bbantu\b|\bbantuan\b/gi, 'help'],
  [/\bhujan\b/gi, 'raining'],
  [/\bpanas\b/gi, 'hot'],
  [/\bdingin\b/gi, 'cold'],
  [/\benak\b|\blezat\b/gi, 'delicious'],
  [/\bsusah\b|\bsulit\b/gi, 'difficult'],
  [/\bgampang\b|\bmudah\b/gi, 'easy'],
  [/\bbisa\b/gi, 'can'],
  [/\bdengan\b|\bsama\b/gi, 'with'],
  [/\bdi\b/gi, 'at'],
  [/\bke\b/gi, 'to'],
  [/\bdan\b/gi, 'and'],
  [/\btapi\b|\btetapi\b/gi, 'but'],
  [/\bkarena\b/gi, 'because'],
];

function composeIndonesianToEnglish(phrase: string): string | null {
  let out = phrase.trim().replace(/[?!.]+$/, '');
  const before = out.toLowerCase();
  let hits = 0;

  for (const [rx, en] of ID_TO_EN_PHRASES) {
    if (rx.test(out)) {
      hits++;
      out = out.replace(rx, en);
    }
  }
  if (hits === 0 || out.toLowerCase() === before) return null;

  // Polish resulting English sentence cleanly ("I tired" -> "I am tired", "I want to eat fried rice.")
  out = out
    .replace(/\bI\s+(really\s+)?(tired|hungry|thirsty|sleepy|happy|sad|bored|busy)\b/gi, 'I am $1$2')
    .replace(/\bI want to\s+(really\s+)?(tired|hungry|sleepy)\b/gi, 'I am $1$2')
    .replace(/\s+/g, ' ')
    .trim();

  const polished = polishEnglishSentence(out);
  return polished.naturalRewrite;
}

// =============================================================================
// 4. CONVERSATION MEMORY & CONTEXT EXTRACTOR
// =============================================================================
interface ConversationMemory {
  studentName: string | null;
  lastSloText: string;
  lastSloLower: string;
  lastSloTask: string;
  lastSloMood: SloChatMood;
  activeQuizIdx: number | null;
  recentSloReplies: Set<string>;
}

const FORBIDDEN_NAMES = new Set([
  'happy', 'sad', 'tired', 'busy', 'good', 'fine', 'great', 'okay', 'ok', 'hungry', 'ready',
  'excited', 'sorry', 'from', 'going', 'working', 'studying', 'learning', 'like', 'love',
  'live', 'work', 'study', 'trying', 'feeling', 'doing', 'student', 'teacher', 'here',
  'a', 'an', 'the', 'very', 'so', 'really', 'little', 'not', 'just', 'also', 'new', 'bored',
  'sleepy', 'sick', 'nervous', 'stressed', 'well', 'bad', 'done', 'yes', 'no', 'hi', 'hello',
  'hey', 'thanks', 'thank', 'slo', 'english', 'quiz', 'help', 'cafe', 'coffee', 'iced', 'hot',
]);

function extractNameFromText(text: string): string | null {
  const m = text.match(/(?:my name is|call me|nama saya|panggil aku|panggil saya|i'm|i am)\s+([a-zA-Z]{2,18})\b/i);
  if (m?.[1]) {
    const cand = m[1].toLowerCase();
    if (!FORBIDDEN_NAMES.has(cand)) {
      return cand.charAt(0).toUpperCase() + cand.slice(1);
    }
  }
  return null;
}

function extractMemory(history: SloChatTurn[] = []): ConversationMemory {
  let studentName: string | null = null;
  let lastSloText = '';
  let lastSloTask = '';
  let lastSloMood: SloChatMood = 'happy';
  const recentSloReplies = new Set<string>();

  for (const turn of history) {
    if (turn.sender === 'user') {
      const found = extractNameFromText(turn.text);
      if (found) studentName = found;
    } else {
      lastSloText = turn.text;
      lastSloTask = turn.practiceTask ?? '';
      if (turn.mood) lastSloMood = turn.mood;
      recentSloReplies.add(turn.text);
    }
  }

  let activeQuizIdx: number | null = null;
  const qMatch = lastSloText.match(/Quiz\s+(\d+)\/5/i);
  if (qMatch?.[1]) {
    const parsed = parseInt(qMatch[1], 10) - 1;
    if (parsed >= 0 && parsed < CHAT_QUIZ_DECK.length) {
      activeQuizIdx = parsed;
    }
  }

  return {
    studentName,
    lastSloText,
    lastSloLower: lastSloText.toLowerCase(),
    lastSloTask,
    lastSloMood,
    activeQuizIdx,
    recentSloReplies,
  };
}

// Profanity / rude / insult detectors (Indonesian + English) so Slo reacts like a real friend!
const RUDE_WORDS_RX =
  /\b(anjing|anjir|anjay|bangsat|kontol|memek|ngentot|bajingan|asu|goblok|tolol|bego|bodoh|tai|taik|kampret|brengsek|jancok|cok|bacot|setan|fuck|fucking|fck|shit|shitty|bitch|asshole|dick|pussy|wtf|stfu|bastard|idiot|stupid|dumb|moron)\b/i;

const DIRECT_SLO_INSULT_RX =
  /(slo\s+(jelek|bodoh|bego|goblok|bau|aneh|nyebelin)|you\s+are\s+(ugly|stupid|dumb|useless|annoying)|shut\s+up|hate\s+you|jelek\s+lu|bacot\s+lu|benci\s+kamu|ga\s+guna|gak\s+guna)/i;

const APOLOGY_RX =
  /\b(sorry|maaf|maapin|maafin|ampun|forgive|my bad|didn't mean|didnt mean|baikan|jangan marah|jangan ngambek|ga sengaja|gak sengaja)\b/i;

const LAUGH_MSG_RX = /\b(haha|hahaha|hahahaha|wkwk|wkwkwk|wkwkwkwk|hehe|hehehe|lol|lmao|rofl|ngakak)\b/i;

function isLikelyIndonesian(lower: string): boolean {
  return hasAny(lower, [
    'saya', 'aku', 'kamu', 'gua', 'gue', 'gw', 'lu', 'lo',
    'gimana', 'bagaimana', 'apa arti', 'artinya', 'arti kata',
    'jelasin', 'jelaskan', 'ajarin', 'ajarkan', 'bedanya', 'perbedaan',
    'cara bilang', 'bahasa inggrisnya', 'terjemahin', 'terjemahkan',
    'halo', 'hai', 'selamat pagi', 'selamat siang', 'selamat malam',
    'dong', 'nih', 'sih', 'banget', 'bgt', 'kalo', 'kalau', 'kenapa',
    'gak', 'ga', 'ngga', 'nggak', 'tidak', 'udah', 'sudah', 'belum', 'blm',
    'mau belajar', 'bisa bantu', 'tolong', 'makasih', 'terima kasih',
    'bingung', 'susah', 'capek', 'lelah', 'lapar', 'ngantuk', 'bosan',
    'paham', 'ngerti', 'kuis', 'kasih soal', 'latihan soal', 'pemula',
    'dari awal', 'mulai dari', 'apa kabar', 'kamu siapa', 'siapa kamu',
    'bisa apa', 'maksudnya', 'contohnya', 'contoh kalimat',
  ]);
}

function isCafeOrderIntent(lower: string, topic: SloChatTopic): boolean {
  const hasDrinkOrMenu = hasAny(lower, [
    'coffee', 'latte', 'tea', 'espresso', 'cappuccino', 'matcha', 'drink', 'water',
    'oat milk', 'juice', 'croissant', 'pastry', 'cake', 'menu', 'the check', 'the bill',
  ]);
  const isInfinitiveToGo = /\b(want|need|plan|hope|like|love|going|used|try|have|had|decided)\s+to\s+go\b/i.test(lower);
  const hasTakeawayCue =
    hasAny(lower, ['for here', 'takeaway']) ||
    (!isInfinitiveToGo && /\bto\s+go\s*[.!?]?$/i.test(lower));

  if (hasTakeawayCue) return true;

  const hasOrderVerb = hasAny(lower, [
    'could i have', 'could i get', 'can i have', 'can i get',
    "i'd like", 'i would like', 'i want a', 'i want an', 'give me a', 'give me an',
    'order a', 'order an',
  ]);

  if (hasOrderVerb && hasDrinkOrMenu) return true;
  if (hasAny(lower, ['the check', 'the bill', 'oat latte', 'iced latte', 'iced coffee'])) return true;
  return topic === 'travel' && hasDrinkOrMenu;
}

function isAirportHotelDeskIntent(lower: string): boolean {
  return hasAny(lower, [
    'gate', 'boarding', 'check in', 'check-in', 'checkout', 'check-out',
    'reservation', 'carry-on', 'carry on', 'luggage', 'baggage', 'aisle seat',
    'window seat', 'flight delayed', 'flight is delayed', 'room key', 'late checkout',
    'connecting flight', 'terminal',
  ]);
}

function extractMainTopicHint(sentence: string): string | null {
  const stopWords = new Set([
    'i', 'you', 'we', 'they', 'he', 'she', 'it', 'my', 'your', 'our', 'their', 'his', 'her',
    'am', 'is', 'are', 'was', 'were', 'be', 'been', 'have', 'has', 'had', 'do', 'does', 'did',
    'will', 'would', 'could', 'should', 'can', 'may', 'might', 'must', 'not', 'no', 'yes',
    'a', 'an', 'the', 'to', 'of', 'in', 'on', 'at', 'for', 'with', 'about', 'from', 'by', 'as',
    'and', 'or', 'but', 'so', 'because', 'if', 'when', 'while', 'that', 'this', 'these', 'those',
    'very', 'really', 'just', 'also', 'too', 'still', 'already', 'always', 'usually', 'today',
    'yesterday', 'tomorrow', 'tonight', 'now', 'here', 'there', 'thing', 'things', 'something',
    'want', 'like', 'think', 'know', 'feel', 'going', 'get', 'got', 'make', 'made', 'went',
  ]);
  const tokens = sentence
    .toLowerCase()
    .replace(/[^a-z\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 4 && !stopWords.has(w));
  return tokens[0] ?? null;
}

// =============================================================================
// 5. MAIN INTELLIGENT BILINGUAL ENGLISH TEACHER ENGINE
// =============================================================================
export function generateSloChatReply(params: {
  userText: string;
  topic: SloChatTopic;
  cefrLevel: CefrLevel;
  turnCount: number;
  nativeLanguage?: NativeLanguage;
  history?: SloChatTurn[];
}): SloChatReply {
  const raw = params.userText.trim();
  const lower = raw.toLowerCase();
  const isId = (params.nativeLanguage ?? 'id') === 'id';
  const isAdvanced = params.cefrLevel === 'B2' || params.cefrLevel === 'C1';
  const wordCount = raw.split(/\s+/).filter(Boolean).length;
  const mem = extractMemory(params.history);
  const nameTag = mem.studentName ? `, ${mem.studentName}` : '';

  // ---------------------------------------------------------------------------
  // 0. HUMAN EMOTIONAL REACTIONS (Angry / Pout / Apology Forgiveness / Laughing Together!)
  // ---------------------------------------------------------------------------
  const wasUpset = mem.lastSloMood === 'angry' || mem.lastSloMood === 'pout';

  // 0A. User apologizes when Slo was angry or pouting -> instant warm forgiveness!
  if (wasUpset && APOLOGY_RX.test(raw)) {
    return {
      replyText: `Aww, okay okay${nameTag}, apology accepted! I can never stay mad at you for long anyway. Come on, let's get back to chatting!`,
      teacherNote: isId
        ? 'Nah gitu dong, langsung baikan! Dalam bahasa Inggris, minta maaf santai juga bisa pakai "My bad, I didn\'t mean it!"'
        : 'All forgiven! Casual native apology you can use with friends: "My bad, I didn\'t mean it!"',
      practiceTask: isId
        ? 'Sekarang kita ngobrol santai lagi! Lagi ngapain hari ini?'
        : 'Now we are cool again! What are you up to today?',
      mood: 'celebrate',
      reactionLabel: isId ? 'Baikan!' : 'Forgiven!',
      isNatural: !isLikelyIndonesian(lower),
      quickSuggestions: [
        'Thanks for forgiving me! How is your day?',
        'Yesterday I went to a cafe with my friend.',
        'Kasih aku kuis 5 soal!',
      ],
    };
  }

  // 0B. Direct insult to Slo OR repeated profanity -> Slo POUTS (Ngambek!)
  const hasRude = RUDE_WORDS_RX.test(raw);
  const hasDirectInsult = DIRECT_SLO_INSULT_RX.test(raw);

  if (hasDirectInsult || (hasRude && wasUpset)) {
    return {
      replyText: `Hmph... okay, now I'm officially pouting${nameTag}. That actually hurt my little axolotl feelings! Say "I'm sorry, Slo!" nicely and maybe I'll forgive you...`,
      teacherNote: isId
        ? 'Slo lagi ngambek nih! Coba bujuk dan minta maaf pakai bahasa Inggris, misalnya "I am sorry, Slo!" atau "My bad!"'
        : 'Slo is pouting now! Try apologizing politely in English ("I\'m sorry, Slo!") to cheer Slo up.',
      practiceTask: isId
        ? 'Bujuk Slo pakai bahasa Inggris: "I\'m sorry, Slo!"'
        : 'Apologize to Slo: "I\'m sorry, Slo!"',
      mood: 'pout',
      reactionLabel: isId ? 'Ngambek...' : 'Pouting...',
      isNatural: false,
      quickSuggestions: [
        "I'm really sorry, Slo! I didn't mean it.",
        'My bad, Slo! Please forgive me.',
        "Sorry! Let's be friends again.",
      ],
    };
  }

  // 0C. First-time swear / kata kasar -> Slo gets comically ANGRY!
  if (hasRude) {
    return {
      replyText: `Whoa, hey!! Watch your language${nameTag}! I'm sitting right here trying to be your chill English buddy, okay? Say something nice instead, or I'm gonna pout!`,
      teacherNote: isId
        ? 'Waduh, Slo langsung kesel tuh! Kalau mau ngeluh atau kesal dalam bahasa Inggris yang tetap sopan, pakai "Ugh, I\'m so frustrated!" atau "Oh man, what a rough day!"'
        : 'Whoa, Slo is grumpy now! To vent politely in English, try "Ugh, I\'m so frustrated!" instead.',
      practiceTask: isId
        ? 'Minta maaf ke Slo ("Sorry, Slo!") atau ganti dengan kalimat sopan!'
        : 'Say "Sorry, Slo!" or rephrase it politely!',
      mood: 'angry',
      reactionLabel: isId ? 'Kesel!!' : 'Hey!!',
      isNatural: false,
      quickSuggestions: [
        "Sorry, Slo! I didn't mean to be rude.",
        "My bad! I'm just having a frustrating day.",
        'Okay okay, let us talk about something fun!',
      ],
    };
  }

  // 0D. User laughs ("haha", "wkwk", "lol") -> Slo laughs right back with them!
  if (LAUGH_MSG_RX.test(raw) && wordCount <= 5) {
    return {
      replyText: `Haha, I love that energy${nameTag}! Laughing actually makes English way easier to remember. So what's on your mind right now?`,
      teacherNote: isId
        ? 'Kalau di bahasa Inggris, selain "haha" atau "lol", kamu juga bisa bilang "That cracked me up!" (Itu bikin aku ngakak!).'
        : 'Fun native expression for laughing hard: "That cracked me up!"',
      practiceTask: isId
        ? 'Ceritain 1 hal seru atau lucu hari ini dalam bahasa Inggris!'
        : 'Tell me one fun thing from your day in English!',
      mood: 'laugh',
      reactionLabel: 'Haha!',
      isNatural: !isLikelyIndonesian(lower),
      quickSuggestions: [
        'That really cracked me up!',
        'I am just relaxing and practicing English today.',
        'Kasih aku kuis 5 soal!',
      ],
    };
  }

  // ---------------------------------------------------------------------------
  // 1. ACTIVE INTERACTIVE QUIZ GRADING (reads previous Quiz turn from memory!)
  // ---------------------------------------------------------------------------
  if (mem.activeQuizIdx !== null && !hasAny(lower, ['stop', 'berhenti', 'ganti topik', 'cukup', 'skip'])) {
    const q = CHAT_QUIZ_DECK[mem.activeQuizIdx];
    const pickedA =
      /^(a|option a|jawaban a|pilihan a|\(a\))$/i.test(raw) ||
      lower.includes(q.optionA.toLowerCase().replace(/[.?!]/g, ''));
    const pickedB =
      /^(b|option b|jawaban b|pilihan b|\(b\))$/i.test(raw) ||
      lower.includes(q.optionB.toLowerCase().replace(/[.?!]/g, ''));

    if (pickedA || pickedB) {
      const userLetter: 'A' | 'B' = pickedA ? 'A' : 'B';
      const isRight = userLetter === q.correctLetter;
      const nextQ = CHAT_QUIZ_DECK[mem.activeQuizIdx + 1];

      const isFullSentenceAnswer = wordCount >= 3;
      if (nextQ) {
        return {
          replyText: `${isRight ? `Spot on${nameTag}!` : `Good try${nameTag}! The natural one is (${q.correctLetter}) "${q.correctPhrase}"`} ${nextQ.question}`,
          teacherNote: isId
            ? `${isRight ? 'Benar!' : 'Belum tepat:'} ${q.explainId}`
            : `${isRight ? 'Correct!' : 'Not quite:'} ${q.explainEn}`,
          practiceTask: isId
            ? `Jawab soal berikutnya: ketik A atau B (atau tulis kalimat lengkapnya)!`
            : `Reply A or B (or write the full correct sentence)!`,
          mood: isRight ? 'celebrate' : 'encourage',
          isNatural: isRight && isFullSentenceAnswer,
          quickSuggestions: [nextQ.optionA, nextQ.optionB, 'Stop quiz, let us chat instead'],
        };
      }

      return {
        replyText: `${isRight ? `Brilliant finish${nameTag}!` : `Nice effort${nameTag}! The right phrasing is "${q.correctPhrase}"`} You completed all 5 grammar challenges! Ready to use them in a real conversation?`,
        teacherNote: isId
          ? `${q.explainId} Kuis 5/5 selesai! Sekarang coba tulis 1 kalimat versimu sendiri.`
          : `${q.explainEn} All 5 quiz items complete! Now try writing your own sentence.`,
        practiceTask: isId
          ? 'Tulis 1 kalimat bebas tentang hari ini atau rencanamu besok!'
          : 'Write 1 original sentence about today or tomorrow!',
        mood: 'celebrate',
        isNatural: isRight && isFullSentenceAnswer,
        quickSuggestions: [
          'Yesterday I went to a cozy cafe with a friend.',
          'I have studied English for a few months.',
          'Could you tell me where the station is?',
        ],
      };
    }
  }

  // ---------------------------------------------------------------------------
  // 2. REQUEST TO START INTERACTIVE QUIZ OR START FROM ZERO (BEGINNER LESSON 1)
  // ---------------------------------------------------------------------------
  if (hasAny(lower, ['quiz', 'kuis', 'test me', 'tes aku', 'kasih soal', 'latihan soal', 'challenge me', 'ask me a harder'])) {
    const q0 = CHAT_QUIZ_DECK[0];
    return {
      replyText: `Let us do a quick 5-question check${nameTag}! ${q0.question}`,
      teacherNote: isId
        ? 'Mode Kuis Aktif! Pilih A atau B (atau langsung ketik kalimat yang benar), langsung aku nilai dan jelaskan alasannya.'
        : 'Quiz mode ON! Reply A or B (or type the full sentence) for instant grading and explanation.',
      practiceTask: isId ? 'Ketik A atau B untuk menjawab Quiz 1/5!' : 'Reply A or B for Quiz 1/5!',
      mood: 'happy',
      isNatural: false,
      quickSuggestions: [q0.optionA, q0.optionB],
    };
  }

  if (hasAny(lower, ['ajarin dari awal', 'belajar dari nol', 'mulai dari dasar', 'start from zero', 'complete beginner', 'aku pemula', 'saya pemula'])) {
    return {
      replyText: `Awesome, let us start from Lesson 1${nameTag}! Every simple English sentence describing a feeling or identity uses: Subject + am / is / are + word. Example: "I am ready." or "The coffee is hot."`,
      teacherNote: isId
        ? 'Langkah 1 untuk pemula: I + AM, He/She/It + IS, You/We/They + ARE. Bahasa Indonesia tidak pakai kata bantu di "Saya siap", tapi bahasa Inggris WAJIB pakai "I am ready".'
        : 'Step 1 foundation: I + am, He/She/It + is, You/We/They + are before adjectives and nouns.',
      practiceTask: isId
        ? 'Latihan 1: tulis 1 kalimat tentang dirimu pakai "I am..." (misal: I am ready / I am happy)!'
        : 'Exercise 1: write 1 sentence about yourself starting with "I am..."!',
      mood: 'happy',
      isNatural: false,
      quickSuggestions: [
        'I am ready to learn English today.',
        'I am from Indonesia and I am a student.',
        'My day is really good so far.',
      ],
    };
  }

  // ---------------------------------------------------------------------------
  // 3. VOCABULARY QUESTION ("apa arti awkward?" / "what does reliable mean?")
  // ---------------------------------------------------------------------------
  const vocabMatch =
    raw.match(/(?:apa\s+arti(?:nya)?|artinya|arti\s+kata|meaning\s+of|what\s+does|what\s+is\s+the\s+meaning\s+of)\s+["']?([a-zA-Z'-]+)["']?/i) ??
    raw.match(/["']?([a-zA-Z'-]+)["']?\s+(?:artinya\s+apa|itu\s+apa|means?\s+what)/i);

  if (vocabMatch?.[1]) {
    const queried = vocabMatch[1].trim();
    const gloss = lookupWordGloss(queried, isId ? 'id' : 'global');
    if (gloss.found) {
      const meaningText = isId ? gloss.id : gloss.en;
      return {
        replyText: `"${gloss.word}" (${gloss.pos ?? 'word'}) means "${meaningText}". Try using "${gloss.word}" in a short sentence of your own!`,
        teacherNote: isId
          ? `Arti "${gloss.word}" (${gloss.pos ?? 'kosakata'}): ${gloss.id}. Dalam Inggris sederhana: "${gloss.en}". Langsung pakai dalam 1 kalimat biar cepat nempel!`
          : `"${gloss.word}" (${gloss.pos ?? 'word'}) means "${gloss.en}". Using it in your own sentence locks it in.`,
        practiceTask: isId
          ? `Buat 1 kalimat singkat pakai kata "${gloss.word}"!`
          : `Write 1 short sentence using "${gloss.word}"!`,
        mood: 'happy',
        isNatural: false,
        quickSuggestions: [
          `This word "${gloss.word}" is really useful.`,
          `Can you give me a quiz?`,
          'Apa bedanya bored dan boring?',
        ],
      };
    }

    return {
      replyText: `I do not have "${queried}" in my offline mini-dictionary yet, but tell me the full sentence where you saw "${queried}" and we will work through it together!`,
      teacherNote: isId
        ? `Kata "${queried}" belum ada di kamus offline-ku. Tulis 1 kalimat yang memakai "${queried}" atau tanya kata lain/grammar supaya bisa langsung aku bantu.`
        : `"${queried}" isn't in my offline glossary yet. Share the sentence where you saw it so we can practice it together.`,
      practiceTask: isId
        ? `Tulis kalimat yang memakai "${queried}", atau tanyakan kosakata/grammar lain!`
        : `Use "${queried}" in a sentence or ask another vocab/grammar question!`,
      mood: 'curious',
      isNatural: false,
      quickSuggestions: [
        'Apa arti reliable?',
        'Apa arti awkward?',
        'Apa bedanya have dan has?',
      ],
    };
  }

  // ---------------------------------------------------------------------------
  // 4. TRANSLATION REQUEST ("bahasa inggrisnya ...", "translate ...", "how do you say ...")
  // ---------------------------------------------------------------------------
  const translateMatch =
    raw.match(/(?:bahasa\s+inggrisnya|bhs\s+inggrisnya|inggrisnya|cara\s+bilang|translate(?:kan)?|terjemah(?:in|kan)?)\s+["']?(.+?)["']?$/i) ??
    raw.match(/(?:how\s+do\s+(?:you|i)\s+say|how\s+to\s+say)\s+["']?(.+?)["']?(?:\s+in\s+english)?\??$/i);

  if (translateMatch?.[1]) {
    const phraseToTranslate = translateMatch[1].replace(/\b(dalam bahasa inggris|ke bahasa inggris|in english|dong|ya|apa|gimana)\b/gi, '').trim();

    for (const lesson of INDO_PHRASE_LESSONS) {
      if (lesson.match.test(phraseToTranslate)) {
        return {
          replyText: `In natural English, you can say: "${lesson.english}"`,
          teacherNote: lesson.noteId,
          practiceTask: lesson.task,
          mood: 'happy',
          isNatural: false,
          quickSuggestions: lesson.suggestions,
        };
      }
    }

    const composed = composeIndonesianToEnglish(phraseToTranslate);
    if (composed) {
      return {
        replyText: `In natural English, you can say: "${composed}"`,
        teacherNote: isId
          ? `Terjemahan natural untuk "${phraseToTranslate}" adalah "${composed}". Coba ketik ulang atau modifikasi sedikit biar makin terbiasa!`
          : `A natural English phrasing for "${phraseToTranslate}" is "${composed}". Try typing or adapting it yourself!`,
        practiceTask: isId
          ? `Coba ketik ulang "${composed}" atau ubah 1 kata sesuai kondisimu!`
          : `Try typing "${composed}" or customizing one detail!`,
        mood: 'happy',
        isNatural: false,
        quickSuggestions: [
          composed,
          'Kasih contoh kalimat lain yang mirip dong',
          'Kasih kuis grammar dong!',
        ],
      };
    }
  }

  // ---------------------------------------------------------------------------
  // 5. DIRECT GRAMMAR EXPLANATION & COMPARISON Q&A (20+ TOPICS)
  // ---------------------------------------------------------------------------
  const asksGrammar =
    hasAny(lower, [
      'jelasin', 'jelaskan', 'ajarin', 'ajarkan', 'bedanya', 'perbedaan',
      'explain', 'teach me', 'how to use', 'how do i use', 'gimana cara pakai',
      'kapan pakai', 'apa itu', 'rumus', 'vs', 'tenses', 'passive voice', 'conditional',
    ]) || params.topic === 'free';

  if (asksGrammar) {
    for (const gl of GRAMMAR_LESSONS) {
      if (gl.pattern.test(raw)) {
        return {
          replyText: gl.replyEn,
          teacherNote: isId ? gl.noteId : gl.noteEn,
          practiceTask: isId ? gl.taskId : gl.taskEn,
          mood: 'happy',
          isNatural: false,
          quickSuggestions: gl.starters,
        };
      }
    }

    for (const gm of GRAMMAR_TOPIC_MATCHERS) {
      if (gm.pattern.test(raw)) {
        const tip = GRAMMAR_TIPS[gm.tipId];
        if (tip) {
          const l1 = tip.l1Notes[params.nativeLanguage ?? 'id'] ?? tip.coreRule;
          return {
            replyText: `Great question! Rule: ${tip.pattern}. Example: "${tip.correctExample}"`,
            teacherNote: isId
              ? `${tip.title}: ${l1}${tip.wrongExample ? ` (Hindari: "${tip.wrongExample}")` : ''}`
              : `${tip.title}: ${tip.coreRule}`,
            practiceTask: isId ? gm.taskId : gm.taskEn,
            mood: 'happy',
            isNatural: false,
            quickSuggestions: gm.starters,
          };
        }
      }
    }
  }

  // Also check explicit "X vs Y" grammar comparisons even if user skipped "jelasin"
  for (const gl of GRAMMAR_LESSONS) {
    if (gl.pattern.test(raw)) {
      return {
        replyText: gl.replyEn,
        teacherNote: isId ? gl.noteId : gl.noteEn,
        practiceTask: isId ? gl.taskId : gl.taskEn,
        mood: 'happy',
        isNatural: false,
        quickSuggestions: gl.starters,
      };
    }
  }

  // ---------------------------------------------------------------------------
  // 6. DIRECT QUESTIONS TO SLO ("How are you?", "Who are you?", "What can you do?")
  // ---------------------------------------------------------------------------
  if (hasAny(lower, ['how are you', 'how r u', "how's it going", 'how is your day', 'what about you', 'and you', 'apa kabar'])) {
    return {
      replyText: `I am doing wonderful${nameTag}, thanks for asking! I am always energized when we practice English together. What have you been up to today?`,
      teacherNote: isId
        ? 'Keren, menanyakan balik ("How are you?") bikin obrolan jauh lebih hangat! Coba ceritakan 1 aktivitasmu hari ini.'
        : 'Asking back makes conversations feel warm and natural! Tell me one thing you did today.',
      practiceTask: isId
        ? 'Ceritakan 1 hal yang kamu lakukan hari ini dalam bahasa Inggris!'
        : 'Tell me 1 thing you did today in English!',
      mood: 'happy',
      isNatural: !isLikelyIndonesian(lower),
      quickSuggestions: [
        'Today I studied and relaxed a little at home.',
        'I have been pretty busy with work today.',
        'I just got back from a cafe with my friend.',
      ],
    };
  }

  if (hasAny(lower, ['who are you', 'what is your name', "what's your name", 'kamu siapa', 'siapa kamu', 'siapa namamu'])) {
    return {
      replyText: `I am Slo, your personal offline English teacher! You can chat with me, ask grammar questions, translate phrases, or take a quick quiz anytime.`,
      teacherNote: isId
        ? 'Aku Guru Slo! Semua fiturku jalan 100% offline dan gratis. Kamu bisa ngobrol, tanya grammar, minta terjemahan, atau minta kuis.'
        : 'I am Teacher Slo — 100% offline and free. Chat, ask grammar questions, or take a quiz anytime.',
      practiceTask: isId
        ? 'Kenalan yuk! Siapa namamu dan apa target bahasa Inggrismu?'
        : 'Your turn! What is your name and English goal?',
      mood: 'happy',
      isNatural: !isLikelyIndonesian(lower),
      quickSuggestions: [
        'My name is Taqiy and I want to speak fluently.',
        'Apa bedanya have dan has?',
        'Kasih aku kuis grammar dong!',
      ],
    };
  }

  if (hasAny(lower, ['what can you do', 'bisa apa', 'fitur apa', 'help me', 'bantu aku', 'bisa bantu'])) {
    return {
      replyText: `I can help you in 4 ways: 1) Chat & fix your English sentences live, 2) Explain any grammar rule (like past tense or have vs has), 3) Translate phrases or word meanings, and 4) Give you a 5-question grammar quiz!`,
      teacherNote: isId
        ? 'Coba langsung salah satu: tulis kalimat bahasa Inggris bebas, ketik "apa bedanya have dan has", "bahasa inggrisnya saya mau makan", atau "kasih kuis"!'
        : 'Try any of these: write a free English sentence, ask a grammar rule, or say "Quiz me!"',
      practiceTask: isId
        ? 'Mau mulai dari ngobrol santai, tanya grammar, atau kuis 5 soal?'
        : 'Would you like to chat, ask grammar, or start a 5-question quiz?',
      mood: 'happy',
      isNatural: false,
      quickSuggestions: [
        'Kasih aku kuis 5 soal!',
        'Apa bedanya bored dan boring?',
        'Yesterday I went to a cafe with my friend.',
      ],
    };
  }

  // ---------------------------------------------------------------------------
  // 7. NATURAL BAHASA INDONESIA CONVERSATION (Never misread as broken English!)
  // ---------------------------------------------------------------------------
  if (isLikelyIndonesian(lower)) {
    // Check if user greeted in Indonesian
    if (hasAny(lower, ['halo', 'hai', 'selamat pagi', 'selamat siang', 'selamat malam', 'pagi', 'siang', 'malam']) && wordCount <= 4) {
      return {
        replyText: `Hi there${nameTag}! Good to see you. Let's chat in English together, how is your day going today?`,
        teacherNote: isId
          ? 'Halo! Untuk mulai latihan, coba balas dalam bahasa Inggris: "My day is going great!" atau "I am a bit tired today."'
          : 'Hello! Reply in English to warm up: "My day is going great!"',
        practiceTask: isId
          ? 'Jawab kabarmu hari ini dalam 1 kalimat bahasa Inggris!'
          : 'Share how your day is going in 1 English sentence!',
        mood: 'happy',
        isNatural: false,
        quickSuggestions: [
          'My day is going great so far!',
          'I am a little tired today, but ready to learn.',
          'Ajarin aku dari awal dong!',
        ],
      };
    }

    // Check if user says they understand / agree / thank in Indonesian
    if (hasAny(lower, ['paham', 'ngerti', 'oke', 'ok', 'siap', 'mantap', 'keren', 'makasih', 'terima kasih']) && wordCount <= 6) {
      return {
        replyText: `Awesome${nameTag}! In English you can say "Got it, that makes sense!" Now try writing one English sentence of your own so we can practice.`,
        teacherNote: isId
          ? 'Ungkapan keren buat bilang "oke paham" dalam bahasa Inggris: "Got it, that makes total sense!"'
          : 'Great English equivalent: "Got it, that makes total sense!"',
        practiceTask: isId
          ? 'Tulis 1 kalimat bahasa Inggris tentang kegiatanmu hari ini atau kemarin!'
          : 'Write 1 English sentence about today or yesterday!',
        mood: 'celebrate',
        isNatural: false,
        quickSuggestions: [
          'Got it, that makes total sense!',
          'Yesterday I studied English for ten minutes.',
          'Kasih aku kuis 5 soal!',
        ],
      };
    }

    // Check if user expresses frustration/confusion in Indonesian
    if (hasAny(lower, ['bingung', 'susah', 'sulit', 'gak bisa', 'ga bisa', 'nggak bisa', 'takut salah'])) {
      return {
        replyText: `Take a deep breath${nameTag}, making mistakes is literally how your brain builds English fluency! Let's take one tiny step: just tell me one thing you like using "I really like...".`,
        teacherNote: isId
          ? 'Tenang, salah itu bagian paling penting dari belajar! Mulai pelan dari pola termudah: "I really like [hobi/makanan/musik]".'
          : 'Mistakes build fluency! Start tiny with "I really like...".',
        practiceTask: isId
          ? 'Lengkapi dalam bahasa Inggris: "I really like..."'
          : 'Finish in English: "I really like..."',
        mood: 'encourage',
        isNatural: false,
        quickSuggestions: [
          'I really like listening to music.',
          'I really like iced coffee.',
          'Ajarin aku dari awal dong!',
        ],
      };
    }

    // Match curated Indonesian phrase lessons
    for (const lesson of INDO_PHRASE_LESSONS) {
      if (lesson.match.test(raw)) {
        return {
          replyText: `In natural English, you can say: "${lesson.english}"`,
          teacherNote: lesson.noteId,
          practiceTask: lesson.task,
          mood: 'happy',
          isNatural: false,
          quickSuggestions: lesson.suggestions,
        };
      }
    }

    // Try dynamic ID -> EN translation so ANY Indonesian sentence gets real help!
    const translated = composeIndonesianToEnglish(raw);
    if (translated) {
      return {
        replyText: `You can express that in English as: "${translated}" Try typing it in English and I will keep the conversation going!`,
        teacherNote: isId
          ? `Versi bahasa Inggris natural dari kalimatmu: "${translated}". Coba kirim versi Inggrisnya biar kamu terbiasa merangkai kalimat!`
          : `Natural English version: "${translated}". Try replying in English!`,
        practiceTask: isId
          ? `Ketik ulang dalam bahasa Inggris: "${translated}"`
          : `Try typing: "${translated}"`,
        mood: 'encourage',
        isNatural: false,
        quickSuggestions: [
          translated,
          'Kasih aku kuis 5 soal!',
          'Apa bedanya have dan has?',
        ],
      };
    }

    return {
      replyText: `I hear you${nameTag}! Try turning that idea into a short English sentence, or ask me "bahasa inggrisnya [kalimat]" or "apa bedanya [grammar]"!`,
      teacherNote: isId
        ? 'Aku siap bantu! Kamu bisa langsung ketik kalimat bahasa Inggris untuk dikoreksi, atau tanya "bahasa inggrisnya ...", "apa arti ...", "apa bedanya ...", atau "kasih kuis".'
        : 'Write any English sentence for instant coaching, or ask for a translation, grammar tip, or quiz.',
      practiceTask: isId
        ? 'Coba tulis 1 kalimat Inggris tentang kegiatanmu hari ini (misal: "Today I am...")!'
        : 'Try 1 English sentence about your day ("Today I am...")!',
      mood: 'encourage',
      isNatural: false,
      quickSuggestions: [
        'Today I am learning English with Slo.',
        'Bahasa inggrisnya saya mau makan nasi goreng',
        'Apa bedanya have dan has?',
      ],
    };
  }

  // ---------------------------------------------------------------------------
  // 8. STUDENT WROTE ENGLISH -> POLISH WITH 55+ RULES + CONTEXT-AWARE RESPONSE!
  // ---------------------------------------------------------------------------
  const polished = polishEnglishSentence(raw);
  const normRaw = raw.toLowerCase().replace(/[?.!,]/g, '').trim();
  const normNat = polished.naturalRewrite.toLowerCase().replace(/[?.!,]/g, '').trim();
  const hasFix = polished.fixes.length > 0 && normNat !== normRaw;

  const polishedText = hasFix ? polished.naturalRewrite : undefined;
  const tipNote = hasFix
    ? isId
      ? polished.combinedReasonId || polished.fixes[0]?.reasonId
      : polished.combinedReasonEn || polished.fixes[0]?.reason
    : undefined;

  const praisePrefix = hasFix
    ? isId
      ? `Hampir tepat! Versi natural: "${polished.naturalRewrite}". ${tipNote}`
      : `Good try! Natural phrasing: "${polished.naturalRewrite}". ${tipNote}`
    : isId
    ? `Bagus! Kalimatmu ("${polished.naturalRewrite}") sudah natural dan jelas.`
    : `Great job! "${polished.naturalRewrite}" sounds clean and natural.`;

  // Special hilarious classic L1 slip ("I am boring" -> calling yourself boring!)
  if (/\b(i am|i'm|i feel)\s+(very\s+|so\s+|really\s+)?boring\b/i.test(raw)) {
    return {
      replyText: `Haha, wait a second${nameTag}! Did you just call yourself boring?! I'm pretty sure you meant "I am bored"! Saying "I am boring" makes it sound like you put everyone to sleep!`,
      teacherNote: isId
        ? 'Hihi, ini jebakan paling lucu di bahasa Inggris! "I am bored" = aku lagi bosan. "I am boring" = aku orang yang membosankan. Beda jauh kan!'
        : 'Classic funny slip! "I am bored" = feeling bored; "I am boring" = making others bored.',
      practiceTask: isId
        ? 'Coba ulangi yang benar: "I am bored today, so I want to..."'
        : 'Try the natural version: "I am bored today, so I want to..."',
      mood: 'laugh',
      reactionLabel: 'Haha!',
      polishedText,
      tipNote,
      isNatural: false,
      quickSuggestions: [
        'Haha my bad! I am bored today.',
        'I am bored, so I am practicing English with you.',
        'Apa bedanya bored dan boring?',
      ],
    };
  }

  // Helper: make Slo chuckle warmly when student had a typo or funny grammar slip,
  // and soften if Slo was previously pouting!
  const hasFunnyIrregular = /\b(goed|eated|buyed|sleeped|drinked|comed|taked|maked|speaked|writed)\b/i.test(raw);
  const withHumanReaction = (res: SloChatReply): SloChatReply => {
    const out = { ...res };
    if (polished.hasTypo) {
      out.mood = 'laugh';
      out.reactionLabel = isId ? 'Hehe, typo!' : 'Hehe, typo!';
      if (!/^(haha|hehe)/i.test(out.replyText)) {
        out.replyText = `Hehe, caught a tiny typo there! ${out.replyText}`;
      }
    } else if (hasFunnyIrregular) {
      out.mood = 'laugh';
      out.reactionLabel = 'Haha!';
      if (!/^(haha|hehe)/i.test(out.replyText)) {
        out.replyText = `Haha, cute slip there! ${out.replyText}`;
      }
    } else if (hasFix && out.mood !== 'angry' && out.mood !== 'pout') {
      out.mood = 'laugh';
      out.reactionLabel = isId ? 'Hehe, dikit lagi!' : 'Hehe!';
      if (!/^(haha|hehe)/i.test(out.replyText)) {
        out.replyText = `Hehe, almost! ${out.replyText}`;
      }
    } else if (wasUpset && out.mood !== 'angry' && out.mood !== 'pout') {
      out.replyText = `Hmph... okay fine, I can't stay mad at you! ${out.replyText}`;
      out.reactionLabel = isId ? 'Luluh...' : 'Okay fine...';
    }
    return out;
  };

  const draftReply: SloChatReply = ((): SloChatReply => {
  // ---------------------------------------------------------------------------
  // 8A. CONTEXT CONTINUITY: Answering Slo's DIRECT previous question!
  // ---------------------------------------------------------------------------
  // Case 1: Slo just asked "what is your name?" and user typed a short 1-2 word name (e.g. "Taqiy")
  if (
    mem.lastSloLower.includes('what is your name') &&
    wordCount <= 2 &&
    /^[a-zA-Z]+(\s+[a-zA-Z]+)?$/.test(raw) &&
    !FORBIDDEN_NAMES.has(lower)
  ) {
    const cleanName = raw.split(/\s+/)[0];
    const capName = cleanName.charAt(0).toUpperCase() + cleanName.slice(1).toLowerCase();
    return {
      replyText: `Nice to meet you, ${capName}! Good to hang out. How is your day going so far?`,
      teacherNote: isId
        ? `Salam kenal, ${capName}! Biar makin lancar, lain kali kenalkan diri dengan kalimat penuh: "Hi, my name is ${capName}."`
        : `Nice to meet you, ${capName}! Next time try a full sentence: "Hi, my name is ${capName}."`,
      practiceTask: isId
        ? 'Ceritakan kabarmu hari ini dalam 1 kalimat bahasa Inggris!'
        : 'Share how your day is going in 1 full sentence!',
      mood: 'happy',
      isNatural: true,
      quickSuggestions: [
        `My name is ${capName} and I am feeling great today.`,
        'My day has been pretty busy, but good.',
        'I am excited to practice speaking English.',
      ],
    };
  }

  // Case 2: Barista follow-up! Slo just asked "hot or iced, and is it for here or to go?"
  if (
    mem.lastSloLower.includes('hot or iced') &&
    hasAny(lower, ['iced', 'hot', 'cold', 'for here', 'to go', 'takeaway', 'dine in', 'stay', 'window'])
  ) {
    const style = lower.includes('iced') || lower.includes('cold') ? 'iced' : lower.includes('hot') ? 'hot' : '';
    const place = lower.includes('to go') || lower.includes('takeaway') ? 'to go' : lower.includes('for here') ? 'for here' : '';
    const recap = [style, 'drink', place].filter(Boolean).join(' ');
    return {
      replyText: `One ${recap}, coming right up! Would you like anything else today, like a pastry or a glass of water?`,
      teacherNote: hasFix
        ? praisePrefix
        : isId
        ? `${praisePrefix} Keren, itu respons kafe yang super natural! Untuk menutup pesanan sopan, kamu bisa bilang "That's all, thank you!"`
        : `${praisePrefix} Super natural cafe response! Close politely with "That will be all, thank you!"`,
      practiceTask: isId
        ? 'Tutup pesananmu dengan sopan ("That is all, thank you!") atau tambah 1 pesanan lagi!'
        : 'Close your order politely ("That is all, thank you!") or add one more item!',
      mood: 'celebrate',
      polishedText,
      tipNote,
      isNatural: !hasFix,
      quickSuggestions: [
        'That is all, thank you! How much is it?',
        'Could I also get a glass of water, please?',
        'Yes, a croissant as well, please.',
      ],
    };
  }

  // Case 3: Barista checkout! Slo just asked "Would you like anything else today?"
  if (
    mem.lastSloLower.includes('anything else today') &&
    hasAny(lower, ['that is all', "that's all", 'no thank', 'nothing else', 'how much', 'check', 'bill', 'water', 'croissant', 'cake', 'pastry'])
  ) {
    return {
      replyText: `All set! Your total comes to four dollars fifty. Here is your order, enjoy and have a wonderful day${nameTag}!`,
      teacherNote: hasFix
        ? praisePrefix
        : isId
        ? `${praisePrefix} Roleplay kafe selesai dengan mulus! Kamu berhasil memesan dari awal sampai bayar secara sopan.`
        : `${praisePrefix} Smooth cafe roleplay from start to finish!`,
      practiceTask: isId
        ? 'Mau lanjut ngobrol bebas, ganti topik, atau coba kuis 5 soal?'
        : 'Want to keep chatting, switch topics, or try a 5-question quiz?',
      mood: 'celebrate',
      polishedText,
      tipNote,
      isNatural: !hasFix,
      quickSuggestions: [
        'Thank you so much! Have a great day too.',
        'Kasih aku kuis 5 soal!',
        'Let us talk about my weekend plans.',
      ],
    };
  }

  // Case 4: Airport follow-up! Slo just asked about checked luggage / boarding
  if (
    mem.lastSloLower.includes('checked luggage') &&
    hasAny(lower, ['carry-on', 'carry on', 'bag', 'luggage', 'suitcase', 'one', 'no', 'just', 'boarding', 'time'])
  ) {
    return {
      replyText: `Perfect, traveling light makes everything faster! Boarding begins at 10:15 AM at Gate 12. Have a smooth and pleasant flight${nameTag}!`,
      teacherNote: hasFix
        ? praisePrefix
        : isId
        ? `${praisePrefix} Idiom keren: "traveling light" artinya bepergian hanya membawa tas ringan tanpa bagasi besar.`
        : `${praisePrefix} Great phrase to know: "traveling light" = traveling with minimal bags.`,
      practiceTask: isId
        ? 'Balas ucapan staf bandara atau ceritakan negara impian yang ingin kamu kunjungi!'
        : 'Reply to the airport agent or tell me your dream travel destination!',
      mood: 'celebrate',
      polishedText,
      tipNote,
      isNatural: !hasFix,
      quickSuggestions: [
        'Thank you! I am really excited for this trip.',
        'I want to travel to Japan next year.',
        'Kasih aku kuis 5 soal!',
      ],
    };
  }

  // ---------------------------------------------------------------------------
  // 8B. SELF-INTRODUCTION ("My name is X", "I am from X", "I live in X", "I am 20 years old")
  // ---------------------------------------------------------------------------
  const newlyExtractedName = extractNameFromText(polished.naturalRewrite);
  if (newlyExtractedName || hasAny(lower, ['my name is', 'i am from', 'i live in', 'nice to meet you', 'years old'])) {
    const activeName = newlyExtractedName ?? mem.studentName;
    const greet = activeName ? `Nice to meet you, ${activeName}!` : 'Nice to meet you!';
    return {
      replyText: `${greet} Good to hang out. What do you enjoy doing in your free time?`,
      teacherNote: hasFix
        ? praisePrefix
        : isId
        ? `${praisePrefix} Untuk lanjut ngobrol natural, ceritakan hobi pakai pola "In my free time, I really enjoy + verb-ing".`
        : `${praisePrefix} Next, share a hobby using "In my free time, I enjoy + verb-ing".`,
      practiceTask: isId
        ? 'Ceritakan 1 hobi atau kegiatan favoritmu di waktu luang!'
        : 'Share 1 hobby using "In my free time, I enjoy..."',
      mood: hasFix ? 'encourage' : 'celebrate',
      polishedText,
      tipNote,
      isNatural: !hasFix,
      quickSuggestions: [
        'In my free time, I enjoy listening to music and drinking coffee.',
        'I really like watching movies and learning new tech skills.',
        'On weekends, I usually hang out with my friends.',
      ],
    };
  }

  // ---------------------------------------------------------------------------
  // 8C. SHORT GREETINGS ("hi", "hello", "good morning")
  // ---------------------------------------------------------------------------
  if (hasAny(lower, ['hello', 'hi', 'hey', 'good morning', 'good afternoon', 'good evening']) && wordCount <= 5) {
    return {
      replyText: `Hello${nameTag}! I am glad you are here today. How are you feeling, and what did you do earlier today?`,
      teacherNote: isId
        ? 'Sapaanmu sudah pas! Sebagai latihan pertama, coba jawab dengan 1 kalimat lengkap (Subjek + Kata Kerja).'
        : 'Warm greeting! For your first warm-up, answer in one complete sentence (Subject + Verb).',
      practiceTask: isId
        ? 'Jawab perasaanmu + 1 kegiatan hari ini dalam bahasa Inggris'
        : 'Answer how you feel + 1 thing you did today',
      mood: 'happy',
      polishedText,
      tipNote,
      isNatural: !hasFix,
      quickSuggestions: [
        'I am feeling great! This morning I drank coffee and studied.',
        'I am a little busy today, but I want to practice speaking.',
        'My name is Nadia and I am ready to learn.',
      ],
    };
  }

  // ---------------------------------------------------------------------------
  // 8D. GRATITUDE / WRAP-UP
  // ---------------------------------------------------------------------------
  if (hasAny(lower, ['thank', 'thanks', 'appreciate', 'bye', 'goodbye', 'see you', 'good night'])) {
    return {
      replyText: `You are very welcome${nameTag}! Every single sentence you practice builds real speaking confidence. Keep up the great habit!`,
      teacherNote: isId
        ? 'Tip Guru: Kamu juga bisa tap skor persentase di kanan atas untuk melihat laporan kelancaran & daftar koreksi hari ini!'
        : 'Teacher tip: Tap your fluency badge in the top-right to review today’s progress!',
      practiceTask: isId
        ? 'Mau lanjut 1 kalimat tentang rencanamu besok, atau coba kuis 5 soal?'
        : 'Try 1 sentence about tomorrow, or start a 5-question quiz!',
      mood: 'celebrate',
      polishedText,
      tipNote,
      isNatural: !hasFix,
      quickSuggestions: [
        'Tomorrow I am going to practice English for ten minutes.',
        'Kasih aku kuis 5 soal!',
        'Jelasin bedanya for dan since dong',
      ],
    };
  }

  // ---------------------------------------------------------------------------
  // 8E. ACTUAL CAFE / RESTAURANT ORDERING (ONLY real orders, NEVER past stories!)
  // ---------------------------------------------------------------------------
  if (isCafeOrderIntent(lower, params.topic) && !/\b(yesterday|last night|last week|went|ate|drank|visited)\b/i.test(lower)) {
    return {
      replyText: isAdvanced
        ? 'Great choice! Would you prefer it hot or iced, and is that for here or to go? Feel free to add any customization.'
        : 'Yum, great choice! Would you like it hot or iced, and is it for here or to go?',
      teacherNote: hasFix
        ? praisePrefix
        : isId
        ? `${praisePrefix} Di kafe luar negeri, "for here" = minum di tempat, "to go" = dibawa pulang.`
        : `${praisePrefix} Remember: "for here" = dine in, "to go" = takeaway.`,
      practiceTask: isId
        ? 'Jawab pilihanmu: panas/dingin dan minum di tempat ("for here") atau bungkus ("to go")!'
        : 'Reply with hot/iced + "for here" or "to go"!',
      mood: 'happy',
      polishedText,
      tipNote,
      isNatural: !hasFix,
      quickSuggestions: [
        'Iced, please, and to go.',
        'Hot, please, and for here.',
        'Iced with oat milk, to go please.',
      ],
    };
  }

  // ---------------------------------------------------------------------------
  // 8F. TALKING ABOUT CAFES, FOOD & DINING EXPERIENCES (Fixes the old "cafe -> hot or iced" bug!)
  // ---------------------------------------------------------------------------
  const polishedLower = polished.naturalRewrite.toLowerCase();
  if (hasAny(polishedLower, ['cafe', 'coffee shop', 'restaurant', 'coffee', 'latte', 'tea', 'food', 'eat', 'ate', 'drank', 'hungry', 'lunch', 'dinner', 'breakfast', 'noodle', 'noodles', 'rice', 'ramen', 'pizza', 'burger', 'cook', 'cooking', 'delicious'])) {
    const isPastVisit = /\b(yesterday|last night|last week|went|ate|drank|visited|earlier)\b/i.test(polished.naturalRewrite);
    const mentionedCafe = /\b(cafe|coffee shop|restaurant)\b/i.test(polishedLower);
    const withFriend = /\bfriend/i.test(polishedLower);

    let replyText: string;
    if (isPastVisit && mentionedCafe) {
      replyText = withFriend
        ? `Going to a cafe with a friend sounds so relaxing${nameTag}! What did you order there, and how was the vibe?`
        : `That sounds like a lovely cafe visit${nameTag}! What did you order there, and was it quiet or crowded?`;
    } else if (isPastVisit) {
      replyText = `That sounds delicious${nameTag}! Did you make it yourself or eat out somewhere nice?`;
    } else {
      replyText = `Ooh, nice taste${nameTag}! What makes it your favorite, and how often do you have it?`;
    }

    return {
      replyText,
      teacherNote: hasFix
        ? praisePrefix
        : isId
        ? `${praisePrefix} Kosakata keren buat cerita tempat makan/kafe: "cozy" (nyaman & hangat), "crowded" (ramai), "worth trying" (layak dicoba).`
        : `${praisePrefix} Useful cafe/food adjectives: "cozy", "crowded", "worth trying".`,
      practiceTask: isId
        ? 'Ceritakan apa yang kamu pesan/makan dan bagaimana suasananya!'
        : 'Describe what you had and how it tasted or felt!',
      mood: 'happy',
      polishedText,
      tipNote,
      isNatural: !hasFix,
      quickSuggestions: [
        'I ordered an iced latte and the cafe was really cozy.',
        'It was delicious, and we talked for two hours.',
        'I usually go there on weekends to relax.',
      ],
    };
  }

  // ---------------------------------------------------------------------------
  // 8G. AIRPORT / HOTEL DESK ROLEPLAY (ONLY real check-in/gate/luggage lines!)
  // ---------------------------------------------------------------------------
  if (isAirportHotelDeskIntent(lower)) {
    const isHotel = hasAny(lower, ['hotel', 'reservation', 'room', 'checkout', 'check-out', 'room key']);
    return {
      replyText: isHotel
        ? `Welcome! I see your reservation right here. Would you prefer a quiet room on a higher floor, or closer to the elevator?`
        : `Got it! Gate 12 is straight ahead on your left, about five minutes on foot. Do you have any checked luggage or a connecting flight?`,
      teacherNote: hasFix
        ? praisePrefix
        : isId
        ? isHotel
          ? `${praisePrefix} Di hotel, frasa sopan untuk minta kamar tenang: "I would prefer a quieter room, if available."`
          : `${praisePrefix} Kosakata bandara penting: "carry-on" = tas kabin, "checked luggage" = bagasi masuk pesawat.`
        : isHotel
        ? `${praisePrefix} Useful hotel phrasing: "I would prefer a quieter room, if available."`
        : `${praisePrefix} Key airport vocab: "carry-on" (cabin bag) vs "checked luggage".`,
      practiceTask: isId
        ? isHotel
          ? 'Pilih preferensi kamarmu atau tanyakan jam sarapan/checkout!'
          : 'Jawab tentang barang bawaanmu atau tanyakan jam boarding pesawat!'
        : isHotel
        ? 'Share your room preference or ask about breakfast/checkout!'
        : 'Answer about your luggage or ask about boarding time!',
      mood: 'curious',
      polishedText,
      tipNote,
      isNatural: !hasFix,
      quickSuggestions: isHotel
        ? [
            'I would prefer a quiet room on a higher floor, please.',
            'Could we request a late checkout tomorrow?',
            'What time is breakfast served?',
          ]
        : [
            'I only have one small carry-on bag.',
            'Could you tell me what time boarding starts?',
            'Thank you! Is it within walking distance?',
          ],
    };
  }

  // ---------------------------------------------------------------------------
  // 8H. TRAVEL DREAMS & TRIPS (Fixes old "Japan -> Gate 12" bug!)
  // ---------------------------------------------------------------------------
  const destMatch = raw.match(/\b(japan|tokyo|kyoto|osaka|bali|jakarta|bandung|jogja|yogyakarta|singapore|korea|seoul|london|paris|europe|america|usa|australia|thailand|malaysia|switzerland|italy)\b/i);
  if (destMatch || hasAny(lower, ['travel', 'traveling', 'travelling', 'trip', 'vacation', 'holiday', 'visit', 'visited', 'abroad', 'beach', 'mountain', 'flight'])) {
    const place = destMatch?.[1]
      ? destMatch[1].charAt(0).toUpperCase() + destMatch[1].slice(1).toLowerCase()
      : null;
    const isPastTrip = /\b(yesterday|last|went|visited|stayed|was)\b/i.test(polished.naturalRewrite);

    const replyText = place
      ? isPastTrip
        ? `${place} sounds like an unforgettable trip${nameTag}! What was your favorite memory or place you visited there?`
        : `${place} is an amazing destination${nameTag}! What places or local food are you most excited to experience in ${place}?`
      : isPastTrip
      ? `That sounds like a wonderful trip${nameTag}! What was the highlight of your journey?`
      : `Traveling is one of the best reasons to learn English${nameTag}! Where would you love to visit first, and why?`;

    return {
      replyText,
      teacherNote: hasFix
        ? praisePrefix
        : isId
        ? `${praisePrefix} Frasa natural buat cerita rencana jalan-jalan: "I have always wanted to visit..." (Saya dari dulu ingin mengunjungi...).`
        : `${praisePrefix} Natural travel chunk: "I have always wanted to visit..."`,
      practiceTask: isId
        ? place
          ? `Ceritakan 1 hal yang ingin kamu lakukan atau coba di ${place}!`
          : 'Sebutkan 1 tempat impianmu dan alasannya pakai "because"!'
        : 'Share 1 thing you want to see or try there using "because"!',
      mood: 'happy',
      polishedText,
      tipNote,
      isNatural: !hasFix,
      quickSuggestions: [
        place ? `I want to try authentic street food in ${place}.` : 'I have always wanted to visit Tokyo because of the food.',
        'I love exploring new cities and meeting friendly locals.',
        'Next year I plan to save up for a trip abroad.',
      ],
    };
  }

  // ---------------------------------------------------------------------------
  // 8I. WORK / STUDY / CODING / TECH / CAREER / INTERVIEW
  // ---------------------------------------------------------------------------
  if (hasAny(lower, ['work', 'working', 'job', 'project', 'study', 'studying', 'school', 'college', 'university', 'exam', 'meeting', 'deadline', 'team', 'code', 'coding', 'programmer', 'developer', 'design', 'app', 'career', 'interview', 'boss', 'office', 'student', 'english'])) {
    const isEnglishGoal = hasAny(lower, ['english', 'fluently', 'fluent', 'speaking', 'pronunciation', 'grammar']);
    const replyText = isEnglishGoal
      ? `I love your dedication to English${nameTag}! Which skill feels trickiest for you right now: speaking smoothly, listening to fast natives, or grammar?`
      : isAdvanced
      ? `That sounds meaningful${nameTag}! What has been the biggest challenge on that so far, and how are you tackling it?`
      : `That is awesome${nameTag}! What part of it do you enjoy the most, and why?`;

    return {
      replyText,
      teacherNote: hasFix
        ? praisePrefix
        : isId
        ? `${praisePrefix} Tantangan Guru: sambungkan alasanmu pakai "because" atau "so that" supaya penjelasanmu mengalir lebih lancar!`
        : `${praisePrefix} Teacher challenge: connect your reason using "because" or "so that"!`,
      practiceTask: isId
        ? isEnglishGoal
          ? 'Ceritakan bagian bahasa Inggris mana yang paling ingin kamu kuasai!'
          : 'Jelaskan bagian yang paling kamu suka + alasannya pakai "because"!'
        : 'Explain your main focus + reason using "because"!',
      mood: 'curious',
      polishedText,
      tipNote,
      isNatural: !hasFix,
      quickSuggestions: isEnglishGoal
        ? [
            'Speaking smoothly feels hardest, because I translate in my head first.',
            'I want to understand native speakers without subtitles.',
            'Kasih aku kuis 5 soal!',
          ]
        : [
            'I enjoy it because I can solve real problems step by step.',
            'Although the deadline is tight, I am making steady progress.',
            'I am learning English so that I can work with international teams.',
          ],
    };
  }

  // ---------------------------------------------------------------------------
  // 8J. EMOTIONS & ENERGY (tired / stressed / sad / bored / nervous / sick vs happy / great)
  // ---------------------------------------------------------------------------
  if (hasAny(lower, ['tired', 'busy', 'stressed', 'hard', 'difficult', 'nervous', 'shy', 'sleepy', 'bored', 'boring', 'sad', 'sick', 'headache', 'exhausted', 'overwhelmed', 'bad'])) {
    return {
      replyText: `I hear you${nameTag}, take it easy on yourself today! Even five calm minutes of English is already a win. What will you do to recharge tonight?`,
      teacherNote: hasFix
        ? praisePrefix
        : isId
        ? `${praisePrefix} Tips Guru: untuk cerita rencana nanti malam, pakai pola "Tonight I am going to + kata kerja dasar".`
        : `${praisePrefix} Use "Tonight I am going to + base verb" to share tonight’s plan.`,
      practiceTask: isId
        ? 'Tulis 1 rencana santai nanti malam pakai "Tonight I am going to..."'
        : 'Write 1 relaxing plan using "Tonight I am going to..."',
      mood: 'encourage',
      polishedText,
      tipNote,
      isNatural: !hasFix,
      quickSuggestions: [
        'Tonight I am going to rest and listen to music.',
        'I plan to grab dinner and go to bed early.',
        'I will take a short break so I feel fresh tomorrow.',
      ],
    };
  }

  if (hasAny(lower, ['good', 'great', 'well', 'fine', 'happy', 'excited', 'awesome', 'amazing', 'nice', 'fun', 'wonderful', 'proud', 'better'])) {
    return {
      replyText: `Love that energy${nameTag}! What is one good thing that happened to you today?`,
      teacherNote: hasFix
        ? praisePrefix
        : isId
        ? `${praisePrefix} Bagus! Sekarang latih detail cerita pakai waktu lampau (Past Tense) tentang kejadian spesifik tadi.`
        : `${praisePrefix} Now practice adding one specific detail using Past Tense!`,
      practiceTask: isId
        ? 'Tambahkan 1 detail spesifik tentang kejadian bagus hari ini!'
        : 'Add 1 specific detail about something good that happened today!',
      mood: 'celebrate',
      polishedText,
      tipNote,
      isNatural: !hasFix,
      quickSuggestions: [
        'Earlier today I finished an important task on time.',
        'I met a friend and we talked for two hours.',
        'I just learned three new English expressions!',
      ],
    };
  }

  // ---------------------------------------------------------------------------
  // 8K. HOBBIES, ENTERTAINMENT, SPORTS, PETS & FAMILY
  // ---------------------------------------------------------------------------
  if (hasAny(lower, ['movie', 'film', 'anime', 'music', 'song', 'guitar', 'piano', 'game', 'gaming', 'weekend', 'friend', 'friends', 'family', 'relax', 'watch', 'watched', 'book', 'read', 'sport', 'football', 'soccer', 'basketball', 'gym', 'run', 'running', 'cat', 'dog', 'pet', 'hobby'])) {
    const topicWord = extractMainTopicHint(polished.naturalRewrite);
    const replyText = topicWord
      ? `Oh nice, ${topicWord} is a great way to unwind${nameTag}! What do you like most about it, and would you recommend it to a friend?`
      : `Oh nice${nameTag}! What makes it so enjoyable for you, and would you recommend it to a friend?`;

    return {
      replyText,
      teacherNote: hasFix
        ? praisePrefix
        : isId
        ? `${praisePrefix} Frasa keren untuk merekomendasikan sesuatu: "It is definitely worth + verb-ing" (misal: "worth watching / worth trying").`
        : `${praisePrefix} Useful recommendation chunk: "It is definitely worth + verb-ing".`,
      practiceTask: isId
        ? 'Coba beri rekomendasi singkat pakai "I would recommend..." atau "worth trying"!'
        : 'Give a short recommendation using "I would recommend..."!',
      mood: 'happy',
      polishedText,
      tipNote,
      isNatural: !hasFix,
      quickSuggestions: [
        'Yes, it is definitely worth trying!',
        'I would recommend it because it helps me relax.',
        'On weekends I usually spend time with friends and listen to music.',
      ],
    };
  }

  // ---------------------------------------------------------------------------
  // 8L. FUTURE PLANS, WISHES & WEATHER / ROUTINE
  // ---------------------------------------------------------------------------
  if (hasAny(lower, ['tomorrow', 'tonight', 'next week', 'next month', 'next year', 'going to', 'plan to', 'want to', 'hope to', 'will', 'dream', 'rain', 'raining', 'weather', 'morning', 'weekend'])) {
    const isWeather = hasAny(lower, ['rain', 'raining', 'weather', 'sunny', 'hot', 'cold']);
    return {
      replyText: isWeather
        ? `Weather really sets the mood for the whole day${nameTag}! Do you prefer cozy rainy days indoors or bright sunny weather outside?`
        : `That sounds like a solid plan${nameTag}! What is the very first step you will take to make it happen?`,
      teacherNote: hasFix
        ? praisePrefix
        : isId
        ? isWeather
          ? `${praisePrefix} Untuk menyatakan preferensi pakai "I prefer [A] to [B]" atau "I would rather stay indoors".`
          : `${praisePrefix} Frasa natural buat langkah pertama rencana: "First, I am going to..."`
        : isWeather
        ? `${praisePrefix} Express preferences smoothly with "I prefer [A] to [B]".`
        : `${praisePrefix} Natural next-step phrasing: "First, I am going to..."`,
      practiceTask: isId
        ? isWeather
          ? 'Jawab cuaca favoritmu pakai "I prefer..."!'
          : 'Sebutkan langkah pertamamu pakai "First, I am going to..."!'
        : isWeather
        ? 'Share your favorite weather using "I prefer..."!'
        : 'Share your first step using "First, I am going to..."!',
      mood: 'happy',
      polishedText,
      tipNote,
      isNatural: !hasFix,
      quickSuggestions: isWeather
        ? [
            'I prefer cozy rainy days with a hot drink.',
            'I like sunny weather because I can go out with friends.',
            'Tonight I am going to stay home and relax.',
          ]
        : [
            'First, I am going to practice for ten minutes every day.',
            'I plan to prepare everything tonight so tomorrow is smooth.',
            'Next week I want to challenge myself with harder lessons.',
          ],
    };
  }

  // ---------------------------------------------------------------------------
  // 8M. STUDENT ASKED AN OPEN ENGLISH QUESTION ("Can you...?", "Why...?", "Should I...?")
  // ---------------------------------------------------------------------------
  if (raw.endsWith('?') || /^(can you|could you|do you|should i|why|what|when|where|how)\b/i.test(lower)) {
    const topicHint = extractMainTopicHint(polished.naturalRewrite);
    return {
      replyText: topicHint
        ? `Great question about "${topicHint}"${nameTag}! If you share your own opinion or context first, I can coach you on the most natural way to talk about it in English.`
        : `Great question${nameTag}! What do you think about it yourself? Try sharing your view in one short English sentence!`,
      teacherNote: hasFix
        ? praisePrefix
        : isId
        ? `${praisePrefix} Kalimat tanyamu sudah jelas! Kalau ingin tanya arti kata ketik "apa arti [kata]", atau tanya aturan grammar ketik "jelasin [topik]".`
        : `${praisePrefix} Clear question! You can also ask me any grammar rule or word meaning anytime.`,
      practiceTask: isId
        ? 'Coba tambahkan pendapatmu sendiri dimulai dengan "I think..."!'
        : 'Share your own thought starting with "I think..."!',
      mood: 'curious',
      polishedText,
      tipNote,
      isNatural: !hasFix,
      quickSuggestions: [
        'I think practicing a little every day works best.',
        'Kasih aku kuis 5 soal!',
        'Apa bedanya have dan has?',
      ],
    };
  }

  // ---------------------------------------------------------------------------
  // 8N. VERY SHORT ENGLISH ANSWER (1-2 words) -> Warm Expansion Prompt
  // ---------------------------------------------------------------------------
  if (wordCount <= 2) {
    const cleanShort = polished.naturalRewrite.replace(/[.?!]$/, '');
    return {
      replyText: `Got it, "${cleanShort}"! Can you stretch that into one complete English sentence with a subject and verb?`,
      teacherNote: hasFix
        ? praisePrefix
        : isId
        ? `Jawaban singkat ("${raw}") sudah kupahami, tapi biar speaking makin lancar, biasakan pakai kalimat lengkap: Subjek + Kata Kerja + Keterangan.`
        : `Short answers work, and expanding "${raw}" into Subject + Verb + Detail builds true fluency fast.`,
      practiceTask: isId
        ? `Panjangkan "${raw}" jadi 1 kalimat lengkap (tambahkan "because..." atau waktu)!`
        : `Expand "${raw}" into 1 complete sentence with a detail!`,
      mood: 'encourage',
      polishedText,
      tipNote,
      isNatural: !hasFix,
      quickSuggestions: [
        'I am doing great today because I slept well.',
        'Yesterday I went out and had a relaxing evening.',
        'Kasih aku kuis 5 soal!',
      ],
    };
  }

  // ---------------------------------------------------------------------------
  // 8O. INTELLIGENT DYNAMIC MIRROR ENGINE (Any Arbitrary English Sentence — NEVER Disconnected!)
  // ---------------------------------------------------------------------------
  const topicHint = extractMainTopicHint(polished.naturalRewrite);
  const isPastStatement = /\b(yesterday|last|ago|was|were|went|had|did|saw|bought|made|took|got|came|felt|\w+ed)\b/i.test(
    polished.naturalRewrite
  );
  const isOpinion = /\b(i think|i believe|in my opinion|i agree|i disagree|i prefer)\b/i.test(lower);

  const dynamicCandidates = isOpinion
    ? [
        {
          reply: `That is a thoughtful point${nameTag}! What makes you feel that way, or do you have a real example in mind?`,
          noteId: `${praisePrefix} Untuk memperkuat pendapat, tambahkan contoh pakai "For example, ..." atau "In my experience, ...".`,
          noteEn: `${praisePrefix} Strengthen your opinion with "For example, ..." or "In my experience, ...".`,
          taskId: 'Tambahkan 1 alasan atau contoh pakai "For example, ..."!',
          taskEn: 'Add 1 example using "For example, ..."!',
        },
      ]
    : isPastStatement
    ? [
        {
          reply: topicHint
            ? `Thanks for sharing about "${topicHint}"${nameTag}! How did it turn out, and how did you feel afterward?`
            : `Thanks for sharing that story${nameTag}! What happened next, and how did you feel about it?`,
          noteId: `${praisePrefix} Latihan cerita masa lalu: sambungkan kejadian berikutnya pakai "After that, ..." atau "So I decided to...".`,
          noteEn: `${praisePrefix} Great storytelling! Connect what happened next using "After that, ..." or "So...".`,
          taskId: 'Lanjutkan 1 kalimat lagi pakai "After that, ..." atau "So..."!',
          taskEn: 'Continue with 1 more sentence using "After that, ..." or "So..."!',
        },
      ]
    : [
        {
          reply: topicHint
            ? `I like how clearly you expressed that about "${topicHint}"${nameTag}! Can you tell me a little more, why is it important to you?`
            : `That came across really clearly${nameTag}! Can you tell me one more detail or why it matters to you?`,
          noteId: `${praisePrefix} Latihan lanjutan: sambungkan detailnya pakai "because" (karena) atau "especially when" (terutama saat).`,
          noteEn: `${praisePrefix} Next step: expand naturally using "because" or "especially when".`,
          taskId: 'Tambahkan 1 detail lagi pakai "because" atau "especially when"!',
          taskEn: 'Add 1 more detail using "because" or "especially when"!',
        },
        {
          reply: `Clear and natural${nameTag}! How would you explain that to a friend in one extra sentence using "Although..." (remember: no "but")?`,
          noteId: `${praisePrefix} Tantangan B1: buat 1 kalimat kontras pakai "Although [A], [B]" tanpa "but".`,
          noteEn: `${praisePrefix} B1 challenge: add a contrast using "Although [A], [B]" (no "but").`,
          taskId: 'Buat 1 kalimat kontras dimulai dengan "Although..."!',
          taskEn: 'Write 1 contrast sentence starting with "Although..."!',
        },
      ];

  // Pick a reply not yet used in recentSloReplies to guarantee zero repetition!
  const pick =
    dynamicCandidates.find((c) => !mem.recentSloReplies.has(c.reply)) ??
    dynamicCandidates[params.turnCount % dynamicCandidates.length];

  return {
    replyText: pick.reply,
    teacherNote: isId ? pick.noteId : pick.noteEn,
    practiceTask: isId ? pick.taskId : pick.taskEn,
    mood: hasFix ? 'encourage' : 'happy',
    polishedText,
    tipNote,
    isNatural: !hasFix,
    quickSuggestions: [
      'Because it helps me grow a little every day.',
      'After that, everything went much more smoothly.',
      'Although it took some effort, it turned out really well.',
    ],
  };
  })();

  return withHumanReaction(draftReply);
}
