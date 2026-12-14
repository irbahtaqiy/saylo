import { GRAMMAR_TIPS } from '../data/grammarTips';
import { lookupWordGloss } from '../data/wordDictionary';
import { polishEnglishSentence } from './polisher';
import type { CefrLevel, NativeLanguage } from '../types/saylo';

export type SloChatTopic = 'daily' | 'travel' | 'career' | 'free';

export interface SloChatTurn {
  id: string;
  sender: 'slo' | 'user';
  text: string;
  polishedText?: string;
  tipNote?: string;
  teacherNote?: string;
  practiceTask?: string;
  isNatural?: boolean;
  mood?: 'calm' | 'happy' | 'curious' | 'encourage' | 'celebrate';
  timestamp: number;
}

export interface SloChatReply {
  replyText: string;
  teacherNote: string;
  practiceTask: string;
  mood: 'calm' | 'happy' | 'curious' | 'encourage' | 'celebrate';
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
  starters: string[];
}

export const SLO_CHAT_TOPICS: TopicConfig[] = [
  {
    id: 'daily',
    label: 'Daily Coach',
    opening: 'Hi! I am Slo, your English teacher. Let us warm up: what is your name, and how is your day going?',
    openingNoteId: 'Balas santai pakai bahasa Inggris. Salah tidak apa-apa, langsung aku koreksi dan jelaskan kenapa!',
    openingNoteEn: 'Reply naturally in English. Mistakes are welcome and I will coach you gently.',
    openingTask: 'Perkenalkan namamu + perasaan hari ini (contoh: "My name is ... and I feel ...")',
    starters: [
      'My name is Budi and I am feeling great today.',
      'I am a little tired, but excited to learn English.',
      'Ajarkan saya cara perkenalan dalam bahasa Inggris',
    ],
  },
  {
    id: 'free',
    label: 'Grammar Tutor',
    opening: 'Welcome to Grammar Clinic! Ask me any grammar question (past tense, am/is/are, in/on/at) or write a sentence to check.',
    openingNoteId: 'Kamu bisa tanya pakai Bahasa Indonesia juga! Misal: "jelasin past tense" atau "apa arti crowded?"',
    openingNoteEn: 'Ask about any grammar rule or vocabulary word, or type a sentence for instant teacher feedback.',
    openingTask: 'Tanya 1 materi grammar, arti kata, atau tulis 1 kalimat untuk dicek',
    starters: [
      'Jelasin bedanya am, is, are dong',
      'Gimana cara pakai past tense?',
      'Yesterday I go to the cafe and the coffee very hot',
    ],
  },
  {
    id: 'travel',
    label: 'Cafe & Travel',
    opening: 'Let us roleplay! Imagine you just walked into a cafe in Tokyo. How would you politely order a drink?',
    openingNoteId: 'Tips Guru: Hindari "Give me...". Pakai pembuka sopan "Could I have ... , please?"',
    openingNoteEn: 'Teacher tip: Open politely with "Could I have ..., please?" instead of "Give me...".',
    openingTask: 'Pesan 1 minuman favoritmu dengan sopan',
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
    starters: [
      'Right now I am building a mobile app project.',
      'I am studying English so I can work with international teams.',
      'Let me walk you through my main goal this year.',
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

// Common Bahasa Indonesia helper phrases -> instant English teacher coaching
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
    match: /(lapar|makan|hungry)/i,
    english: 'I am really hungry right now. Let us grab something to eat!',
    noteId: 'Ingat: "hungry" itu kata sifat, jadi wajib pakai "am" -> "I am hungry" (bukan "I hungry"). "Grab something to eat" artinya cari makan santai.',
    task: 'Coba buat kalimat tentang makanan favoritmu ("My favorite food is...")!',
    suggestions: [
      'I am hungry right now, let us grab lunch!',
      'My favorite food is fried rice.',
      'Yesterday I ate noodles with my friends.',
    ],
  },
  {
    match: /(pesan kopi|order|kopi|minum)/i,
    english: 'Could I have an iced latte to go, please?',
    noteId: 'Untuk memesan dengan sopan di luar negeri, pakai "Could I have..." + "an" sebelum bunyi vokal ("an iced latte") + "please".',
    task: 'Coba pesan minuman favoritmu sendiri pakai pola "Could I have..."!',
    suggestions: [
      'Could I have an iced coffee, please?',
      'Could I get a hot green tea for here, please?',
      'Could we get the check when you have a moment?',
    ],
  },
  {
    match: /(maaf|sorry|telat|late)/i,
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
    match: /(tanya jalan|arah|nyasar|direction)/i,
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
    match: /(terima kasih|makasih|thank)/i,
    english: 'Thank you so much! I really appreciate your help.',
    noteId: 'Selain "Thank you", native sering pakai "I really appreciate it" untuk terdengar lebih tulus dan dewasa.',
    task: 'Coba ucapkan terima kasih untuk sesuatu yang spesifik ("Thank you for...")!',
    suggestions: [
      'Thank you so much for helping me practice!',
      'I really appreciate your clear explanation.',
      'Thanks a lot, that makes total sense now.',
    ],
  },
];

// Direct grammar topic matcher mapped straight to GRAMMAR_TIPS
const GRAMMAR_TOPIC_MATCHERS: {
  pattern: RegExp;
  tipId: string;
  taskId: string;
  taskEn: string;
  starters: string[];
}[] = [
  {
    pattern: /\b(past tense|lampau|kemarin|went|verb 2|v2)\b/i,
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
    pattern: /\b(am|is|are|to be|linking verb)\b/i,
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
    pattern: /\b(article|a\/an|a an the|bedanya a dan an|pakai the)\b/i,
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
    pattern: /\b(preposition|in on at|at on in|preposisi)\b/i,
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
    pattern: /\b(for and since|for vs since|present perfect|have worked|since|durasi)\b/i,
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
    pattern: /\b(could|should|modal|sopan|polite)\b/i,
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

function isLikelyIndonesian(lower: string): boolean {
  return hasAny(lower, [
    'saya',
    'aku',
    'kamu',
    'gimana',
    'bagaimana',
    'apa arti',
    'artinya',
    'jelasin',
    'jelaskan',
    'ajarin',
    'ajarkan',
    'bedanya',
    'cara bilang',
    'bahasa inggrisnya',
    'halo',
    'hai kak',
    'dong',
    'nggak',
    'tidak',
    'mau belajar',
    'bisa bantu',
    'tolong',
  ]);
}

/**
 * Real Offline English Teacher Engine (Bilingual EN + Bahasa Indonesia).
 * Reads what the learner ACTUALLY wrote or asked:
 * 1. Answers "apa arti X" / "what does X mean" from the 260+ word offline dictionary.
 * 2. Teaches grammar rules directly from GRAMMAR_TIPS when asked.
 * 3. Translates & coaches Indonesian "cara bilang..." requests into natural English.
 * 4. Polishes student English with specific Bahasa Indonesia explanations + gives a
 *    structured Teacher Reply, Teacher Note, and Guided Next Task.
 */
export function generateSloChatReply(params: {
  userText: string;
  topic: SloChatTopic;
  cefrLevel: CefrLevel;
  turnCount: number;
  nativeLanguage?: NativeLanguage;
}): SloChatReply {
  const raw = params.userText.trim();
  const lower = raw.toLowerCase();
  const isId = (params.nativeLanguage ?? 'id') === 'id';
  const isAdvanced = params.cefrLevel === 'B2' || params.cefrLevel === 'C1';
  const wordCount = raw.split(/\s+/).filter(Boolean).length;

  // -------------------------------------------------------------------------
  // A. VOCABULARY QUESTION ("apa arti crowded?" / "what does 'tight' mean?")
  // -------------------------------------------------------------------------
  const vocabMatch =
    raw.match(/(?:apa\s+arti(?:nya)?|artinya|arti\s+kata|meaning\s+of|what\s+does)\s+["']?([a-zA-Z'-]+)["']?/i) ??
    raw.match(/["']?([a-zA-Z'-]+)["']?\s+(?:artinya\s+apa|means?\s+what)/i);

  if (vocabMatch?.[1]) {
    const queried = vocabMatch[1].trim();
    const gloss = lookupWordGloss(queried, isId ? 'id' : 'global');
    const meaningText = isId ? gloss.id : gloss.en;
    return {
      replyText: `"${gloss.word}" (${gloss.pos ?? 'word'}) means: ${meaningText}.`,
      teacherNote: isId
        ? `Kata "${gloss.word}" (${gloss.pos ?? 'kosakata'}) artinya "${gloss.id}". Cara paling cepat menghafalnya adalah langsung dipakai dalam 1 kalimat pendek!`
        : `"${gloss.word}" (${gloss.pos ?? 'word'}) means "${gloss.en}". Using it in your own short sentence locks it into memory.`,
      practiceTask: isId
        ? `Coba buat 1 kalimat bahasa Inggris memakai kata "${gloss.word}"!`
        : `Try writing 1 English sentence using the word "${gloss.word}"!`,
      mood: 'happy',
      isNatural: false,
      quickSuggestions: [
        `I want to use "${gloss.word}" in a real sentence.`,
        `How do I pronounce "${gloss.word}" naturally?`,
        'Teach me another useful word!',
      ],
    };
  }

  // -------------------------------------------------------------------------
  // B. DIRECT GRAMMAR QUESTION ("jelasin past tense", "bedanya am is are")
  // -------------------------------------------------------------------------
  const asksToExplain =
    hasAny(lower, [
      'jelasin',
      'jelaskan',
      'ajarin',
      'ajarkan',
      'bedanya',
      'explain',
      'teach me',
      'how to use',
      'how do i use',
      'gimana cara pakai',
      'apa itu',
      'rumus',
    ]) || params.topic === 'free';

  if (asksToExplain) {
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

  // -------------------------------------------------------------------------
  // C. INDONESIAN LEARNER SPEAKING IN BAHASA INDONESIA ("halo kak", "cara bilang...")
  // -------------------------------------------------------------------------
  if (isLikelyIndonesian(lower)) {
    for (const lesson of INDO_PHRASE_LESSONS) {
      if (lesson.match.test(raw)) {
        return {
          replyText: `You can say: "${lesson.english}"`,
          teacherNote: lesson.noteId,
          practiceTask: lesson.task,
          mood: 'happy',
          isNatural: false,
          quickSuggestions: lesson.suggestions,
        };
      }
    }

    return {
      replyText: 'I hear you! Let us practice turning your idea into natural English step by step.',
      teacherNote:
        'Sebagai gurumu, aku siap bantu! Ketik kalimat bahasa Inggris apa saja untuk langsung aku koreksi, atau tanya "apa arti [kata]", "jelasin past tense", atau "cara bilang [situasi]".',
      practiceTask: 'Coba tulis 1 kalimat Inggris tentang kegiatanmu hari ini (misal: "Today I am...")',
      mood: 'encourage',
      isNatural: false,
      quickSuggestions: [
        'Today I am learning English with Slo.',
        'Jelasin bedanya am, is, are dong',
        'Cara bilang pesan kopi yang sopan',
      ],
    };
  }

  // -------------------------------------------------------------------------
  // D. STUDENT WROTE ENGLISH -> REAL TEACHER DIAGNOSIS + PERSONALIZED REPLY
  // -------------------------------------------------------------------------
  const polished = polishEnglishSentence(raw);
  const normRaw = raw.toLowerCase().replace(/[?.!,]/g, '').trim();
  const normNat = polished.naturalRewrite.toLowerCase().replace(/[?.!,]/g, '').trim();
  const hasFix = polished.fixes.length > 0 && normNat !== normRaw;

  const polishedText = hasFix ? polished.naturalRewrite : undefined;
  const firstFix = polished.fixes[0];
  const tipNote = hasFix
    ? isId
      ? firstFix?.reasonId ?? firstFix?.reason
      : firstFix?.reason
    : undefined;

  const praisePrefix = hasFix
    ? isId
      ? `Hampir tepat! Koreksi kecil: "${polished.naturalRewrite}". ${tipNote}`
      : `Good try! Natural phrasing: "${polished.naturalRewrite}". ${tipNote}`
    : isId
    ? `Keren! Kalimatmu ("${polished.naturalRewrite}") sudah natural dan jelas.`
    : `Great job! "${polished.naturalRewrite}" sounds clean and natural.`;

  // D1. Self-introduction ("My name is X", "Call me X", "I am from X", "I live in X")
  const explicitNameMatch = polished.naturalRewrite.match(/(?:my name is|call me)\s+([a-zA-Z]{2,})/i);
  const forbiddenNames = new Set([
    'happy', 'sad', 'tired', 'busy', 'good', 'fine', 'great', 'okay', 'hungry', 'ready',
    'excited', 'sorry', 'from', 'going', 'working', 'studying', 'learning', 'like', 'love',
    'live', 'work', 'study', 'trying', 'feeling', 'doing', 'student', 'teacher', 'here',
    'a', 'an', 'the', 'very', 'so', 'really', 'little', 'not', 'just', 'also', 'new',
  ]);
  const extractedName =
    explicitNameMatch?.[1] && !forbiddenNames.has(explicitNameMatch[1].toLowerCase())
      ? explicitNameMatch[1].charAt(0).toUpperCase() + explicitNameMatch[1].slice(1).toLowerCase()
      : null;

  if (extractedName || hasAny(lower, ['my name is', 'i am from', 'i live in', 'nice to meet you'])) {
    const greet = extractedName ? `Nice to meet you, ${extractedName}!` : 'Nice to meet you!';
    return {
      replyText: `${greet} Welcome to class. What do you enjoy doing in your free time?`,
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

  // D2. Short Greeting ("hi", "hello", "good morning")
  if (hasAny(lower, ['hello', 'hi', 'hey', 'good morning', 'good afternoon', 'good evening']) && wordCount <= 5) {
    return {
      replyText: 'Hello! I am glad you are here today. How are you feeling, and what did you do this morning?',
      teacherNote: isId
        ? 'Sapaanmu sudah pas! Sebagai latihan pertama, coba jawab dengan 1 kalimat lengkap (Subjek + Kata Kerja).'
        : 'Warm greeting! For your first warm-up, answer in one complete sentence (Subject + Verb).',
      practiceTask: isId
        ? 'Jawab perasaanmu + 1 kegiatan pagi ini dalam bahasa Inggris'
        : 'Answer how you feel + 1 thing you did this morning',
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

  // D3. Gratitude / Wrap-up
  if (hasAny(lower, ['thank', 'thanks', 'appreciate', 'bye', 'goodbye', 'see you'])) {
    return {
      replyText: 'You are doing awesome! Every single sentence you practice builds real speaking confidence.',
      teacherNote: isId
        ? 'Tip Guru: Kamu juga bisa tap "Report" di kanan atas untuk melihat skor kelancaran & daftar koreksi hari ini!'
        : 'Teacher tip: Tap "Report" in the top-right to review your fluency score and upgrades!',
      practiceTask: isId
        ? 'Mau latihan topik baru, atau coba buat 1 kalimat tentang rencanamu besok?'
        : 'Try 1 more sentence about your plan for tomorrow!',
      mood: 'celebrate',
      polishedText,
      tipNote,
      isNatural: !hasFix,
      quickSuggestions: [
        'Tomorrow I am going to practice English for ten minutes.',
        'Ask me a harder B1 question, Teacher!',
        'Jelasin bedanya for dan since dong',
      ],
    };
  }

  // D4. Food / Coffee / Ordering
  if (hasAny(lower, ['coffee', 'latte', 'tea', 'order', 'menu', 'drink', 'food', 'eat', 'ate', 'hungry', 'lunch', 'dinner', 'breakfast', 'cafe', 'noodle', 'rice'])) {
    return {
      replyText: isAdvanced
        ? 'Sounds delicious! Would you prefer to sit by the window or take it to go? Try adding a polite follow-up request.'
        : 'Yum! Would you like it hot or iced, and is it for here or to go?',
      teacherNote: hasFix
        ? praisePrefix
        : isId
        ? `${praisePrefix} Di kafe luar negeri, "for here" artinya makan/minum di tempat, sedangkan "to go" artinya dibawa pulang.`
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
        'For here, please. Is this seat taken?',
        'Could I also get a glass of water, please?',
      ],
    };
  }

  // D5. Travel / Airport / Hotel (ONLY real travel words — never bare "where"!)
  if (hasAny(lower, ['flight', 'gate', 'airport', 'hotel', 'reservation', 'ticket', 'train', 'bus', 'travel', 'trip', 'tokyo', 'check in', 'passport', 'luggage', 'vacation'])) {
    return {
      replyText: 'Got it! Gate 12 is straight ahead on your left, about five minutes on foot. Do you have any checked luggage or a connecting flight?',
      teacherNote: hasFix
        ? praisePrefix
        : isId
        ? `${praisePrefix} Kosakata bandara penting: "carry-on" = tas kabin, "checked luggage" = bagasi masuk pesawat.`
        : `${praisePrefix} Key airport vocab: "carry-on" (cabin bag) vs "checked luggage".`,
      practiceTask: isId
        ? 'Jawab tentang barang bawaanmu atau tanyakan jam boarding pesawat!'
        : 'Answer about your luggage or ask about boarding time!',
      mood: 'curious',
      polishedText,
      tipNote,
      isNatural: !hasFix,
      quickSuggestions: [
        'I only have one small carry-on bag.',
        'Could you tell me what time boarding starts?',
        'Is a late checkout available tomorrow?',
      ],
    };
  }

  // D6. Work / Study / Projects / Tech / Career
  if (hasAny(lower, ['work', 'working', 'job', 'project', 'study', 'studying', 'school', 'college', 'exam', 'meeting', 'deadline', 'team', 'code', 'coding', 'design', 'app', 'career', 'interview', 'goal', 'student'])) {
    return {
      replyText: isAdvanced
        ? 'That sounds impressive! What has been the biggest challenge on that so far, and how are you solving it?'
        : 'That is awesome! What part of it do you enjoy the most, and why?',
      teacherNote: hasFix
        ? praisePrefix
        : isId
        ? `${praisePrefix} Tantangan Guru: coba hubungkan alasanmu dengan kata sambung "because" atau "so that" supaya jawabanmu terdengar lebih lancar!`
        : `${praisePrefix} Teacher challenge: connect your reason using "because" or "so that" for smoother flow!`,
      practiceTask: isId
        ? 'Jelaskan bagian yang paling kamu suka + alasannya pakai "because"!'
        : 'Explain what you enjoy most + your reason using "because"!',
      mood: 'curious',
      polishedText,
      tipNote,
      isNatural: !hasFix,
      quickSuggestions: [
        'I enjoy it because I can solve real problems step by step.',
        'Although the deadline is tight, our team is making steady progress.',
        'I am learning English so that I can join global meetings confidently.',
      ],
    };
  }

  // D7. Mood / Feelings (tired, busy, stressed, happy, excited)
  if (hasAny(lower, ['tired', 'busy', 'stressed', 'hard', 'difficult', 'nervous', 'shy', 'sleepy', 'bored', 'sad'])) {
    return {
      replyText: 'I totally get that — take a calm breath! Even five relaxed minutes of English counts today. What will you do to recharge tonight?',
      teacherNote: hasFix
        ? praisePrefix
        : isId
        ? `${praisePrefix} Tips Guru: untuk rencana nanti malam, pakai pola "Tonight I am going to + kata kerja dasar".`
        : `${praisePrefix} Use "Tonight I am going to + base verb" to talk about tonight’s plan.`,
      practiceTask: isId
        ? 'Tulis 1 rencana santai nanti malam pakai "Tonight I am going to..."'
        : 'Write 1 relaxing plan using "Tonight I am going to..."',
      mood: 'encourage',
      polishedText,
      tipNote,
      isNatural: !hasFix,
      quickSuggestions: [
        'Tonight I am going to rest and listen to music.',
        'I plan to grab dinner with my family tonight.',
        'I will go to bed early so I feel fresh tomorrow.',
      ],
    };
  }

  if (hasAny(lower, ['good', 'great', 'well', 'fine', 'happy', 'excited', 'awesome', 'amazing', 'nice', 'fun', 'love', 'like'])) {
    return {
      replyText: 'Love that energy! Can you tell me one specific thing that made you feel that way today?',
      teacherNote: hasFix
        ? praisePrefix
        : isId
        ? `${praisePrefix} Bagus! Sekarang latih detail cerita pakai waktu lampau (Past Tense) tentang kejadian spesifik tadi.`
        : `${praisePrefix} Now practice adding a specific detail using Past Tense!`,
      practiceTask: isId
        ? 'Tambahkan 1 detail spesifik tentang kejadian hari ini!'
        : 'Add 1 specific detail about what happened today!',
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

  // D8. Hobbies / Movies / Music / Games / Weekend
  if (hasAny(lower, ['movie', 'film', 'music', 'song', 'game', 'gaming', 'weekend', 'friend', 'friends', 'relax', 'watch', 'watched', 'book', 'read', 'sport', 'football'])) {
    return {
      replyText: 'Oh nice! What made it memorable, and would you recommend it to a friend?',
      teacherNote: hasFix
        ? praisePrefix
        : isId
        ? `${praisePrefix} Frasa keren untuk merekomendasikan sesuatu: "It is definitely worth + verb-ing" (misal: "worth watching").`
        : `${praisePrefix} Useful recommendation chunk: "It is definitely worth + verb-ing".`,
      practiceTask: isId
        ? 'Coba beri rekomendasi singkat pakai "I would recommend..." atau "worth watching/trying"!'
        : 'Give a short recommendation using "I would recommend..."!',
      mood: 'happy',
      polishedText,
      tipNote,
      isNatural: !hasFix,
      quickSuggestions: [
        'Yes, it is definitely worth watching!',
        'I would recommend it because the story is engaging.',
        'On weekends I usually relax and listen to music.',
      ],
    };
  }

  // D9. Very short answer (1-3 words) -> Warm Teacher Expansion Prompt!
  if (wordCount <= 3) {
    return {
      replyText: `Good start with "${polished.naturalRewrite.replace(/[.?!]$/, '')}"! Now let us build it into a full English sentence together.`,
      teacherNote: hasFix
        ? praisePrefix
        : isId
        ? `Kalimat singkat ("${raw}") sudah dipahami, tapi biar makin jago speaking, biasakan pakai struktur lengkap: Subjek + Kata Kerja + Keterangan.`
        : `Short replies work, but stretching "${raw}" into Subject + Verb + Detail builds true fluency fast.`,
      practiceTask: isId
        ? `Panjangkan "${raw}" jadi 1 kalimat lengkap dengan alasan ("because...") atau waktu ("today / yesterday")!`
        : `Expand "${raw}" into 1 full sentence by adding "because..." or a time word!`,
      mood: 'encourage',
      polishedText,
      tipNote,
      isNatural: !hasFix,
      quickSuggestions: [
        'I want to speak English confidently because it helps my career.',
        'Yesterday I went out and had a great day.',
        'Jelasin materi past tense dong, Guru Slo!',
      ],
    };
  }

  // D10. General Full English Statement -> Thoughtful Teacher Coaching!
  const teacherFollowUps = [
    {
      reply: 'That came across clearly! Tell me what happened next, or how you felt about it.',
      noteId: `${praisePrefix} Latihan lanjutan: pakai kata penghubung "so" (jadi) atau "because" (karena) biar ceritamu mengalir.`,
      noteEn: `${praisePrefix} Next step: connect your follow-up with "so" or "because" for natural flow.`,
      taskId: 'Lanjutkan ceritamu 1 kalimat lagi pakai "so" atau "because"!',
      taskEn: 'Continue with 1 more sentence using "so" or "because"!',
    },
    {
      reply: 'Nice expression! If you could do that again or change one detail, what would you do?',
      noteId: `${praisePrefix} Latihan level naik: coba pakai "I would + kata kerja dasar" untuk berandai-andai.`,
      noteEn: `${praisePrefix} Level-up drill: try "I would + base verb" for hypothetical reflection.`,
      taskId: 'Jawab pakai pola "Next time I would..."!',
      taskEn: 'Reply using "Next time I would..."!',
    },
    {
      reply: 'Great fluency! Can you add one contrasting idea using "Although..." (remember: no "but")?',
      noteId: `${praisePrefix} Tantangan B1/B2: sambungkan kalimat kontras pakai "Although [A], [B]".`,
      noteEn: `${praisePrefix} B1/B2 challenge: connect a contrast using "Although [A], [B]".`,
      taskId: 'Buat 1 kalimat kontras dimulai dengan "Although..."!',
      taskEn: 'Write 1 contrast sentence starting with "Although..."!',
    },
  ];
  const pick = teacherFollowUps[params.turnCount % teacherFollowUps.length];

  return {
    replyText: pick.reply,
    teacherNote: isId ? pick.noteId : pick.noteEn,
    practiceTask: isId ? pick.taskId : pick.taskEn,
    mood: hasFix ? 'encourage' : 'happy',
    polishedText,
    tipNote,
    isNatural: !hasFix,
    quickSuggestions: [
      'Although it took some effort, it turned out really well.',
      'Next time I would prepare a little earlier.',
      'Because I practice every day, speaking feels easier now.',
    ],
  };
}
