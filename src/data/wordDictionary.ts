import type { NativeLanguage } from '../types/saylo';

export interface WordGloss {
  word: string;
  id: string; // Bahasa Indonesia natural meaning
  en: string; // Concise simple English meaning
  pos?: string; // e.g., verb, noun, adj, idiom
}

/**
 * 100% Offline English -> Bahasa Indonesia (+ simple English) word dictionary
 * covering all 50 CEFR lessons, 7 Live Scenes, Listening Podcasts, and Talk with Slo.
 */
const WORD_MAP: Record<string, { id: string; en: string; pos?: string }> = {
  // Core pronouns, auxiliaries & articles
  i: { id: 'saya / aku', en: 'the speaker', pos: 'pronoun' },
  you: { id: 'kamu / Anda', en: 'the listener', pos: 'pronoun' },
  we: { id: 'kami / kita', en: 'speaker + others', pos: 'pronoun' },
  they: { id: 'mereka', en: 'other people/things', pos: 'pronoun' },
  he: { id: 'dia (laki-laki)', en: 'male person', pos: 'pronoun' },
  she: { id: 'dia (perempuan)', en: 'female person', pos: 'pronoun' },
  it: { id: 'itu / hal ini', en: 'thing or situation', pos: 'pronoun' },
  me: { id: 'saya (objek)', en: 'object form of I', pos: 'pronoun' },
  us: { id: 'kita / kami (objek)', en: 'object form of we', pos: 'pronoun' },
  my: { id: 'milik saya', en: 'belonging to me', pos: 'possessive' },
  your: { id: 'milik kamu / Anda', en: 'belonging to you', pos: 'possessive' },
  our: { id: 'milik kita', en: 'belonging to us', pos: 'possessive' },
  their: { id: 'milik mereka', en: 'belonging to them', pos: 'possessive' },
  a: { id: 'sebuah / satu (umum)', en: 'one (before consonant)', pos: 'article' },
  an: { id: 'sebuah / satu (vokal)', en: 'one (before vowel sound)', pos: 'article' },
  the: { id: 'itu / tersebut (spesifik)', en: 'specific item', pos: 'article' },
  this: { id: 'ini (dekat, tunggal)', en: 'near singular', pos: 'determiner' },
  that: { id: 'itu / yang', en: 'far singular or connector', pos: 'determiner' },
  these: { id: 'ini semua (jamak)', en: 'near plural', pos: 'determiner' },
  those: { id: 'itu semua (jamak)', en: 'far plural', pos: 'determiner' },
  there: { id: 'ada / di sana', en: 'existence or place', pos: 'adverb' },
  am: { id: 'adalah / sedang (untuk I)', en: 'to be (I)', pos: 'verb' },
  is: { id: 'adalah / sedang (tunggal)', en: 'to be (singular)', pos: 'verb' },
  are: { id: 'adalah / sedang (jamak)', en: 'to be (plural/you)', pos: 'verb' },
  was: { id: 'dulu / telah (lampau tunggal)', en: 'past of is/am', pos: 'verb' },
  were: { id: 'dulu / telah (lampau jamak)', en: 'past of are', pos: 'verb' },
  be: { id: 'menjadi / berada', en: 'base form of to be', pos: 'verb' },
  been: { id: 'sudah pernah / telah', en: 'past participle of be', pos: 'verb' },
  do: { id: 'apakah / melakukan', en: 'auxiliary or action', pos: 'verb' },
  does: { id: 'apakah (untuk he/she/it)', en: 'auxiliary (singular)', pos: 'verb' },
  did: { id: 'apakah / telah (lampau)', en: 'past auxiliary', pos: 'verb' },
  have: { id: 'punya / sudah / pesan', en: 'possess or perfect aux', pos: 'verb' },
  has: { id: 'punya / sudah (tunggal)', en: 'singular of have', pos: 'verb' },
  had: { id: 'sudah / punya (lampau)', en: 'past of have', pos: 'verb' },
  can: { id: 'bisa / boleh', en: 'ability or permission', pos: 'modal' },
  could: { id: 'bolehkah / bisa (lebih sopan)', en: 'polite request / past can', pos: 'modal' },
  would: { id: 'akan / mau (sopan / andaikan)', en: 'polite or hypothetical', pos: 'modal' },
  should: { id: 'sebaiknya / seharusnya', en: 'warm advice', pos: 'modal' },
  will: { id: 'akan (keputusan / janji)', en: 'future decision', pos: 'modal' },
  must: { id: 'harus / pasti', en: 'strong necessity or certainty', pos: 'modal' },
  might: { id: 'mungkin saja', en: 'possibility', pos: 'modal' },
  not: { id: 'tidak / bukan', en: 'negation', pos: 'adverb' },
  no: { id: 'tidak / tanpa', en: 'zero or refusal', pos: 'determiner' },
  yes: { id: 'ya / benar', en: 'agreement', pos: 'interjection' },

  // Prepositions & connectors
  at: { id: 'di (titik/jam tepat)', en: 'exact time or point', pos: 'preposition' },
  on: { id: 'di (hari/jalan/permukaan)', en: 'day, street, or surface', pos: 'preposition' },
  in: { id: 'di dalam (kota/bulan/ruang)', en: 'inside area or period', pos: 'preposition' },
  to: { id: 'ke / untuk', en: 'direction or infinitive', pos: 'preposition' },
  for: { id: 'untuk / selama', en: 'purpose or duration', pos: 'preposition' },
  from: { id: 'dari', en: 'starting point', pos: 'preposition' },
  with: { id: 'dengan / bersama', en: 'together / using', pos: 'preposition' },
  by: { id: 'di dekat / sebelum / oleh', en: 'near or deadline', pos: 'preposition' },
  of: { id: 'dari / milik', en: 'belonging / part of', pos: 'preposition' },
  about: { id: 'tentang / sekitar', en: 'regarding / around', pos: 'preposition' },
  after: { id: 'setelah', en: 'later than', pos: 'preposition' },
  before: { id: 'sebelum', en: 'earlier than', pos: 'preposition' },
  since: { id: 'sejak (titik awal)', en: 'from a start time', pos: 'preposition' },
  until: { id: 'sampai / hingga', en: 'up to a time', pos: 'preposition' },
  across: { id: 'di seberang', en: 'opposite side', pos: 'preposition' },
  near: { id: 'dekat', en: 'close to', pos: 'preposition' },
  within: { id: 'dalam jarak / kurang dari', en: 'inside a limit', pos: 'preposition' },
  through: { id: 'melewati / membahas tuntas', en: 'from start to end', pos: 'preposition' },
  and: { id: 'dan', en: 'joins ideas', pos: 'conjunction' },
  or: { id: 'atau', en: 'choice', pos: 'conjunction' },
  but: { id: 'tetapi / tapi', en: 'contrast', pos: 'conjunction' },
  so: { id: 'jadi / sehingga', en: 'result', pos: 'conjunction' },
  if: { id: 'jika / kalau', en: 'condition', pos: 'conjunction' },
  when: { id: 'ketika / kapan', en: 'time point', pos: 'conjunction' },
  while: { id: 'sambil / saat sedang', en: 'during another action', pos: 'conjunction' },
  because: { id: 'karena', en: 'reason', pos: 'conjunction' },
  although: { id: 'meskipun / walaupun', en: 'contrast (never add "but")', pos: 'conjunction' },
  though: { id: 'meskipun / namun', en: 'softer contrast', pos: 'conjunction' },
  despite: { id: 'meskipun (diikuti kata benda)', en: 'contrast + noun', pos: 'preposition' },
  where: { id: 'di mana', en: 'location question', pos: 'adverb' },
  what: { id: 'apa / yang mana', en: 'thing or emphasis', pos: 'pronoun' },
  how: { id: 'bagaimana / seberapa', en: 'manner or degree', pos: 'adverb' },
  why: { id: 'mengapa / kenapa', en: 'reason question', pos: 'adverb' },
  who: { id: 'siapa / yang (orang)', en: 'person', pos: 'pronoun' },

  // Everyday cafe, travel, hotel & city words
  please: { id: 'tolong / silakan (sopan)', en: 'polite request word', pos: 'adverb' },
  thanks: { id: 'terima kasih', en: 'casual gratitude', pos: 'interjection' },
  thank: { id: 'berterima kasih', en: 'express gratitude', pos: 'verb' },
  excuse: { id: 'permisi / maaf', en: 'polite attention getter', pos: 'verb' },
  welcome: { id: 'selamat datang / sama-sama', en: 'warm greeting', pos: 'interjection' },
  morning: { id: 'pagi', en: 'early part of day', pos: 'noun' },
  today: { id: 'hari ini', en: 'this day', pos: 'noun' },
  tonight: { id: 'malam ini', en: 'this evening/night', pos: 'noun' },
  tomorrow: { id: 'besok', en: 'next day', pos: 'noun' },
  yesterday: { id: 'kemarin', en: 'previous day', pos: 'noun' },
  now: { id: 'sekarang', en: 'at this moment', pos: 'adverb' },
  later: { id: 'nanti', en: 'afterward', pos: 'adverb' },
  soon: { id: 'segera / sebentar lagi', en: 'in a short time', pos: 'adverb' },
  already: { id: 'sudah (lebih dulu)', en: 'before expected', pos: 'adverb' },
  always: { id: 'selalu', en: 'every time', pos: 'adverb' },
  usually: { id: 'biasanya', en: 'most of the time', pos: 'adverb' },
  only: { id: 'hanya / cuma', en: 'no more than', pos: 'adverb' },
  very: { id: 'sangat', en: 'to a high degree', pos: 'adverb' },
  much: { id: 'jauh lebih / banyak', en: 'large amount', pos: 'adverb' },
  more: { id: 'lebih', en: 'comparative degree', pos: 'adverb' },
  most: { id: 'paling', en: 'highest degree', pos: 'adverb' },
  one: { id: 'satu', en: 'number 1', pos: 'number' },
  two: { id: 'dua', en: 'number 2', pos: 'number' },
  three: { id: 'tiga', en: 'number 3', pos: 'number' },
  ten: { id: 'sepuluh', en: 'number 10', pos: 'number' },
  twelve: { id: 'dua belas', en: 'number 12', pos: 'number' },
  fifteen: { id: 'lima belas', en: 'number 15', pos: 'number' },
  coffee: { id: 'kopi', en: 'brewed coffee drink', pos: 'noun' },
  latte: { id: 'kopi susu latte', en: 'espresso with milk', pos: 'noun' },
  oat: { id: 'gandum (susu oat)', en: 'plant-based oat', pos: 'noun' },
  milk: { id: 'susu', en: 'dairy or plant milk', pos: 'noun' },
  iced: { id: 'dingin / pakai es', en: 'served with ice', pos: 'adj' },
  hot: { id: 'panas', en: 'high temperature', pos: 'adj' },
  cold: { id: 'dingin', en: 'low temperature', pos: 'adj' },
  water: { id: 'air', en: 'drinking water', pos: 'noun' },
  sugar: { id: 'gula', en: 'sweetener', pos: 'noun' },
  drinks: { id: 'minuman', en: 'beverages', pos: 'noun' },
  check: { id: 'tagihan / bill / cek', en: 'restaurant bill or verify', pos: 'noun' },
  go: { id: 'pergi / bawa pulang (to go)', en: 'move or takeaway', pos: 'verb' },
  went: { id: 'pergi (bentuk lampau)', en: 'past tense of go', pos: 'verb' },
  bought: { id: 'membeli (bentuk lampau)', en: 'past tense of buy', pos: 'verb' },
  get: { id: 'mendapatkan / pesan / ambil', en: 'receive or obtain', pos: 'verb' },
  seat: { id: 'tempat duduk / kursi', en: 'place to sit', pos: 'noun' },
  seats: { id: 'kursi-kursi', en: 'places to sit', pos: 'noun' },
  aisle: { id: 'lorong (kursi pinggir)', en: 'walkway side seat', pos: 'noun' },
  window: { id: 'jendela', en: 'glass opening', pos: 'noun' },
  quiet: { id: 'tenang / sepi', en: 'peaceful, low noise', pos: 'adj' },
  quieter: { id: 'lebih tenang', en: 'more peaceful', pos: 'adj' },
  room: { id: 'kamar / ruangan', en: 'indoor space', pos: 'noun' },
  hotel: { id: 'hotel', en: 'place to stay', pos: 'noun' },
  reservation: { id: 'reservasi / pemesanan', en: 'booked room or table', pos: 'noun' },
  checkout: { id: 'check-out / keluar hotel', en: 'leaving a hotel', pos: 'noun' },
  late: { id: 'lebih siang / terlambat', en: 'after usual time', pos: 'adj' },
  key: { id: 'kunci', en: 'unlocks door', pos: 'noun' },
  card: { id: 'kartu', en: 'plastic access card', pos: 'noun' },
  elevator: { id: 'lift', en: 'vertical lift', pos: 'noun' },
  works: { id: 'berfungsi / bekerja', en: 'operates properly', pos: 'verb' },
  stay: { id: 'menginap / tinggal', en: 'remain somewhere', pos: 'verb' },
  nights: { id: 'malam (jamak)', en: 'overnight stays', pos: 'noun' },
  available: { id: 'tersedia', en: 'ready to use', pos: 'adj' },
  flight: { id: 'penerbangan / pesawat', en: 'airplane trip', pos: 'noun' },
  boarding: { id: 'naik pesawat (boarding)', en: 'getting onto a plane', pos: 'noun' },
  pass: { id: 'tiket masuk / boarding pass', en: 'entry ticket', pos: 'noun' },
  gate: { id: 'gerbang (bandara)', en: 'airport departure door', pos: 'noun' },
  delayed: { id: 'tertunda / delay', en: 'happening later than planned', pos: 'adj' },
  waiting: { id: 'sedang menunggu', en: 'staying until something arrives', pos: 'verb' },
  printed: { id: 'sudah dicetak', en: 'put onto paper', pos: 'verb' },
  carry: { id: 'bawa (kabin)', en: 'hold or bring', pos: 'verb' },
  bag: { id: 'tas / koper', en: 'luggage item', pos: 'noun' },
  small: { id: 'kecil', en: 'compact size', pos: 'adj' },
  train: { id: 'kereta', en: 'rail transport', pos: 'noun' },
  next: { id: 'berikutnya', en: 'coming immediately after', pos: 'adj' },
  leaves: { id: 'berangkat (tunggal)', en: 'departs', pos: 'verb' },
  turn: { id: 'belok', en: 'change direction', pos: 'verb' },
  left: { id: 'kiri', en: 'left side', pos: 'noun' },
  corner: { id: 'sudut jalan / belokan', en: 'street intersection', pos: 'noun' },
  walk: { id: 'jalan kaki / bahas', en: 'go on foot', pos: 'verb' },
  walking: { id: 'jalan kaki', en: 'going on foot', pos: 'noun' },
  distance: { id: 'jarak', en: 'space between places', pos: 'noun' },
  straight: { id: 'lurus', en: 'directly ahead', pos: 'adverb' },
  street: { id: 'jalan', en: 'road in a city', pos: 'noun' },
  market: { id: 'pasar', en: 'shopping place', pos: 'noun' },
  pharmacy: { id: 'apotek', en: 'medicine shop', pos: 'noun' },
  station: { id: 'stasiun', en: 'train or transit hub', pos: 'noun' },
  right: { id: 'tepat / kanan / benar', en: 'exact or right side', pos: 'adverb' },
  tablet: { id: 'tablet obat', en: 'medicine pill', pos: 'noun' },
  meals: { id: 'waktu makan', en: 'breakfast/lunch/dinner', pos: 'noun' },
  every: { id: 'setiap', en: 'each one', pos: 'determiner' },
  day: { id: 'hari', en: '24-hour day', pos: 'noun' },
  sore: { id: 'sakit / radang', en: 'aching or painful', pos: 'adj' },
  throat: { id: 'tenggorokan', en: 'front inside neck', pos: 'noun' },
  rest: { id: 'istirahat', en: 'relax and recover', pos: 'verb' },
  drink: { id: 'minum', en: 'consume liquid', pos: 'verb' },
  plenty: { id: 'banyak / cukup melimpah', en: 'more than enough', pos: 'noun' },
  prescription: { id: 'resep obat', en: 'doctor medicine order', pos: 'noun' },
  pick: { id: 'ambil (pick up)', en: 'collect', pos: 'verb' },
  up: { id: 'ke atas / selesai', en: 'upward / completion', pos: 'adverb' },
  comfortable: { id: 'nyaman', en: 'pleasant and relaxing', pos: 'adj' },

  // B1–C1 Conversation, Work & Executive words
  tell: { id: 'beri tahu / ceritakan', en: 'inform someone', pos: 'verb' },
  request: { id: 'meminta (resmi/sopan)', en: 'ask politely', pos: 'verb' },
  checking: { id: 'sedang check-in / memeriksa', en: 'registering arrival', pos: 'verb' },
  worked: { id: 'sudah bekerja', en: 'past/participle of work', pos: 'verb' },
  product: { id: 'produk', en: 'thing built or sold', pos: 'noun' },
  last: { id: 'lalu / terakhir', en: 'previous or final', pos: 'adj' },
  year: { id: 'tahun', en: '12 months', pos: 'noun' },
  used: { id: 'dulu terbiasa (used to)', en: 'past habit', pos: 'verb' },
  hang: { id: 'nongkrong (hang out)', en: 'spend casual time', pos: 'verb' },
  out: { id: 'keluar / selesai', en: 'outside or resolved', pos: 'adverb' },
  cinema: { id: 'bioskop', en: 'movie theater', pos: 'noun' },
  weekend: { id: 'akhir pekan', en: 'Saturday and Sunday', pos: 'noun' },
  movie: { id: 'film', en: 'motion picture', pos: 'noun' },
  watched: { id: 'menonton (lampau)', en: 'past of watch', pos: 'verb' },
  great: { id: 'hebat / keren / bagus banget', en: 'excellent', pos: 'adj' },
  twist: { id: 'kejutan alur (plot twist)', en: 'unexpected turn', pos: 'noun' },
  plot: { id: 'alur cerita', en: 'main storyline', pos: 'noun' },
  documentary: { id: 'film dokumenter', en: 'non-fiction film', pos: 'noun' },
  definitely: { id: 'pastinya / jelas banget', en: 'without doubt', pos: 'adverb' },
  worth: { id: 'layak / sepadan', en: 'deserving time/value', pos: 'adj' },
  watching: { id: 'untuk ditonton', en: 'viewing', pos: 'verb' },
  let: { id: 'mari / biarkan (let us)', en: 'allow or suggest', pos: 'verb' },
  catch: { id: 'ketemu/update kabar (catch up)', en: 'reconnect with someone', pos: 'verb' },
  figure: { id: 'memecahkan / cari tahu (figure out)', en: 'solve or understand', pos: 'verb' },
  schedule: { id: 'jadwal', en: 'planned timetable', pos: 'noun' },
  technical: { id: 'teknis', en: 'related to systems/tech', pos: 'adj' },
  issue: { id: 'masalah / kendala', en: 'problem to solve', pos: 'noun' },
  issues: { id: 'masalah-masalah', en: 'problems', pos: 'noun' },
  resolved: { id: 'sudah teratasi / selesai', en: 'fixed and closed', pos: 'verb' },
  said: { id: 'mengatakan (lampau)', en: 'past of say', pos: 'verb' },
  follow: { id: 'menindaklanjuti (follow up)', en: 'check back later', pos: 'verb' },
  deadline: { id: 'tenggat waktu', en: 'final due date', pos: 'noun' },
  unexpected: { id: 'tak terduga', en: 'surprising', pos: 'adj' },
  surprise: { id: 'mengejutkan', en: 'catch off guard', pos: 'verb' },
  everyone: { id: 'semua orang', en: 'all people', pos: 'pronoun' },
  see: { id: 'mengerti / melihat', en: 'understand or look', pos: 'verb' },
  point: { id: 'maksud / poin pendapat', en: 'main idea or argument', pos: 'noun' },
  need: { id: 'perlu / butuh', en: 'require', pos: 'verb' },
  protect: { id: 'menjaga / melindungi', en: 'keep safe', pos: 'verb' },
  time: { id: 'waktu', en: 'hours/days', pos: 'noun' },
  redesign: { id: 'mendesain ulang', en: 'design again better', pos: 'verb' },
  whole: { id: 'keseluruhan / seluruh', en: 'entire', pos: 'adj' },
  screen: { id: 'layar / tampilan', en: 'app display', pos: 'noun' },
  booked: { id: 'memesan lebih awal', en: 'reserved beforehand', pos: 'verb' },
  earlier: { id: 'lebih awal', en: 'before now', pos: 'adverb' },
  better: { id: 'lebih baik', en: 'higher quality', pos: 'adj' },
  rather: { id: 'lebih memilih (would rather)', en: 'prefer', pos: 'adverb' },
  core: { id: 'inti / utama', en: 'central essential part', pos: 'adj' },
  features: { id: 'fitur-fitur', en: 'product capabilities', pos: 'noun' },
  first: { id: 'terlebih dahulu / pertama', en: 'before anything else', pos: 'adverb' },
  approved: { id: 'disetujui', en: 'officially accepted', pos: 'verb' },
  proposal: { id: 'proposal / usulan', en: 'formal plan', pos: 'noun' },
  final: { id: 'final / terakhir', en: 'last version', pos: 'adj' },
  plan: { id: 'rencana', en: 'organized steps', pos: 'noun' },
  all: { id: 'semua / sepanjang', en: 'entire amount', pos: 'determiner' },
  week: { id: 'minggu', en: 'seven days', pos: 'noun' },
  launch: { id: 'peluncuran / rilis', en: 'public release', pos: 'noun' },
  tight: { id: 'ketat / mepet', en: 'very limited', pos: 'adj' },
  team: { id: 'tim', en: 'working group', pos: 'noun' },
  delivered: { id: 'berhasil menyelesaikan/mengirim', en: 'completed on time', pos: 'verb' },
  deliver: { id: 'menyelesaikan / mengirim tepat waktu', en: 'complete and ship', pos: 'verb' },
  early: { id: 'lebih cepat / awal', en: 'ahead of time', pos: 'adverb' },
  friday: { id: 'hari Jumat', en: 'fifth workday', pos: 'noun' },
  remaining: { id: 'yang tersisa', en: 'still left', pos: 'adj' },
  recommend: { id: 'merekomendasikan / menyarankan', en: 'advise as best option', pos: 'verb' },
  starting: { id: 'memulai', en: 'beginning', pos: 'verb' },
  simplest: { id: 'paling sederhana', en: 'easiest and cleanest', pos: 'adj' },
  workflow: { id: 'alur kerja', en: 'sequence of steps', pos: 'noun' },
  fair: { id: 'masuk akal / adil', en: 'reasonable', pos: 'adj' },
  safest: { id: 'paling aman', en: 'lowest risk', pos: 'adj' },
  option: { id: 'pilihan / opsi', en: 'choice', pos: 'noun' },
  timeline: { id: 'linimasa / jadwal proyek', en: 'schedule of milestones', pos: 'noun' },
  hit: { id: 'mencapai (target)', en: 'reach a goal', pos: 'verb' },
  exceeded: { id: 'melampaui', en: 'went beyond', pos: 'verb' },
  quality: { id: 'kualitas', en: 'standard of craft', pos: 'noun' },
  matters: { id: 'penting / berarti', en: 'is important', pos: 'verb' },
  getting: { id: 'membuat / mendapatkan', en: 'bringing into state', pos: 'verb' },
  same: { id: 'sama', en: 'identical', pos: 'adj' },
  page: { id: 'halaman (on the same page = sepemahaman)', en: 'shared understanding', pos: 'noun' },
  essential: { id: 'sangat penting / wajib', en: 'absolutely necessary', pos: 'adj' },
  reviewed: { id: 'ditinjau / diperiksa', en: 'examined carefully', pos: 'verb' },
  having: { id: 'setelah (having + V3)', en: 'after completing', pos: 'verb' },
  numbers: { id: 'angka / data hasil', en: 'metrics or figures', pos: 'noun' },
  cut: { id: 'langsung masuk (cut to the chase)', en: 'skip straight to', pos: 'verb' },
  chase: { id: 'inti utama (idiom: cut to the chase)', en: 'main point', pos: 'noun' },
  aimed: { id: 'menargetkan / bertujuan', en: 'intended to achieve', pos: 'verb' },
  ship: { id: 'merilis / meluncurkan', en: 'release product', pos: 'verb' },
  managed: { id: 'berhasil', en: 'succeeded in doing', pos: 'verb' },
  make: { id: 'memastikan (make sure)', en: 'cause or ensure', pos: 'verb' },
  sure: { id: 'yakin / pasti', en: 'certain', pos: 'adj' },
  decide: { id: 'memutuskan', en: 'make a choice', pos: 'verb' },
  weigh: { id: 'menimbang', en: 'evaluate carefully', pos: 'verb' },
  pros: { id: 'kelebihan / sisi positif', en: 'advantages', pos: 'noun' },
  cons: { id: 'kekurangan / risiko', en: 'disadvantages', pos: 'noun' },
  together: { id: 'bersama-sama', en: 'with each other', pos: 'adverb' },
  take: { id: 'minum (obat) / mengambil', en: 'consume or grab', pos: 'verb' },
  going: { id: 'akan (going to) / berjalan', en: 'planned future or moving', pos: 'verb' },
  good: { id: 'bagus / baik', en: 'positive or pleasant', pos: 'adj' },
  nice: { id: 'menyenangkan / senang', en: 'friendly or pleasant', pos: 'adj' },
  meet: { id: 'bertemu / berkenalan', en: 'come together', pos: 'verb' },
  help: { id: 'membantu / bantuan', en: 'assist', pos: 'verb' },
  happy: { id: 'senang / bahagia', en: 'joyful', pos: 'adj' },
  busy: { id: 'sibuk', en: 'having lots to do', pos: 'adj' },
  english: { id: 'bahasa Inggris', en: 'English language', pos: 'noun' },
  speaking: { id: 'berbicara', en: 'talking aloud', pos: 'verb' },
  practice: { id: 'latihan', en: 'repeated skill building', pos: 'noun' },
  fluency: { id: 'kelancaran berbahasa', en: 'smooth natural speech', pos: 'noun' },
  natural: { id: 'alami / wajar', en: 'like a native speaker', pos: 'adj' },
};

// Exact natural Bahasa Indonesia translations for key lesson & conversation sentences
const SENTENCE_TRANSLATIONS_ID: Record<string, string> = {
  'one oat latte to go please': 'Satu oat latte dibawa pulang, tolong.',
  'excuse me could we get the check': 'Permisi, boleh kami minta tagihannya?',
  'the coffee is hot today': 'Kopinya panas hari ini.',
  'there is a quiet seat by the window': 'Ada kursi yang tenang di dekat jendela.',
  'this key card works for the elevator': 'Kartu kunci ini berfungsi untuk lift.',
  'the next train leaves at ten fifteen': 'Kereta berikutnya berangkat jam sepuluh lima belas.',
  'do you have oat milk available today': 'Apakah ada susu oat tersedia hari ini?',
  'turn left at the corner and walk straight': 'Belok kiri di sudut jalan lalu jalan lurus.',
  'take one tablet after meals every day': 'Minum satu tablet setelah makan setiap hari.',
  'could i have an iced oat latte please': 'Bolehkah saya pesan satu es oat latte, tolong?',
  'could i get an iced latte please': 'Bolehkah saya pesan satu es latte, tolong?',
  'i am checking in for my reservation now': 'Saya sedang check-in untuk reservasi saya sekarang.',
  'i went to the street market yesterday': 'Saya pergi ke pasar jalanan kemarin.',
  'i bought two cold drinks for us': 'Saya membeli dua minuman dingin untuk kita.',
  'i am going to stay for three nights': 'Saya akan menginap selama tiga malam.',
  'the pharmacy is right across from the station': 'Apoteknya tepat di seberang stasiun.',
  'it is within walking distance from the hotel': 'Jaraknya bisa ditempuh jalan kaki dari hotel.',
  'my flight was delayed while i was waiting': 'Penerbangan saya tertunda saat saya sedang menunggu.',
  'do you have a quieter room available': 'Apakah ada kamar yang lebih tenang tersedia?',
  'this aisle seat is much more comfortable': 'Kursi pinggir lorong ini jauh lebih nyaman.',
  'i only have one small carry on bag': 'Saya hanya membawa satu tas kabin kecil.',
  'i am going to pick up my prescription later': 'Saya akan mengambil resep obat saya nanti.',
  'you should rest and drink plenty of water': 'Kamu sebaiknya istirahat dan minum banyak air.',
  'could you tell me where boarding gate twelve is': 'Bisa beri tahu saya di mana gerbang keberangkatan dua belas?',
  'could we request a late checkout tomorrow': 'Bolehkah kami minta check-out lebih siang besok?',
  'if i have a sore throat i will rest tonight': 'Kalau tenggorokan saya sakit, saya akan istirahat malam ini.',
  'i have worked on this product since last year': 'Saya sudah mengerjakan produk ini sejak tahun lalu.',
  'i had already printed my boarding pass before check in': 'Saya sudah mencetak boarding pass sebelum check-in.',
  'we used to hang out near the cinema every weekend': 'Kami dulu biasa nongkrong dekat bioskop setiap akhir pekan.',
  'the movie that i watched last night had a great twist': 'Film yang saya tonton tadi malam punya kejutan cerita keren.',
  'that documentary is definitely worth watching tonight': 'Dokumenter itu pasti layak banget ditonton malam ini.',
  'let us catch up soon and figure out the schedule': 'Ayo segera ketemu ngobrol dan atur jadwalnya.',
  'the technical issue has been resolved this morning': 'Kendala teknisnya sudah teratasi pagi ini.',
  'she said she would follow up before the deadline': 'Dia bilang akan menindaklanjuti sebelum tenggat waktu.',
  'that unexpected plot twist might surprise everyone': 'Plot twist tak terduga itu mungkin akan mengejutkan semua orang.',
  'i see your point though we need to protect the deadline': 'Saya paham maksudmu, namun kita perlu menjaga tenggat waktunya.',
  'if i had more time i would redesign the whole screen': 'Andaikan saya punya waktu lebih, saya akan desain ulang seluruh layarnya.',
  'if we had booked earlier we would have better seats now': 'Seandainya dulu kita pesan lebih awal, sekarang kita dapat kursi lebih bagus.',
  'i would rather walk through the core features first': 'Saya lebih memilih membahas fitur intinya terlebih dahulu.',
  'they must have approved the proposal earlier today': 'Mereka pasti sudah menyetujui proposalnya lebih awal hari ini.',
  'the final proposal was approved yesterday morning': 'Proposal finalnya disetujui kemarin pagi.',
  'we had worked on the plan all week before launch': 'Kami sudah mengerjakan rencananya seminggu penuh sebelum rilis.',
  'despite the tight deadline the team delivered early': 'Meskipun tenggatnya ketat, tim berhasil menyelesaikan lebih cepat.',
  'by friday we will have resolved the remaining issues': 'Sebelum Jumat, kita sudah akan menuntaskan kendala yang tersisa.',
  'i would recommend starting with the simplest workflow': 'Saya menyarankan mulai dari alur kerja yang paling sederhana.',
  'that is a fair point so let us figure out the safest option': 'Itu poin yang masuk akal, jadi mari kita cari opsi paling aman.',
  'although the timeline is tight we will deliver on friday': 'Meskipun jadwalnya ketat, kita akan selesaikan pada hari Jumat.',
  'not only did we hit the deadline but we exceeded quality': 'Kita tidak hanya mencapai tenggat, tapi juga melampaui standar kualitas.',
  'what matters most is getting everyone on the same page': 'Yang paling penting adalah menyamakan pemahaman semua orang.',
  'it is essential that the final proposal be reviewed today': 'Sangat penting agar proposal finalnya ditinjau hari ini.',
  'having reviewed the numbers let us cut to the chase': 'Setelah meninjau datanya, mari kita langsung ke inti pembicaraan.',
  'we aimed to ship early and we managed to do so': 'Kami menargetkan rilis lebih cepat, dan kami berhasil melakukannya.',
  'let us make sure everyone is on the same page before launch': 'Mari pastikan semua orang sepemahaman sebelum peluncuran.',
  'before we decide let us weigh the pros and cons together': 'Sebelum memutuskan, mari kita timbang kelebihan dan kekurangannya bersama.',
  'hey good to see you how is your day going so far': 'Hai! Senang bertemu kamu. Bagaimana harimu sejauh ini?',
  'welcome imagine we are at an airport cafe what would you like to order or ask': 'Selamat datang! Bayangkan kita di kafe bandara. Mau pesan atau tanya apa?',
  'nice to meet you tell me a little about what you are working on or studying right now': 'Senang berkenalan! Ceritakan sedikit apa yang sedang kamu kerjakan atau pelajari.',
  'ask me anything or tell me what is on your mind in english': 'Tanya apa saja atau ceritakan apa yang ada di pikiranmu dalam bahasa Inggris!',
};

function normalizeLookupKey(text: string): string {
  return text
    .toLowerCase()
    .replace(/['’]s\b/g, ' is')
    .replace(/['’]m\b/g, ' am')
    .replace(/['’]re\b/g, ' are')
    .replace(/['’]ll\b/g, ' will')
    .replace(/['’]d\b/g, ' would')
    .replace(/[-]/g, ' ')
    .replace(/[^a-z0-9\s]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function lookupWordGloss(
  rawWord: string,
  nativeLanguage: NativeLanguage = 'id'
): WordGloss {
  const clean = rawWord
    .toLowerCase()
    .replace(/^[^a-z]+|[^a-z]+$/g, '');

  const hit =
    WORD_MAP[clean] ??
    (clean.endsWith('s') ? WORD_MAP[clean.slice(0, -1)] : undefined) ??
    (clean.endsWith('ed') ? WORD_MAP[clean.slice(0, -2)] : undefined) ??
    (clean.endsWith('ing') ? WORD_MAP[clean.slice(0, -3)] : undefined);

  if (hit) {
    return {
      word: rawWord.replace(/^[“"']+|[”"',.?!]+$/g, ''),
      id: hit.id,
      en: hit.en,
      pos: hit.pos,
    };
  }

  return {
    word: rawWord.replace(/^[“"']+|[”"',.?!]+$/g, ''),
    id: nativeLanguage === 'id' ? 'Ketuk suara untuk dengar pelafalannya' : 'Tap speaker to hear pronunciation',
    en: 'Tap audio to hear natural pronunciation',
  };
}

export function translateSentenceForLearner(
  sentence: string,
  nativeLanguage: NativeLanguage = 'id'
): string {
  const key = normalizeLookupKey(sentence);
  if (SENTENCE_TRANSLATIONS_ID[key]) {
    return SENTENCE_TRANSLATIONS_ID[key];
  }

  // Smart fallback: build concise readable word-by-word gloss so learner always understands key words
  const tokens = sentence
    .split(/\s+/)
    .map((w) => w.replace(/[^a-zA-Z]/g, '').toLowerCase())
    .filter((w) => w.length > 2 && WORD_MAP[w]);

  const uniqueHits: string[] = [];
  const seen = new Set<string>();
  for (const tk of tokens) {
    if (seen.has(tk)) continue;
    seen.add(tk);
    const entry = WORD_MAP[tk];
    if (entry) {
      const meaning = nativeLanguage === 'id' ? entry.id.split('/')[0].trim() : entry.en;
      uniqueHits.push(`${tk} = ${meaning}`);
    }
    if (uniqueHits.length >= 4) break;
  }

  if (uniqueHits.length > 0) {
    return uniqueHits.join(' · ');
  }
  return nativeLanguage === 'id'
    ? 'Ketuk tiap kata di atas untuk melihat artinya.'
    : 'Tap any word above to see its meaning.';
}
