'use strict';
// Runs the Chinese and Hindi sections. The page says which one in <html data-learn>.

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

const lang = document.documentElement.dataset.learn; // the voice in sound.js speaks the language being learnt
const course = COURSES[lang];
// The language of the buttons and meanings. Only this section offers Chinese for that, so it is remembered apart.
let helper = store.get('help:' + lang) || store.get('lang') || (navigator.language || '').toLowerCase().split('-')[0];
if (!course.help.includes(helper)) helper = 'en';
let soundOn = store.get('sound') !== 'off';

let screen = 'menu';
let topic = null; // the key of the open topic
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
const written = name => wordOf(name)[course.at];
const reading = name => wordOf(name)[course.at + 1];
const meaning = name => wordOf(name)[{ en: 0, ms: 1, zh: 3 }[helper]];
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

const PLAN = ['find', 'find', 'is', 'find', 'find', 'is', 'find', 'find'];
const areAlike = (t, a, b) => a !== b && TOPICS[t].alike.some(pair => pair.includes(a) && pair.includes(b));

// A round asks about up to 8 words, once each. It starts with 2 pictures and builds up to 4.
function makeRound(t) {
  const names = TOPICS[t].words.map(w => w[0]);
  return shuffle(names).slice(0, PLAN.length).map((name, i) => {
    const kind = PLAN[i];
    const others = shuffle(names.filter(x => x !== name && !areAlike(t, x, name)));
    if (kind === 'is') {
      const yes = Math.random() < 0.5;
      return { kind, name, shows: yes ? name : others[0], answer: yes ? 'yes' : 'no', choices: ['yes', 'no'] };
    }
    return { kind, name, answer: name, choices: shuffle([name, ...others.slice(0, [1, 2, 0, 2, 3, 0, 3, 3][i])]) };
  });
}
const promptText = () => course[question.kind](written(question.name), topic);
// What a choice really is, so a miss teaches a word too.
const truthAbout = name => course.tell(written(question.kind === 'is' ? question.shows : name), topic);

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
  for (const s of ['menu', 'learn', 'play', 'end']) $('screen-' + s).hidden = s !== name;
  // Only one Kelip at a time, because a hidden one would take the colour of her light with it.
  all('.kelip').forEach(node => { node.innerHTML = node.closest('section').hidden ? '' : `<svg viewBox="0 0 100 100">${drawKelip(true)}</svg>`; });
  drawText();
  window.scrollTo(0, 0);
}

// Everything that depends on the language or sound setting. Safe to call at any time.
function drawText() {
  const t = TEXT[helper];
  document.documentElement.lang = helper;
  document.title = `${t.title(course.names[helper])} | Cahaya Kecil`;
  all('[data-text]').forEach(node => { node.textContent = t[node.dataset.text]; });
  $('title').textContent = t.title(course.names[helper]);
  all('[data-lang]').forEach(node => node.setAttribute('aria-pressed', node.dataset.lang === helper));
  $('home').setAttribute('aria-label', screen === 'menu' ? t.home : t.back);
  $('home').hidden = screen === 'menu' && !navigator.onLine;
  $('sound').setAttribute('aria-label', t.sound);
  $('sound').setAttribute('aria-pressed', soundOn);
  $('sound').firstElementChild.textContent = soundOn ? '🔔' : '🔕';
  // These words are for listening to, so say so when nothing can be heard.
  $('needs-sound').hidden = screen === 'end' || mightSpeak();
  $('needs-sound').lastElementChild.textContent = !soundOn ? t.needsSound : synth ? t.noVoice(course.names[helper]) : OPEN_IN[helper];
  $('needs-sound').firstElementChild.textContent = soundOn ? '💬' : '🔔';
  $('speak').hidden = !mightSpeak();
  $('speak').setAttribute('aria-label', t.speak);
  all('.topic').forEach(node => {
    const key = node.dataset.topic;
    node.querySelector('b').textContent = TOPICS[key][helper];
    const n = Math.min(3, Number(store.get(`${lang}:${key}`)) || 0);
    const best = node.querySelector('small');
    best.textContent = '⭐'.repeat(n);
    if (n) { best.setAttribute('role', 'img'); best.setAttribute('aria-label', t.stars(n)); }
  });
  $('card-meaning').lang = $('meaning').lang = helper;
  if (shown && screen === 'learn') $('card-meaning').textContent = meaning(shown);
  if (screen === 'play') {
    $('meaning').textContent = `${reading(question.name)} = ${meaning(question.name)}`;
    $('progress').setAttribute('aria-label', t.progress(index + 1, round.length));
  }
  if (screen === 'end') {
    $('stars').setAttribute('aria-label', t.stars(earned));
    $('tip').textContent = t.tips[topic === 'greetings' ? 0 : topic === 'food' || topic === 'animals' ? 2 : 1];
  }
}

const pictureHtml = name => `<span class="pic">${wordOf(name)[2]}</span>`;

/* ---------- Learning the words ---------- */

function openTopic(key) {
  topic = key;
  shown = null;
  document.body.style.setProperty('--topic', TOPICS[key].colour);
  $('words').className = `of${TOPICS[key].words.length}`;
  $('words').replaceChildren(...TOPICS[key].words.map(([name]) => {
    const button = make('button', 'word', pictureHtml(name));
    button.dataset.word = name;
    button.lang = lang;
    button.setAttribute('aria-label', written(name));
    button.addEventListener('click', () => showWord(name));
    return button;
  }));
  show('learn');
  showWord(TOPICS[key].words[0][0]);
}

function showWord(name) {
  shown = name;
  $('card-pic').innerHTML = wordOf(name)[2];
  $('card-word').textContent = written(name);
  $('card-line').textContent = reading(name);
  $('card-meaning').textContent = meaning(name);
  all('.word').forEach(node => node.setAttribute('aria-pressed', node.dataset.word === name));
  hop($('card-pic'));
  // Twice, with room to copy it.
  say([{ text: written(name), rate: 0.65 }, { text: written(name), rate: SLOW }]);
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
  missed = busy = false;
  show('play');
  const { kind, shows, choices } = question;
  $('progress').replaceChildren(...round.map((_, i) => make('i', i < index ? 'done' : i === index ? 'now' : '')));
  $('prompt').textContent = promptText();
  $('feedback').textContent = '';
  $('picture').hidden = kind !== 'is';
  $('picture').innerHTML = kind === 'is' ? pictureHtml(shows) : '';
  $('answers').className = `${kind} of${choices.length}`;
  $('answers').replaceChildren(...choices.map(name => {
    const button = make('button', 'answer', kind === 'is' ? `<span aria-hidden="true">${name === 'yes' ? '👍' : '👎'}</span> ${course[name]}` : pictureHtml(name));
    button.lang = lang;
    button.dataset.name = name;
    if (kind !== 'is') button.setAttribute('aria-label', written(name));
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
  if (busy) return;
  if (name !== question.answer) {
    missed = true;
    button.classList.add('wrong');
    button.disabled = true;
    notes.wrong();
    respond(truthAbout(name), true);
    return;
  }
  busy = true;
  if (!missed) firstTry++;
  button.classList.add('right');
  all('.answer').forEach(b => { b.disabled = true; });
  notes.right();
  respond(`${name === 'no' ? course.wrong : course.right} ${truthAbout(name)}`, false);
  whenQuiet(next, 1700, (what, wait) => { nextTimer = setTimeout(what, wait); });
}

function next() {
  index++;
  if (index < round.length) return drawQuestion();
  earned = firstTry >= round.length - 1 ? 3 : firstTry >= round.length / 2 ? 2 : 1;
  if (earned > (Number(store.get(`${lang}:${topic}`)) || 0)) store.set(`${lang}:${topic}`, earned);
  finish();
}

function finish() {
  $('stars').replaceChildren(...[1, 2, 3].map(n => {
    const star = make('span', n > earned ? 'off' : '', '⭐');
    star.style.animationDelay = n * 0.3 + 's';
    return star;
  }));
  show('end');
  notes.stars(earned);
  $('end-title').focus({ preventScroll: true });
  soon(() => say([{ text: course.done, rate: 0.85 }]), 1500);
}

/* ---------- Buttons ---------- */

$('topics').replaceChildren(...Object.entries(TOPICS).map(([key, t]) => {
  const button = make('button', 'topic', `<span class="pics" aria-hidden="true">${t.pics}</span><b></b><small></small>`);
  button.dataset.topic = key;
  button.style.setProperty('--topic', t.colour);
  button.addEventListener('click', () => openTopic(key));
  return button;
}));
$('card').addEventListener('click', () => showWord(shown));
$('start').addEventListener('click', startRound);
$('speak').addEventListener('click', ask);
$('again').addEventListener('click', startRound);
$('more').addEventListener('click', () => show('menu'));
$('home').addEventListener('click', () => {
  if (screen === 'menu') location.href = '../';
  else show('menu');
});
all('[data-lang]').forEach(node => node.addEventListener('click', () => {
  helper = node.dataset.lang;
  // The rest of the site has no Chinese buttons, so it keeps its own language.
  store.set('help:' + lang, helper === 'zh' ? 'zh' : '');
  if (helper !== 'zh') store.set('lang', helper);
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
