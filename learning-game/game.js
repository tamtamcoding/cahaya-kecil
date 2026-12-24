'use strict';

const TEXT = {
  en: {
    title: 'Count and Play', count: 'Count', find: 'Find', add: 'Add',
    askCount: 'How many?', askFind: n => `Find ${n}`, askAdd: 'How many altogether?',
    right: 'Well done!', wrong: 'Try again!',
    done: 'You did it!', again: 'Play again', home: 'Home', speak: 'Listen',
    progress: (n, of) => `Question ${n} of ${of}`, stars: n => `${n} of 3 stars`,
  },
  ms: {
    title: 'Jom Kira', count: 'Kira', find: 'Cari', add: 'Tambah',
    askCount: 'Ada berapa?', askFind: n => `Cari ${n}`, askAdd: 'Berapa semuanya?',
    right: 'Bagus!', wrong: 'Cuba lagi!',
    done: 'Syabas!', again: 'Main lagi', home: 'Laman utama', speak: 'Dengar',
    progress: (n, of) => `Soalan ${n} daripada ${of}`, stars: n => `${n} daripada 3 bintang`,
  },
};
const PICTURES = ['🍎', '🍌', '🍍', '🍓', '🐥', '🐱', '🐟', '🐢', '🦋', '🚗', '🎈', '🌼'];
const ROUND = 10;
const MAX = 10;
const NEXT_DELAY = 1400;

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

// Every round starts with small numbers and ends with bigger ones.
function makeRound(game) {
  const pictures = shuffle(PICTURES);
  let sums;
  if (game === 'add') {
    const pairs = [];
    for (let a = 1; a <= 5; a++) for (let b = 1; b <= 5; b++) pairs.push([a, b]);
    const easy = shuffle(pairs.filter(([a, b]) => a + b <= 5)).slice(0, 5);
    const harder = shuffle(pairs.filter(([a, b]) => a + b > 5)).slice(0, 5);
    sums = [...easy, ...harder];
  } else {
    sums = [...shuffle([1, 2, 3, 4, 5]), ...shuffle([6, 7, 8, 9, 10])].map(n => [n]);
  }
  return sums.map((parts, i) => {
    const answer = parts.reduce((a, b) => a + b);
    return { parts, answer, choices: makeChoices(answer), picture: pictures[i] };
  });
}

const starsFor = firstTry => (firstTry >= 9 ? 3 : firstTry >= 6 ? 2 : 1);

/* ---------- State ---------- */

let lang = store.get('lang') === 'ms' ? 'ms' : 'en';
let screen = 'home';
let game = null;
let questions = [];
let index = 0;
let firstTry = 0;
let missed = false;
let feedback = '';
let earned = 0;
let nextTimer = 0;

/* ---------- Voice ---------- */

const synth = window.speechSynthesis;
const findVoice = () => synth?.getVoices().find(v => v.lang.toLowerCase().split(/[-_]/)[0] === lang);

function say(text) {
  const voice = findVoice();
  if (!voice) return;
  synth.cancel();
  const speech = new SpeechSynthesisUtterance(text);
  speech.voice = voice;
  speech.lang = voice.lang;
  speech.rate = 0.85;
  synth.speak(speech);
}
function promptText() {
  const t = TEXT[lang];
  if (game === 'find') return t.askFind(questions[index].answer);
  return game === 'add' ? t.askAdd : t.askCount;
}

/* ---------- Drawing ---------- */

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function items(picture, n, perRow = 5) {
  const box = el('span', 'items');
  box.style.setProperty('--cols', Math.min(n, perRow));
  for (let i = 0; i < n; i++) box.append(el('span', '', picture));
  return box;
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
  $('speak').hidden = !findVoice();
  all('.game').forEach(node => {
    const n = bestStars(node.dataset.game);
    const best = node.querySelector('.best');
    best.textContent = '⭐'.repeat(n);
    if (n) { best.setAttribute('role', 'img'); best.setAttribute('aria-label', t.stars(n)); }
  });
  if (screen === 'play') {
    $('prompt').textContent = promptText();
    $('progress').setAttribute('aria-label', t.progress(index + 1, ROUND));
    $('feedback').textContent = feedback ? t[feedback] : '';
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
  const q = questions[index];
  missed = false;
  feedback = '';

  $('progress').replaceChildren(...questions.map((_, i) => el('i', i < index ? 'done' : i === index ? 'now' : '')));

  const picture = $('picture');
  picture.className = game === 'add' ? 'sum' : '';
  picture.replaceChildren();
  if (game === 'find') {
    picture.append(el('div', 'big-number', q.answer));
  } else {
    q.parts.forEach((n, i) => {
      if (i) picture.append(el('span', 'plus', '+'));
      const panel = el('div', 'panel');
      panel.append(items(q.picture, n, game === 'add' ? 2 : 5));
      picture.append(panel);
    });
  }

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
  questions = makeRound(name);
  index = 0;
  firstTry = 0;
  drawQuestion();
}

function answer(button, n) {
  if (n !== questions[index].answer) {
    missed = true;
    feedback = 'wrong';
    button.classList.add('wrong');
    button.disabled = true;
    drawText();
    say(TEXT[lang].wrong);
    return;
  }
  if (!missed) firstTry++;
  feedback = 'right';
  button.classList.add('right');
  all('.answer').forEach(b => { b.disabled = true; });
  drawText();
  say(`${n}! ${TEXT[lang].right}`);
  nextTimer = setTimeout(next, NEXT_DELAY);
}

function next() {
  index++;
  if (index < questions.length) return drawQuestion();
  earned = starsFor(firstTry);
  if (earned > bestStars(game)) store.set('stars:' + game, earned);
  $('stars').replaceChildren(...[1, 2, 3].map(i => el('span', i <= earned ? '' : 'off', '⭐')));
  show('end');
  $('end-title').focus({ preventScroll: true });
  say(TEXT[lang].done);
}

function goHome() {
  clearTimeout(nextTimer);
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
$('again').addEventListener('click', () => start(game));
$('speak').addEventListener('click', () => say(promptText()));
// Some browsers load their voices a moment after the page.
synth?.addEventListener?.('voiceschanged', () => { $('speak').hidden = !findVoice(); });

drawText();
