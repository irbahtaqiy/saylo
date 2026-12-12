import { damerauLevenshtein, normalizeText } from './grader';

export type WordPronunciationStatus = 'clear' | 'close' | 'missed';

export interface WordPronunciationToken {
  word: string;
  status: WordPronunciationStatus;
  heard?: string;
}

export interface PronunciationReport {
  scorePercent: number;
  tier: 'Crystal Clear' | 'Natural Flow' | 'Almost There' | 'Try Slower';
  words: WordPronunciationToken[];
  coachTip: string;
  passed: boolean;
}

// First-principles word-by-word pronunciation scorer tolerant to natural accent variation.
export function scorePronunciation(
  spokenTranscript: string,
  targetSentence: string
): PronunciationReport {
  const targetClean = normalizeText(targetSentence, false);
  const spokenClean = normalizeText(spokenTranscript, false);

  const rawTargetWords = targetSentence
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  const targetTokens = targetClean.split(' ').filter(Boolean);
  const spokenTokens = spokenClean.split(' ').filter(Boolean);

  if (targetTokens.length === 0) {
    return {
      scorePercent: 100,
      tier: 'Crystal Clear',
      words: [],
      coachTip: 'Clean delivery!',
      passed: true,
    };
  }

  if (spokenTokens.length === 0) {
    return {
      scorePercent: 0,
      tier: 'Try Slower',
      words: targetTokens.map((w, i) => ({
        word: rawTargetWords[i] ?? w,
        status: 'missed',
      })),
      coachTip: 'Tap the microphone and read the sentence aloud at a steady pace.',
      passed: false,
    };
  }

  // Greedy forward alignment with 1-word lookahead so skipped words do not cascade errors.
  const words: WordPronunciationToken[] = [];
  let sIdx = 0;
  let earnedPoints = 0;

  for (let tIdx = 0; tIdx < targetTokens.length; tIdx++) {
    const targetWord = targetTokens[tIdx];
    const displayWord = rawTargetWords[tIdx] ?? targetWord;

    let bestMatchOffset = -1;
    let bestDist = Infinity;

    const searchEnd = Math.min(spokenTokens.length, sIdx + 3);
    for (let j = sIdx; j < searchEnd; j++) {
      const dist = damerauLevenshtein(spokenTokens[j], targetWord);
      if (dist < bestDist) {
        bestDist = dist;
        bestMatchOffset = j;
      }
      if (dist === 0) break;
    }

    const maxCloseDist = targetWord.length <= 3 ? 1 : Math.min(2, Math.floor(targetWord.length * 0.35));

    if (bestMatchOffset !== -1 && bestDist === 0) {
      words.push({ word: displayWord, status: 'clear', heard: spokenTokens[bestMatchOffset] });
      earnedPoints += 1;
      sIdx = bestMatchOffset + 1;
    } else if (bestMatchOffset !== -1 && bestDist <= maxCloseDist) {
      words.push({ word: displayWord, status: 'close', heard: spokenTokens[bestMatchOffset] });
      earnedPoints += 0.72;
      sIdx = bestMatchOffset + 1;
    } else {
      words.push({ word: displayWord, status: 'missed' });
    }
  }

  const scorePercent = Math.round((earnedPoints / targetTokens.length) * 100);
  const missedWords = words
    .filter((w) => w.status === 'missed')
    .map((w) => w.word.replace(/[.,?!]/g, ''));
  const closeWords = words
    .filter((w) => w.status === 'close')
    .map((w) => w.word.replace(/[.,?!]/g, ''));

  const tier: PronunciationReport['tier'] =
    scorePercent >= 90
      ? 'Crystal Clear'
      : scorePercent >= 75
      ? 'Natural Flow'
      : scorePercent >= 50
      ? 'Almost There'
      : 'Try Slower';

  let coachTip = 'Crystal clear rhythm and pronunciation. You sounded natural!';
  if (missedWords.length > 0) {
    const sample = missedWords.slice(0, 2).map((w) => `"${w}"`).join(' and ');
    coachTip = `Try slowing down slightly and clearly pronouncing ${sample}.`;
  } else if (closeWords.length > 0) {
    const sample = closeWords.slice(0, 2).map((w) => `"${w}"`).join(' and ');
    coachTip = `Great flow! Give a tiny bit more crispness to ${sample}.`;
  }

  return {
    scorePercent,
    tier,
    words,
    coachTip,
    passed: scorePercent >= 65,
  };
}
