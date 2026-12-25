'use strict';

const TEXT = {
  en: {
    title: 'English with Kelip', says: 'Kelip says', saysHint: 'Listen and move!', play: 'Play', did: 'I did it!',
    done: 'Well done!', again: 'Play again', more: 'More words', tipLabel: 'For grown-ups', needsSound: 'Turn the sound on to hear the words', noVoice: 'No English voice here. Please read aloud.',
    home: 'Cahaya Kecil home page', back: 'Back to all the words', sound: 'Sound', speak: 'Listen',
    progress: (n, of) => `Question ${n} of ${of}`, stars: n => `${n} of 3 stars`, saysTip: 'Take turns. Let your child be Kelip and tell you what to do!',
  },
  ms: {
    title: 'Belajar Inggeris dengan Kelip', says: 'Kelip kata', saysHint: 'Dengar dan buat!', play: 'Main', did: 'Dah buat!',
    done: 'Syabas!', again: 'Main lagi', more: 'Perkataan lain', tipLabel: 'Untuk ibu bapa', needsSound: 'Hidupkan bunyi untuk dengar perkataan', noVoice: 'Tiada suara Inggeris. Tolong bacakan, ya.',
    home: 'Laman utama Cahaya Kecil', back: 'Kembali ke semua perkataan', sound: 'Bunyi', speak: 'Dengar',
    progress: (n, of) => `Soalan ${n} daripada ${of}`, stars: n => `${n} daripada 3 bintang`, saysTip: 'Bergilir-gilir. Biar anak jadi Kelip dan beri arahan kepada anda!',
  },
};

const $ = id => document.getElementById(id);
const all = selector => [...document.querySelectorAll(selector)];
const pick = list => list[Math.floor(Math.random() * list.length)];
function shuffle(list) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
// Shares the language and sound choices with the games and stories.
const store = {
  get(key) { try { return localStorage.getItem('learning-game:' + key); } catch { return null; } },
  set(key, value) { try { localStorage.setItem('learning-game:' + key, value); } catch { /* private mode */ } },
};

const lang = 'en'; // the voice in sound.js always speaks English here
let helper = store.get('lang') || (navigator.language || '').toLowerCase().split('-')[0]; // the language of the buttons and meanings
if (!TEXT[helper]) helper = 'en';
let soundOn = store.get('sound') !== 'off';

let screen = 'menu';
let topic = null; // the key of the open topic, or null for Kelip says
let shown = null; // the word on the big card
let round = [];
let index = 0;
let question = null;
let missed = false;
let firstTry = 0;
let earned = 0;
let busy = false;
let timer = 0; // the next thing to say
let nextTimer = 0; // the next question

const SLOW = 0.75;
const wordOf = name => TOPICS[topic].words.find(w => w[0] === name);
const notes = {
  right: () => play([[1047, 0], [1319, 0.1], [1568, 0.2]], 0.3),
  wrong: () => play([[659, 0], [587, 0.16]], 0.25),
  stars: n => play([[1047, 0], [1319, 0.3], [1568, 0.6]].slice(0, n).concat([[2093, n * 0.3]])),
};
// Notes first, then words, so neither covers the other.
function soon(what, wait) {
  clearTimeout(timer);
  timer = setTimeout(what, wait);
}

/* ---------- Questions ---------- */

const PLAN = ['find', 'find', 'is', 'find', 'two', 'is', 'find', 'two'];
const areAlike = (t, a, b) => a !== b && TOPICS[t].alike.some(pair => pair.includes(a) && pair.includes(b));

// A round asks about every word in the topic once. It starts with 2 pictures and builds up to 4.
function makeRound(t) {
  const names = shuffle(TOPICS[t].words.map(w => w[0]));
  return names.map((name, i) => {
    const kind = PLAN[i];
    const others = shuffle(names.filter(x => x !== name && !areAlike(t, x, name)));
    if (kind === 'is') {
      const yes = Math.random() < 0.5;
      return { kind, name, shows: yes ? name : others[0], answers: [yes ? 'yes' : 'no'], choices: ['yes', 'no'] };
    }
    if (kind === 'two') {
      const rest = others.filter(x => x !== others[0] && !areAlike(t, x, others[0]));
      return { kind, name, answers: [name, others[0]], choices: shuffle([name, others[0], ...rest.slice(0, 2)]) };
    }
    return { kind, name, answers: [name], choices: shuffle([name, ...others.slice(0, [1, 2, 0, 2, 0, 0, 3][i])]) };
  });
}

function promptText() {
  const t = TOPICS[topic];
  if (question.kind === 'is') return t.ask(wordOf(question.name));
  if (question.kind === 'two') return t.two(...question.answers.map(wordOf));
  return t.find(wordOf(question.name));
}

/* ---------- Drawing ---------- */

function make(tag, className, html = '') {
  const node = document.createElement(tag);
  if (className) node.className = className;
  node.innerHTML = html;
  return node;
}

function show(name) {
  screen = name;
  hush();
  clearTimeout(timer);
  clearTimeout(nextTimer);
  for (const s of ['menu', 'learn', 'play', 'says', 'end']) $('screen-' + s).hidden = s !== name;
  // Only one Kelip at a time, because a hidden one would take the colour of her light with it.
  all('.kelip').forEach(node => { node.innerHTML = node.closest('section').hidden ? '' : `<svg viewBox="0 0 100 100">${drawKelip(true)}</svg>`; });
  drawText();
  window.scrollTo(0, 0);
}

// Everything that depends on the language or sound setting. Safe to call at any time.
function drawText() {
  const t = TEXT[helper];
  document.documentElement.lang = helper;
  document.title = `${t.title} | Cahaya Kecil`;
  all('[data-text]').forEach(node => { node.textContent = t[node.dataset.text]; });
  all('[data-lang]').forEach(node => node.setAttribute('aria-pressed', node.dataset.lang === helper));
  $('home').setAttribute('aria-label', screen === 'menu' ? t.home : t.back);
  $('home').hidden = screen === 'menu' && !navigator.onLine;
  $('sound').setAttribute('aria-label', t.sound);
  $('sound').setAttribute('aria-pressed', soundOn);
  $('sound').firstElementChild.textContent = soundOn ? '🔔' : '🔕';
  // These words are for listening to, so say so when nothing can be heard.
  $('needs-sound').hidden = screen === 'end' || mightSpeak();
  $('needs-sound').lastElementChild.textContent = !soundOn ? t.needsSound : synth ? t.noVoice : OPEN_IN[helper];
  $('needs-sound').firstElementChild.textContent = soundOn ? '💬' : '🔔';
  for (const id of ['speak', 'says-speak']) {
    $(id).hidden = !mightSpeak();
    $(id).setAttribute('aria-label', t.speak);
  }
  all('#topics .topic').forEach(node => {
    const key = node.dataset.topic;
    node.querySelector('b').textContent = TOPICS[key][helper];
    const n = Math.min(3, Number(store.get('english:' + key)) || 0);
    const best = node.querySelector('small');
    best.textContent = '⭐'.repeat(n);
    if (n) { best.setAttribute('role', 'img'); best.setAttribute('aria-label', t.stars(n)); }
  });
  const malay = helper === 'ms';
  $('card-meaning').hidden = $('says-meaning').hidden = !malay;
  if (screen === 'play') $('progress').setAttribute('aria-label', t.progress(index + 1, round.length));
  if (screen === 'end') {
    $('stars').setAttribute('aria-label', t.stars(earned));
    $('tip').textContent = topic ? TOPICS[topic].tip[helper] : t.saysTip;
  }
}

/* ---------- Learning the words ---------- */

function openTopic(key) {
  topic = key;
  document.body.style.setProperty('--topic', TOPICS[key].colour);
  $('words').replaceChildren(...TOPICS[key].words.map(w => {
    const button = make('button', 'word', `<span class="pic">${w[2]}</span>`);
    button.dataset.word = w[0];
    button.lang = 'en';
    button.setAttribute('aria-label', w[0]);
    button.addEventListener('click', () => showWord(w[0]));
    return button;
  }));
  show('learn');
  showWord(TOPICS[key].words[0][0]);
}

function showWord(name) {
  const w = wordOf(name);
  shown = name;
  $('card-pic').innerHTML = w[2];
  $('card-word').textContent = w[0];
  $('card-line').textContent = TOPICS[topic].line(w);
  $('card-meaning').textContent = w[1];
  all('.word').forEach(node => node.setAttribute('aria-pressed', node.dataset.word === name));
  hop($('card-pic'));
  // Twice on its own and once in a sentence, with room to copy it.
  say([{ text: w[0], rate: 0.65 }, { text: w[0], rate: SLOW }, { text: TOPICS[topic].line(w), rate: SLOW }]);
}

function hop(node) {
  node.classList.remove('hop');
  void node.offsetWidth; // restarts the movement
  node.classList.add('hop');
}

/* ---------- Playing ---------- */

function startRound() {
  round = makeRound(topic);
  index = firstTry = 0;
  drawQuestion();
}

function drawQuestion() {
  question = round[index];
  question.found = [];
  missed = busy = false;
  show('play');
  $('progress').replaceChildren(...round.map((_, i) => make('i', i < index ? 'done' : i === index ? 'now' : '')));
  $('prompt').textContent = promptText();
  $('feedback').textContent = '';
  $('picture').hidden = question.kind !== 'is';
  $('picture').innerHTML = question.kind === 'is' ? wordOf(question.shows)[2] : '';
  $('answers').className = `${question.kind} of${question.choices.length}`;
  $('answers').replaceChildren(...question.choices.map(name => {
    const yesNo = question.kind === 'is';
    const button = make('button', 'answer', yesNo ? `<span aria-hidden="true">${name === 'yes' ? '👍' : '👎'}</span> ${name === 'yes' ? 'Yes' : 'No'}` : `<span class="pic">${wordOf(name)[2]}</span>`);
    button.lang = 'en';
    button.dataset.name = name;
    if (!yesNo) button.setAttribute('aria-label', name);
    button.addEventListener('click', () => answer(button, name));
    return button;
  }));
  $('prompt').focus({ preventScroll: true });
  ask();
}

const ask = () => say([{ text: promptText(), rate: SLOW }]);

function respond(text, repeat) {
  $('feedback').textContent = text;
  hush();
  soon(() => say([{ text, rate: SLOW }, ...(repeat ? [{ text: promptText(), rate: SLOW }] : [])]), 300);
}

function answer(button, name) {
  if (busy || question.found.includes(name)) return;
  const t = TOPICS[topic];
  if (!question.answers.includes(name)) {
    missed = true;
    button.classList.add('wrong');
    button.disabled = true;
    notes.wrong();
    // Says what the picture really is, so a miss teaches a word too.
    respond(t.tell(wordOf(question.kind === 'is' ? question.shows : name)), true);
    return;
  }
  question.found.push(name);
  button.classList.add('right');
  notes.right();
  if (question.found.length < question.answers.length) {
    respond(t.tell(wordOf(name)), false);
    return;
  }
  busy = true;
  if (!missed) firstTry++;
  all('.answer').forEach(b => { b.disabled = true; });
  const truth = t.tell(wordOf(question.kind === 'is' ? question.shows : name));
  respond(question.kind === 'is' && name === 'no' ? `No! ${truth}` : `Yes! ${truth}`, false);
  if (helper === 'ms') $('feedback').append(make('small', '', `= ${wordOf(question.kind === 'is' ? question.shows : name)[1]}`));
  whenQuiet(next, 1700, (what, wait) => { nextTimer = setTimeout(what, wait); });
}

function next() {
  index++;
  if (index < round.length) return drawQuestion();
  earned = firstTry >= round.length - 1 ? 3 : firstTry >= round.length / 2 ? 2 : 1;
  if (earned > (Number(store.get('english:' + topic)) || 0)) store.set('english:' + topic, earned);
  finish();
}

function finish() {
  $('stars').replaceChildren(...[1, 2, 3].map(n => {
    const star = make('span', n > earned ? 'off' : '', '⭐');
    star.style.animationDelay = n * 0.3 + 's';
    return star;
  }));
  $('stars').hidden = !topic; // moving about has no score
  show('end');
  notes.stars(topic ? earned : 3);
  $('end-title').focus({ preventScroll: true });
  soon(() => say([{ text: 'Well done!', rate: 0.85 }]), 1500);
}

/* ---------- Kelip says ---------- */

const SAYS_ROUND = 8;
function startSays() {
  topic = null;
  round = shuffle(SAYS).slice(0, SAYS_ROUND);
  index = 0;
  drawSays();
}
function drawSays() {
  const [line, meaning, picture] = round[index];
  show('says');
  $('says-pic').textContent = picture;
  $('says-line').textContent = line;
  $('says-meaning').textContent = meaning;
  hop($('says-pic'));
  $('says-line').focus({ preventScroll: true });
  sayLine();
}
const sayLine = () => say([{ text: 'Kelip says:', rate: 0.85 }, { text: round[index][0], rate: SLOW, pitch: 1.3 }]);

/* ---------- Buttons ---------- */

$('topics').replaceChildren(...Object.entries(TOPICS).map(([key, t]) => {
  const button = make('button', 'topic', `<span class="pics" aria-hidden="true">${t.pics}</span><b></b><small></small>`);
  button.dataset.topic = key;
  button.style.setProperty('--topic', t.colour);
  button.addEventListener('click', () => openTopic(key));
  return button;
}));
$('says').addEventListener('click', startSays);
$('card').addEventListener('click', () => showWord(shown));
$('start').addEventListener('click', startRound);
$('speak').addEventListener('click', ask);
$('says-speak').addEventListener('click', sayLine);
$('did').addEventListener('click', () => {
  if (++index < round.length) { play([[784, 0], [1047, 0.1]], 0.25); drawSays(); } else finish();
});
$('again').addEventListener('click', () => (topic ? startRound() : startSays()));
$('more').addEventListener('click', () => show('menu'));
$('home').addEventListener('click', () => {
  if (screen === 'menu') location.href = '../';
  else show('menu');
});
all('[data-lang]').forEach(node => node.addEventListener('click', () => {
  helper = node.dataset.lang;
  store.set('lang', helper);
  drawText();
}));
function switchSound() {
  soundOn = !soundOn;
  store.set('sound', soundOn ? 'on' : 'off');
  hush();
  dropAudio();
  badVoices.clear();
  drawText();
  if (soundOn) notes.right();
}
$('sound').addEventListener('click', switchSound);
$('needs-sound').addEventListener('click', () => { if (!soundOn) switchSound(); });
// Some browsers load their voices a moment after the page.
synth?.addEventListener?.('voiceschanged', drawText);
addEventListener('online', drawText);
addEventListener('offline', drawText);

show('menu');

// Saves this section on the device, so it can be used without internet.
if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(() => { });
