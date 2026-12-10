export type GradeStatus = 'EXACT' | 'TYPO_ACCEPTED' | 'WRONG';

export interface DiffToken {
  expected: string;
  actual: string;
  status: 'match' | 'typo' | 'wrong' | 'missing';
}

export interface GradeResult {
  status: GradeStatus;
  matchedAnswer: string;
  userEcho: string;
  typoCount: number;
  diffTokens: DiffToken[];
  typoHint: string | null;
  specificFeedback: string;
  extraPoliteBonus: string | null;
  partnerReaction: string | null;
}

const CONTRACTION_MAP: Record<string, string> = {
  "i'm": 'i am',
  "i've": 'i have',
  "i'll": 'i will',
  "i'd": 'i would',
  "you're": 'you are',
  "you've": 'you have',
  "you'll": 'you will',
  "he's": 'he is',
  "she's": 'she is',
  "it's": 'it is',
  "we're": 'we are',
  "we've": 'we have',
  "we'll": 'we will',
  "they're": 'they are',
  "they've": 'they have',
  "they'll": 'they will',
  "that's": 'that is',
  "there's": 'there is',
  "what's": 'what is',
  "where's": 'where is',
  "who's": 'who is',
  "can't": 'cannot',
  cannot: 'can not',
  "won't": 'will not',
  "don't": 'do not',
  "doesn't": 'does not',
  "didn't": 'did not',
  "isn't": 'is not',
  "aren't": 'are not',
  "wasn't": 'was not',
  "weren't": 'were not',
  "haven't": 'have not',
  "hasn't": 'has not',
  "couldn't": 'could not',
  "wouldn't": 'would not',
  "shouldn't": 'should not',
  "let's": 'let us',
};

// Short grammar words require exact matching so tense/article errors are never hidden as typos.
const STRICT_GRAMMAR_WORDS = new Set([
  'a', 'an', 'the', 'i', 'am', 'is', 'are', 'was', 'were', 'be',
  'do', 'did', 'in', 'on', 'at', 'to', 'of', 'for', 'he', 'she',
  'it', 'we', 'no', 'not',
]);

const EXTRA_SOCIAL_REACTIONS: { pattern: RegExp; bonus: string; reaction: string }[] = [
  {
    pattern: /\b(have a (good|great|nice|wonderful|lovely) day)\b/i,
    bonus: 'Warm touch adding "have a good day"!',
    reaction: 'Thank you so much, have a wonderful day too!',
  },
  {
    pattern: /\b(thank you|thanks|appreciate it)\b/i,
    bonus: 'Great polite habit adding thanks!',
    reaction: 'You are very welcome!',
  },
  {
    pattern: /\b(excuse me|sorry|pardon)\b/i,
    bonus: 'Polite opening detected.',
    reaction: 'No problem at all!',
  },
  {
    pattern: /\b(see you|bye|goodbye|take care)\b/i,
    bonus: 'Natural friendly sign-off!',
    reaction: 'See you next time, take care!',
  },
  {
    pattern: /\b(hello|hi|hey|good morning|good afternoon)\b/i,
    bonus: 'Friendly greeting included!',
    reaction: 'Great to talk with you!',
  },
];

export function normalizeText(raw: string, expandContractions = true): string {
  const cleaned = raw
    .toLowerCase()
    .replace(/[’‘`]/g, "'")
    .replace(/[^a-z0-9'\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (!expandContractions || cleaned.length === 0) {
    return cleaned;
  }

  return cleaned
    .split(' ')
    .map((token) => CONTRACTION_MAP[token] ?? token)
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function damerauLevenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;

  const dp: number[][] = Array.from({ length: m + 1 }, () =>
    new Array<number>(n + 1).fill(0)
  );

  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let best = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost
      );

      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        best = Math.min(best, dp[i - 2][j - 2] + 1);
      }

      dp[i][j] = best;
    }
  }

  return dp[m][n];
}

function allowedTypoDistance(word: string): number {
  if (word.length <= 3 || STRICT_GRAMMAR_WORDS.has(word)) return 0;
  if (word.length <= 6) return 1;
  return 2;
}

function detectSocialExtra(rawUserInput: string, matchedWindowText: string) {
  const cleanedFull = normalizeText(rawUserInput, false);
  const remainder = cleanedFull.replace(matchedWindowText, '').trim();
  if (remainder.length < 2) {
    return { extraPoliteBonus: null, partnerReaction: null };
  }

  for (const item of EXTRA_SOCIAL_REACTIONS) {
    if (item.pattern.test(remainder)) {
      return {
        extraPoliteBonus: item.bonus,
        partnerReaction: item.reaction,
      };
    }
  }

  return {
    extraPoliteBonus: `Nice extra phrasing: "${remainder}"`,
    partnerReaction: 'Got it, sounds natural!',
  };
}

function diagnoseMistake(
  rawUserInput: string,
  userTokens: string[],
  targetTokens: string[],
  candidate: string
): string {
  const userSet = new Set(userTokens);
  const targetSet = new Set(targetTokens);

  // Copula check (common for Indonesian/Vietnamese learners: "the coffee hot today")
  for (const copula of ['is', 'am', 'are', 'was', 'were']) {
    if (targetSet.has(copula) && !userSet.has(copula)) {
      return `You wrote "${rawUserInput.trim()}". Add "${copula}" so the sentence connects cleanly: "${candidate}"`;
    }
  }

  // Irregular past tense check
  if (targetSet.has('went') && userSet.has('go')) {
    return `You used "go" in "${rawUserInput.trim()}". Switch "go" to past tense "went": "${candidate}"`;
  }
  if (targetSet.has('bought') && userSet.has('buy')) {
    return `You used "buy" in "${rawUserInput.trim()}". Switch "buy" to past tense "bought": "${candidate}"`;
  }
  if (targetSet.has('leaves') && userSet.has('leave')) {
    return `You wrote "leave". Add "-s" ("leaves") for a singular bus or train: "${candidate}"`;
  }

  // Preposition / duration checks
  if (targetSet.has('for') && userSet.has('since')) {
    return `You wrote "since". Use "for" with a length of time (like three years): "${candidate}"`;
  }
  if (targetSet.has('at') && userSet.has('in') && !targetSet.has('in')) {
    return `You wrote "in". Use "at" for an exact spot or time: "${candidate}"`;
  }

  // Redundant pronoun in relative clause
  if (!targetSet.has('it') && userSet.has('it') && targetSet.has('watched')) {
    return `You added an extra "it" in "${rawUserInput.trim()}". Drop "it" after "watched": "${candidate}"`;
  }

  // Missing words summary grounded in what the user actually wrote
  const missingWords = targetTokens.filter((t) => {
    for (const u of userTokens) {
      if (u === t || damerauLevenshtein(u, t) <= allowedTypoDistance(t)) return false;
    }
    return true;
  });

  if (missingWords.length > 0 && missingWords.length < targetTokens.length) {
    return `You wrote "${rawUserInput.trim()}". Missing key piece(s): ${missingWords.slice(0, 3).map((w) => `"${w}"`).join(', ')}.`;
  }

  return `You wrote "${rawUserInput.trim()}". Try saying: "${candidate}"`;
}

function scoreAlignedWindow(
  windowTokens: string[],
  targetTokens: string[],
  candidate: string,
  rawUserInput: string,
  hasExtraTokens: boolean
): GradeResult {
  let typoCount = 0;
  let hardError = false;
  const typoPairs: string[] = [];
  const diffTokens: DiffToken[] = [];

  for (let i = 0; i < targetTokens.length; i++) {
    const expected = targetTokens[i];
    const actual = windowTokens[i];

    if (expected === actual) {
      diffTokens.push({ expected, actual, status: 'match' });
      continue;
    }

    const dist = damerauLevenshtein(actual, expected);
    const maxAllowed = allowedTypoDistance(expected);

    if (dist > 0 && dist <= maxAllowed) {
      typoCount++;
      typoPairs.push(`"${actual}" -> "${expected}"`);
      diffTokens.push({ expected, actual, status: 'typo' });
    } else {
      hardError = true;
      diffTokens.push({ expected, actual, status: 'wrong' });
    }
  }

  const social = hasExtraTokens
    ? detectSocialExtra(rawUserInput, windowTokens.join(' '))
    : { extraPoliteBonus: null, partnerReaction: null };

  if (!hardError && typoCount === 0) {
    return {
      status: 'EXACT',
      matchedAnswer: candidate,
      userEcho: rawUserInput.trim(),
      typoCount: 0,
      diffTokens,
      typoHint: null,
      specificFeedback: social.extraPoliteBonus
        ? `Natural match! ${social.extraPoliteBonus}`
        : 'Spot on! Clean, natural English.',
      extraPoliteBonus: social.extraPoliteBonus,
      partnerReaction: social.partnerReaction,
    };
  }

  if (!hardError && typoCount > 0 && typoCount <= 2) {
    const typoMsg = `Typo accepted (${typoPairs.join(', ')})`;
    return {
      status: 'TYPO_ACCEPTED',
      matchedAnswer: candidate,
      userEcho: rawUserInput.trim(),
      typoCount,
      diffTokens,
      typoHint: typoMsg,
      specificFeedback: social.extraPoliteBonus
        ? `${typoMsg}. ${social.extraPoliteBonus}`
        : typoMsg,
      extraPoliteBonus: social.extraPoliteBonus,
      partnerReaction: social.partnerReaction,
    };
  }

  return {
    status: 'WRONG',
    matchedAnswer: candidate,
    userEcho: rawUserInput.trim(),
    typoCount,
    diffTokens,
    typoHint: null,
    specificFeedback: diagnoseMistake(rawUserInput, windowTokens, targetTokens, candidate),
    extraPoliteBonus: null,
    partnerReaction: null,
  };
}

function evaluateAgainstCandidate(
  userInput: string,
  candidate: string,
  strictContractions: boolean
): GradeResult {
  const expand = !strictContractions;
  const normUser = normalizeText(userInput, expand);
  const normTarget = normalizeText(candidate, expand);

  if (normUser.length === 0) {
    return {
      status: 'WRONG',
      matchedAnswer: candidate,
      userEcho: '',
      typoCount: 0,
      diffTokens: normTarget
        .split(' ')
        .filter(Boolean)
        .map((expected) => ({ expected, actual: '', status: 'missing' })),
      typoHint: null,
      specificFeedback: 'Type or build a short reply first.',
      extraPoliteBonus: null,
      partnerReaction: null,
    };
  }

  const userTokens = normUser.split(' ');
  const targetTokens = normTarget.split(' ');

  if (normUser === normTarget) {
    return {
      status: 'EXACT',
      matchedAnswer: candidate,
      userEcho: userInput.trim(),
      typoCount: 0,
      diffTokens: targetTokens.map((word) => ({
        expected: word,
        actual: word,
        status: 'match',
      })),
      typoHint: null,
      specificFeedback: 'Spot on! Clean, natural English.',
      extraPoliteBonus: null,
      partnerReaction: null,
    };
  }

  // Exact same word count: direct token alignment.
  if (userTokens.length === targetTokens.length) {
    return scoreAlignedWindow(userTokens, targetTokens, candidate, userInput, false);
  }

  // Longer natural sentence: slide a window across user tokens so extra polite phrases pass cleanly.
  if (userTokens.length > targetTokens.length) {
    let bestWindowResult: GradeResult | null = null;
    for (let start = 0; start <= userTokens.length - targetTokens.length; start++) {
      const slice = userTokens.slice(start, start + targetTokens.length);
      const res = scoreAlignedWindow(slice, targetTokens, candidate, userInput, true);
      if (res.status === 'EXACT') return res;
      if (
        res.status === 'TYPO_ACCEPTED' &&
        (!bestWindowResult ||
          bestWindowResult.status === 'WRONG' ||
          res.typoCount < bestWindowResult.typoCount)
      ) {
        bestWindowResult = res;
      }
    }
    if (bestWindowResult) return bestWindowResult;
  }

  // Fallback diagnosis referencing the learner's exact words.
  const diffTokens: DiffToken[] = targetTokens.map((expected, idx) => {
    const actual = userTokens[idx] ?? '';
    return {
      expected,
      actual,
      status: actual === expected ? 'match' : actual === '' ? 'missing' : 'wrong',
    };
  });

  return {
    status: 'WRONG',
    matchedAnswer: candidate,
    userEcho: userInput.trim(),
    typoCount: 0,
    diffTokens,
    typoHint: null,
    specificFeedback: diagnoseMistake(userInput, userTokens, targetTokens, candidate),
    extraPoliteBonus: null,
    partnerReaction: null,
  };
}

export function gradeAnswer(
  userInput: string,
  primaryAnswer: string,
  acceptedVariants: string[] = [],
  strictContractions = false
): GradeResult {
  const candidates = [primaryAnswer, ...acceptedVariants];
  let bestResult: GradeResult | null = null;

  for (const candidate of candidates) {
    const result = evaluateAgainstCandidate(
      userInput,
      candidate,
      strictContractions
    );
    if (result.status === 'EXACT') return result;

    if (!bestResult) {
      bestResult = result;
      continue;
    }

    if (
      result.status === 'TYPO_ACCEPTED' &&
      (bestResult.status === 'WRONG' || result.typoCount < bestResult.typoCount)
    ) {
      bestResult = result;
    }
  }

  return (
    bestResult ?? {
      status: 'WRONG',
      matchedAnswer: primaryAnswer,
      userEcho: userInput.trim(),
      typoCount: 0,
      diffTokens: [],
      typoHint: null,
      specificFeedback: `You wrote "${userInput.trim()}". Try: "${primaryAnswer}"`,
      extraPoliteBonus: null,
      partnerReaction: null,
    }
  );
}
