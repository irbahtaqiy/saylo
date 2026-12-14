export interface PolishFixItem {
  original: string;
  fixed: string;
  reason: string;
  reasonId: string;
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
  reasonId: string;
}

const GRAMMAR_RULES: PolishRule[] = [
  // 1. Classic Indonesian L1 error: "I am like / I am live / I am work / I am study / I am go"
  {
    pattern: /\bI\s+am\s+(like|love|live|work|study|want|need|have|know|think|play|eat|drink|sleep|go|come|speak|learn)\b/gi,
    replace: 'I $1',
    reason: 'Do not put "am" before a base action verb in simple present (say "I like", not "I am like").',
    reasonId: 'Jangan pakai "am" sebelum kata kerja dasar ("I like / I live", bukan "I am like"). Pakai "am" hanya untuk kata sifat atau -ing ("I am studying").',
  },
  // 2. Missing "am / is / are" before adjectives or locations
  {
    pattern: /\bI\s+(very\s+|so\s+|really\s+|a little\s+)?(happy|sad|tired|busy|hungry|thirsty|ready|excited|nervous|fine|good|okay|ok|sick|sleepy|late|sorry|bored|interested|confused|from)\b/gi,
    replace: 'I am $1$2',
    reason: 'English requires "am" between "I" and an adjective or "from" (say "I am tired").',
    reasonId: 'Bahasa Inggris wajib memakai "am" sebelum kata sifat atau "from" ("I am tired / I am from Indonesia").',
  },
  {
    pattern: /\b(he|she|it|this|that|the coffee|coffee|the weather|the food|the movie|my day|my job|english)\s+(very\s+|so\s+|really\s+)?(hot|cold|good|great|nice|ready|quiet|busy|hard|difficult|easy|delicious|interesting|fun|late|tired|happy|expensive|cheap)\b/gi,
    replace: '$1 is $2$3',
    reason: 'English needs the linking verb "is" between a singular subject and an adjective.',
    reasonId: 'Wajib tambahkan "is" di antara subjek tunggal dan kata sifat ("The coffee IS hot", bukan "The coffee hot").',
  },
  {
    pattern: /\b(you|we|they)\s+(very\s+|so\s+|really\s+)?(happy|tired|busy|ready|good|nice|late|hungry|excited|from)\b/gi,
    replace: '$1 are $2$3',
    reason: 'Use "are" after you, we, or they before an adjective or "from".',
    reasonId: 'Gunakan "are" setelah you/we/they sebelum kata sifat ("We are ready").',
  },
  // 3. Age expression: "I have 20 years old" -> "I am 20 years old"
  {
    pattern: /\bI\s+have\s+(\d+|eighteen|nineteen|twenty|twenty[- ]\w+|thirty)\s+years?\s*(old)?\b/gi,
    replace: 'I am $1 years old',
    reason: 'In English we use "be" for age ("I am 20 years old"), not "have".',
    reasonId: 'Untuk umur dalam bahasa Inggris pakai "I am ... years old", bukan "I have ...".',
  },
  // 4. "I very like" -> "I really like"
  {
    pattern: /\b(I|we|they|you)\s+very\s+(like|love|enjoy|want|miss|appreciate)\b/gi,
    replace: '$1 really $2',
    reason: 'Use "really" (not "very") before verbs like like, love, or enjoy.',
    reasonId: 'Sebelum kata kerja seperti "like/love", gunakan "really" ("I really like"), bukan "very".',
  },
  // 5. Negatives: "I no like / I not know / He don't"
  {
    pattern: /\b(I|you|we|they)\s+(no|not)\s+(like|know|want|understand|have|go|work|speak|eat)\b/gi,
    replace: "$1 don't $3",
    reason: 'Use "don\'t" before base verbs to form negatives with I/you/we/they.',
    reasonId: 'Kalimat negatif dengan kata kerja butuh "don\'t" ("I don\'t know", bukan "I not know").',
  },
  {
    pattern: /\b(he|she|it)\s+(don't|dont|no|not)\s+(like|know|want|understand|have|go|work|speak)\b/gi,
    replace: "$1 doesn't $3",
    reason: 'Use "doesn\'t" + base verb for negatives with he, she, or it.',
    reasonId: 'Untuk subjek he/she/it, bentuk negatif memakai "doesn\'t" ("She doesn\'t like").',
  },
  // 6. Modals + "to"
  {
    pattern: /\b(should|could|would|can|must|will)\s+to\s+([a-z]+)/gi,
    replace: '$1 $2',
    reason: 'Modal verbs (can/should/could/will) connect directly to the base verb without "to".',
    reasonId: 'Setelah can/should/could/will langsung kata kerja dasar tanpa "to" ("should rest", bukan "should to rest").',
  },
  // 7. Although ... but
  {
    pattern: /\balthough\s+([^,.]+),\s*but\b/gi,
    replace: 'Although $1,',
    reason: 'Never combine "Although" and "but" in the same sentence.',
    reasonId: 'Jangan gabungkan "Although" dan "but" dalam satu kalimat — cukup pakai salah satu.',
  },
  // 8. Double comparatives
  {
    pattern: /\bmore\s+(faster|quieter|bigger|smaller|easier|better|cheaper|closer|harder|nicer)\b/gi,
    replace: '$1',
    reason: 'Short -er comparatives do not need "more" in front.',
    reasonId: 'Kata sifat pendek berakhiran -er sudah berarti "lebih", jangan tambah "more" lagi.',
  },
  // 9. Articles a / an
  {
    pattern: /\ba\s+(iced|oat|apple|hour|umbrella|airport|email|office|idea|english|orange|umbrella|app|exam|interview)\b/gi,
    replace: 'an $1',
    reason: 'Use "an" before words starting with a vowel sound.',
    reasonId: 'Gunakan "an" (bukan "a") sebelum kata berbunyi vokal ("an iced latte", "an interview").',
  },
  // 10. Missing "am / is / are" before "going to" / "-ing"
  {
    pattern: /\bI\s+(going|working|studying|learning|watching|eating|drinking|trying|building|looking)\b/gi,
    replace: 'I am $1',
    reason: 'Always include "am" before verb-ing ("I am studying").',
    reasonId: 'Sebelum kata kerja berakhiran -ing selalu tambahkan "am" ("I am studying / I am going to").',
  },
  {
    pattern: /\b(he|she|it)\s+(going|working|studying|learning|coming|raining)\b/gi,
    replace: '$1 is $2',
    reason: 'Always include "is" before verb-ing with he, she, or it.',
    reasonId: 'Tambahkan "is" sebelum kata kerja -ing untuk he/she/it ("It is raining").',
  },
  // 11. Past tense irregular & common verbs with past time markers
  {
    pattern: /\b(yesterday|last night|last week|earlier)\s+I\s+go\b/gi,
    replace: '$1 I went',
    reason: 'Use past tense "went" when talking about a finished past time.',
    reasonId: 'Karena ada penanda waktu lampau ("yesterday"), kata kerja wajib berubah ke bentuk lampau: "go -> went".',
  },
  {
    pattern: /\bI\s+go\s+([^,.]+)\s+(yesterday|last night|last week)\b/gi,
    replace: 'I went $1 $2',
    reason: 'Use irregular past tense "went" with finished past time words.',
    reasonId: 'Ubah "go" jadi "went" saat menyebut waktu yang sudah lewat seperti "yesterday".',
  },
  {
    pattern: /\b(yesterday|last night|last week)\s+I\s+eat\b/gi,
    replace: '$1 I ate',
    reason: 'Use past tense "ate" instead of "eat" for finished past actions.',
    reasonId: 'Bentuk lampau dari "eat" adalah "ate" ("Yesterday I ate...").',
  },
  {
    pattern: /\b(yesterday|last night|last week)\s+I\s+buy\b/gi,
    replace: '$1 I bought',
    reason: 'Use past tense "bought" instead of "buy" for past time.',
    reasonId: 'Bentuk lampau dari "buy" adalah "bought" ("Yesterday I bought...").',
  },
  {
    pattern: /\b(yesterday|last night|last week)\s+I\s+see\b/gi,
    replace: '$1 I saw',
    reason: 'Use past tense "saw" instead of "see" for finished past events.',
    reasonId: 'Bentuk lampau dari "see" adalah "saw".',
  },
  {
    pattern: /\b(yesterday|last night|last week)\s+I\s+(watch|work|play|study|visit)\b/gi,
    replace: '$1 I $2ed',
    reason: 'Add -ed to regular verbs when talking about the past.',
    reasonId: 'Tambahkan akhiran -ed pada kata kerja beraturan untuk waktu lampau ("watched / worked").',
  },
  {
    pattern: /\bgoed\b/gi,
    replace: 'went',
    reason: '"Go" is irregular — its past tense is "went", not "goed".',
    reasonId: '"Go" adalah kata kerja tak beraturan: bentuk lampaunya "went", bukan "goed".',
  },
  // 12. Common preposition & collocation slips
  {
    pattern: /\bgo\s+to\s+home\b/gi,
    replace: 'go home',
    reason: 'Do not use "to" before "home" (say "go home").',
    reasonId: 'Khusus kata "home", langsung bilang "go home" tanpa "to".',
  },
  {
    pattern: /\blisten\s+(music|song|songs|podcast|english|radio)\b/gi,
    replace: 'listen to $1',
    reason: 'Always pair "listen" with "to" before an object ("listen to music").',
    reasonId: 'Kata "listen" selalu diikuti "to" sebelum objeknya ("listen to music").',
  },
  {
    pattern: /\bdiscuss\s+about\b/gi,
    replace: 'discuss',
    reason: '"Discuss" already means "talk about", so drop "about".',
    reasonId: '"Discuss" sudah berarti "membahas tentang", jadi jangan tambah "about" lagi.',
  },
  {
    pattern: /\bsince\s+(\d+|two|three|four|five)\s+(hours|days|weeks|months|years)\b/gi,
    replace: 'for $1 $2',
    reason: 'Use "for" with durations (for 2 years) and "since" with starting points (since 2022).',
    reasonId: 'Gunakan "for" untuk durasi ("for two years"), sedangkan "since" untuk titik awal ("since 2022").',
  },
  {
    pattern: /\bin\s+(monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b/gi,
    replace: 'on $1',
    reason: 'Use "on" (not "in") before days of the week.',
    reasonId: 'Untuk nama hari selalu gunakan "on" ("on Monday"), bukan "in".',
  },
  {
    pattern: /\b(many|much)\s+(informations|advices|equipments)\b/gi,
    replace: 'a lot of $2',
    reason: 'Information and advice are uncountable (use "a lot of advice", no "-s").',
    reasonId: '"Information" dan "advice" tidak bisa dihitung, jadi tidak pakai -s dan gunakan "a lot of".',
  },
  {
    pattern: /\b(he|she)\s+(work|live|like|want|need|play|eat|speak)\b/gi,
    replace: '$1 $2s',
    reason: 'Add -s to present simple verbs after he, she, or it.',
    reasonId: 'Untuk subjek he/she/it di present simple, tambahkan -s di akhir kata kerja ("She works / He likes").',
  },
  {
    pattern: /\bcould you tell me where is ([^?]+)\??/gi,
    replace: 'Could you tell me where $1 is?',
    reason: 'In indirect questions ("Could you tell me where..."), put the subject before "is".',
    reasonId: 'Setelah "Could you tell me where...", urutannya kembali normal: subjek dulu baru "is".',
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
      const next = corrected
        .replace(rule.pattern, rule.replace)
        .replace(/\bstudyed\b/gi, 'studied')
        .replace(/\binformations\b/gi, 'information')
        .replace(/\badvices\b/gi, 'advice')
        .replace(/\s+/g, ' ')
        .trim();
      if (next.toLowerCase() !== corrected.toLowerCase()) {
        fixes.push({
          original: match[0],
          fixed: match[0]
            .replace(rule.pattern, rule.replace)
            .replace(/\bstudyed\b/gi, 'studied')
            .replace(/\binformations\b/gi, 'information')
            .replace(/\badvices\b/gi, 'advice')
            .replace(/\s+/g, ' ')
            .trim(),
          reason: rule.reason,
          reasonId: rule.reasonId,
        });
        corrected = next;
      }
    }
  }

  // Capitalize standalone "i" -> "I" and first character
  corrected = corrected.replace(/\bi\b/g, 'I');
  corrected = corrected.charAt(0).toUpperCase() + corrected.slice(1);
  if (!/[.?!]$/.test(corrected)) {
    corrected += /^(could|can|do|does|did|is|are|where|what|when|how|why|who)\b/i.test(corrected)
      ? '?'
      : '.';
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
      reasonId: 'Ganti "Give me" dengan "Could I have ..., please?" biar terdengar sopan dan natural.',
    });
  } else if (/^i want\s+(a |an |some |the )?(coffee|latte|tea|water|food|burger|noodle|drink|ticket|room)/i.test(corrected)) {
    const item = corrected.replace(/^i want\s+/i, '').replace(/[.?!]$/, '');
    naturalRewrite = `I'd love to have ${item}, please.`;
    fixes.push({
      original: 'I want',
      fixed: "I'd love to have",
      reason: 'Softening "I want" sounds much friendlier when ordering.',
      reasonId: 'Saat memesan, pakai "I\'d love to have..." atau "Could I have..." daripada "I want...".',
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
