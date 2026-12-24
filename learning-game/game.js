'use strict';

/* ---------- Words ---------- */

const TEXT = {
  en: {
    title: 'Count and Play', mix: 'A mix of all the games',
    count: 'Count', find: 'Find', order: 'Order', more: 'More', add: 'Add', take: 'Take away', pattern: 'Patterns', shapes: 'Shapes',
    askCount: 'How many?', askFind: n => `Find ${n}`, askAdd: 'How many altogether?',
    askTake: (n, gone) => `${n} take away ${gone}.\nHow many are left?`,
    askMore: 'Which has more?', askLess: 'Which has fewer?', askPattern: 'What comes next?',
    askOrder: 'Which number is missing?', askGap: 'What is missing?', askShape: s => `Find the ${TEXT.en.shape[s]}`,
    yes: n => `Yes, ${n}!`, sum: (a, b) => `${a} and ${b} make ${a + b}!`,
    left: (n, gone) => `${n} take away ${gone} leaves ${n - gone}!`,
    isMore: (a, b) => `${a} is more than ${b}`, isLess: (a, b) => `${a} is fewer than ${b}`,
    yesPattern: 'Yes, it fits!', yesShape: s => `Yes, ${TEXT.en.shape[s]}!`,
    letsCount: "Let's count!", total: n => `That makes ${n}`, remain: n => `${n} left`,
    look: 'Look and listen!', thatShape: s => `That's ${s === 'oval' ? 'an' : 'a'} ${TEXT.en.shape[s]}`,
    shape: {
      circle: 'circle', triangle: 'triangle', square: 'square', rectangle: 'rectangle', star: 'star',
      heart: 'heart', oval: 'oval', pentagon: 'pentagon', hexagon: 'hexagon',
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
    title: 'Jom Kira', mix: 'Campuran semua permainan',
    count: 'Kira', find: 'Cari', order: 'Turutan', more: 'Banding', add: 'Tambah', take: 'Tolak', pattern: 'Pola', shapes: 'Bentuk',
    askCount: 'Ada berapa?', askFind: n => `Cari ${n}`, askAdd: 'Berapa semuanya?',
    askTake: (n, gone) => `${n} tolak ${gone}.\nTinggal berapa?`,
    askMore: 'Mana lebih banyak?', askLess: 'Mana lebih sedikit?', askPattern: 'Apa seterusnya?',
    askOrder: 'Nombor mana yang hilang?', askGap: 'Apa yang hilang?', askShape: s => `Cari ${TEXT.ms.shape[s]}`,
    yes: n => `Ya, ${n}!`, sum: (a, b) => `${a} tambah ${b} jadi ${a + b}!`,
    left: (n, gone) => `${n} tolak ${gone} tinggal ${n - gone}!`,
    isMore: (a, b) => `${a} lebih banyak daripada ${b}`, isLess: (a, b) => `${a} lebih sedikit daripada ${b}`,
    yesPattern: 'Ya, betul!', yesShape: s => `Ya, ${TEXT.ms.shape[s]}!`,
    letsCount: 'Jom kira!', total: n => `Ada ${n}`, remain: n => `Tinggal ${n}`,
    look: 'Tengok dan dengar!', thatShape: s => `Itu ${TEXT.ms.shape[s]}`,
    shape: {
      circle: 'bulatan', triangle: 'segi tiga', square: 'segi empat sama', rectangle: 'segi empat tepat', star: 'bintang',
      heart: 'hati', oval: 'bujur', pentagon: 'pentagon', hexagon: 'heksagon',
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

const PICTURES = ['🍎', '🍌', '🍍', '🍓', '🐥', '🐱', '🐟', '🐢', '🦋', '🚗', '🎈', '🌼'];
// Easy to tell apart, in colour and in outline.
const PATTERN_PICTURES = ['🍎', '🍌', '🐟', '🐸', '🍇', '🐷', '⚽'];
const ROUND = 10;
const MAX = 10;
const COUNT_DELAY = 1000; // long enough to finish saying each number
const PATTERN_DELAY = 480;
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
let lastKeys = {};
let timers = [];

const later = (fn, ms) => timers.push(setTimeout(fn, ms));
function stopTimers() {
  timers.forEach(clearTimeout);
  timers = [];
  busy = false;
}

/* ---------- Sounds, made in the browser so there are no files to load ---------- */

const AudioContextClass = window.AudioContext || window.webkitAudioContext;
let audio = null;
let audioMade = 0;
let lastClock = null;

function wakeAudio() {
  // Tells iPhones this is a game to listen to, so silent mode doesn't mute it.
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch { /* older phones */ }
  if (!audio) {
    const fresh = audio = new AudioContextClass();
    audioMade = performance.now();
    lastClock = null;
    // Speaking, calls and alarms can pause the notes, so ask for them back straight away.
    fresh.onstatechange = () => {
      if (fresh === audio && fresh.state !== 'running' && soundOn && !document.hidden) fresh.resume().catch(() => { });
    };
  }
  return audio.state === 'running' ? Promise.resolve() : audio.resume();
}

function dropAudio() {
  const old = audio;
  audio = null;
  old?.close().catch(() => { });
}

// Phones sometimes leave sound paused or frozen for good, and asking it to resume does nothing.
function audioIsStuck() {
  const now = performance.now();
  if (now - audioMade < 1000) return false; // still starting up
  if (audio.state !== 'running') return true;
  const frozen = lastClock && now - lastClock.at > 500 && audio.currentTime === lastClock.time;
  lastClock = { at: now, time: audio.currentTime };
  return Boolean(frozen);
}

// Browsers only allow new sound to start during a tap, so every tap checks it and replaces it if needed.
document.addEventListener('click', () => {
  if (!soundOn || !AudioContextClass) return;
  if (audio && audioIsStuck()) dropAudio();
  wakeAudio().catch(() => { });
}, true);

document.addEventListener('visibilitychange', () => {
  if (!document.hidden) return;
  dropAudio();
  hush();
});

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

// Bright wooden-bar notes. Each note is [pitch in Hz, start in seconds].
// Phone speakers can barely play low notes, so everything stays above 500 Hz.
function play(notes, volume = 0.45) {
  if (!soundOn || !AudioContextClass) return;
  const asked = Date.now();
  wakeAudio().then(() => {
    // Phones keep sound locked until a tap. Don't play notes that are long out of date.
    if (soundOn && audio && Date.now() - asked < 1500) schedule(notes, volume);
  }).catch(() => { /* no sound on this device */ });
}

function schedule(notes, volume) {
  for (const [pitch, start] of notes) {
    for (const [multiple, loudness, length] of [[1, 1, 0.8], [2, 0.3, 0.4], [4, 0.2, 0.12]]) {
      const at = audio.currentTime + 0.02 + start;
      const osc = audio.createOscillator();
      const gain = audio.createGain();
      osc.frequency.value = pitch * multiple;
      gain.gain.setValueAtTime(0.0001, at);
      gain.gain.exponentialRampToValueAtTime(volume * loudness, at + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
      osc.connect(gain).connect(audio.destination);
      osc.start(at);
      osc.stop(at + length + 0.02);
    }
  }
}

// One step up the scale for each number, so bigger numbers sound higher.
const SCALE = [523, 587, 659, 784, 880, 1047, 1175, 1319, 1568, 1760];
const sounds = {
  count: n => play([[SCALE[n - 1], 0]]),
  start: () => play([[784, 0], [1047, 0.12]]),
  right: () => play([[1047, 0], [1319, 0.1], [1568, 0.2]]),
  wrong: () => play([[659, 0], [587, 0.16]], 0.3),
  stars: n => play([[1047, 0], [1319, 0.3], [1568, 0.6]].slice(0, n).concat([[2093, n * 0.3]])),
  // Each picture in a pattern has its own note, so the pattern can be heard.
  pattern: i => play([[[587, 880, 1319][i], 0]]),
};

/* ---------- Voice ---------- */

const synth = window.speechSynthesis;
// Apple devices list joke and robot voices next to the real ones.
const ODD_VOICES = /albert|bad news|bahh|bells|boing|bubbles|cellos|good news|jester|organ|superstar|trinoids|whisper|wobble|zarvox|fred|junior|ralph|kathy|eddy|flo\b|grandma|grandpa|reed|rocko|sandy|shelley/i;
const CLEAR_VOICES = /natural|google|enhanced|premium|samantha|karen|moira|daniel|amira/i;

const badVoices = new Set(); // voices that failed while playing

function voiceScore(voice) {
  let score = voice.default ? 1 : 0;
  if (CLEAR_VOICES.test(voice.name)) score += 2;
  if (ODD_VOICES.test(voice.name)) score -= 5;
  // Internet voices can cut out part-way through a game, so prefer ones on the device.
  if (voice.localService === false) score -= navigator.onLine ? 4 : 10;
  if (badVoices.has(voice.name)) score -= 20;
  return score;
}
function findVoice() {
  const voices = synth?.getVoices().filter(v => v.lang.toLowerCase().split(/[-_]/)[0] === lang) || [];
  return voices.sort((a, b) => voiceScore(b) - voiceScore(a))[0];
}
// A voice we know is there. Questions that can't be understood without hearing them need this.
const canSpeak = () => soundOn && Boolean(findVoice());
// Some Android browsers never list their voices but can still speak, so it's worth trying.
const mightSpeak = () => canSpeak() || (soundOn && Boolean(synth) && !synth.getVoices().length);

let speech = null; // kept here because some browsers stop talking if it is thrown away
let speechTimer = 0;
let speechCheck = 0;
let reportsStart = false; // whether this browser tells us when it starts talking

function say(text) {
  hushTimers();
  if (!mightSpeak()) return;
  if (synth.speaking || synth.pending) return restartSpeech(text, true);
  speak(text, true);
}

// Many browsers drop words that are spoken at the same moment as others are stopped, so wait a little.
function restartSpeech(text, canRetry) {
  hushTimers();
  synth.cancel();
  speechTimer = setTimeout(() => speak(text, canRetry), 120);
}

function speak(text, canRetry) {
  const voice = findVoice();
  const words = speech = new SpeechSynthesisUtterance(text);
  if (voice) words.voice = voice;
  words.lang = voice ? voice.lang : { en: 'en-US', ms: 'ms-MY' }[lang];
  words.rate = 0.9;
  words.volume = 1;
  let started = false;
  words.onstart = () => { started = reportsStart = true; };
  words.onerror = event => {
    if (words !== speech || ['interrupted', 'canceled', 'not-allowed'].includes(event.error)) return;
    if (voice) badVoices.add(voice.name);
    if (canRetry) restartSpeech(text, false);
  };
  synth.resume();
  synth.speak(words);
  // If the voice has jammed, clear it and try once more.
  if (canRetry) {
    speechCheck = setTimeout(() => {
      if (words === speech && reportsStart && !started) restartSpeech(text, false);
    }, 1500);
  }
}

function hushTimers() {
  clearTimeout(speechTimer);
  clearTimeout(speechCheck);
}
function hush() {
  hushTimers();
  speech = null;
  synth?.cancel();
}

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
function numberChoices(answer) {
  const near = [];
  for (let n = Math.max(1, answer - 3); n <= Math.min(MAX, answer + 3); n++) if (n !== answer) near.push(n);
  return shuffle([answer, ...shuffle(near).slice(0, 2)]);
}

// Smallest and biggest answer at each level.
const NUMBER_LEVELS = [[1, 3], [2, 5], [3, 7], [5, 10]];
const LEVELS = NUMBER_LEVELS.length;

function makeNumber(at) {
  const answer = random(...NUMBER_LEVELS[at]);
  return { key: answer, parts: [answer], answer, choices: numberChoices(answer) };
}

function makeSum(at) {
  const [min, max] = NUMBER_LEVELS[at];
  const sums = [];
  for (let a = 1; a <= 5; a++) for (let b = 1; b <= 5; b++) if (a + b >= min && a + b <= max) sums.push([a, b]);
  const parts = pick(sums);
  const answer = parts[0] + parts[1];
  return { key: parts.join('+'), parts, answer, choices: numberChoices(answer) };
}

// How many to start with, and how many leave. Something is always left to count.
const TAKE_LEVELS = [
  { start: [2, 5], gone: [1, 1] },
  { start: [3, 5], gone: [1, 2] },
  { start: [4, 7], gone: [1, 3] },
  { start: [6, 10], gone: [2, 5] },
];
function makeTake(at) {
  const { start: from, gone: leave } = TAKE_LEVELS[at];
  const total = random(...from);
  const gone = random(leave[0], Math.min(leave[1], total - 1));
  return { key: `${total}-${gone}`, total, gone, answer: total - gone, choices: numberChoices(total - gone) };
}

// First the next number, then a gap in the middle, then a gap anywhere and counting backwards.
const ORDER_LEVELS = [
  { max: 5, length: 4 },
  { max: 10, length: 4 },
  { max: 10, length: 5, inside: true },
  { max: 10, length: 5, inside: true, first: true, backwards: true },
];
function makeOrder(at) {
  const { max, length, inside, first, backwards } = ORDER_LEVELS[at];
  const from = random(1, max - length + 1);
  const cells = Array.from({ length }, (_, i) => from + i);
  if (backwards && Math.random() < 0.4) cells.reverse();
  const gap = inside ? random(first ? 0 : 1, length - 1) : length - 1;
  return { key: `${cells}/${gap}`, cells, gap, from, answer: cells[gap], choices: numberChoices(cells[gap]) };
}

// Groups get closer in size, which makes them harder to tell apart by eye.
const COMPARE_LEVELS = [
  { min: 1, max: 6, gap: [3, 5] },
  { min: 1, max: 8, gap: [2, 3] },
  { min: 2, max: 9, gap: [1, 2] },
  { min: 4, max: 10, gap: [1, 1] },
];
function makeCompare(at) {
  const { min, max, gap } = COMPARE_LEVELS[at];
  const size = random(...gap);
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
  return {
    key: unit.join('') + length + gap + Math.random(),
    cells, gap, inside: gap < length - 1,
    answer: cells[gap], choices: shuffle([0, 1, 2]), kinds: shuffle(PATTERN_PICTURES).slice(0, 3),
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

function makeShape(at) {
  const answer = pick(SHAPE_LEVELS[at]);
  const others = shuffle(SHAPE_LEVELS[at].filter(s => s !== answer && s !== UNFAIR[answer]));
  const choices = shuffle([answer, ...others.slice(0, 2)]);
  const colours = shuffle(SHAPE_COLOURS);
  // Later levels turn and resize shapes: a tilted triangle is still a triangle.
  const looks = choices.map((_, i) => ({
    colour: colours[i],
    turn: at >= 1 ? random(-35, 35) : 0,
    size: at >= 1 ? random(62, 88) / 100 : 0.9,
  }));
  return { key: answer, answer, choices, looks };
}

/* ---------- Drawing pieces ---------- */

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function items(picture, n, perRow = 5, tag = 'span') {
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

function drawGroups(q, picture, perRow) {
  q.parts.forEach((n, i) => {
    if (i) picture.append(el('span', 'plus', '+'));
    const panel = el('div', 'panel');
    panel.append(items(q.picture, n, perRow, 'button'));
    picture.append(panel);
  });
  picture.querySelectorAll('.item').forEach(item => item.addEventListener('click', () => touchCount(item)));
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

// Goes along the row one by one, with a quiet beat where something is missing.
function explainRow(q, delay, touch) {
  setFeedback('look');
  say(feedbackText());
  busy = true;
  const wait = 1500;
  all('.cell').forEach((cell, i) => later(() => {
    hop(cell);
    if (i !== q.gap) touch(q.cells[i]);
  }, wait + delay * i));
  later(() => {
    busy = false;
    setFeedback(null);
    say(promptText());
  }, wait + delay * (q.cells.length + 0.5));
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
   right:   what to say after the right answer
   explain: shows the child why an answer was wrong
   pause:   how long to celebrate before the next question */

const totalWords = () => (game === 'take' ? 'remain' : 'total');
const countPictures = () => {
  setFeedback('letsCount');
  say(feedbackText());
  countAloud([[...$('picture').querySelectorAll('.item:not(.leaving)')]], ([n]) => {
    counted = n;
    setFeedback(totalWords(), n);
    say(feedbackText());
  });
};

const GAMES = {
  count: {
    layout: 'numbers', pause: 1700, make: makeNumber,
    prompt: t => t.askCount,
    draw: (q, picture) => drawGroups(q, picture, 5),
    choice: (q, n) => String(n),
    right: q => ['yes', q.answer],
    explain: countPictures,
  },
  find: {
    layout: 'groups', pause: 1700, make: makeNumber,
    prompt: (t, q) => t.askFind(q.answer),
    draw: (q, picture) => picture.append(el('div', 'big-number', q.answer)),
    choice: (q, n) => items(q.picture, n),
    right: q => ['yes', q.answer],
    explain(q, button) {
      setFeedback('letsCount');
      say(feedbackText());
      countAloud([[...button.querySelectorAll('.item')]], ([n]) => {
        setFeedback('total', n);
        say(`${feedbackText()}. ${promptText()}`);
      });
    },
  },
  order: {
    layout: 'numbers', pause: 1900, make: makeOrder,
    prompt: t => t.askOrder,
    draw(q, picture) {
      drawRow(q, picture, String, touchNumber);
      // Each number is one step taller than the one before it.
      picture.querySelectorAll('.cell').forEach((cell, i) => cell.style.setProperty('--step', q.cells[i] - q.from));
    },
    choice: (q, n) => String(n),
    right: q => ['yes', q.answer],
    celebrate: q => fillGap(q.answer),
    explain: q => explainRow(q, COUNT_DELAY, touchNumber),
  },
  more: {
    layout: 'pair', pause: 2600, make: makeCompare,
    prompt: (t, q) => (q.less ? t.askLess : t.askMore),
    draw() {},
    choice: (q, n) => items(q.picture, n, 2),
    right: q => [q.less ? 'isLess' : 'isMore', q.answer, q.choices.find(n => n !== q.answer)],
    explain(q, button) {
      setFeedback('letsCount');
      say(feedbackText());
      const groups = [button, ...all('.answer').filter(b => b !== button)];
      countAloud(groups.map(b => [...b.querySelectorAll('.item')]), () => {
        setFeedback(...this.right(q));
        say(feedbackText());
      });
    },
  },
  add: {
    layout: 'numbers', pause: 2600, make: makeSum,
    prompt: t => t.askAdd,
    draw: (q, picture) => drawGroups(q, picture, 2),
    choice: (q, n) => String(n),
    right: q => ['sum', ...q.parts],
    explain: countPictures,
  },
  take: {
    layout: 'numbers', pause: 2800, make: makeTake,
    prompt: (t, q) => t.askTake(q.total, q.gone),
    // Everything is shown first, then some pictures leave one by one as the notes step down.
    draw(q, picture) {
      const panel = el('div', 'panel');
      panel.append(items(q.picture, q.total, 5, 'button'));
      picture.append(panel);
      const list = [...panel.querySelectorAll('.item')];
      list.slice(0, q.answer).forEach(item => item.addEventListener('click', () => touchCount(item)));
      const leaving = list.slice(q.answer).reverse();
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
    explain: countPictures,
  },
  pattern: {
    layout: 'pictures', pause: 1900, make: makePattern,
    prompt: (t, q) => (q.inside ? t.askGap : t.askPattern),
    draw: (q, picture) => drawRow(q, picture, kind => q.kinds[kind], sounds.pattern),
    choice: (q, kind) => q.kinds[kind],
    right: () => ['yesPattern'],
    celebrate: q => fillGap(q.kinds[q.answer]),
    // Plays the pattern as notes, so it can be heard.
    explain: q => explainRow(q, PATTERN_DELAY, sounds.pattern),
  },
  shapes: {
    layout: 'shapes', pause: 1700, make: makeShape,
    prompt: (t, q) => t.askShape(q.answer),
    // At first, or without a voice, an outline shows what to look for.
    draw(q, picture) {
      const model = shapeSvg(q.answer);
      model.classList.add('model');
      model.hidden = level >= 2 && canSpeak();
      picture.append(model);
    },
    choice: (q, name, i) => shapeSvg(name, q.looks[i]),
    label: (t, name) => t.shape[name],
    right: q => ['yesShape', q.answer],
    explain(q, button, name) {
      document.querySelector('.model').hidden = false;
      setFeedback('thatShape', name);
      say(`${feedbackText()}. ${promptText()}`);
    },
  },
};

function makeQuestion(name, at, picture, lastKey) {
  let q;
  do q = GAMES[name].make(at); while (q.key === lastKey);
  q.picture = picture;
  return q;
}

// Three right in a row makes it harder. Two misses in a row makes it easier.
function nextLevel(at, run) {
  if (run >= 3) return Math.min(LEVELS - 1, at + 1);
  if (run <= -2) return Math.max(0, at - 1);
  return at;
}

// How the child is doing in each game. Kept between rounds, so mixed rounds also move the level.
const progress = {};
function progressIn(name) {
  progress[name] ??= {
    level: savedNumber('level:' + name, LEVELS - 1),
    streak: Math.min(2, Math.max(-1, Number(store.get('streak:' + name)) || 0)),
  };
  return progress[name];
}
function saveProgress() {
  progress[game] = { level, streak };
  store.set('level:' + game, level);
  store.set('streak:' + game, streak);
}

// Every game once, starting with one the child is good at. The two they find hardest come early,
// then again at the end.
function makeMix() {
  const names = shuffle(Object.keys(GAMES)).sort((a, b) => progressIn(a).level - progressIn(b).level);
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
    if (label) all('.answer').forEach((b, i) => b.setAttribute('aria-label', label(t, question.choices[i])));
    // Without a voice, a child who can't read needs to see the shape.
    if (game === 'shapes' && !canSpeak()) document.querySelector('.model').hidden = false;
  }
  if (screen === 'end') {
    $('stars').setAttribute('aria-label', t.stars(earned));
    $('tip').textContent = t.tip[tipGame];
  }
}

function show(name) {
  screen = name;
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
  const q = question = makeQuestion(game, level, pictures[index], lastKeys[game]);
  lastKeys[game] = q.key;
  missed = false;
  counted = 0;
  busy = false;
  feedback = null;

  $('progress').replaceChildren(...Array.from({ length: ROUND }, (_, i) =>
    el('i', i < index ? 'done' : i === index ? 'now' : '')));

  $('picture').className = game;
  $('picture').replaceChildren();
  rules.draw(q, $('picture'));

  $('answers').className = rules.layout;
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
  sounds.start();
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

// Counts each group of pictures one by one, then calls done with the totals.
function countAloud(groups, done) {
  busy = true;
  groups.flat().forEach(item => delete item.dataset.n);
  let at = COUNT_DELAY * 1.4;
  for (const group of groups) {
    group.forEach((item, i) => {
      later(() => {
        mark(item, i + 1);
        say(String(i + 1));
      }, at);
      at += COUNT_DELAY;
    });
    at += COUNT_DELAY / 2;
  }
  later(() => {
    busy = false;
    done(groups.map(group => group.length));
  }, at);
}

function answer(button, value) {
  const rules = GAMES[game];
  stopTimers();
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
  const adjusted = nextLevel(level, streak);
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
  say(feedbackText());
  later(next, rules.pause);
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
