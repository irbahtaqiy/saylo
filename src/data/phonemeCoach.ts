export interface PhonemeDrill {
  id: string;
  ipa: string;
  shortLabel: string;
  title: string;
  level: 'A1' | 'A2' | 'B1' | 'B2';
  mouthCueEn: string;
  mouthCueId: string;
  pairA: { word: string; ipa: string; meaningId: string };
  pairB: { word: string; ipa: string; meaningId: string };
  practiceSentence: string;
  practiceTranslationId: string;
  targetWords: string[];
}

/**
 * 8 High-Impact Offline Pronunciation & Phoneme Modules (ELSA Speak-inspired, 100% free).
 * Targets the exact minimal pairs and mouth mechanics that cause misunderstandings for
 * Indonesian and global English learners.
 */
export const PHONEME_DRILLS: PhonemeDrill[] = [
  {
    id: 'ph-th-voiceless',
    ipa: '/θ/',
    shortLabel: 'TH (soft)',
    title: 'Voiceless TH vs S / T',
    level: 'A1',
    mouthCueEn: 'Rest your tongue tip gently between your front teeth and blow soft air — no throat vibration.',
    mouthCueId: 'Tempel ujung lidah lembut di antara gigi depan, lalu hembuskan angin tanpa getaran (bukan bunyi "t" atau "s").',
    pairA: { word: 'think', ipa: '/θɪŋk/', meaningId: 'berpikir' },
    pairB: { word: 'sink', ipa: '/sɪŋk/', meaningId: 'wastafel / tenggelam' },
    practiceSentence: 'I think three things through every morning.',
    practiceTranslationId: 'Saya memikirkan tiga hal secara matang setiap pagi.',
    targetWords: ['think', 'three', 'things', 'through'],
  },
  {
    id: 'ph-th-voiced',
    ipa: '/ð/',
    shortLabel: 'TH (voiced)',
    title: 'Voiced TH vs D',
    level: 'A1',
    mouthCueEn: 'Place tongue lightly between teeth and turn your voice ON so your throat vibrates.',
    mouthCueId: 'Posisi lidah sama di antara gigi, tapi getarkan tenggorokan (bukan "dis" atau "dat").',
    pairA: { word: 'they', ipa: '/ðeɪ/', meaningId: 'mereka' },
    pairB: { word: 'day', ipa: '/deɪ/', meaningId: 'hari' },
    practiceSentence: 'They live there with their mother and brother.',
    practiceTranslationId: 'Mereka tinggal di sana bersama ibu dan saudara laki-laki mereka.',
    targetWords: ['they', 'there', 'their', 'mother', 'brother'],
  },
  {
    id: 'ph-v-f',
    ipa: '/v/',
    shortLabel: 'V vs F',
    title: 'Voiced V vs Soft F',
    level: 'A1',
    mouthCueEn: 'Touch your top teeth gently on your lower lip and buzz your voice for V.',
    mouthCueId: 'Sentuhkan gigi atas ke bibir bawah lalu getarkan suara untuk V — bedakan "very" (bergetar) dari "ferry" (angin).',
    pairA: { word: 'very', ipa: '/ˈveri/', meaningId: 'sangat' },
    pairB: { word: 'ferry', ipa: '/ˈferi/', meaningId: 'kapal feri' },
    practiceSentence: 'We have a very vibrant view from the cafe.',
    practiceTranslationId: 'Kami punya pemandangan yang sangat hidup dari kafe.',
    targetWords: ['have', 'very', 'vibrant', 'view'],
  },
  {
    id: 'ph-long-short-i',
    ipa: '/iː/ · /ɪ/',
    shortLabel: 'EE vs I',
    title: 'Long /iː/ vs Short /ɪ/',
    level: 'A2',
    mouthCueEn: 'Smile wide and stretch /iː/ ("sheep"); relax lips and keep /ɪ/ short and crisp ("ship").',
    mouthCueId: 'Tersenyum lebar dan panjangkan bunyi /iː/ ("sheep"); rilekskan bibir dan potong cepat untuk /ɪ/ ("ship").',
    pairA: { word: 'sheep', ipa: '/ʃiːp/', meaningId: 'domba' },
    pairB: { word: 'ship', ipa: '/ʃɪp/', meaningId: 'kapal' },
    practiceSentence: 'Please keep this clean seat for three minutes.',
    practiceTranslationId: 'Tolong jaga kursi bersih ini selama tiga menit.',
    targetWords: ['please', 'keep', 'clean', 'seat', 'three'],
  },
  {
    id: 'ph-ae-e',
    ipa: '/æ/ · /e/',
    shortLabel: 'AE vs E',
    title: 'Wide /æ/ vs Crisp /e/',
    level: 'A2',
    mouthCueEn: 'Drop your jaw wide and pull corners back for /æ/ ("bad"); keep jaw higher for /e/ ("bed").',
    mouthCueId: 'Buka rahang lebih lebar ke bawah untuk /æ/ ("bad", "man"); rahang lebih rapat untuk /e/ ("bed", "men").',
    pairA: { word: 'bad', ipa: '/bæd/', meaningId: 'buruk' },
    pairB: { word: 'bed', ipa: '/bed/', meaningId: 'tempat tidur' },
    practiceSentence: 'That happy man packed a black bag fast.',
    practiceTranslationId: 'Pria bahagia itu mengemas tas hitam dengan cepat.',
    targetWords: ['that', 'happy', 'man', 'packed', 'black', 'bag'],
  },
  {
    id: 'ph-sh-s',
    ipa: '/ʃ/',
    shortLabel: 'SH vs S',
    title: 'Rounded SH vs Sharp S',
    level: 'A2',
    mouthCueEn: 'Round and push your lips slightly forward for /ʃ/ like saying "shhh" — keep tongue back from teeth.',
    mouthCueId: 'Majukan bibir sedikit membulat seperti isyarat "sssh" untuk SH — jangan mendesis tipis seperti S.',
    pairA: { word: 'she', ipa: '/ʃiː/', meaningId: 'dia (perempuan)' },
    pairB: { word: 'sea', ipa: '/siː/', meaningId: 'laut' },
    practiceSentence: 'She should share fresh sushi near the shore.',
    practiceTranslationId: 'Dia sebaiknya berbagi sushi segar di dekat pantai.',
    targetWords: ['she', 'should', 'share', 'fresh', 'shore'],
  },
  {
    id: 'ph-ed-endings',
    ipa: '-ed',
    shortLabel: '-ED End',
    title: 'Past Tense -ed (/t/, /d/, /ɪd/)',
    level: 'B1',
    mouthCueEn: 'Only pronounce an extra syllable /ɪd/ after T or D ("wanted"). Otherwise snap quietly to /t/ ("worked") or /d/ ("played").',
    mouthCueId: 'Jangan selalu baca "-ed" jadi suku kata baru! Tambah bunyi /ɪd/ hanya setelah huruf T/D ("wanted"); "worked" dibaca /wɜːrkt/.',
    pairA: { word: 'worked', ipa: '/wɜːrkt/', meaningId: 'bekerja (1 suku kata)' },
    pairB: { word: 'wanted', ipa: '/ˈwɒntɪd/', meaningId: 'menginginkan (2 suku kata)' },
    practiceSentence: 'I worked late, called my friend, and wanted rest.',
    practiceTranslationId: 'Saya bekerja sampai larut, menelepon teman, dan ingin istirahat.',
    targetWords: ['worked', 'called', 'wanted'],
  },
  {
    id: 'ph-word-stress',
    ipa: 'ˈStress',
    shortLabel: 'Stress',
    title: 'Native Word Stress & Reduction',
    level: 'B2',
    mouthCueEn: 'Make the stressed syllable louder, higher, and longer while keeping unstressed syllables quick and light.',
    mouthCueId: 'Tekan 1 suku kata utama lebih tinggi dan panjang ("COM-fort-able", "de-VE-lop") sementara suku kata lain ringan dan cepat.',
    pairA: { word: 'record (noun)', ipa: '/ˈrek.ɔːd/', meaningId: 'rekaman / catatan' },
    pairB: { word: 'record (verb)', ipa: '/rɪˈkɔːd/', meaningId: 'merekam' },
    practiceSentence: 'We will present a clear proposal in the comfortable studio.',
    practiceTranslationId: 'Kami akan mempresentasikan proposal yang jelas di studio yang nyaman.',
    targetWords: ['present', 'proposal', 'comfortable'],
  },
];

export interface ChatCoachSummary {
  turnsSpoken: number;
  wordsSpoken: number;
  fluencyScore: number;
  naturalHits: number;
  upgrades: { original: string; natural: string; note?: string }[];
  coachTakeaway: string;
}

/**
 * Pure offline Post-Conversation Autopsy analyzer (Speak / Enverson AI style).
 */
export function buildChatCoachSummary(
  turns: { sender: 'slo' | 'user'; text: string; polishedText?: string; tipNote?: string }[]
): ChatCoachSummary {
  const userTurns = turns.filter((t) => t.sender === 'user');
  const turnsSpoken = userTurns.length;
  const wordsSpoken = userTurns.reduce(
    (sum, t) => sum + t.text.trim().split(/\s+/).filter(Boolean).length,
    0
  );
  const upgrades = userTurns
    .filter((t) => Boolean(t.polishedText))
    .map((t) => ({
      original: t.text,
      natural: t.polishedText!,
      note: t.tipNote,
    }));

  const naturalHits = Math.max(0, turnsSpoken - upgrades.length);
  const baseRatio = turnsSpoken > 0 ? naturalHits / turnsSpoken : 0;
  const depthBonus = Math.min(18, Math.round(wordsSpoken * 0.9));
  const fluencyScore =
    turnsSpoken === 0
      ? 0
      : Math.min(100, Math.max(54, Math.round(baseRatio * 82 + depthBonus)));

  const coachTakeaway =
    turnsSpoken === 0
      ? 'Send your first message to Slo to unlock your live fluency report.'
      : upgrades.length === 0
      ? `Clean natural phrasing across ${turnsSpoken} ${turnsSpoken === 1 ? 'turn' : 'turns'}! Try longer multi-clause sentences next.`
      : `Great flow (${wordsSpoken} words)! Replay the ${upgrades.length} natural ${upgrades.length === 1 ? 'upgrade' : 'upgrades'} below to lock them into muscle memory.`;

  return {
    turnsSpoken,
    wordsSpoken,
    fluencyScore,
    naturalHits,
    upgrades,
    coachTakeaway,
  };
}
