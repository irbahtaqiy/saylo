import type { GrammarTip } from '../types/saylo';

export const GRAMMAR_TIPS: Record<string, GrammarTip> = {
  polite_could: {
    id: 'polite_could',
    title: 'Polite Requests with "Could I..."',
    pattern: 'Could I have + [item], please?',
    coreRule:
      'Use "Could I have..." instead of "Give me..." when ordering or asking politely. It sounds warm and natural in every English-speaking country.',
    correctExample: 'Could I have an iced coffee, please?',
    wrongExample: 'Give me iced coffee.',
    l1Notes: {
      id: 'Dalam bahasa Indonesia, "Saya mau kopi" terdengar biasa. Dalam bahasa Inggris, langsung bilang "I want coffee" bisa terasa agak kasar; gunakan "Could I have..." atau "I would like...".',
      ja: '「コーヒーをください」に近い自然な丁寧表現が "Could I have ... , please?" です。',
      es: 'En lugar de traducir literalmente "Quiero un café", usa "Could I have..." para sonar amable y natural.',
      pt: 'Em vez de dizer "I want a coffee", usar "Could I have..." soa muito mais educado.',
      vi: 'Thay vì nói thẳng "I want coffee", hãy dùng "Could I have..." để lịch sự và tự nhiên hơn.',
    },
  },
  copula_be: {
    id: 'copula_be',
    title: 'Linking Verb "am / is / are"',
    pattern: 'Subject + am / is / are + adjective or noun',
    coreRule:
      'English sentences cannot connect a subject directly to an adjective. Always include "am", "is", or "are" as the bridge.',
    correctExample: 'The coffee is hot today.',
    wrongExample: 'The coffee hot today.',
    l1Notes: {
      id: 'Bahasa Indonesia tidak butuh kata bantu di "Kopinya panas". Dalam bahasa Inggris, "is/am/are" wajib ada di tengah: "The coffee IS hot".',
      ja: '「〜です」にあたる be動詞 (am/is/are) を形容詞の前に必ず入れます。',
      es: 'Recuerda incluir siempre el sujeto y el verbo "to be": "It is hot", nunca solo "Is hot".',
      vi: 'Tiếng Việt không cần "là" trước tính từ ("Cà phê nóng"), nhưng tiếng Anh bắt buộc phải có "is": "The coffee is hot".',
    },
  },
  articles_a_an_the: {
    id: 'articles_a_an_the',
    title: 'Articles: "a", "an", and "the"',
    pattern: 'a + consonant sound | an + vowel sound | the + specific item',
    coreRule:
      'Use "a" or "an" when mentioning a single countable noun for the first time. Use "the" when both speakers know which specific one you mean.',
    correctExample: 'I ordered an oat latte. The latte is delicious.',
    wrongExample: 'I ordered oat latte.',
    l1Notes: {
      id: 'Bahasa Indonesia jarang memakai kata sandang sebelum benda tunggal. Di Inggris, benda yang bisa dihitung wajib diberi "a/an" (umum) atau "the" (spesifik).',
      ja: '日本語には冠詞がありません。初出の単数名詞には a/an、特定済みの名詞には the を付けます。',
      vi: 'Danh từ đếm được số ít trong tiếng Anh luôn cần mạo từ (a/an/the) đứng trước.',
    },
  },
  third_person_s: {
    id: 'third_person_s',
    title: 'Third-Person Singular "-s"',
    pattern: 'He / She / It + verb + s',
    coreRule:
      'In the present simple tense, add "-s" or "-es" to the verb whenever the subject is a single third person (he, she, it, the train).',
    correctExample: 'The bus leaves at eight.',
    wrongExample: 'The bus leave at eight.',
    l1Notes: {
      id: 'Kata kerja bahasa Indonesia tidak berubah untuk "dia". Di Inggris, subjek tunggal (he/she/it) selalu menambah "-s" di akhir kata kerja present.',
      ja: '主語が he/she/it（三人称単数）のとき、現在形の動詞に -s を忘れないようにしましょう。',
      es: 'En inglés solo cambia la tercera persona singular en presente: añade siempre -s al verbo.',
    },
  },
  past_simple_irregular: {
    id: 'past_simple_irregular',
    title: 'Past Tense Changes the Verb',
    pattern: 'Time marker (yesterday) + past verb (went / bought / saw)',
    coreRule:
      'Adding a past time word like "yesterday" is not enough. The verb itself must shift into its past form.',
    correctExample: 'Yesterday I went to the market.',
    wrongExample: 'Yesterday I go to the market.',
    l1Notes: {
      id: 'Di Indonesia cukup tambah kata "kemarin" tanpa mengubah kata kerja. Di Inggris, kata kerjanya wajib berubah (go -> went, buy -> bought).',
      vi: 'Không chỉ thêm "yesterday", động từ tiếng Anh cũng phải chia ở thì quá khứ (go -> went).',
      ja: 'yesterday があるときは動詞も必ず過去形（go -> went）に変えます。',
    },
  },
  directions_prepositions: {
    id: 'directions_prepositions',
    title: 'Location Prepositions: "at / on / in"',
    pattern: 'at (exact point) | on (street/surface) | in (city/enclosed space)',
    coreRule:
      'Use "at" for exact spots (at the corner), "on" for streets and floors (on Main Street, on the left), and "in" for cities or rooms.',
    correctExample: 'Turn left at the corner. The pharmacy is on your right.',
    wrongExample: 'Turn left in the corner.',
    l1Notes: {
      id: 'Kata "di" dalam bahasa Indonesia terbagi menjadi tiga di Inggris: "at" (titik tepat), "on" (jalan/sisi), dan "in" (di dalam area/kota).',
      es: 'La preposición española "en" se divide en "at" (punto exacto), "on" (superficie/calle) e "in" (espacio cerrado).',
    },
  },
  dummy_subject_it: {
    id: 'dummy_subject_it',
    title: 'Mandatory Subject "It"',
    pattern: 'It is + time / weather / distance / situation',
    coreRule:
      'Every standard English statement needs a subject before the verb. For time, weather, or flight status, use "It".',
    correctExample: 'It is boarding at gate twelve.',
    wrongExample: 'Is boarding at gate twelve.',
    l1Notes: {
      es: 'En español se puede omitir el sujeto ("Está lloviendo"), pero en inglés siempre debes poner "It".',
      pt: 'Em inglês nunca omita o sujeito em frases de tempo ou clima: use sempre "It is...".',
      id: 'Saat menyebut waktu, cuaca, atau situasi tanpa subjek orang, selalu awali dengan "It is...".',
    },
  },
  indirect_questions: {
    id: 'indirect_questions',
    title: 'Polite Indirect Questions',
    pattern: 'Could you tell me where + [subject] + [verb]?',
    coreRule:
      'After "Could you tell me..." or "Do you know...", keep normal statement word order (subject before verb) instead of flipping them.',
    correctExample: 'Could you tell me where the gate is?',
    wrongExample: 'Could you tell me where is the gate?',
    l1Notes: {
      id: 'Setelah "Could you tell me where...", posisinya kembali normal: "the gate is", bukan "is the gate".',
      es: 'Después de "Could you tell me where...", no inviertas el verbo: di "where the gate is".',
      ja: '間接疑問文では疑問詞の後ろを「主語＋動詞」の順（where the gate is）にします。',
    },
  },
  present_perfect_for_since: {
    id: 'present_perfect_for_since',
    title: 'Duration with "have worked" + "for / since"',
    pattern: 'have/has + past participle + for [duration] / since [start point]',
    coreRule:
      'For actions that started in the past and continue right now, use Present Perfect ("have worked") with "for" (length of time) or "since" (starting point).',
    correctExample: 'I have worked here for three years.',
    wrongExample: 'I work here since three years.',
    l1Notes: {
      es: 'No uses presente simple como "Trabajo aquí desde hace...". Usa "have worked" + "for" para duración.',
      id: 'Untuk durasi dari dulu sampai sekarang, gunakan "have + V3". Pakai "for" untuk lama waktu (for three years) dan "since" untuk titik awal (since 2023).',
      pt: 'Para ações que começaram no passado e continuam, use Present Perfect + "for" (duração) ou "since" (início).',
    },
  },
  soft_disagreement: {
    id: 'soft_disagreement',
    title: 'Softening Opinions at Work',
    pattern: 'I see your point, though I think we should...',
    coreRule:
      'In English workplaces, pairing acknowledgement ("I see your point") with a calm suggestion ("we could...") sounds collaborative rather than confrontational.',
    correctExample: 'I see your point, though we might need one more day.',
    wrongExample: 'No, your idea is wrong.',
    l1Notes: {
      id: 'Menolak langsung dengan "No, wrong" terasa terlalu keras dalam rapat berbahasa Inggris. Awali dengan pengakuan singkat lalu tawarkan opsi.',
      ja: 'ビジネスの場では "I see your point, though..." のように一度受け止めてから提案すると円滑です。',
    },
  },
  relative_clause_clean: {
    id: 'relative_clause_clean',
    title: 'Clean Relative Clauses (No Extra Pronoun)',
    pattern: 'The movie [that] I watched yesterday was great.',
    coreRule:
      'When "that" or "which" already refers to the object, do not repeat "it" or "him" at the end of the clause.',
    correctExample: 'The movie that I watched last night was brilliant.',
    wrongExample: 'The movie that I watched it last night was brilliant.',
    l1Notes: {
      id: 'Dalam percakapan santai Indonesia kita sering mengulang objeknya ("film yang saya tonton itu"). Dalam Inggris, jangan tambahkan "it" lagi di belakang "watched".',
      ja: '関係代名詞節は名詞の後ろに置きます。目的語がすでに前に出ているので後ろに it を重複させません。',
    },
  },
  phrasal_verbs_natural: {
    id: 'phrasal_verbs_natural',
    title: 'Everyday Phrasal Verbs',
    pattern: 'verb + particle (catch up, hang out, figure out)',
    coreRule:
      'Native speakers rely on two-word phrasal verbs in movies and casual talk. Learn the verb and particle together as one single unit of meaning.',
    correctExample: 'Let us catch up this weekend.',
    wrongExample: 'Let us catch this weekend.',
    l1Notes: {
      id: 'Arti phrasal verb sering berbeda dari arti tiap katanya ("catch up" = ngobrol melepas kangen/update kabar). Hafalkan langsung bersama konteks kalimatnya.',
      es: 'Los phrasal verbs cambian de significado según la partícula: aprende "figure out" (descubrir/resolver) como una sola unidad.',
    },
  },
  future_going_to: {
    id: 'future_going_to',
    title: 'Future Plans with "going to"',
    pattern: 'Subject + am / is / are + going to + base verb',
    coreRule:
      'Use "am/is/are going to + verb" for plans you have already decided. Keep the main verb in its clean base form without -s or -ed.',
    correctExample: 'I am going to check in early tomorrow.',
    wrongExample: 'I going to checked in early tomorrow.',
    l1Notes: {
      id: 'Jangan lupa menyertakan "am/is/are" sebelum "going to": bukan "I going to", melainkan "I am going to" (atau singkatnya "I\'m going to").',
      ja: '予定を表すときは必ず be動詞 + going to + 動詞の原形 を使います。',
      es: 'Equivale a "voy a + infinitivo": siempre incluye "am/is/are" antes de "going to".',
      pt: 'Equivale a "vou + verbo": nunca omita "am/is/are" antes de "going to".',
      vi: 'Luôn dùng đủ am/is/are trước "going to" và giữ động từ chính ở dạng nguyên mẫu.',
    },
  },
  comparatives_er_more: {
    id: 'comparatives_er_more',
    title: 'Natural Comparisons (-er / more ... than)',
    pattern: 'short adj + -er than / more + long adj + than',
    coreRule:
      'Add "-er" to short one-syllable adjectives (faster, quieter) and use "more" before longer adjectives (more comfortable, more convenient). Never combine both.',
    correctExample: 'This room is quieter than the street floor.',
    wrongExample: 'This room is more quieter than the street floor.',
    l1Notes: {
      id: 'Pilih salah satu saja: kata pendek pakai "-er" ("faster"), kata panjang pakai "more" ("more comfortable"). Jangan pernah gabungkan jadi "more faster".',
      ja: '短い形容詞は -er、長い形容詞は more を前に付け、両方を重ねないようにします。',
      es: 'Nunca mezcles "more" y "-er" juntos: di "faster than" o "more comfortable than".',
      pt: 'Não use "more" com adjetivos que já têm "-er": diga "quieter than", nunca "more quieter".',
      vi: 'Tính từ ngắn thêm -er, tính từ dài dùng "more", không bao giờ ghép cả hai cùng lúc.',
    },
  },
  modal_should: {
    id: 'modal_should',
    title: 'Warm Advice with "should"',
    pattern: 'Subject + should + base verb (no "to")',
    coreRule:
      'Use "should" to give friendly, helpful advice without sounding bossy. Follow "should" directly with the base verb, never "should to".',
    correctExample: 'You should take this medicine after meals.',
    wrongExample: 'You should to take this medicine after meals.',
    l1Notes: {
      id: 'Setelah "should" langsung diikuti kata kerja dasar tanpa "to": "You should rest", bukan "You should to rest".',
      ja: '助動詞 should の後ろには to を入れず、そのまま動詞の原形を続けます。',
      es: 'Después de "should" va el verbo base sin "to": "You should rest", nunca "should to rest".',
      pt: 'Nunca coloque "to" depois de "should": diga "You should drink water".',
      vi: 'Sau "should" dùng thẳng động từ nguyên mẫu, không thêm "to".',
    },
  },
  conditionals_second: {
    id: 'conditionals_second',
    title: 'Hypothetical Ideas (Second Conditional)',
    pattern: 'If + past simple, Subject + would + base verb',
    coreRule:
      'Use the past form in the "If" clause to talk about unreal or imagined present/future scenarios, then pair it with "would + base verb". Never put "would" inside the "If" clause.',
    correctExample: 'If I had more time, I would launch a podcast.',
    wrongExample: 'If I would have more time, I would launch a podcast.',
    l1Notes: {
      id: 'Kata "would" hanya muncul di bagian hasil, jangan taruh di belakang "If". Gunakan verb-2 setelah "If": "If I had..., I would...".',
      ja: '仮定法過去では If 節に過去形を使い、would は主節だけに置きます。',
      es: 'Nunca pongas "would" dentro de la cláusula "If": usa pasado simple ("If I had...") y luego "would".',
    },
  },
  passive_natural: {
    id: 'passive_natural',
    title: 'Clear Professional Passive Voice',
    pattern: 'Object + was / were / has been + past participle',
    coreRule:
      'Use the passive voice in updates and reports when the result matters more than who performed the action.',
    correctExample: 'The final proposal was approved yesterday morning.',
    wrongExample: 'The final proposal approved yesterday morning.',
    l1Notes: {
      id: 'Dalam bahasa Inggris, kalimat pasif wajib memakai "be + verb-3": "was approved" (disetujui), bukan hanya "approved".',
      ja: '受動態は必ず be動詞 + 過去分詞 にします。動作の受け手を主語にして結果を明確に伝えます。',
    },
  },
  nuance_connectors: {
    id: 'nuance_connectors',
    title: 'Executive Contrast Connectors',
    pattern: 'Although + clause, main clause (never add "but")',
    coreRule:
      'Connect contrasting ideas cleanly with "Although", "Even though", or "Whereas". When you start a sentence with "Although", never add "but" in the second half.',
    correctExample: 'Although the timeline is tight, we will deliver on Friday.',
    wrongExample: 'Although the timeline is tight, but we will deliver on Friday.',
    l1Notes: {
      id: 'Dalam bahasa Indonesia sering ada "Walaupun ..., tapi ...". Dalam bahasa Inggris, pilih salah satu: kalau sudah pakai "Although", jangan tambahkan "but".',
      ja: 'Although と but は同時に使いません。どちらか一つで逆接を表します。',
    },
  },
  idiomatic_fluency: {
    id: 'idiomatic_fluency',
    title: 'Near-Native Idiomatic Framing',
    pattern: 'Natural idiom + concrete point (on the same page / weigh the pros and cons)',
    coreRule:
      'Fluent C1 speakers anchor complex arguments with crisp everyday idioms that signal clarity and collaboration without sounding stiff.',
    correctExample: 'Before we decide, let us weigh the pros and cons together.',
    wrongExample: 'Before we decide, let us count the goods and bads together.',
    l1Notes: {
      id: 'Frasa idiom seperti "on the same page" (sepemahaman) atau "weigh the pros and cons" (menimbang plus-minus) membuat ucapan bahasa Inggris terdengar sangat natural di level mahir.',
    },
  },
  present_continuous: {
    id: 'present_continuous',
    title: 'Present Continuous (Happening Now)',
    pattern: 'Subject + am / is / are + verb-ing',
    coreRule:
      'Use am/is/are + verb-ing for actions happening right at this moment or fixed near-future arrangements.',
    correctExample: 'I am waiting near the main entrance right now.',
    wrongExample: 'I waiting near the main entrance right now.',
    l1Notes: {
      id: 'Untuk kejadian yang sedang berlangsung ("sedang menunggu"), jangan lupa "am/is/are" sebelum verb-ing: "I am waiting", bukan "I waiting".',
      ja: '今まさに起きている動作は be動詞 + 動詞ing を必ずセットで使います。',
    },
  },
  modals_obligation: {
    id: 'modals_obligation',
    title: 'Obligation & Necessity (Must / Have to)',
    pattern: 'Subject + have to / must + base verb',
    coreRule:
      'Use "have to" for external rules or schedules and "must" for strong personal necessity. Notice "don\'t have to" means optional, whereas "mustn\'t" means forbidden.',
    correctExample: 'Passengers have to show their passport at the gate.',
    wrongExample: 'Passengers must to show their passport at the gate.',
    l1Notes: {
      id: 'Hati-hati: "don\'t have to" artinya tidak wajib (boleh saja), sedangkan "must not" artinya dilarang keras. Setelah "must" tidak pakai "to".',
    },
  },
  past_perfect_sequence: {
    id: 'past_perfect_sequence',
    title: 'Past Perfect Timeline (Had + V3)',
    pattern: 'Earlier past: had + past participle -> Later past: past simple',
    coreRule:
      'When telling a story with two past events, use "had + V3" to make clear which event happened first.',
    correctExample: 'The train had already left when we reached the platform.',
    wrongExample: 'The train already left when we had reached the platform.',
    l1Notes: {
      id: 'Jika ada dua kejadian di masa lalu, kejadian yang lebih dulu terjadi memakai "had + V3" (sudah berangkat), baru kejadian kedua memakai past simple (sampai).',
    },
  },
  reported_speech_rules: {
    id: 'reported_speech_rules',
    title: 'Reported Speech & Backshifting',
    pattern: 'He/She said (that) + verb shifted one tense back',
    coreRule:
      'When reporting what someone said earlier, shift present tenses to past tenses (is -> was, will -> would, can -> could) and adjust pronouns naturally.',
    correctExample: 'She said that she would send the report by noon.',
    wrongExample: 'She said that she will send the report by noon yesterday.',
    l1Notes: {
      id: 'Saat menceritakan ulang ucapan orang lain di masa lalu, geser tense satu langkah ke belakang: "will" menjadi "would", "am/is" menjadi "was".',
    },
  },
  negative_inversion: {
    id: 'negative_inversion',
    title: 'C1 Negative Inversion for Impact',
    pattern: 'Not only / Never / Seldom + auxiliary + subject + verb',
    coreRule:
      'Starting a sentence with a negative or restrictive adverbial (Not only, Seldom, Rarely, Never) flips the subject and auxiliary like a question for executive emphasis.',
    correctExample: 'Not only did the team hit the target, but they finished early.',
    wrongExample: 'Not only the team hit the target, but they finished early.',
    l1Notes: {
      id: 'Di level C1, saat kalimat diawali "Not only", "Rarely", atau "Never", susunan setelahnya dibalik seperti kalimat tanya: "Not only did the team...", bukan "Not only the team...".',
    },
  },
  cleft_emphasis: {
    id: 'cleft_emphasis',
    title: 'Cleft Sentences for Vocal Focus',
    pattern: 'What + subject + verb + is/was + focused point',
    coreRule:
      'Use "What ... is ..." or "It was ... that ..." to spotlight the exact detail your listener should remember.',
    correctExample: 'What matters most is keeping our communication clear.',
    wrongExample: 'What matters most it is keeping our communication clear.',
    l1Notes: {
      id: 'Pola "What matters most is..." ("Yang paling penting adalah...") langsung diikuti "is" tanpa menambah subjek "it" lagi.',
    },
  },
};

export function getGrammarTip(tipId: string): GrammarTip {
  return GRAMMAR_TIPS[tipId] ?? GRAMMAR_TIPS.polite_could;
}
