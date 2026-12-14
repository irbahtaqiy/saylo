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
  combinedReasonId: string;
  combinedReasonEn: string;
  hasTypo: boolean;
  scoreLabel: 'Native Polish' | 'Clean & Natural' | 'Quick Fixes Applied';
}

interface PolishRule {
  pattern: RegExp;
  replace: string;
  reason: string;
  reasonId: string;
}

const IRREGULAR_PAST: Record<string, string> = {
  go: 'went',
  eat: 'ate',
  drink: 'drank',
  buy: 'bought',
  see: 'saw',
  come: 'came',
  sleep: 'slept',
  wake: 'woke',
  make: 'made',
  take: 'took',
  give: 'gave',
  get: 'got',
  meet: 'met',
  speak: 'spoke',
  write: 'wrote',
  have: 'had',
  do: 'did',
  feel: 'felt',
  think: 'thought',
  find: 'found',
  tell: 'told',
  say: 'said',
  run: 'ran',
  sit: 'sat',
  leave: 'left',
  spend: 'spent',
  send: 'sent',
  bring: 'brought',
  forget: 'forgot',
  break: 'broke',
  win: 'won',
  lose: 'lost',
  drive: 'drove',
  hear: 'heard',
  pay: 'paid',
  read: 'read',
};

const REGULAR_PAST: Record<string, string> = {
  watch: 'watched',
  work: 'worked',
  play: 'played',
  study: 'studied',
  visit: 'visited',
  cook: 'cooked',
  talk: 'talked',
  walk: 'walked',
  finish: 'finished',
  start: 'started',
  try: 'tried',
  call: 'called',
  learn: 'learned',
  listen: 'listened',
  clean: 'cleaned',
  order: 'ordered',
  stay: 'stayed',
  travel: 'traveled',
  help: 'helped',
  open: 'opened',
  close: 'closed',
  arrive: 'arrived',
  enjoy: 'enjoyed',
};

const PAST_TO_BASE: Record<string, string> = {
  went: 'go',
  ate: 'eat',
  drank: 'drink',
  bought: 'buy',
  saw: 'see',
  came: 'come',
  slept: 'sleep',
  woke: 'wake',
  made: 'make',
  took: 'take',
  gave: 'give',
  got: 'get',
  met: 'meet',
  spoke: 'speak',
  wrote: 'write',
  had: 'have',
  did: 'do',
  felt: 'feel',
  thought: 'think',
  found: 'find',
  told: 'tell',
  said: 'say',
  ran: 'run',
  left: 'leave',
  spent: 'spend',
  sent: 'send',
  brought: 'bring',
  forgot: 'forget',
};

const GRAMMAR_RULES: PolishRule[] = [
  // 1. Classic Indonesian L1 error: "I am agree / I am like / I am live / I am go"
  {
    pattern: /\bI\s+am\s+(agree|disagree|like|love|hate|live|work|study|want|need|have|know|think|play|eat|drink|sleep|go|come|speak|learn|miss|prefer|understand|hope|wish)\b/gi,
    replace: 'I $1',
    reason: 'Do not put "am" before a base verb in simple present (say "I like / I agree", not "I am like / I am agree").',
    reasonId: 'Jangan pakai "am" sebelum kata kerja dasar ("I like / I agree", bukan "I am like"). Pakai "am" hanya untuk kata sifat atau -ing ("I am studying").',
  },
  // 2. -ed vs -ing feeling confusion ("I am boring" -> "I am bored")
  {
    pattern: /\b(I am|I'm|I feel|he is|she is|we are|they are|you are)\s+(very\s+|so\s+|really\s+)?boring\b/gi,
    replace: '$1 $2bored',
    reason: 'Use "-ed" ("bored") for how a person feels; "-ing" ("boring") describes something that causes boredom.',
    reasonId: 'Untuk perasaan orang pakai akhiran -ed ("I am bored" = saya bosan), bukan "boring" (= membosankan).',
  },
  {
    pattern: /\b(I am|I'm|I feel|he is|she is|we are|they are)\s+(very\s+|so\s+|really\s+)?exciting\b/gi,
    replace: '$1 $2excited',
    reason: 'Use "excited" for how a person feels ("I am excited").',
    reasonId: 'Untuk perasaan bersemangat pakai "excited" ("I am excited"), sedangkan "exciting" untuk benda/acara seru.',
  },
  {
    pattern: /\b(I am|I'm|I feel|he is|she is|we are|they are)\s+(very\s+|so\s+|really\s+)?tiring\b/gi,
    replace: '$1 $2tired',
    reason: 'Use "tired" for how a person feels ("I am tired").',
    reasonId: 'Untuk perasaan lelah pakai "tired" ("I am tired"), sedangkan "tiring" berarti melelahkan.',
  },
  {
    pattern: /\b(I am|I'm|I feel)\s+(very\s+|so\s+|really\s+)?interesting\s+in\b/gi,
    replace: '$1 $2interested in',
    reason: 'Say "interested in" for your personal interest ("I am interested in...").',
    reasonId: 'Gunakan "interested in" untuk menyatakan tertarik pada sesuatu ("I am interested in...").',
  },
  {
    pattern: /\b(I am|I'm|I feel)\s+(very\s+|so\s+|really\s+)?confusing\b/gi,
    replace: '$1 $2confused',
    reason: 'Use "confused" for how you feel ("I am confused").',
    reasonId: 'Untuk perasaan bingung pakai "confused" ("I am confused"), bukan "confusing" (= membingungkan).',
  },
  // 3. Missing "am / is / are" before adjectives, locations, or roles
  {
    pattern: /\bI\s+(very\s+|so\s+|really\s+|a little\s+)?(happy|sad|tired|busy|hungry|thirsty|ready|excited|nervous|fine|good|okay|ok|sick|sleepy|late|sorry|bored|interested|confused|proud|worried|stressed|shy|from)\b/gi,
    replace: 'I am $1$2',
    reason: 'English requires "am" between "I" and an adjective or "from" (say "I am tired").',
    reasonId: 'Bahasa Inggris wajib memakai "am" sebelum kata sifat atau "from" ("I am tired / I am from Indonesia").',
  },
  {
    pattern: /\bI\s+(?:am\s+)?(student|teacher|developer|programmer|designer|engineer|doctor|nurse|writer|freelancer)\b/gi,
    replace: 'I am a $1',
    reason: 'Use "am a" before singular jobs or roles ("I am a student").',
    reasonId: 'Sebelum profesi/peran tunggal selalu pakai "am a" ("I am a student / I am a programmer").',
  },
  {
    pattern: /\b(he|she|it|this|that|the coffee|coffee|the weather|the food|the movie|my day|my job|my boss|my friend|english)\s+(very\s+|so\s+|really\s+)?(hot|cold|good|great|nice|ready|quiet|busy|hard|difficult|easy|delicious|interesting|fun|late|tired|happy|expensive|cheap|crowded|boring|awesome|amazing)\b/gi,
    replace: '$1 is $2$3',
    reason: 'English needs the linking verb "is" between a singular subject and an adjective.',
    reasonId: 'Wajib tambahkan "is" di antara subjek tunggal dan kata sifat ("The coffee IS hot", bukan "The coffee hot").',
  },
  {
    pattern: /\b(you|we|they)\s+(very\s+|so\s+|really\s+)?(happy|tired|busy|ready|good|nice|late|hungry|excited|sorry|bored|from)\b/gi,
    replace: '$1 are $2$3',
    reason: 'Use "are" after you, we, or they before an adjective or "from".',
    reasonId: 'Gunakan "are" setelah you/we/they sebelum kata sifat ("We are ready").',
  },
  // 4. Age expression: "I have 20 years old" -> "I am 20 years old"
  {
    pattern: /\bI\s+have\s+(\d+|eighteen|nineteen|twenty|twenty[- ]\w+|thirty)\s+years?\s*(old)?\b/gi,
    replace: 'I am $1 years old',
    reason: 'In English we use "be" for age ("I am 20 years old"), not "have".',
    reasonId: 'Untuk umur dalam bahasa Inggris pakai "I am ... years old", bukan "I have ...".',
  },
  // 5. "I very like" -> "I really like"
  {
    pattern: /\b(I|we|they|you)\s+very\s+(like|love|enjoy|want|miss|appreciate|need)\b/gi,
    replace: '$1 really $2',
    reason: 'Use "really" (not "very") before verbs like like, love, or enjoy.',
    reasonId: 'Sebelum kata kerja seperti "like/love", gunakan "really" ("I really like"), bukan "very".',
  },
  // 6. Negatives & "did/didn't + V2"
  {
    pattern: /\b(didn't|did not|didnt)\s+(went|ate|drank|bought|saw|came|slept|woke|made|took|gave|got|met|spoke|wrote|had|did|felt|thought|found|told|said|ran|left|spent|sent|brought|forgot)\b/gi,
    replace: "didn't $2",
    reason: 'After "didn\'t", always return the verb to its base form (V1), e.g., "didn\'t go".',
    reasonId: 'Setelah "didn\'t", kata kerja WAJIB kembali ke bentuk dasar V1 ("didn\'t go", bukan "didn\'t went").',
  },
  {
    pattern: /\bdid\s+(you|he|she|they|we|I)\s+(went|ate|drank|bought|saw|came|slept|woke|made|took|gave|got|met|spoke|wrote|had|felt|thought|found|told|said|ran|left)\b/gi,
    replace: 'did $1 $2',
    reason: 'After "Did + subject", use the base verb V1 ("Did you go?", not "Did you went?").',
    reasonId: 'Setelah "Did", kata kerja kembali ke V1 ("Did you go?", bukan "Did you went?").',
  },
  {
    pattern: /\b(I|you|we|they)\s+(no|not)\s+(like|know|want|understand|have|go|work|speak|eat|sleep|think|need|care|mind)\b/gi,
    replace: "$1 don't $3",
    reason: 'Use "don\'t" before base verbs to form negatives with I/you/we/they.',
    reasonId: 'Kalimat negatif dengan kata kerja butuh "don\'t" ("I don\'t know", bukan "I not know").',
  },
  {
    pattern: /\b(he|she|it)\s+(don't|dont|no|not)\s+(like|know|want|understand|have|go|work|speak|eat|sleep|think|need|care)\b/gi,
    replace: "$1 doesn't $3",
    reason: 'Use "doesn\'t" + base verb for negatives with he, she, or it.',
    reasonId: 'Untuk subjek he/she/it, bentuk negatif memakai "doesn\'t" ("She doesn\'t like").',
  },
  // 7. Have / Has & Third-Person -s Agreement
  {
    pattern: /\b(he|she|it)\s+have\b/gi,
    replace: '$1 has',
    reason: 'Use "has" (not "have") with singular subjects he, she, or it.',
    reasonId: 'Untuk he/she/it gunakan "has" ("She has"), bukan "have".',
  },
  {
    pattern: /\b(I|you|we|they)\s+has\b/gi,
    replace: '$1 have',
    reason: 'Use "have" (not "has") with I, you, we, or they.',
    reasonId: 'Untuk I/you/we/they gunakan "have" ("I have / They have"), bukan "has".',
  },
  {
    pattern: /\b(he|she)\s+go\b/gi,
    replace: '$1 goes',
    reason: 'With he/she in simple present, "go" becomes "goes".',
    reasonId: 'Untuk he/she di simple present, "go" berubah jadi "goes" ("He goes to work").',
  },
  {
    pattern: /\b(he|she)\s+study\b/gi,
    replace: '$1 studies',
    reason: 'With he/she in simple present, "study" becomes "studies".',
    reasonId: 'Untuk he/she, "study" berubah jadi "studies" ("She studies English").',
  },
  {
    pattern: /\b(he|she)\s+watch\b/gi,
    replace: '$1 watches',
    reason: 'With he/she in simple present, "watch" becomes "watches".',
    reasonId: 'Untuk he/she, "watch" ditambah -es jadi "watches".',
  },
  {
    pattern: /\b(he|she)\s+(work|live|like|want|need|play|eat|speak|drink|love|know|think|read|write|cook|sleep)\b/gi,
    replace: '$1 $2s',
    reason: 'Add -s to present simple verbs after he, she, or it.',
    reasonId: 'Untuk subjek he/she/it di present simple, tambahkan -s di akhir kata kerja ("She works / He likes").',
  },
  // 8. Modals + "to" OR Modal + "-ing"
  {
    pattern: /\b(should|could|would|can|must|will)\s+to\s+([a-z]+)/gi,
    replace: '$1 $2',
    reason: 'Modal verbs (can/should/could/will) connect directly to the base verb without "to".',
    reasonId: 'Setelah can/should/could/will langsung kata kerja dasar tanpa "to" ("should rest", bukan "should to rest").',
  },
  {
    pattern: /\b(can|could|should|would|will|must)\s+(speaking|going|working|studying|learning|eating|playing|doing|making|helping)\b/gi,
    replace: '$1 $2',
    reason: 'Use the base verb (V1) after modal verbs ("can speak", not "can speaking").',
    reasonId: 'Setelah can/will/should/must selalu pakai V1 tanpa -ing ("can speak", bukan "can speaking").',
  },
  // 9. Verb patterns ("want go" -> "want to go", "want to going" -> "want to go")
  {
    pattern: /\b(want|need|try|plan|hope|decide|prefer)\s+to\s+(going|eating|sleeping|working|studying|learning|buying|playing|watching|visiting|traveling|speaking|meeting)\b/gi,
    replace: '$1 to $2',
    reason: 'After "to", use the base verb ("want to go", not "want to going").',
    reasonId: 'Setelah "to" selalu gunakan kata kerja dasar V1 ("want to go", bukan "want to going").',
  },
  {
    pattern: /\b(want|need|try|plan|hope|decide)\s+(go|eat|drink|sleep|work|study|learn|buy|play|watch|visit|travel|speak|meet|improve|practice|build|read|write|rest|ask|know|see|find)\b/gi,
    replace: '$1 to $2',
    reason: 'Add "to" between want/need/plan/hope and the next verb ("want to go").',
    reasonId: 'Tambahkan "to" setelah want/need/plan/hope sebelum kata kerja berikutnya ("I want TO go").',
  },
  {
    pattern: /\benjoy\s+to\s+([a-z]+)\b/gi,
    replace: 'enjoy $1ing',
    reason: '"Enjoy" is always followed by verb-ing ("enjoy playing", not "enjoy to play").',
    reasonId: 'Setelah "enjoy" selalu diikuti verb-ing ("enjoy playing / enjoy reading"), bukan "to".',
  },
  // 10. Although ... but & Double comparatives
  {
    pattern: /\balthough\s+([^,.]+),\s*but\b/gi,
    replace: 'Although $1,',
    reason: 'Never combine "Although" and "but" in the same sentence.',
    reasonId: 'Jangan gabungkan "Although" dan "but" dalam satu kalimat — cukup pakai salah satu.',
  },
  {
    pattern: /\bmore\s+(faster|quieter|bigger|smaller|easier|better|cheaper|closer|harder|nicer)\b/gi,
    replace: '$1',
    reason: 'Short -er comparatives do not need "more" in front.',
    reasonId: 'Kata sifat pendek berakhiran -er sudah berarti "lebih", jangan tambah "more" lagi.',
  },
  // 11. Articles a / an & missing determiners on common singular nouns
  {
    pattern: /\ba\s+(iced|oat|apple|hour|umbrella|airport|email|office|idea|english|orange|app|exam|interview|anime)\b/gi,
    replace: 'an $1',
    reason: 'Use "an" before words starting with a vowel sound.',
    reasonId: 'Gunakan "an" (bukan "a") sebelum kata berbunyi vokal ("an iced latte", "an interview").',
  },
  {
    pattern: /\ban\s+(coffee|tea|book|car|friend|student|movie|game|phone|laptop|house|hotel|cafe|job|plan)\b/gi,
    replace: 'a $1',
    reason: 'Use "a" (not "an") before words starting with a consonant sound.',
    reasonId: 'Gunakan "a" (bukan "an") sebelum kata berbunyi konsonan ("a coffee", "a friend").',
  },
  {
    pattern: /\b(to|at|in)\s+(cafe|restaurant|coffee shop|park|hospital)\b/gi,
    replace: '$1 a $2',
    reason: 'Singular countable places need an article ("to a cafe" or "to the cafe").',
    reasonId: 'Nama tempat tunggal seperti "cafe/restaurant" butuh kata sandang ("to a cafe" / "to the cafe").',
  },
  {
    pattern: /\b(to|at)\s+(office|mall|gym|airport|station|beach|cinema|market)\b/gi,
    replace: '$1 the $2',
    reason: 'Use "the" before everyday destinations ("to the office", "at the airport").',
    reasonId: 'Tambahkan "the" sebelum tempat umum tertentu ("to the office / to the mall / at the airport").',
  },
  {
    pattern: /\bwith\s+friend\b/gi,
    replace: 'with a friend',
    reason: 'Singular countable nouns like "friend" need "a" or "my" ("with a friend" / "with my friend").',
    reasonId: 'Kata benda tunggal "friend" tidak boleh berdiri sendiri — pakai "with a friend" atau "with my friend".',
  },
  {
    pattern: /\b(have|has|had)\s+(question|idea|problem|car|cat|dog|meeting|plan|dream|job|headache)\b/gi,
    replace: '$1 a $2',
    reason: 'Add "a" before singular countable nouns ("have a question", "have a cat").',
    reasonId: 'Tambahkan "a" sebelum kata benda tunggal ("have a question / have a cat").',
  },
  // 12. Missing "am / is / are" before verb-ing
  {
    pattern: /\bI\s+(going|working|studying|learning|watching|eating|drinking|trying|building|looking|playing|listening|reading|writing|waiting|talking|thinking)\b/gi,
    replace: 'I am $1',
    reason: 'Always include "am" before verb-ing ("I am studying").',
    reasonId: 'Sebelum kata kerja berakhiran -ing selalu tambahkan "am" ("I am studying / I am going to").',
  },
  {
    pattern: /\b(he|she|it)\s+(going|working|studying|learning|coming|raining|playing|eating|sleeping)\b/gi,
    replace: '$1 is $2',
    reason: 'Always include "is" before verb-ing with he, she, or it.',
    reasonId: 'Tambahkan "is" sebelum kata kerja -ing untuk he/she/it ("It is raining").',
  },
  {
    pattern: /\b(we|they|you)\s+(going|working|studying|learning|playing|eating|waiting|talking)\b/gi,
    replace: '$1 are $2',
    reason: 'Always include "are" before verb-ing with we, they, or you.',
    reasonId: 'Tambahkan "are" sebelum kata kerja -ing untuk we/they/you ("We are learning").',
  },
  // 13. Non-existent irregular past forms ("goed", "eated", "buyed", "sleeped", "drinked")
  {
    pattern: /\b(goed|eated|buyed|sleeped|drinked|comed|taked|maked|speaked|writed|thinked|finded|runned|gived)\b/gi,
    replace: '$1',
    reason: 'That verb is irregular in the past tense (e.g., go -> went, eat -> ate, buy -> bought).',
    reasonId: 'Kata kerja tersebut tak beraturan (irregular verb), bukan ditambah -ed (go -> went, eat -> ate, buy -> bought).',
  },
  // 14. Missing question auxiliaries ("where you live", "what you do", "how to say")
  {
    pattern: /^where\s+you\s+(live|work|study|go|from)\b/i,
    replace: 'Where do you $1',
    reason: 'Questions with action verbs need "do" ("Where do you live?").',
    reasonId: 'Kalimat tanya dengan kata kerja butuh kata bantu "do" ("Where do you live?").',
  },
  {
    pattern: /^what\s+you\s+(do|want|like|think|mean)\b/i,
    replace: 'What do you $1',
    reason: 'Questions with action verbs need "do" ("What do you think?").',
    reasonId: 'Tambahkan "do" di kalimat tanya ("What do you do? / What do you think?").',
  },
  {
    pattern: /^how\s+to\s+say\b/i,
    replace: 'How do you say',
    reason: 'In natural English questions, say "How do you say...?" instead of "How to say...?".',
    reasonId: 'Dalam pertanyaan bahasa Inggris natural, pakai "How do you say...?" (bukan "How to say...?").',
  },
  {
    pattern: /\bcould you tell me where is ([^?]+)\??/gi,
    replace: 'Could you tell me where $1 is?',
    reason: 'In indirect questions ("Could you tell me where..."), put the subject before "is".',
    reasonId: 'Setelah "Could you tell me where...", urutannya kembali normal: subjek dulu baru "is".',
  },
  // 15. Common preposition & collocation slips
  {
    pattern: /\bgo\s+to\s+home\b/gi,
    replace: 'go home',
    reason: 'Do not use "to" before "home" (say "go home").',
    reasonId: 'Khusus kata "home", langsung bilang "go home" tanpa "to".',
  },
  {
    pattern: /\blisten\s+(music|song|songs|podcast|podcasts|english|radio)\b/gi,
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
    pattern: /\breturn\s+back\b/gi,
    replace: 'return',
    reason: '"Return" already means "go back", so drop "back".',
    reasonId: '"Return" sudah berarti kembali, tidak perlu tambah "back".',
  },
  {
    pattern: /\bmarried\s+with\b/gi,
    replace: 'married to',
    reason: 'Say "married to" someone (not "married with").',
    reasonId: 'Pasangan kata yang tepat adalah "married to" (bukan "married with").',
  },
  {
    pattern: /\bdepend\s+of\b/gi,
    replace: 'depend on',
    reason: 'Always pair "depend" with "on" ("It depends on...").',
    reasonId: 'Gunakan "depend on" (bukan "depend of").',
  },
  {
    pattern: /\bgood\s+in\s+(english|math|coding|design|music|sports|cooking|speaking)\b/gi,
    replace: 'good at $1',
    reason: 'Use "good at" (not "good in") for skills and subjects.',
    reasonId: 'Untuk keahlian/mata pelajaran pakai "good at" ("good at English"), bukan "good in".',
  },
  {
    pattern: /\bexplain\s+me\b/gi,
    replace: 'explain to me',
    reason: 'Always use "to" before the person after "explain" ("explain to me").',
    reasonId: 'Setelah "explain" wajib tambah "to" sebelum orang ("explain to me").',
  },
  {
    pattern: /\bin\s+the\s+night\b/gi,
    replace: 'at night',
    reason: 'Use "at night" (not "in the night") for general nighttime.',
    reasonId: 'Untuk waktu malam secara umum pakai "at night", sedangkan pagi/sore pakai "in the morning/evening".',
  },
  {
    pattern: /\bat\s+(the\s+)?(morning|afternoon|evening)\b/gi,
    replace: 'in the $2',
    reason: 'Use "in the morning / afternoon / evening" (not "at").',
    reasonId: 'Gunakan "in the morning / afternoon / evening" (bukan "at").',
  },
  {
    pattern: /\bsince\s+(\d+|one|two|three|four|five|six|ten)\s+(minutes|hours|days|weeks|months|years)\b/gi,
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
    pattern: /\b(many|much)\s+(informations|advices|equipments|homeworks)\b/gi,
    replace: 'a lot of $2',
    reason: 'Information, advice, and homework are uncountable (use "a lot of advice", no "-s").',
    reasonId: '"Information", "advice", dan "homework" tidak bisa dihitung, jadi tidak pakai -s dan gunakan "a lot of".',
  },
];

const BAD_PAST_FIX_MAP: Record<string, string> = {
  goed: 'went',
  eated: 'ate',
  buyed: 'bought',
  sleeped: 'slept',
  drinked: 'drank',
  comed: 'came',
  taked: 'took',
  maked: 'made',
  speaked: 'spoke',
  writed: 'wrote',
  thinked: 'thought',
  finded: 'found',
  runned: 'ran',
  gived: 'gave',
};

const ING_TO_BASE: Record<string, string> = {
  speaking: 'speak',
  going: 'go',
  working: 'work',
  studying: 'study',
  learning: 'learn',
  eating: 'eat',
  sleeping: 'sleep',
  buying: 'buy',
  playing: 'play',
  watching: 'watch',
  visiting: 'visit',
  traveling: 'travel',
  meeting: 'meet',
  doing: 'do',
  making: 'make',
  helping: 'help',
};

const COMMON_TYPOS: Record<string, string> = {
  coffe: 'coffee',
  cofee: 'coffee',
  frend: 'friend',
  freind: 'friend',
  yesterdy: 'yesterday',
  yestrday: 'yesterday',
  englis: 'English',
  inglish: 'English',
  becuse: 'because',
  becouse: 'because',
  bcause: 'because',
  helo: 'hello',
  tomorow: 'tomorrow',
  tommorow: 'tomorrow',
  beutiful: 'beautiful',
  beatiful: 'beautiful',
  resturant: 'restaurant',
  definately: 'definitely',
  studing: 'studying',
  writting: 'writing',
  teh: 'the',
  waht: 'what',
  thnak: 'thank',
  thnaks: 'thanks',
  realy: 'really',
  hapy: 'happy',
  tird: 'tired',
  hungy: 'hungry',
  litle: 'little',
  speek: 'speak',
  lisen: 'listen',
  gud: 'good',
  sori: 'sorry',
  sory: 'sorry',
  pleas: 'please',
  plase: 'please',
  shcool: 'school',
  scool: 'school',
};

function applyDynamicFixes(
  text: string,
  fixes: PolishFixItem[]
): { out: string; hasTypo: boolean } {
  let out = text;
  let hasTypo = false;

  // Dynamic 0: Common spelling typos
  const typoWords = Object.keys(COMMON_TYPOS).join('|');
  const typoRx = new RegExp(`\\b(${typoWords})\\b`, 'gi');
  out = out.replace(typoRx, (m) => {
    const fixed = COMMON_TYPOS[m.toLowerCase()] ?? m;
    hasTypo = true;
    fixes.push({
      original: m,
      fixed,
      reason: `Small typo: "${m}" is spelled "${fixed}".`,
      reasonId: `Typo kecil nih: "${m}" ejaannya "${fixed}".`,
    });
    return fixed;
  });

  // Dynamic A: fix "didn't + V2" and "did + subj + V2" back to V1
  out = out.replace(
    /\b(didn't|did not|didnt)\s+(went|ate|drank|bought|saw|came|slept|woke|made|took|gave|got|met|spoke|wrote|had|did|felt|thought|found|told|said|ran|left|spent|sent|brought|forgot)\b/gi,
    (m, _aux, v2) => {
      const base = PAST_TO_BASE[String(v2).toLowerCase()] ?? v2;
      const fixed = `didn't ${base}`;
      if (!fixes.some((f) => f.fixed.toLowerCase() === fixed.toLowerCase())) {
        fixes.push({
          original: m,
          fixed,
          reason: `After "didn't", use the base verb V1 ("didn't ${base}", not "didn't ${v2}").`,
          reasonId: `Setelah "didn't", kata kerja WAJIB kembali ke bentuk dasar V1: "didn't ${base}" (bukan "didn't ${v2}").`,
        });
      }
      return fixed;
    }
  );

  out = out.replace(
    /\bdid\s+(you|he|she|they|we|I)\s+(went|ate|drank|bought|saw|came|slept|woke|made|took|gave|got|met|spoke|wrote|had|felt|thought|found|told|said|ran|left)\b/gi,
    (m, subj, v2) => {
      const base = PAST_TO_BASE[String(v2).toLowerCase()] ?? v2;
      const fixed = `did ${subj} ${base}`;
      fixes.push({
        original: m,
        fixed,
        reason: `After "Did", use the base verb V1 ("did ${subj} ${base}").`,
        reasonId: `Setelah "Did", kata kerja kembali ke V1 ("did ${subj} ${base}").`,
      });
      return fixed;
    }
  );

  // Dynamic B: fix bad regularizations ("goed" -> "went", etc.)
  out = out.replace(
    /\b(goed|eated|buyed|sleeped|drinked|comed|taked|maked|speaked|writed|thinked|finded|runned|gived)\b/gi,
    (m) => {
      const fixed = BAD_PAST_FIX_MAP[m.toLowerCase()] ?? m;
      fixes.push({
        original: m,
        fixed,
        reason: `Use the irregular past tense "${fixed}" instead of "${m}".`,
        reasonId: `Bentuk lampau yang benar adalah "${fixed}" (irregular verb), bukan "${m}".`,
      });
      return fixed;
    }
  );

  // Dynamic C: fix "can/will/should + V-ing" and "want to + V-ing" -> base verb
  out = out.replace(
    /\b(can|could|should|would|will|must)\s+(speaking|going|working|studying|learning|eating|playing|doing|making|helping)\b/gi,
    (m, modal, ing) => {
      const base = ING_TO_BASE[String(ing).toLowerCase()] ?? ing;
      const fixed = `${modal} ${base}`;
      fixes.push({
        original: m,
        fixed,
        reason: `After "${modal}", use the base verb "${base}" without "-ing".`,
        reasonId: `Setelah "${modal}" langsung pakai V1 tanpa -ing: "${fixed}".`,
      });
      return fixed;
    }
  );

  out = out.replace(
    /\b(want|need|try|plan|hope|decide|prefer)\s+to\s+(going|eating|sleeping|working|studying|learning|buying|playing|watching|visiting|traveling|speaking|meeting)\b/gi,
    (m, v, ing) => {
      const base = ING_TO_BASE[String(ing).toLowerCase()] ?? ing;
      const fixed = `${v} to ${base}`;
      fixes.push({
        original: m,
        fixed,
        reason: `After "to", use the base verb "${base}" ("${fixed}").`,
        reasonId: `Setelah "to" selalu gunakan V1: "${fixed}" (bukan "-ing").`,
      });
      return fixed;
    }
  );

  // Dynamic D: Past time marker anywhere in sentence -> convert base verb after I/we/they/he/she to Past Tense!
  const hasPastMarker = /\b(yesterday|last night|last week|last month|last year|days? ago|weeks? ago|hours? ago|earlier today)\b/i.test(
    out
  );
  if (hasPastMarker && !/\b(didn't|did not|wasn't|weren't|used to|going to|want to|would|could)\b/i.test(out)) {
    const allPastVerbs = Object.keys({ ...IRREGULAR_PAST, ...REGULAR_PAST }).join('|');
    const pastRegex = new RegExp(`\\b(I|we|they|he|she)\\s+(${allPastVerbs})\\b`, 'gi');
    out = out.replace(pastRegex, (m, subj, verb) => {
      const vLow = String(verb).toLowerCase();
      if (vLow === 'read') return m;
      const pastForm = IRREGULAR_PAST[vLow] ?? REGULAR_PAST[vLow];
      if (!pastForm || pastForm === vLow) return m;
      const fixed = `${subj} ${pastForm}`;
      fixes.push({
        original: m,
        fixed,
        reason: `Because you mentioned a finished past time, change "${vLow}" to past tense "${pastForm}".`,
        reasonId: `Karena ada penanda waktu lampau, kata kerja berubah ke bentuk lampau (V2): "${vLow} -> ${pastForm}".`,
      });
      return fixed;
    });
  }

  return { out, hasTypo };
}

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
      combinedReasonId: '',
      combinedReasonEn: '',
      hasTypo: false,
      scoreLabel: 'Clean & Natural',
    };
  }

  let corrected = original.replace(/\s+/g, ' ');
  const fixes: PolishFixItem[] = [];

  // Run dynamic typo/irregular/past/modal handlers first so static rules work on clean forms
  const dynamic = applyDynamicFixes(corrected, fixes);
  corrected = dynamic.out;
  const hasTypo = dynamic.hasTypo;

  for (const rule of GRAMMAR_RULES) {
    // Skip placeholder rules already handled dynamically
    if (
      rule.replace === "didn't $2" ||
      rule.replace === 'did $1 $2' ||
      rule.replace === '$1' && rule.pattern.source.includes('goed') ||
      rule.replace === '$1 $2' && rule.pattern.source.includes('speaking|going') ||
      rule.replace === '$1 to $2' && rule.pattern.source.includes('going|eating')
    ) {
      continue;
    }

    const match = corrected.match(rule.pattern);
    if (match) {
      const next = corrected
        .replace(rule.pattern, rule.replace)
        .replace(/\bstudyed\b/gi, 'studied')
        .replace(/\binformations\b/gi, 'information')
        .replace(/\badvices\b/gi, 'advice')
        .replace(/\bhomeworks\b/gi, 'homework')
        .replace(/\bequipments\b/gi, 'equipment')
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
            .replace(/\bhomeworks\b/gi, 'homework')
            .replace(/\bequipments\b/gi, 'equipment')
            .replace(/\s+/g, ' ')
            .trim(),
          reason: rule.reason,
          reasonId: rule.reasonId,
        });
        corrected = next;
      }
    }
  }

  // Capitalize standalone "i" -> "I", "i'm" -> "I'm", "i've" -> "I've", "i'd" -> "I'd", "i'll" -> "I'll"
  corrected = corrected
    .replace(/\bi\b/g, 'I')
    .replace(/\bi'(m|ve|d|ll)\b/gi, (_, suffix) => `I'${suffix.toLowerCase()}`);
  corrected = corrected.charAt(0).toUpperCase() + corrected.slice(1);
  if (!/[.?!]$/.test(corrected)) {
    corrected += /^(could|can|do|does|did|is|are|was|were|have|has|will|would|where|what|when|how|why|who)\b/i.test(
      corrected
    )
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
  } else if (
    /^i want\s+(a |an |some |the )?(coffee|latte|tea|water|food|burger|noodle|drink|ticket|room)/i.test(
      corrected
    )
  ) {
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

  // Deduplicate & combine up to 2 concise explanations so student sees EVERY key fix clearly
  const uniqueIdReasons: string[] = [];
  const uniqueEnReasons: string[] = [];
  for (const fx of fixes) {
    if (!uniqueIdReasons.includes(fx.reasonId)) uniqueIdReasons.push(fx.reasonId);
    if (!uniqueEnReasons.includes(fx.reason)) uniqueEnReasons.push(fx.reason);
  }
  const combinedReasonId = uniqueIdReasons.slice(0, 2).join(' ');
  const combinedReasonEn = uniqueEnReasons.slice(0, 2).join(' ');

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
    combinedReasonId,
    combinedReasonEn,
    hasTypo,
    scoreLabel,
  };
}
