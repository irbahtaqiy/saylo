export interface PolishFixItem {
  original: string;
  fixed: string;
  reason: string;
}

export interface EnglishPolishResult {
  original: string;
  corrected: string;
  naturalRewrite: string;
  proRewrite: string;
  fixes: PolishFixItem[];
  scoreLabel: 'Native Polish' | 'Clean & Natural' | 'Quick Fixes Applied';
}

interface PolishRule {
  pattern: RegExp;
  replace: string;
  reason: string;
}

const GRAMMAR_RULES: PolishRule[] = [
  {
    pattern: /\b(should|could|would|can|must)\s+to\s+([a-z]+)/gi,
    replace: '$1 $2',
    reason: 'Modal verbs (should/could/can) connect directly to the base verb without "to".',
  },
  {
    pattern: /\balthough\s+([^,.]+),\s*but\b/gi,
    replace: 'Although $1,',
    reason: 'Never combine "Although" and "but" in the same sentence.',
  },
  {
    pattern: /\bmore\s+(faster|quieter|bigger|smaller|easier|better|cheaper|closer)\b/gi,
    replace: '$1',
    reason: 'Short -er comparatives do not need "more" in front.',
  },
  {
    pattern: /\ba\s+(iced|oat|apple|hour|umbrella|airport|email|office|idea)\b/gi,
    replace: 'an $1',
    reason: 'Use "an" before words starting with a vowel sound.',
  },
  {
    pattern: /\b(i)\s+going\s+to\b/gi,
    replace: 'I am going to',
    reason: 'Always include "am" before "going to".',
  },
  {
    pattern: /\b(he|she|it)\s+going\s+to\b/gi,
    replace: '$1 is going to',
    reason: 'Always include "is" before "going to" with he/she/it.',
  },
  {
    pattern: /\b(the coffee|coffee|it|this|the weather)\s+(very\s+)?(hot|cold|good|great|ready|quiet|busy|nice)\b/gi,
    replace: '$1 is $2$3',
    reason: 'English needs a linking verb ("is") between a subject and an adjective.',
  },
  {
    pattern: /\b(yesterday|last night|last week)\s+i\s+go\b/gi,
    replace: '$1 I went',
    reason: 'Use irregular past tense "went" for finished past time.',
  },
  {
    pattern: /\bi\s+go\s+([^,.]+)\s+(yesterday|last night|last week)\b/gi,
    replace: 'I went $1 $2',
    reason: 'Use irregular past tense "went" with past time words.',
  },
  {
    pattern: /\bsince\s+(\d+|two|three|four|five)\s+(hours|days|weeks|months|years)\b/gi,
    replace: 'for $1 $2',
    reason: 'Use "for" with durations (for 2 hours) and "since" with start points (since 2022).',
  },
  {
    pattern: /\b(he|she)\s+(work|live|like|want|need|go)\b/gi,
    replace: '$1 $2s',
    reason: 'Add -s to present simple verbs after he, she, or it.',
  },
];

// 100% offline English sentence polisher turning learner sentences into natural & professional phrasing.
export function polishEnglishSentence(input: string): EnglishPolishResult {
  const original = input.trim();
  if (!original) {
    return {
      original: '',
      corrected: '',
      naturalRewrite: '',
      proRewrite: '',
      fixes: [],
      scoreLabel: 'Clean & Natural',
    };
  }

  let corrected = original.replace(/\s+/g, ' ');
  const fixes: PolishFixItem[] = [];

  for (const rule of GRAMMAR_RULES) {
    const match = corrected.match(rule.pattern);
    if (match) {
      const next = corrected.replace(rule.pattern, rule.replace).replace(/\s+/g, ' ').trim();
      if (next.toLowerCase() !== corrected.toLowerCase()) {
        fixes.push({
          original: match[0],
          fixed: match[0].replace(rule.pattern, rule.replace).replace(/\s+/g, ' ').trim(),
          reason: rule.reason,
        });
        corrected = next;
      }
    }
  }

  // Capitalize first letter & ensure clean ending punctuation
  corrected = corrected.charAt(0).toUpperCase() + corrected.slice(1);
  if (!/[.?!]$/.test(corrected)) {
    corrected += /^(could|can|do|does|did|is|are|where|what|when|how)\b/i.test(corrected) ? '?' : '.';
  }

  // Build warmer native phrasing & executive professional phrasing
  let naturalRewrite = corrected;
  if (/^give me\s+/i.test(corrected)) {
    const item = corrected.replace(/^give me\s+/i, '').replace(/[.?!]$/, '');
    naturalRewrite = `Could I have ${item}, please?`;
    fixes.push({
      original: 'Give me',
      fixed: 'Could I have ..., please?',
      reason: '"Could I have..." sounds warm and polite in native English.',
    });
  } else if (/^i want\s+/i.test(corrected)) {
    const item = corrected.replace(/^i want\s+/i, '').replace(/[.?!]$/, '');
    naturalRewrite = `I'd love to have ${item}, please.`;
    fixes.push({
      original: 'I want',
      fixed: "I'd love to have",
      reason: 'Softening "I want" sounds much friendlier in everyday English.',
    });
  }

  const proRewrite = naturalRewrite
    .replace(/\bcan i\b/gi, 'Could I possibly')
    .replace(/\bvery good\b/gi, 'excellent')
    .replace(/\bvery hot\b/gi, 'quite warm')
    .replace(/\bfix\b/gi, 'resolve')
    .replace(/\bbut\b/gi, 'however,');

  const scoreLabel: EnglishPolishResult['scoreLabel'] =
    fixes.length === 0
      ? 'Native Polish'
      : fixes.length === 1
      ? 'Clean & Natural'
      : 'Quick Fixes Applied';

  return {
    original,
    corrected,
    naturalRewrite,
    proRewrite,
    fixes,
    scoreLabel,
  };
}
