import type { CefrLevel } from '../types/saylo';

export interface DailyNativeExpression {
  id: string;
  phrase: string;
  phonetic: string;
  level: CefrLevel;
  meaning: string;
  indoNote: string;
  example: string;
}

export const DAILY_NATIVE_EXPRESSIONS: DailyNativeExpression[] = [
  {
    id: 'expr-same-page',
    phrase: 'On the same page',
    phonetic: '/ɒn ðə seɪm peɪdʒ/',
    level: 'B2',
    meaning: 'Sharing the exact same understanding or plan',
    indoNote: 'Sepemahaman / satu visi sebelum mulai kerja bareng.',
    example: 'Let us have a quick chat so everyone is on the same page.',
  },
  {
    id: 'expr-play-by-ear',
    phrase: 'Play it by ear',
    phonetic: '/pleɪ ɪt baɪ ɪər/',
    level: 'B1',
    meaning: 'Decide spontaneously as a situation unfolds',
    indoNote: 'Lihat situasi nanti saja tanpa rencana kaku.',
    example: 'We do not need a strict schedule—let us just play it by ear.',
  },
  {
    id: 'expr-break-the-ice',
    phrase: 'Break the ice',
    phonetic: '/breɪk ði aɪs/',
    level: 'B1',
    meaning: 'Say something warm to ease awkwardness with new people',
    indoNote: 'Mencairkan suasana kaku saat baru kenalan.',
    example: 'She told a lighthearted travel story to break the ice.',
  },
  {
    id: 'expr-cut-to-chase',
    phrase: 'Cut to the chase',
    phonetic: '/kʌt tə ðə tʃeɪs/',
    level: 'C1',
    meaning: 'Skip small talk and go directly to the main point',
    indoNote: 'Langsung ke inti pembicaraan tanpa basa-basi panjang.',
    example: 'Since we only have ten minutes, let us cut to the chase.',
  },
  {
    id: 'expr-sleep-on-it',
    phrase: 'Sleep on it',
    phonetic: '/sliːp ɒn ɪt/',
    level: 'A2',
    meaning: 'Wait until tomorrow before making a big decision',
    indoNote: 'Pikirkan semalaman dulu sebelum ambil keputusan.',
    example: 'That is a big offer—take tonight to sleep on it.',
  },
  {
    id: 'expr-catch-up',
    phrase: 'Catch up soon',
    phonetic: '/kætʃ ʌp suːn/',
    level: 'A2',
    meaning: 'Meet or chat to share recent life updates with a friend',
    indoNote: 'Ngobrol melepas kangen dan update kabar terbaru.',
    example: 'It has been months—let us grab coffee and catch up soon!',
  },
  {
    id: 'expr-under-weather',
    phrase: 'Under the weather',
    phonetic: '/ˈʌndər ðə ˈweðər/',
    level: 'B1',
    meaning: 'Feeling slightly sick, tired, or not at 100%',
    indoNote: 'Lagi kurang enak badan / agak meriang.',
    example: 'I am feeling a bit under the weather today, so I will rest early.',
  },
  {
    id: 'expr-figure-out',
    phrase: 'Figure it out',
    phonetic: '/ˈfɪɡjər ɪt aʊt/',
    level: 'A2',
    meaning: 'Solve a problem or understand how something works',
    indoNote: 'Cari jalan keluar / pecahkan masalahnya.',
    example: 'Do not worry about the error—we will figure it out together.',
  },
  {
    id: 'expr-no-brainer',
    phrase: 'A no-brainer',
    phonetic: '/ə ˈnoʊˌbreɪnər/',
    level: 'B2',
    meaning: 'An obviously smart choice that takes zero hesitation',
    indoNote: 'Pilihan yang jelas banget untungnya tanpa perlu mikir lama.',
    example: 'Learning English free offline with zero ads is a no-brainer.',
  },
  {
    id: 'expr-touch-base',
    phrase: 'Touch base',
    phonetic: '/tʌtʃ beɪs/',
    level: 'B2',
    meaning: 'Check in briefly with someone for a quick update',
    indoNote: 'Hubungi sebentar untuk cek perkembangan atau konfirmasi.',
    example: 'Let us touch base on Friday morning to confirm the timeline.',
  },
  {
    id: 'expr-call-it-a-day',
    phrase: 'Call it a day',
    phonetic: '/kɔːl ɪt ə deɪ/',
    level: 'B1',
    meaning: 'Stop working or studying after making good progress',
    indoNote: 'Sudahi aktivitas hari ini karena sudah cukup maksimal.',
    example: 'We finished three solid lessons—let us call it a day!',
  },
  {
    id: 'expr-silver-lining',
    phrase: 'A silver lining',
    phonetic: '/ə ˈsɪlvər ˈlaɪnɪŋ/',
    level: 'C1',
    meaning: 'A hopeful positive side hidden inside a difficult situation',
    indoNote: 'Hikmah atau sisi positif di balik situasi sulit.',
    example: 'The flight delay gave me an extra hour to read—always a silver lining.',
  },
];

export function getExpressionOfTheDay(nowMs = Date.now()): DailyNativeExpression {
  const dayIndex = Math.floor(nowMs / 86_400_000);
  return DAILY_NATIVE_EXPRESSIONS[dayIndex % DAILY_NATIVE_EXPRESSIONS.length];
}
