'use strict';

/* ---------- Words ---------- */

const TEXT = {
  en: {
    upTo: n => `Numbers up to ${n}`,
    title: 'Count and Play', mix: 'A mix of all the games',
    count: 'Count', find: 'Find', order: 'Order', more: 'More', add: 'Add', take: 'Take away', pattern: 'Patterns', shapes: 'Shapes',
    askCount: 'How many?', askFind: n => `Find ${n}`, askAdd: 'How many altogether?',
    askTake: (n, gone) => `${n} take away ${gone}.\nHow many are left?`,
    askGone: (n, left) => `There were ${n}, now ${left}.\nHow many went away?`, went: n => `${n} went away`,
    askBack: n => `Frog hops back ${n}.\nWhere does Frog land?`, askOn: n => `Frog hops forward ${n}.\nWhere does Frog land?`, landed: n => `Frog is on ${n}`, frog: 'Frog',
    askMore: 'Which has more?', askLess: 'Which has fewer?', askPattern: 'What comes next?',
    askOrder: 'Which number is missing?', askGap: 'What is missing?', askShape: s => `Find the ${TEXT.en.shape[s]}`,
    askThing: s => `Which one is ${aShape(s)}?`, askCorners: 'How many corners?',
    yes: n => `Yes, ${n}!`, sum: (a, b) => `${a} and ${b} make ${a + b}!`,
    left: (n, gone) => `${n} take away ${gone} leaves ${n - gone}!`,
    isMore: (a, b) => `${a} is more than ${b}`, isLess: (a, b) => `${a} is fewer than ${b}`,
    yesPattern: 'Yes, it fits!', yesShape: s => `Yes, ${TEXT.en.shape[s]}!`,
    letsCount: "Let's count!", total: n => `That makes ${n}`, remain: n => `${n} left`,
    look: 'Look!', thatShape: s => `That's ${aShape(s)}`,
    isThing: (thing, s) => `The ${TEXT.en.thing[thing]} is ${aShape(s)}`, hasCorners: (s, n) => `${n} corners make ${aShape(s)}!`,
    shape: {
      circle: 'circle', triangle: 'triangle', square: 'square', rectangle: 'rectangle', star: 'star',
      heart: 'heart', oval: 'oval', pentagon: 'pentagon', hexagon: 'hexagon',
    },
    thing: {
      clock: 'clock', cookie: 'cookie', tent: 'tent', pizza: 'pizza slice', window: 'window', gift: 'gift', door: 'door',
      phone: 'phone', starfish: 'starfish', medal: 'medal', egg: 'egg', mirror: 'mirror', honeycomb: 'honeycomb', bolt: 'nut',
    },
    done: 'You did it!', again: 'Play again', home: 'Home', site: 'Cahaya Kecil home page', speak: 'Listen', sound: 'Sound', gap: 'Missing picture',
    progress: (n, of) => `Question ${n} of ${of}`, stars: n => `${n} of 3 stars`,
    tipLabel: 'For grown-ups',
    tip: {
      count: 'Count the steps together as you climb the stairs.',
      find: 'Ask your child to bring you 4 spoons.',
      order: 'Count backwards from 10 together, then shout "Blast off!"',
      more: 'Share out some snacks. Who has more?',
      add: 'Hold up 2 fingers, then 1 more. How many now?',
      take: 'At snack time, eat 1 and count how many are left.',
      pattern: 'Clap, stamp, clap, stamp. What comes next?',
      shapes: 'Look for circles and rectangles around the house.',
    },
  },
  ms: {
    upTo: n => `Nombor hingga ${n}`,
    title: 'Jom Kira', mix: 'Campuran semua permainan',
    count: 'Kira', find: 'Cari', order: 'Turutan', more: 'Banding', add: 'Tambah', take: 'Tolak', pattern: 'Pola', shapes: 'Bentuk',
    askCount: 'Ada berapa?', askFind: n => `Cari ${n}`, askAdd: 'Berapa semuanya?',
    askTake: (n, gone) => `${n} tolak ${gone}.\nTinggal berapa?`,
    askGone: (n, left) => `Tadi ada ${n}, sekarang ${left}.\nBerapa yang hilang?`, went: n => `${n} yang hilang`,
    askBack: n => `Katak lompat ${n} ke belakang.\nKatak di nombor berapa?`, askOn: n => `Katak lompat ${n} ke depan.\nKatak di nombor berapa?`, landed: n => `Katak di nombor ${n}`, frog: 'Katak',
    askMore: 'Mana lebih banyak?', askLess: 'Mana lebih sedikit?', askPattern: 'Apa seterusnya?',
    askOrder: 'Nombor mana yang hilang?', askGap: 'Apa yang hilang?', askShape: s => `Cari ${TEXT.ms.shape[s]}`,
    askThing: s => `Mana yang berbentuk ${TEXT.ms.shape[s]}?`, askCorners: 'Ada berapa bucu?',
    yes: n => `Ya, ${n}!`, sum: (a, b) => `${a} tambah ${b} jadi ${a + b}!`,
    left: (n, gone) => `${n} tolak ${gone} tinggal ${n - gone}!`,
    isMore: (a, b) => `${a} lebih banyak daripada ${b}`, isLess: (a, b) => `${a} lebih sedikit daripada ${b}`,
    yesPattern: 'Ya, betul!', yesShape: s => `Ya, ${TEXT.ms.shape[s]}!`,
    letsCount: 'Jom kira!', total: n => `Ada ${n}`, remain: n => `Tinggal ${n}`,
    look: 'Tengok!', thatShape: s => `Itu ${TEXT.ms.shape[s]}`,
    isThing: (thing, s) => `${TEXT.ms.thing[thing]} berbentuk ${TEXT.ms.shape[s]}`, hasCorners: (s, n) => `Ada ${n} bucu, ${TEXT.ms.shape[s]}!`,
    shape: {
      circle: 'bulatan', triangle: 'segi tiga', square: 'segi empat sama', rectangle: 'segi empat tepat', star: 'bintang',
      heart: 'hati', oval: 'bujur', pentagon: 'pentagon', hexagon: 'heksagon',
    },
    thing: {
      clock: 'Jam', cookie: 'Biskut', tent: 'Khemah', pizza: 'Piza', window: 'Tingkap', gift: 'Hadiah', door: 'Pintu',
      phone: 'Telefon', starfish: 'Tapak sulaiman', medal: 'Pingat', egg: 'Telur', mirror: 'Cermin', honeycomb: 'Sarang lebah', bolt: 'Nat',
    },
    done: 'Syabas!', again: 'Main lagi', home: 'Laman utama', site: 'Laman utama Cahaya Kecil', speak: 'Dengar', sound: 'Bunyi', gap: 'Gambar yang hilang',
    progress: (n, of) => `Soalan ${n} daripada ${of}`, stars: n => `${n} daripada 3 bintang`,
    tipLabel: 'Untuk ibu bapa',
    tip: {
      count: 'Kira anak tangga bersama-sama semasa naik tangga.',
      find: 'Minta anak ambilkan 4 batang sudu.',
      order: 'Kira undur dari 10 bersama-sama, kemudian jerit "Berlepas!"',
      more: 'Kongsi makanan ringan. Siapa dapat lebih banyak?',
      add: 'Tunjuk 2 jari, kemudian tambah 1 lagi. Ada berapa sekarang?',
      take: 'Semasa minum petang, makan 1 dan kira berapa yang tinggal.',
      pattern: 'Tepuk, hentak kaki, tepuk, hentak kaki. Apa seterusnya?',
      shapes: 'Cari bulatan dan segi empat tepat di dalam rumah.',
    },
  },
};

const aShape = s => `${s === 'oval' ? 'an' : 'a'} ${TEXT.en.shape[s]}`;

const PICTURES = ['🍎', '🍌', '🍍', '🍓', '🐥', '🐱', '🐟', '🐢', '🦋', '🚗', '🎈', '🌼'];
// Easy to tell apart, in colour and in outline.
const PATTERN_PICTURES = ['🍎', '🍌', '🐟', '🐸', '🍇', '🐷', '⚽'];
const ROUND = 10;
const MAX = 20;
const BIG = 4; // from this level on, numbers go past 10
const NEXT_DELAY = 500; // after a right answer: long enough to hear the notes and see the answer
const SHOW_DELAY = 450; // between steps when showing why an answer was wrong
const LEAVE_DELAY = 600;

const $ = id => document.getElementById(id);
const all = selector => [...document.querySelectorAll(selector)];

/* ---------- Saved on this device ---------- */

const store = {
  get(key) { try { return localStorage.getItem('learning-game:' + key); } catch { return null; } },
  set(key, value) { try { localStorage.setItem('learning-game:' + key, value); } catch { /* private mode */ } },
};
const savedNumber = (key, max) => Math.min(max, Math.max(0, Number(store.get(key)) || 0));

/* ---------- State ---------- */

let lang = store.get('lang') || (navigator.language || '').toLowerCase().split('-')[0];
if (!TEXT[lang]) lang = 'en';
let soundOn = store.get('sound') !== 'off';
// The biggest number, set by a grown-up, and the hardest level that stays within it.
const RANGES = { 5: 1, 10: 3, 20: 5 };
let most = RANGES[store.get('most')] ? Number(store.get('most')) : MAX;
let screen = 'home';
let mode = null; // the button that was tapped: one game, or 'mix'
let plan = []; // which game each question in the round comes from
let game = null;
let question = null;
let pictures = [];
let level = 0;
let streak = 0; // above 0: right in a row, below 0: missed in a row
let index = 0;
let firstTry = 0;
let missed = false;
let counted = 0;
let busy = false; // the game is showing something, so pictures don't react to taps
let feedback = null; // which text to show, and its values
let earned = 0;
let tipGame = null;
let recent = {}; // the last few questions in each game, so new ones feel different
let timers = [];

const later = (fn, ms) => timers.push(setTimeout(fn, ms));
function stopTimers() {
  timers.forEach(clearTimeout);
  timers = [];
  busy = false;
}

/* ---------- Sounds. How they are played is in sound.js ---------- */

// Crickets on the menu only, so nothing gets in the way of the questions.
let night = null;
function tendNight() {
  const wanted = soundOn && audio && screen === 'home';
  if (night && (!wanted || night.context !== audio)) {
    if (night.context === audio) {
      night.gain.cancelScheduledValues(audio.currentTime);
      night.gain.setTargetAtTime(0, audio.currentTime, 0.15);
      const old = night;
      setTimeout(() => old.disconnect(), 1500);
    }
    night = null;
  }
  if (wanted && !night) night = startNight(audio, 0.6);
}
// Runs after the buttons have done their work, so tapping a game doesn't start the crickets first.
document.addEventListener('click', tendNight);

const sounds = {
  count: n => play([[SCALE[(n - 1) % SCALE.length], 0]]), // 11 starts the scale again, like a new ten
  start: () => play([[784, 0], [1047, 0.12]]),
  right: () => play([[1047, 0], [1319, 0.1], [1568, 0.2]]),
  wrong: () => play([[659, 0], [587, 0.16]], 0.3),
  stars: n => play([[1047, 0], [1319, 0.3], [1568, 0.6]].slice(0, n).concat([[2093, n * 0.3]])),
  // Each picture in a pattern has its own note, so the pattern can be heard.
  pattern: i => play([[[587, 880, 1319][i], 0]]),
};

/* ---------- Making questions ---------- */

const random = (min, max) => min + Math.floor(Math.random() * (max - min + 1));
const pick = list => list[random(0, list.length - 1)];

function shuffle(list) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = random(0, i);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

// The right answer plus two different numbers close to it.
function numberChoices(answer, at = 0) {
  const near = [];
  for (let n = Math.max(1, answer - 3); n <= Math.min(at >= BIG ? MAX : 10, most, answer + 3); n++) if (n !== answer) near.push(n);
  return shuffle([answer, ...shuffle(near).slice(0, 2)]);
}

// Smallest and biggest answer at each level.
const NUMBER_LEVELS = [[1, 3], [2, 5], [3, 7], [5, 10], [8, 15], [11, 20]];
// Shapes and patterns have fewer levels than the number games.
const topLevel = name => (GAMES[name].levels ? GAMES[name].levels - 1 : RANGES[most]);

function makeNumber(at) {
  const answer = random(...NUMBER_LEVELS[at]);
  return { key: answer, parts: [answer], answer, choices: numberChoices(answer, at) };
}

// The total, and the two parts. The frog can start further along but never hops more than 5.
const SUM_LEVELS = [
  { total: [2, 4], first: [1, 5], next: [1, 5] },
  { total: [2, 5], first: [1, 5], next: [1, 5] },
  { total: [3, 7], first: [1, 5], next: [1, 5] },
  { total: [5, 10], first: [1, 5], next: [1, 5] },
  { total: [8, 15], first: [5, 10], next: [1, 5] },
  { total: [11, 20], first: [6, 10], next: [2, 10], hop: { first: [8, 18], next: [2, 5] } },
];
function makeSum(at) {
  // Half are groups to count, and half are a frog hopping forward along the numbers.
  const kind = pick(['groups', 'hop']);
  const { total: [min, max], ...groups } = SUM_LEVELS[at];
  const { first, next } = (kind === 'hop' && groups.hop) || groups;
  const sums = [];
  for (let a = first[0]; a <= first[1]; a++) for (let b = next[0]; b <= next[1]; b++) if (a + b >= min && a + b <= max) sums.push([a, b]);
  const parts = pick(sums);
  const answer = parts[0] + parts[1];
  return {
    kind, key: kind + parts.join('+'), marks: [kind, parts.join('+'), `answer:${answer}`], parts, answer, choices: numberChoices(answer, at),
    hop: { from: parts[0], by: parts[1], step: 1, ...pads(parts[0], answer, Math.max(5, max)) }, sum: [parts[0], '+', parts[1], '=', '?'],
  };
}

// Which lily pads to show: all of them up to 10, or ten in a row around the hop.
function pads(from, to, max) {
  if (max <= 10) return { min: 1, max };
  const [low, high] = [Math.min(from, to), Math.max(from, to)];
  const min = random(Math.max(1, high - 9), Math.min(low, max - 9));
  return { min, max: min + 9 };
}

// How many to start with, and how many leave. Something is always left to count.
const TAKE_LEVELS = [
  { start: [2, 5], gone: [1, 1] },
  { start: [3, 5], gone: [1, 2] },
  { start: [4, 7], gone: [1, 3] },
  { start: [6, 10], gone: [2, 5] },
  { start: [11, 15], gone: [1, 5] },
  { start: [13, 20], gone: [2, 6] },
];
function makeTake(at) {
  const { start: from, gone: leave } = TAKE_LEVELS[at];
  const total = random(...from);
  const gone = random(leave[0], Math.min(leave[1], total - 1));
  const left = total - gone;
  // Some leave and the rest are counted, or a frog hops back, or later on: how many went away?
  const kind = pick(at >= 2 ? ['leave', 'hop', 'missing'] : ['leave', 'hop']);
  const answer = kind === 'missing' ? gone : left;
  return {
    kind, key: `${kind}${total}-${gone}`, marks: [kind, `${total}-${gone}`, `answer:${answer}`], total, gone, left, answer, choices: numberChoices(answer, at),
    hop: { from: total, by: gone, step: -1, ...pads(total, left, from[1]) }, sum: kind === 'missing' ? [total, '−', '?', '=', left] : [total, '−', gone, '=', '?'],
  };
}

// First the next number, then a gap in the middle, then a gap anywhere and counting backwards.
const ORDER_LEVELS = [
  { max: 6, length: 3 },
  { max: 10, length: 4 },
  { max: 10, length: 5, inside: true },
  { max: 10, length: 5, inside: true, first: true, backwards: true },
  { min: 6, max: 15, length: 5, inside: true, first: true },
  { min: 9, max: 20, length: 5, inside: true, first: true, backwards: true },
];
function makeOrder(at) {
  const { min = 1, length, backwards, ...rules } = ORDER_LEVELS[at];
  const max = Math.min(rules.max, most);
  // There are few rows of numbers up to 5, so the gap moves around more to keep them different.
  const inside = rules.inside || most === 5;
  const first = rules.first || (most === 5 && at > 0);
  const from = random(min, max - length + 1);
  const cells = Array.from({ length }, (_, i) => from + i);
  if (backwards && Math.random() < 0.4) cells.reverse();
  const gap = inside ? random(first ? 0 : 1, length - 1) : length - 1;
  return { key: `${cells}/${gap}`, cells, gap, from, answer: cells[gap], choices: numberChoices(cells[gap], at) };
}

// Groups get closer in size, which makes them harder to tell apart by eye.
const COMPARE_LEVELS = [
  { min: 1, max: 6, gap: [3, 5] },
  { min: 1, max: 8, gap: [2, 3] },
  { min: 2, max: 9, gap: [1, 2] },
  { min: 4, max: 10, gap: [1, 1] },
  { min: 7, max: 15, gap: [3, 5] },
  { min: 10, max: 20, gap: [2, 4] },
];
function makeCompare(at) {
  const { min, ...rules } = COMPARE_LEVELS[at];
  const gap = most > 5 ? rules.gap : at ? [1, 2] : [2, 4]; // closer sizes, or there would be only a few questions up to 5
  const max = Math.min(rules.max, most);
  const size = random(gap[0], Math.min(gap[1], max - min));
  const small = random(min, max - size);
  const choices = shuffle([small, small + size]);
  // "Fewer" looks the same as "more" to a child who can't read, so it needs a voice.
  const less = at >= 2 && canSpeak() && Math.random() < 0.5;
  return { key: choices.join('/') + less, choices, less, answer: less ? small : small + size };
}

const PATTERNS = [['AB'], ['AB', 'AAB', 'ABB'], ['AAB', 'ABB', 'ABC'], ['AAB', 'ABB', 'ABC']];
function makePattern(at) {
  const unit = [...pick(PATTERNS[at])].map(letter => 'ABC'.indexOf(letter));
  // The end moves around, so the answer isn't always the same place in the pattern.
  const length = unit.length === 2 ? random(5, 6) : random(5, 7);
  const cells = Array.from({ length }, (_, i) => unit[i % unit.length]);
  // On the hardest level the gap can be inside the second repeat.
  const gap = at === 3 ? random(unit.length, length - 1) : length - 1;
  const answer = cells[gap];
  const kinds = shuffle(PATTERN_PICTURES).slice(0, 3);
  const used = kinds.slice(0, Math.max(...unit) + 1);
  return {
    key: used.join('') + unit.join('') + length + gap,
    marks: [`unit:${unit}`, `answer:${kinds[answer]}`, ...used],
    cells, gap, inside: gap < length - 1,
    answer, choices: shuffle([0, 1, 2]), kinds,
  };
}

const SHAPES = {
  circle: '<circle cx="50" cy="50" r="42"/>',
  triangle: '<path d="M50 10 94 86H6Z"/>',
  square: '<path d="M13 13H87V87H13Z"/>',
  rectangle: '<path d="M4 26H96V74H4Z"/>',
  star: '<path d="M50 4 62 37 97 38 69 59 79 93 50 73 21 93 31 59 3 38 38 37Z"/>',
  heart: '<path d="M50 90C-20 45 15-5 50 26 85-5 120 45 50 90Z"/>',
  oval: '<ellipse cx="50" cy="50" rx="46" ry="29"/>',
  pentagon: '<path d="M50 6 95 39 78 91H22L5 39Z"/>',
  hexagon: '<path d="M27 10H73L97 50 73 90H27L3 50Z"/>',
};
const SHAPE_LEVELS = [
  ['circle', 'triangle', 'square', 'star'],
  ['circle', 'triangle', 'square', 'rectangle', 'star', 'heart'],
  ['circle', 'triangle', 'square', 'rectangle', 'star', 'heart', 'oval'],
  ['triangle', 'square', 'rectangle', 'oval', 'pentagon', 'hexagon'],
];
// A square is also a rectangle and a circle is also an oval, so those would be unfair wrong answers.
const UNFAIR = { rectangle: 'square', oval: 'circle' };
const SHAPE_COLOURS = ['#e8543f', '#2b7de0', '#1f9d63', '#8a4fd0'];

// Real things with each shape, drawn in the same 100 x 100 box.
const THINGS = {
  circle: {
    clock: '<circle cx="50" cy="50" r="44" fill="#2b7de0"/><circle cx="50" cy="50" r="35" fill="#fff"/><path d="M50 50V26M50 50l16 10" fill="none" stroke="#1f2a5a" stroke-width="6" stroke-linecap="round"/><g fill="#1f2a5a"><circle cx="50" cy="20" r="2.5"/><circle cx="50" cy="80" r="2.5"/><circle cx="20" cy="50" r="2.5"/><circle cx="80" cy="50" r="2.5"/></g>',
    cookie: '<circle cx="50" cy="50" r="44" fill="#d99a4e"/><circle cx="50" cy="50" r="38" fill="#e8b36a"/><g fill="#5a3520"><circle cx="35" cy="33" r="6"/><circle cx="64" cy="30" r="5"/><circle cx="71" cy="56" r="6"/><circle cx="46" cy="55" r="6"/><circle cx="29" cy="62" r="5"/><circle cx="57" cy="76" r="6"/></g>',
  },
  triangle: {
    tent: '<path fill="#e8543f" d="M50 9 95 88H5Z"/><path fill="#a83323" d="M50 40 66 88H34Z"/><path fill="none" stroke="#ffc93c" stroke-width="4" d="M50 9 95 88H5Z" stroke-linejoin="round"/>',
    pizza: '<path fill="#ffd257" d="M50 94 9 18H91Z"/><path fill="#c97a3a" d="M5 10h90l-5 14H10Z"/><g fill="#d8402c"><circle cx="37" cy="37" r="8"/><circle cx="63" cy="42" r="8"/><circle cx="49" cy="64" r="7"/></g>',
  },
  square: {
    window: '<path fill="#8a5a3a" d="M8 8h84v84H8Z"/><path fill="#9fd4ff" d="M17 17h29v29H17ZM54 17h29v29H54ZM17 54h29v29H17ZM54 54h29v29H54Z"/><path fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" d="M23 32l9-9M60 32l9-9"/>',
    gift: '<path fill="#8a4fd0" d="M9 9h82v82H9Z"/><path fill="#ffc93c" d="M42 9h16v82H42ZM9 42h82v16H9Z"/><path fill="#f2a92b" d="M50 50Q26 26 27 42T50 50Q74 26 73 42T50 50Z"/><circle cx="50" cy="50" r="7" fill="#e8543f"/>',
  },
  rectangle: {
    door: '<path fill="#1f9d63" d="M26 3h48v94H26Z"/><path fill="#167a4c" d="M34 12h32v32H34ZM34 54h32v34H34Z"/><circle cx="67" cy="50" r="3.5" fill="#ffc93c"/>',
    phone: '<path fill="#1f2a5a" d="M26 3h48v94H26Z"/><path fill="#8dbbff" d="M31 12h38v70H31Z"/><circle cx="50" cy="89" r="3.5" fill="#fff"/><g fill="#fff"><circle cx="41" cy="25" r="5"/><circle cx="59" cy="25" r="5"/><circle cx="41" cy="43" r="5"/><circle cx="59" cy="43" r="5"/></g>',
  },
  star: {
    starfish: '<path fill="#ff8f5a" stroke="#ff8f5a" stroke-width="9" stroke-linejoin="round" d="M50 9 61 39 92 40 67 59 76 89 50 71 24 89 33 59 8 40 39 39Z"/><g fill="#ffd0a8"><circle cx="50" cy="26" r="3"/><circle cx="76" cy="46" r="3"/><circle cx="67" cy="76" r="3"/><circle cx="33" cy="76" r="3"/><circle cx="24" cy="46" r="3"/></g><circle cx="43" cy="49" r="3.5" fill="#1f2a5a"/><circle cx="57" cy="49" r="3.5" fill="#1f2a5a"/><path fill="none" stroke="#1f2a5a" stroke-width="3" stroke-linecap="round" d="M44 58q6 5 12 0"/>',
    medal: '<path fill="#e8543f" d="M36 0h28l-6 26H42Z"/><path fill="#ffc93c" stroke="#e0a21c" stroke-width="3" stroke-linejoin="round" d="M50 14 61 43 92 44 67 63 76 93 50 75 24 93 33 63 8 44 39 43Z"/><circle cx="50" cy="56" r="10" fill="#fff0b8"/>',
  },
  oval: {
    egg: '<ellipse cx="50" cy="50" rx="33" ry="45" fill="#f0d3b0"/><ellipse cx="38" cy="32" rx="7" ry="12" fill="#fff" opacity=".7" transform="rotate(20 38 32)"/>',
    mirror: '<ellipse cx="50" cy="50" rx="34" ry="46" fill="#c9862b"/><ellipse cx="50" cy="50" rx="26" ry="38" fill="#cfe9ff"/><path fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" d="M38 44l16-20M42 58l20-25"/>',
  },
  hexagon: {
    honeycomb: '<path fill="#e59a1c" d="M27 10H73L97 50 73 90H27L3 50Z"/><path fill="#ffd257" d="M33 20H67L85 50 67 80H33L15 50Z"/><path fill="#ffe9a0" d="M38 28h16l-10 18H29Z"/>',
    bolt: '<path fill="#8d99b8" d="M27 10H73L97 50 73 90H27L3 50Z"/><circle cx="50" cy="50" r="21" fill="#fff"/><circle cx="50" cy="50" r="21" fill="none" stroke="#5e6a8a" stroke-width="5"/>',
  },
};
// Where the corners are, matching the outlines above.
const CORNERS = {
  triangle: [[50, 10], [94, 86], [6, 86]],
  square: [[13, 13], [87, 13], [87, 87], [13, 87]],
  rectangle: [[4, 26], [96, 26], [96, 74], [4, 74]],
  pentagon: [[50, 6], [95, 39], [78, 91], [22, 91], [5, 39]],
  hexagon: [[27, 10], [73, 10], [97, 50], [73, 90], [27, 90], [3, 50]],
};
const CORNER_LEVELS = [null, ['triangle', 'square', 'rectangle'], ['triangle', 'square', 'rectangle', 'pentagon'], ['triangle', 'rectangle', 'pentagon', 'hexagon']];

// Three kinds of question take turns: find the shape, find it in real things, and count its corners.
function makeShape(at) {
  const kind = pick(CORNER_LEVELS[at] ? ['find', 'thing', 'corners'] : ['find', 'thing']);
  if (kind === 'corners') {
    const shape = pick(CORNER_LEVELS[at]);
    const answer = CORNERS[shape].length;
    const look = { colour: pick(SHAPE_COLOURS), turn: at >= 2 ? random(-25, 25) : 0, size: 0.78 };
    return { kind, shape, look, layout: 'numbers', key: `corners-${shape}`, marks: [kind, shape], answer, choices: numberChoices(answer) };
  }
  const pool = SHAPE_LEVELS[at].filter(s => kind === 'find' || THINGS[s]);
  const answer = pick(pool);
  const others = shuffle(pool.filter(s => s !== answer && s !== UNFAIR[answer]));
  const choices = shuffle([answer, ...others.slice(0, 2)]);
  const colours = shuffle(SHAPE_COLOURS);
  // Later levels turn and resize shapes: a tilted triangle is still a triangle.
  const looks = choices.map((_, i) => ({
    colour: colours[i],
    turn: at >= 1 ? random(-35, 35) : 0,
    size: at >= 1 ? random(62, 88) / 100 : 0.9,
  }));
  const things = kind === 'thing' && choices.map(s => pick(Object.keys(THINGS[s])));
  const shown = things ? things[choices.indexOf(answer)] : '';
  return { kind, key: `${kind}-${answer}-${shown}`, marks: [kind, answer, shown || looks[choices.indexOf(answer)].colour], answer, choices, looks, things };
}

/* ---------- Drawing pieces ---------- */

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

// More than ten are drawn as a full ten and the ones left over.
function items(picture, n, perRow = 5, tag = 'span') {
  if (n > 10) {
    const both = el('span', 'tens');
    both.append(items(picture, 10, 5, tag), items(picture, n - 10, 5, tag));
    both.lastChild.style.setProperty('--cols', 5);
    return both;
  }
  const box = el('span', 'items');
  box.style.setProperty('--cols', Math.min(n, perRow));
  for (let i = 0; i < n; i++) box.append(el(tag, 'item', picture));
  return box;
}

function shapeSvg(name, { colour = 'none', turn = 0, size = 0.9 } = {}) {
  const box = el('span', 'shape');
  box.setAttribute('aria-hidden', 'true');
  box.innerHTML = `<svg viewBox="0 0 100 100"><g fill="${colour}" transform="rotate(${turn} 50 50) translate(50 50) scale(${size}) translate(-50 -50)">${SHAPES[name]}</g></svg>`;
  return box;
}

function thingSvg(shape, thing) {
  const box = el('span', 'shape thing');
  box.setAttribute('aria-hidden', 'true');
  box.innerHTML = `<svg viewBox="0 0 100 100">${THINGS[shape][thing]}</svg>`;
  return box;
}

// A big shape with a button on each corner, counted by touch like the pictures in other games.
function drawCorners(q, picture) {
  const box = el('div', 'corners');
  box.append(shapeSvg(q.shape, q.look));
  const angle = (q.look.turn * Math.PI) / 180;
  for (const [x, y] of CORNERS[q.shape]) {
    const [dx, dy] = [(x - 50) * q.look.size, (y - 50) * q.look.size];
    const corner = el('button', 'item corner');
    corner.style.left = 50 + dx * Math.cos(angle) - dy * Math.sin(angle) + '%';
    corner.style.top = 50 + dx * Math.sin(angle) + dy * Math.cos(angle) + '%';
    corner.addEventListener('click', () => touchCount(corner));
    box.append(corner);
  }
  const panel = el('div', 'panel');
  panel.append(box);
  picture.append(panel);
}

function drawGroups(q, picture, perRow) {
  q.parts.forEach((n, i) => {
    const panel = el('div', 'panel');
    panel.append(items(q.picture, n, perRow, 'button'));
    if (!i) return picture.append(panel);
    // The plus sign stays beside the second group, even when that goes on a new line.
    const joined = el('div', 'joined');
    joined.append(el('span', 'plus', '+'), panel);
    picture.append(joined);
  });
  picture.querySelectorAll('.item').forEach(item => item.addEventListener('click', () => touchCount(item)));
}

// The question written with numbers. The gap is filled in by the right answer.
function drawSum(q, picture) {
  const row = el('div', 'sum');
  row.setAttribute('aria-hidden', 'true');
  row.append(...q.sum.map(part => el('span', part === '?' ? 'blank' : '', String(part))));
  picture.append(row);
}
function fillSum() {
  const blank = document.querySelector('.sum .blank');
  blank.textContent = question.answer;
  blank.classList.add('filled');
}

// Lily pads in a row, and a frog that hops one pad each time it is touched.
let hops = 0;
function drawHop(q, picture) {
  hops = 0;
  const pond = el('div', 'panel pond');
  const track = el('div', 'track');
  track.style.setProperty('--cells', q.hop.max - q.hop.min + 1);
  for (let n = q.hop.min; n <= q.hop.max; n++) track.append(el('span', 'pad', String(n)));
  const frog = el('button', 'frog', '🐸');
  frog.addEventListener('click', () => {
    if (busy || hops >= q.hop.by) return;
    hopOnce();
    sounds.count(q.hop.from + q.hop.step * hops);
    if (hops < q.hop.by) return say(String(hops));
    setFeedback('landed', q.answer);
    say(`${hops}. ${feedbackText()}`);
  });
  track.append(frog);
  pond.append(track);
  picture.append(pond);
  placeFrog();
}
function placeFrog() {
  const { from, step, by, min, max } = question.hop;
  const at = from + step * hops;
  const frog = document.querySelector('.frog');
  frog.style.left = ((at - min + 0.5) / (max - min + 1)) * 100 + '%';
  frog.classList.toggle('ready', hops < by);
  all('.pad').forEach((pad, i) => pad.classList.toggle('here', i + min === at));
}
function hopOnce() {
  hops++;
  placeFrog();
  hop(document.querySelector('.frog'));
}
// Goes back to the start and hops along to the right place.
function explainHop(q) {
  hops = 0;
  placeFrog();
  setFeedback('look');
  busy = true;
  for (let i = 1; i <= q.hop.by; i++) later(hopOnce, SHOW_DELAY * (i + 0.5));
  later(() => {
    busy = false;
    setFeedback('landed', q.answer);
  }, SHOW_DELAY * (q.hop.by + 1.5));
}
// After the right answer the frog is always on it, and the sum is complete.
function finishSum(q) {
  fillSum();
  if (q.kind !== 'hop') return;
  hops = q.hop.by;
  placeFrog();
}

// A row of things in order with one missing. touch is what happens when one is tapped.
function drawRow(q, picture, look, touch) {
  const row = el('div', 'panel row');
  row.style.setProperty('--cells', q.cells.length);
  q.cells.forEach((value, i) => {
    const missing = i === q.gap;
    const cell = el(missing ? 'span' : 'button', missing ? 'cell gap' : 'cell', missing ? '?' : look(value));
    if (!missing) {
      cell.addEventListener('click', () => {
        if (busy) return;
        hop(cell);
        touch(value);
      });
    }
    row.append(cell);
  });
  picture.append(row);
}

function fillGap(text) {
  const gap = document.querySelector('.cell.gap');
  gap.textContent = text;
  gap.classList.add('filled');
}

// Goes along the row one by one, with a pause where something is missing.
function explainRow(q) {
  setFeedback('look');
  busy = true;
  all('.cell').forEach((cell, i) => later(() => { if (i !== q.gap) hop(cell); }, SHOW_DELAY * (i + 1)));
  later(() => {
    busy = false;
    setFeedback(null);
  }, SHOW_DELAY * (q.cells.length + 1.5));
}

const touchNumber = n => {
  sounds.count(n);
  say(String(n));
};

/* ---------- The games ----------
   make:    a new question for a level
   prompt:  what to ask
   draw:    fills the picture area
   choice:  what goes inside an answer button
   settle:  finishes any movement when the child answers early
   right:   the words to show after the right answer
   explain: shows the child why an answer was wrong, without talking */

const totalWords = () => (game !== 'take' ? 'total' : question.kind === 'missing' ? 'went' : 'remain');
const countPictures = (which = '.item:not(.leaving)') => {
  setFeedback('letsCount');
  showCount([[...$('picture').querySelectorAll(which)]], ([n]) => {
    counted = n;
    setFeedback(totalWords(), n);
  });
};

const GAMES = {
  count: {
    layout: 'numbers', make: makeNumber,
    prompt: t => t.askCount,
    draw: (q, picture) => drawGroups(q, picture, 5),
    choice: (q, n) => String(n),
    right: q => ['yes', q.answer],
    explain: () => countPictures(),
  },
  find: {
    layout: 'groups', make: makeNumber,
    prompt: (t, q) => t.askFind(q.answer),
    draw: (q, picture) => picture.append(el('div', 'big-number', q.answer)),
    choice: (q, n) => items(q.picture, n),
    right: q => ['yes', q.answer],
    explain(q, button) {
      setFeedback('letsCount');
      showCount([[...button.querySelectorAll('.item')]], ([n]) => setFeedback('total', n));
    },
  },
  order: {
    layout: 'numbers', make: makeOrder,
    prompt: t => t.askOrder,
    draw(q, picture) {
      drawRow(q, picture, String, touchNumber);
      // Each number is one step taller than the one before it.
      picture.querySelectorAll('.cell').forEach((cell, i) => cell.style.setProperty('--step', q.cells[i] - q.from));
    },
    choice: (q, n) => String(n),
    right: q => ['yes', q.answer],
    celebrate: q => fillGap(q.answer),
    explain: q => explainRow(q),
  },
  more: {
    layout: 'pair', make: makeCompare,
    prompt: (t, q) => (q.less ? t.askLess : t.askMore),
    draw() {},
    choice: (q, n) => items(q.picture, n, level >= BIG ? 5 : 2),
    right: q => [q.less ? 'isLess' : 'isMore', q.answer, q.choices.find(n => n !== q.answer)],
    explain(q, button) {
      setFeedback('letsCount');
      const groups = [button, ...all('.answer').filter(b => b !== button)];
      showCount(groups.map(b => [...b.querySelectorAll('.item')]), () => setFeedback(...this.right(q)));
    },
  },
  add: {
    layout: 'numbers', make: makeSum,
    prompt: (t, q) => (q.kind === 'hop' ? t.askOn(q.hop.by) : t.askAdd),
    draw(q, picture) {
      if (q.kind === 'hop') drawHop(q, picture); else drawGroups(q, picture, level >= BIG ? 5 : 2);
      drawSum(q, picture);
    },
    choice: (q, n) => String(n),
    right: q => ['sum', ...q.parts],
    celebrate: finishSum,
    explain: q => (q.kind === 'hop' ? explainHop(q) : countPictures()),
  },
  take: {
    layout: 'numbers', make: makeTake,
    prompt: (t, q) => (q.kind === 'hop' ? t.askBack(q.gone) : q.kind === 'missing' ? t.askGone(q.total, q.left) : t.askTake(q.total, q.gone)),
    // Everything is shown first, then some pictures leave one by one as the notes step down.
    draw(q, picture) {
      if (q.kind === 'hop') {
        drawHop(q, picture);
        return drawSum(q, picture);
      }
      const panel = el('div', `panel ${q.kind}`);
      panel.append(items(q.picture, q.total, 5, 'button'));
      picture.append(panel);
      drawSum(q, picture);
      const list = [...panel.querySelectorAll('.item')];
      // The child counts what stayed, or the shadows of what went away.
      const counting = q.kind === 'missing' ? list.slice(q.left) : list.slice(0, q.left);
      counting.forEach(item => item.addEventListener('click', () => touchCount(item)));
      const leaving = list.slice(q.left).reverse();
      busy = true;
      leaving.forEach((item, i) => {
        item.classList.add('leaving');
        later(() => {
          item.classList.add('gone');
          sounds.count(q.total - i);
        }, 1500 + LEAVE_DELAY * i);
      });
      later(() => { busy = false; }, 1500 + LEAVE_DELAY * leaving.length);
    },
    settle: () => all('.leaving').forEach(item => item.classList.add('gone')),
    choice: (q, n) => String(n),
    right: q => ['left', q.total, q.gone],
    celebrate: finishSum,
    explain: q => (q.kind === 'hop' ? explainHop(q) : countPictures(q.kind === 'missing' ? '.leaving' : undefined)),
  },
  pattern: {
    levels: PATTERNS.length, layout: 'pictures', make: makePattern,
    prompt: (t, q) => (q.inside ? t.askGap : t.askPattern),
    draw: (q, picture) => drawRow(q, picture, kind => q.kinds[kind], sounds.pattern),
    choice: (q, kind) => q.kinds[kind],
    right: () => ['yesPattern'],
    celebrate: q => fillGap(q.kinds[q.answer]),
    explain: q => explainRow(q),
  },
  shapes: {
    levels: SHAPE_LEVELS.length, layout: 'shapes', make: makeShape,
    prompt: (t, q) => (q.kind === 'corners' ? t.askCorners : q.kind === 'thing' ? t.askThing(q.answer) : t.askShape(q.answer)),
    // At first, or without a voice, an outline shows what to look for.
    draw(q, picture) {
      if (q.kind === 'corners') return drawCorners(q, picture);
      const model = shapeSvg(q.answer);
      model.classList.add('model');
      model.hidden = level >= 2 && canSpeak();
      picture.append(model);
    },
    choice: (q, name, i) => (q.kind === 'corners' ? String(name) : q.things ? thingSvg(name, q.things[i]) : shapeSvg(name, q.looks[i])),
    label: (t, name, q, i) => (q.kind === 'corners' ? String(name) : q.things ? t.thing[q.things[i]] : t.shape[name]),
    right: q => (q.kind === 'corners' ? ['hasCorners', q.shape, q.answer] : q.things ? ['isThing', q.things[q.choices.indexOf(q.answer)], q.answer] : ['yesShape', q.answer]),
    explain(q, button, name) {
      if (q.kind === 'corners') return countPictures();
      document.querySelector('.model').hidden = false;
      if (q.things) setFeedback('isThing', q.things[q.choices.indexOf(name)], name); else setFeedback('thatShape', name);
    },
  },
};

// Makes a few questions and keeps the one least like the last few. A little chance stops it becoming a cycle.
const REMEMBER = 6;
function makeQuestion(name, at, picture, before = []) {
  let best;
  for (let i = 0; i < 24; i++) {
    const q = GAMES[name].make(at);
    q.marks = [`key:${q.key}`, ...(q.marks || [`answer:${q.answer}`])];
    q.alike = Math.random() * 0.8 + before.reduce((sum, marks, k) =>
      sum + marks.filter(mark => q.marks.includes(mark)).length / (before.length - k), 0);
    if (q.marks[0] === before.at(-1)?.[0]) q.alike += 100;
    if (!best || q.alike < best.alike) best = q;
  }
  best.picture = picture;
  return best;
}
const remember = (before, q) => [...before, q.marks].slice(-REMEMBER);

// Three right in a row makes it harder. Two misses in a row makes it easier.
function nextLevel(at, run, top) {
  if (run >= 3) return Math.min(top, at + 1);
  if (run <= -2) return Math.max(0, at - 1);
  return at;
}

// How the child is doing in each game. Kept between rounds, so mixed rounds also move the level.
const progress = {};
function progressIn(name) {
  progress[name] ??= {
    level: savedNumber('level:' + name, topLevel(name)),
    streak: Math.min(2, Math.max(-1, Number(store.get('streak:' + name)) || 0)),
  };
  return progress[name];
}
function saveProgress() {
  progress[game] = { level, streak };
  // A child held back by a smaller range keeps the level they had reached, for when it is opened up again.
  if (level === topLevel(game) && savedNumber('level:' + game, 99) > level) return;
  store.set('level:' + game, level);
  store.set('streak:' + game, streak);
}

// Every game once, starting with one the child is good at. The two they find hardest come early,
// then again at the end.
// How far through its levels a game is, from 0 to 1.
const mastery = name => progressIn(name).level / topLevel(name);
function makeMix() {
  const names = shuffle(Object.keys(GAMES)).sort((a, b) => mastery(a) - mastery(b));
  const hardest = names.slice(0, 2);
  const best = names.at(-1);
  const early = shuffle([...hardest, names[2]]);
  const later = shuffle(names.slice(3, -1));
  return [best, ...early, ...later, ...shuffle(hardest)];
}

const starsFor = right => (right >= 9 ? 3 : right >= 6 ? 2 : 1);

/* ---------- Drawing the screen ---------- */

const promptText = () => GAMES[game].prompt(TEXT[lang], question);

function feedbackText() {
  if (!feedback) return '';
  const text = TEXT[lang][feedback.key];
  return typeof text === 'function' ? text(...feedback.values) : text;
}
function setFeedback(key, ...values) {
  feedback = key && { key, values };
  drawText();
}

// Everything that depends on the language or sound setting. Safe to call at any time.
function drawText() {
  const t = TEXT[lang];
  document.documentElement.lang = lang;
  document.title = t.title;
  all('[data-text]').forEach(node => { node.textContent = t[node.dataset.text]; });
  all('[data-lang]').forEach(node => node.setAttribute('aria-pressed', node.dataset.lang === lang));
  $('home').setAttribute('aria-label', screen === 'home' ? t.site : t.home);
  // Only the games are saved on the device, so there is no home page to go to without internet.
  $('home').hidden = screen === 'home' && !navigator.onLine;
  $('speak').setAttribute('aria-label', t.speak);
  $('speak').hidden = !mightSpeak();
  $('sound').setAttribute('aria-label', t.sound);
  $('sound').setAttribute('aria-pressed', soundOn);
  $('sound').firstElementChild.textContent = soundOn ? '🔔' : '🔕';
  $('range').hidden = screen !== 'home';
  $('range').textContent = `1–${most}`;
  $('range').setAttribute('aria-label', `1–${most}, ${t.upTo(most)}`);
  if ($('range-note').textContent) $('range-note').textContent = t.upTo(most);
  all('.game').forEach(node => {
    const n = savedNumber('stars:' + node.dataset.game, 3);
    const best = node.querySelector('.best');
    best.textContent = '⭐'.repeat(n);
    if (n) { best.setAttribute('role', 'img'); best.setAttribute('aria-label', t.stars(n)); }
  });
  if (screen === 'play') {
    $('prompt').textContent = promptText();
    $('progress').setAttribute('aria-label', t.progress(index + 1, ROUND));
    $('feedback').textContent = feedbackText();
    const label = GAMES[game].label;
    if (label) all('.answer').forEach((b, i) => b.setAttribute('aria-label', label(t, question.choices[i], question, i)));
    // Without a voice, a child who can't read needs to see the shape.
    all('.frog').forEach(node => node.setAttribute('aria-label', t.frog));
    const model = document.querySelector('.model');
    if (model && !canSpeak()) model.hidden = false;
  }
  if (screen === 'end') {
    $('stars').setAttribute('aria-label', t.stars(earned));
    $('tip').textContent = t.tip[tipGame];
  }
}

function show(name) {
  screen = name;
  $('range-note').textContent = '';
  for (const s of ['home', 'play', 'end']) $('screen-' + s).hidden = s !== name;
  document.body.dataset.screen = name;
  tendNight();
  drawText();
  window.scrollTo(0, 0);
}

function drawQuestion() {
  game = plan[index];
  document.body.dataset.game = game;
  ({ level, streak } = progressIn(game));
  const rules = GAMES[game];
  const q = question = makeQuestion(game, level, pictures[index], recent[game]);
  recent[game] = remember(recent[game] || [], q);
  missed = false;
  counted = 0;
  busy = false;
  feedback = null;

  $('progress').replaceChildren(...Array.from({ length: ROUND }, (_, i) =>
    el('i', i < index ? 'done' : i === index ? 'now' : '')));

  $('picture').className = game;
  $('screen-play').classList.toggle('many', level >= BIG);
  $('picture').replaceChildren();
  rules.draw(q, $('picture'));

  $('answers').className = q.layout || rules.layout;
  $('answers').replaceChildren(...q.choices.map((value, i) => {
    const button = el('button', 'answer');
    button.append(rules.choice(q, value, i));
    button.addEventListener('click', () => answer(button, value));
    return button;
  }));

  show('play');
  $('prompt').focus({ preventScroll: true });
  say(promptText());
}

function hop(node) {
  node.classList.remove('hop');
  void node.offsetWidth; // restarts the animation
  node.classList.add('hop');
}

/* ---------- Playing ---------- */

function start(name) {
  stopTimers();
  mode = name;
  plan = name === 'mix' ? makeMix() : Array(ROUND).fill(name);
  tipGame = null;
  pictures = shuffle(PICTURES);
  index = 0;
  firstTry = 0;
  // The very first words can't wait for the notes to finish, so they come without them.
  if (voiceLag !== null || !mightSpeak()) sounds.start();
  drawQuestion();
}

function mark(item, n) {
  item.dataset.n = n;
  sounds.count(n);
}

// The child touches each picture to count it.
function touchCount(item) {
  if (busy || item.dataset.n) return;
  mark(item, ++counted);
  if (counted < question.answer) return say(String(counted));
  setFeedback(totalWords(), counted);
  say(`${counted}. ${feedbackText()}`);
}

// Numbers each group of pictures one by one, then calls done with the totals.
function showCount(groups, done) {
  busy = true;
  groups.flat().forEach(item => delete item.dataset.n);
  let at = SHOW_DELAY;
  for (const group of groups) {
    // A full ten is shown in one go, then the rest one by one: 10, 11, 12.
    const ten = group.length > 10 ? 10 : 0;
    if (ten) {
      later(() => group.slice(0, ten).forEach((item, i) => { item.dataset.n = i + 1; }), at);
      at += SHOW_DELAY * 1.5;
    }
    group.forEach((item, i) => {
      if (i < ten) return;
      later(() => { item.dataset.n = i + 1; }, at);
      at += SHOW_DELAY;
    });
  }
  later(() => {
    busy = false;
    done(groups.map(group => group.length));
  }, at);
}

// The answer to a tap is only a right or wrong sound, so nobody has to wait for a voice.
function answer(button, value) {
  const rules = GAMES[game];
  stopTimers();
  hush();
  rules.settle?.();
  if (value !== question.answer) {
    missed = true;
    tipGame ??= game; // the tip at the end is about something that was tricky
    button.classList.add('wrong');
    button.disabled = true;
    sounds.wrong();
    rules.explain(question, button, value);
    return;
  }
  busy = true;
  if (!missed) firstTry++;
  streak = missed ? Math.min(streak, 0) - 1 : Math.max(streak, 0) + 1;
  const adjusted = nextLevel(level, streak, topLevel(game));
  if (adjusted !== level) {
    level = adjusted;
    streak = 0;
  }
  saveProgress();
  button.classList.add('right');
  all('.answer').forEach(b => { b.disabled = true; });
  rules.celebrate?.(question);
  setFeedback(...rules.right(question));
  sounds.right();
  later(next, NEXT_DELAY);
}

function next() {
  index++;
  if (index < ROUND) return drawQuestion();
  earned = starsFor(firstTry);
  if (earned > savedNumber('stars:' + mode, 3)) store.set('stars:' + mode, earned);
  tipGame ??= pick(plan);
  $('stars').replaceChildren(...[1, 2, 3].map(i => el('span', i <= earned ? '' : 'off', '⭐')));
  show('end');
  $('end-title').focus({ preventScroll: true });
  sounds.stars(earned);
  later(() => say(TEXT[lang].done), 1200);
}

function goHome() {
  stopTimers();
  hush();
  show('home');
  document.querySelector('h1').focus({ preventScroll: true });
}

/* ---------- Buttons ---------- */

all('.game').forEach(node => node.addEventListener('click', () => start(node.dataset.game)));
all('[data-lang]').forEach(node => node.addEventListener('click', () => {
  lang = node.dataset.lang;
  store.set('lang', lang);
  hush();
  drawText();
}));
// From a game, back to the menu. From the menu, back to the Cahaya Kecil page.
$('home').addEventListener('click', () => {
  if (screen === 'home') location.href = '../'; else goHome();
});
window.addEventListener('online', drawText);
window.addEventListener('offline', drawText);
$('end-home').addEventListener('click', goHome);
$('again').addEventListener('click', () => start(mode));
$('mix').addEventListener('click', () => start('mix'));
$('speak').addEventListener('click', () => say(promptText()));
$('sound').addEventListener('click', () => {
  soundOn = !soundOn;
  store.set('sound', soundOn ? 'on' : 'off');
  hush();
  drawText();
  // Turning sound off and on starts everything fresh, and lets grown-ups check it straight away.
  dropAudio();
  badVoices.clear();
  sounds.start();
  say(TEXT[lang].title);
});
let noteTimer = 0;
$('range').addEventListener('click', () => {
  const sizes = Object.keys(RANGES).map(Number);
  most = sizes[(sizes.indexOf(most) + 1) % sizes.length];
  store.set('most', most);
  for (const name of Object.keys(progress)) delete progress[name]; // read again within the new range
  $('range-note').textContent = TEXT[lang].upTo(most);
  drawText();
  clearTimeout(noteTimer);
  noteTimer = setTimeout(() => { $('range-note').textContent = ''; }, 2500);
});
// Some browsers load their voices a moment after the page.
synth?.addEventListener?.('voiceschanged', drawText);

all('[data-shape]').forEach(node => node.replaceWith(shapeSvg(node.dataset.shape, { colour: node.dataset.colour })));
drawText();

// Coming from the home page, some browsers let the crickets carry on without another tap.
if (soundOn && AudioContextClass && navigator.userActivation?.hasBeenActive) {
  wakeAudio().catch(() => { });
  tendNight();
}

// Lets the game open without internet after the first visit.
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  navigator.serviceWorker.register('sw.js').catch(() => { /* the game still works online */ });
}
