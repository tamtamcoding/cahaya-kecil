'use strict';

const TEXT = {
  en: {
    title: 'Count and Play', count: 'Count', find: 'Find', add: 'Add',
    askCount: 'How many?', askFind: n => `Find ${n}`, askAdd: 'How many altogether?',
    right: n => `Yes, ${n}!`, wrong: "Let's count!", total: n => `That makes ${n}`, sound: 'Sound',
    done: 'You did it!', again: 'Play again', home: 'Home', speak: 'Listen',
    progress: (n, of) => `Question ${n} of ${of}`, stars: n => `${n} of 3 stars`,
  },
  ms: {
    title: 'Jom Kira', count: 'Kira', find: 'Cari', add: 'Tambah',
    askCount: 'Ada berapa?', askFind: n => `Cari ${n}`, askAdd: 'Berapa semuanya?',
    right: n => `Ya, ${n}!`, wrong: 'Jom kira!', total: n => `Ada ${n}`, sound: 'Bunyi',
    done: 'Syabas!', again: 'Main lagi', home: 'Laman utama', speak: 'Dengar',
    progress: (n, of) => `Soalan ${n} daripada ${of}`, stars: n => `${n} daripada 3 bintang`,
  },
};
const PICTURES = ['🍎', '🍌', '🍍', '🍓', '🐥', '🐱', '🐟', '🐢', '🦋', '🚗', '🎈', '🌼'];
const ROUND = 10;
const MAX = 10;
const NEXT_DELAY = 1700;
const COUNT_DELAY = 850;
// Smallest and biggest answer at each level.
const LEVELS = [[1, 3], [2, 5], [3, 7], [5, 10]];

const $ = id => document.getElementById(id);
const all = selector => [...document.querySelectorAll(selector)];

/* ---------- Saved on this device ---------- */

const store = {
  get(key) { try { return localStorage.getItem('learning-game:' + key); } catch { return null; } },
  set(key, value) { try { localStorage.setItem('learning-game:' + key, value); } catch { /* private mode */ } },
};
const bestStars = game => Math.min(3, Math.max(0, Number(store.get('stars:' + game)) || 0));

/* ---------- Questions ---------- */

function shuffle(list) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

// The right answer plus two different numbers close to it.
function makeChoices(answer) {
  const near = [];
  for (let n = Math.max(1, answer - 3); n <= Math.min(MAX, answer + 3); n++) if (n !== answer) near.push(n);
  return shuffle([answer, ...shuffle(near).slice(0, 2)]);
}

// Every way to ask a question at this level. A sum has two parts, the other games have one.
function possibleParts(name, level) {
  const [min, max] = LEVELS[level];
  const out = [];
  if (name !== 'add') {
    for (let n = min; n <= max; n++) out.push([n]);
    return out;
  }
  for (let a = 1; a <= 5; a++) {
    for (let b = 1; b <= 5; b++) if (a + b >= min && a + b <= max) out.push([a, b]);
  }
  return out;
}

function makeQuestion(name, level, picture, lastAnswer) {
  const sum = parts => parts.reduce((a, b) => a + b);
  const options = possibleParts(name, level);
  const fresh = options.filter(parts => sum(parts) !== lastAnswer);
  const parts = shuffle(fresh)[0];
  const answer = sum(parts);
  return { parts, answer, choices: makeChoices(answer), picture };
}

// Three right in a row makes it harder. Two misses in a row makes it easier.
function nextLevel(level, streak) {
  if (streak >= 3) return Math.min(LEVELS.length - 1, level + 1);
  if (streak <= -2) return Math.max(0, level - 1);
  return level;
}

const starsFor = firstTry => (firstTry >= 9 ? 3 : firstTry >= 6 ? 2 : 1);

/* ---------- State ---------- */

let lang = store.get('lang') === 'ms' ? 'ms' : 'en';
let screen = 'home';
let game = null;
let question = null;
let pictures = [];
let level = 0;
let streak = 0; // above 0: right in a row, below 0: missed in a row
let counted = 0;
let counting = false;
let index = 0;
let firstTry = 0;
let missed = false;
let feedback = null; // which text to show, and its number
let soundOn = store.get('sound') !== 'off';
let earned = 0;
let timers = [];

const later = (fn, ms) => timers.push(setTimeout(fn, ms));
function stopTimers() {
  timers.forEach(clearTimeout);
  timers = [];
  counting = false;
}

/* ---------- Sounds, made in the browser so there are no files to load ---------- */

let audio = null;

// Soft wooden-bar notes. Each note is [pitch in Hz, start in seconds].
function play(notes, volume = 0.22) {
  const Audio = window.AudioContext || window.webkitAudioContext;
  if (!soundOn || !Audio) return;
  audio ??= new Audio();
  // Phones keep sound locked until a tap, and pause it when the page is hidden.
  if (audio.state !== 'running') audio.resume();
  for (const [pitch, start] of notes) {
    for (const [multiple, loudness, length] of [[1, 1, 0.45], [4, 0.18, 0.12]]) {
      const at = audio.currentTime + start;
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
const SCALE = [262, 294, 330, 392, 440, 523, 587, 659, 784, 880];
const sounds = {
  count: n => play([[SCALE[n - 1], 0]]),
  start: () => play([[392, 0], [523, 0.1]]),
  right: () => play([[523, 0], [659, 0.1], [784, 0.2]]),
  wrong: () => play([[330, 0], [294, 0.14]], 0.14),
  stars: n => play([[523, 0], [659, 0.3], [784, 0.6]].slice(0, n).concat([[1047, n * 0.3]])),
};

/* ---------- Voice ---------- */

const synth = window.speechSynthesis;
const findVoice = () => synth?.getVoices().find(v => v.lang.toLowerCase().split(/[-_]/)[0] === lang);

function say(text) {
  const voice = findVoice();
  if (!soundOn || !voice) return;
  synth.cancel();
  const speech = new SpeechSynthesisUtterance(text);
  speech.voice = voice;
  speech.lang = voice.lang;
  speech.rate = 0.85;
  synth.speak(speech);
}
function promptText() {
  const t = TEXT[lang];
  if (game === 'find') return t.askFind(question.answer);
  return game === 'add' ? t.askAdd : t.askCount;
}

/* ---------- Drawing ---------- */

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

function feedbackText() {
  if (!feedback) return '';
  const text = TEXT[lang][feedback.key];
  return typeof text === 'function' ? text(feedback.n) : text;
}

// Everything that depends on the language. Safe to call at any time.
function drawText() {
  const t = TEXT[lang];
  document.documentElement.lang = lang;
  document.title = t.title;
  all('[data-text]').forEach(node => { node.textContent = t[node.dataset.text]; });
  all('[data-lang]').forEach(node => node.setAttribute('aria-pressed', node.dataset.lang === lang));
  $('home').setAttribute('aria-label', t.home);
  $('speak').setAttribute('aria-label', t.speak);
  $('sound').setAttribute('aria-label', t.sound);
  $('sound').setAttribute('aria-pressed', soundOn);
  $('sound').firstElementChild.textContent = soundOn ? '🔔' : '🔕';
  $('speak').hidden = !soundOn || !findVoice();
  all('.game').forEach(node => {
    const n = bestStars(node.dataset.game);
    const best = node.querySelector('.best');
    best.textContent = '⭐'.repeat(n);
    if (n) { best.setAttribute('role', 'img'); best.setAttribute('aria-label', t.stars(n)); }
  });
  if (screen === 'play') {
    $('prompt').textContent = promptText();
    $('progress').setAttribute('aria-label', t.progress(index + 1, ROUND));
    $('feedback').textContent = feedbackText();
  }
  if (screen === 'end') $('stars').setAttribute('aria-label', t.stars(earned));
}

function show(name) {
  screen = name;
  for (const s of ['home', 'play', 'end']) $('screen-' + s).hidden = s !== name;
  $('home').hidden = name === 'home';
  drawText();
  window.scrollTo(0, 0);
}

function drawQuestion() {
  const q = question = makeQuestion(game, level, pictures[index], question?.answer);
  missed = false;
  counted = 0;
  feedback = null;

  $('progress').replaceChildren(...Array.from({ length: ROUND }, (_, i) => el('i', i < index ? 'done' : i === index ? 'now' : '')));

  const picture = $('picture');
  picture.className = game === 'add' ? 'sum' : '';
  picture.replaceChildren();
  if (game === 'find') {
    picture.append(el('div', 'big-number', q.answer));
  } else {
    q.parts.forEach((n, i) => {
      if (i) picture.append(el('span', 'plus', '+'));
      const panel = el('div', 'panel');
      panel.append(items(q.picture, n, game === 'add' ? 2 : 5, 'button'));
      picture.append(panel);
    });
  }

  all('#picture .item').forEach(item => item.addEventListener('click', () => touchCount(item)));

  $('answers').className = game === 'find' ? 'groups' : '';
  $('answers').replaceChildren(...q.choices.map(n => {
    const button = el('button', 'answer');
    button.append(game === 'find' ? items(q.picture, n) : String(n));
    button.addEventListener('click', () => answer(button, n));
    return button;
  }));

  show('play');
  $('prompt').focus({ preventScroll: true });
  say(promptText());
}

/* ---------- Playing ---------- */

function start(name) {
  game = name;
  document.body.dataset.game = name;
  pictures = shuffle(PICTURES);
  question = null;
  level = Math.min(LEVELS.length - 1, Math.max(0, Number(store.get('level:' + name)) || 0));
  streak = 0;
  index = 0;
  firstTry = 0;
  sounds.start();
  drawQuestion();
}

function setFeedback(key, n) {
  feedback = { key, n };
  drawText();
}

function mark(item, n) {
  item.dataset.n = n;
  sounds.count(n);
}

// The child touches each picture to count it.
function touchCount(item) {
  if (counting || item.dataset.n || feedback?.key === 'right') return;
  mark(item, ++counted);
  if (counted < question.answer) return say(String(counted));
  setFeedback('total', counted);
  say(`${counted}. ${feedbackText()}`);
}

// After a wrong answer, the game counts the pictures one by one, then says the total.
function countAloud(list) {
  counting = true;
  list.forEach(item => delete item.dataset.n);
  list.forEach((item, i) => later(() => {
    mark(item, i + 1);
    say(String(i + 1));
  }, COUNT_DELAY * (i + 1.4)));
  later(() => {
    counting = false;
    counted = list.length;
    setFeedback('total', list.length);
    say(game === 'find' ? `${feedbackText()}. ${promptText()}` : feedbackText());
  }, COUNT_DELAY * (list.length + 1.6));
}

function answer(button, n) {
  stopTimers();
  if (n !== question.answer) {
    missed = true;
    button.classList.add('wrong');
    button.disabled = true;
    setFeedback('wrong');
    sounds.wrong();
    say(feedbackText());
    countAloud([...(game === 'find' ? button : $('picture')).querySelectorAll('.item')]);
    return;
  }
  if (!missed) firstTry++;
  streak = missed ? Math.min(streak, 0) - 1 : Math.max(streak, 0) + 1;
  const adjusted = nextLevel(level, streak);
  if (adjusted !== level) {
    level = adjusted;
    streak = 0;
    store.set('level:' + game, level);
  }
  button.classList.add('right');
  all('.answer').forEach(b => { b.disabled = true; });
  setFeedback('right', n);
  sounds.right();
  say(feedbackText());
  later(next, NEXT_DELAY);
}

function next() {
  index++;
  if (index < ROUND) return drawQuestion();
  earned = starsFor(firstTry);
  if (earned > bestStars(game)) store.set('stars:' + game, earned);
  $('stars').replaceChildren(...[1, 2, 3].map(i => el('span', i <= earned ? '' : 'off', '⭐')));
  show('end');
  $('end-title').focus({ preventScroll: true });
  sounds.stars(earned);
  later(() => say(TEXT[lang].done), 1200);
}

function goHome() {
  stopTimers();
  synth?.cancel();
  show('home');
  document.querySelector('h1').focus({ preventScroll: true });
}

/* ---------- Buttons ---------- */

all('.game').forEach(node => node.addEventListener('click', () => start(node.dataset.game)));
all('[data-lang]').forEach(node => node.addEventListener('click', () => {
  lang = node.dataset.lang;
  store.set('lang', lang);
  synth?.cancel();
  drawText();
}));
$('home').addEventListener('click', goHome);
$('end-home').addEventListener('click', goHome);
$('again').addEventListener('click', () => {
  stopTimers();
  start(game);
});
$('sound').addEventListener('click', () => {
  soundOn = !soundOn;
  store.set('sound', soundOn ? 'on' : 'off');
  synth?.cancel();
  drawText();
  sounds.start();
});
$('speak').addEventListener('click', () => say(promptText()));
// Some browsers load their voices a moment after the page.
synth?.addEventListener?.('voiceschanged', drawText);

drawText();
