'use strict';

// Reads any story made of pages. The page loads the story itself first, as STORY: lost-light.js or
// ../friends/story.js. A page can have little lights to find, or words to choose between.

// How each friend sounds when the device reads. Everything else is the storyteller.
const SPEAKERS = {
  '': { rate: 0.85 }, kelip: { pitch: 1.6, rate: 0.9 }, frog: { pitch: 0.7, rate: 0.95 }, turtle: { pitch: 0.75, rate: 0.7 },
  mousedeer: { pitch: 1.35, rate: 1 }, owl: { pitch: 0.9, rate: 0.75 }, all: { pitch: 1.25, rate: 0.95 },
};

const TEXT = {
  en: {
    listen: 'Read to me', read: 'I will read', again: 'Read this page', restart: 'Read again', games: 'Play the games', back: 'Back', next: 'Next page',
    home: 'Cahaya Kecil home page', sound: 'Sound', light: 'Little light',
    now: n => (n === 1 ? 'Now there is 1 light.' : `Now there are ${n} lights.`), page: (n, all) => `Page ${n} of ${all}`, jar: n => `Lights found: ${n} of 10`,
    names: { kelip: 'Kelip', frog: 'Frog', turtle: 'Turtle', mousedeer: 'Mousedeer', owl: 'Owl' },
  },
  ms: {
    listen: 'Bacakan untuk saya', read: 'Kita baca sendiri', again: 'Baca halaman ini', restart: 'Baca sekali lagi', games: 'Main permainan', back: 'Kembali', next: 'Halaman seterusnya',
    home: 'Laman utama Cahaya Kecil', sound: 'Bunyi', light: 'Cahaya kecil',
    now: n => `Sekarang ada ${n} cahaya.`, page: (n, all) => `Halaman ${n} daripada ${all}`, jar: n => `Cahaya dijumpai: ${n} daripada 10`,
    names: { kelip: 'Kelip', frog: 'Katak', turtle: 'Kura-kura', mousedeer: 'Sang Kancil', owl: 'Burung Hantu' },
  },
};

const $ = id => document.getElementById(id);
const all = selector => [...document.querySelectorAll(selector)];
// Shares the language and sound choices with the games.
const store = {
  get(key) { try { return localStorage.getItem('learning-game:' + key); } catch { return null; } },
  set(key, value) { try { localStorage.setItem('learning-game:' + key, value); } catch { /* private mode */ } },
};

let lang = store.get('lang') || (navigator.language || '').toLowerCase().split('-')[0];
if (!TEXT[lang]) lang = 'en';
let soundOn = store.get('sound') !== 'off';
const COVER = -1;
const END = STORY.pages.length;
let at = COVER;
let found = 0; // lights tapped on this page
let chosen = ''; // which words were picked on this page: 'good', 'oops' or none yet
let order = ['good', 'oops'];
let narrate = false; // the device reads each page aloud
let night = null;

const page = () => STORY.pages[at];
// Lights that earlier pages brought, whether or not each one was tapped.
const before = () => STORY.pages.slice(0, Math.max(at, 0)).reduce((n, p) => n + (p.countAll ? 0 : p.lights?.length || 0), 0);

/* ---------- Sound. How it is played is in ../learning-game/sound.js ---------- */

const VOICES = {
  kelip: () => play([[1047, 0], [1319, 0.1]]),
  frog: () => { if (soundOn && AudioContextClass) wakeAudio().then(() => audio && croak(audio)).catch(() => { }); },
  turtle: () => play([[587, 0], [523, 0.22]]),
  mousedeer: () => play([[880, 0], [1175, 0.09], [880, 0.18]]),
  owl: () => play([[659, 0], [587, 0.2], [587, 0.5]], 0.35),
};

// Wind: soft noise that swells, rises and falls away.
function whoosh() {
  if (!soundOn || !AudioContextClass) return;
  wakeAudio().then(() => {
    if (!audio) return;
    const long = 1.8;
    const buffer = audio.createBuffer(1, audio.sampleRate * long, audio.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * Math.sin((Math.PI * i) / data.length) ** 2;
    const wind = audio.createBufferSource();
    wind.buffer = buffer;
    const tone = audio.createBiquadFilter();
    tone.type = 'bandpass';
    tone.Q.value = 1.2;
    tone.frequency.setValueAtTime(500, audio.currentTime);
    tone.frequency.linearRampToValueAtTime(1500, audio.currentTime + long * 0.5);
    tone.frequency.linearRampToValueAtTime(450, audio.currentTime + long);
    const volume = audio.createGain();
    volume.gain.value = narrate ? 0.12 : 0.5; // soft enough to hear the words over it
    wind.connect(tone).connect(volume).connect(audio.destination);
    wind.start();
  }).catch(() => { });
}

// Crickets keep a reading grown-up company, but stay out of the way of the reading voice.
function tendNight() {
  const wanted = soundOn && audio && !(narrate && at > COVER && at < END);
  if (night && (!wanted || night.context !== audio)) {
    if (night.context === audio) {
      night.gain.cancelScheduledValues(audio.currentTime);
      night.gain.setTargetAtTime(0, audio.currentTime, 0.2);
      const old = night;
      setTimeout(() => old.disconnect(), 1500);
    }
    night = null;
  }
  if (wanted && !night) night = startNight(audio, 0.45);
}
document.addEventListener('click', tendNight);

/* ---------- Drawing ---------- */

function make(tag, className, html = '') {
  const node = document.createElement(tag);
  if (className) node.className = className;
  node.innerHTML = html;
  return node;
}

function put(node, x, y, w) {
  node.style.left = x + '%';
  node.style.top = y + '%';
  if (w) node.style.width = w + '%';
  return node;
}

function addFriend(name, x, y, w, look) {
  const art = name === 'kelip' ? drawKelip(look !== 'sad') : FRIENDS[name];
  const button = put(make('button', `friend ${name} ${look || ''}`, `<svg viewBox="0 0 100 100" aria-hidden="true">${art}</svg>`), x, y, w);
  button.dataset.name = name;
  button.addEventListener('click', () => {
    if (button.classList.contains('sad')) play([[659, 0], [587, 0.16]], 0.3); else VOICES[name]();
    button.classList.remove('hop');
    void button.offsetWidth; // restarts the movement
    button.classList.add('hop');
  });
  $('scene').append(button);
}

// Kelip gets a little brighter with every light. She only shines fully once all ten are counted.
function drawShine() {
  const kelip = document.querySelector('.kelip');
  const p = page();
  const shine = p?.choices ? 0.3 + (0.7 * (at + (chosen === 'good'))) / END : !p || p.kelip[3] === 'lit' ? 1 : p.countAll ? 0.5 + found / 20 : (before() + found) / 20;
  kelip.style.setProperty('--shine', shine);
  if (!pageDone() || !kelip.classList.contains('sad')) return;
  kelip.classList.remove('sad');
  kelip.classList.add('hop');
  kelip.firstElementChild.innerHTML = drawKelip(true);
}

function addLight(x, y, cover) {
  const button = put(make('button', 'light', cover ? `<svg class="cover" viewBox="0 0 100 100" aria-hidden="true">${COVERS[cover]}</svg>` : ''), x, y);
  button.style.setProperty('--wait', `${-(x % 7) * 0.4}s`);
  button.addEventListener('click', () => {
    if (button.dataset.n) return;
    button.dataset.n = ++found;
    play([[SCALE[found - 1], 0]]);
    if (!page().countAll) fly(button, before() + found - 1);
    const done = allFound();
    drawShine();
    drawWords();
    if (!done) return tell([{ text: String(found) }]);
    $('next').classList.add('ready');
    const count = [{ text: String(found) }, ...(page().countAll ? [] : [{ text: foundText() }])];
    tell(narrate ? [...count, ...storyParts(), askPart()] : count);
  });
  $('scene').append(button);
}

// The light floats over to its own place in the row of ten.
function fly(button, slot) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const from = button.getBoundingClientRect();
  const target = $('jar').children[slot];
  const to = target.getBoundingClientRect();
  const spark = make('i', 'spark');
  spark.style.left = from.left + from.width / 2 + 'px';
  spark.style.top = from.top + from.height / 2 + 'px';
  document.body.append(spark);
  const move = `translate(${to.left + to.width / 2 - from.left - from.width / 2}px, ${to.top + to.height / 2 - from.top - from.height / 2}px)`;
  spark.animate([{ transform: 'none' }, { transform: move }], { duration: 650, easing: 'ease-in-out' }).onfinish = () => spark.remove();
}

const allFound = () => Boolean(page()?.lights) && found === page().lights.length;
const pageDone = () => allFound() || chosen === 'good';
// Which of the page's words to show now: at first, after a poor choice, or once it is done.
const stage = () => (pageDone() ? 'Then' : chosen === 'oops' ? 'Oops' : '');
const foundText = () => (allFound() ? TEXT[lang].now(page().countAll ? found : before() + found) : '');

// A hyphen that never splits a word like kelip-kelip over two lines.
const whole = words => words.replaceAll('-', '\u2011');
const askText = () => (at === COVER ? STORY.together[lang] : at === END ? STORY.endAsk[lang] : page()[`${lang}${stage()}Ask`] || STORY[`ask${stage()}`][lang]);
// The words on this page now, split by who is speaking.
function pageParts() {
  const words = at === COVER ? STORY.title[lang] : at === END ? STORY.end[lang] : page()[lang + stage()];
  return words.split(' | ').map(part => {
    const [, who = '', text] = part.match(/^(?:([a-z]+):)?(.*)$/);
    return { who, text };
  });
}

/* ---------- Reading aloud ---------- */

const clearReading = () => all('.reading, .word.now').forEach(node => node.classList.remove('reading', 'now'));
function tell(parts) {
  clearReading();
  say(parts);
}
// Each part lights up while it is read. Devices that report every word get that word lit up too.
function storyParts() {
  return pageParts().map(({ who, text }, i) => {
    const node = $('text').children[i];
    return {
      text, ...SPEAKERS[who], onend: clearReading,
      onstart() {
        clearReading();
        node.classList.add('reading');
      },
      onword(index) {
        const words = [...node.querySelectorAll('.word')];
        words.forEach(word => word.classList.remove('now'));
        words.findLast(word => Number(word.dataset.at) <= index)?.classList.add('now');
      },
    };
  });
}
const askPart = () => ({ text: askText(), rate: 0.85, onend: clearReading, onstart() { clearReading(); $('ask').classList.add('reading'); } });
// The question comes with the words, unless there are lights to look for first.
const pageAloud = () => [...storyParts(), ...(page()?.lights && !allFound() ? [] : [askPart()]), ...choiceParts()];

/* ---------- Choosing kind words ---------- */

// Reads out what could be said, one bubble at a time, for children who can't read yet.
function choiceParts() {
  return all('#bubbles .bubble:not(:disabled)').map(node => ({
    text: node.lastElementChild.textContent, ...SPEAKERS[STORY.hero], onend: clearReading,
    onstart() { clearReading(); node.classList.add('reading'); },
  }));
}

function drawBubbles() {
  const p = page();
  const ending = at === END && STORY.words;
  $('bubbles').hidden = !(ending || (p?.choices && !pageDone()));
  $('bubbles').className = ending ? 'keep' : '';
  if (ending) {
    // All the kind words from the story, to tap and practise.
    $('bubbles').replaceChildren(...STORY.words.map(w => {
      const node = make('button', 'bubble', `<span aria-hidden="true">${w.pic}</span><span>${w[lang]}</span>`);
      node.addEventListener('click', () => tell([{ text: w[lang], ...SPEAKERS[STORY.hero], onstart: () => node.classList.add('reading'), onend: clearReading }]));
      return node;
    }));
    return;
  }
  if (!p?.choices) return;
  $('bubbles').replaceChildren(...order.map(which => {
    const [pic, words] = [p.choices[which].pic, p.choices[which][lang]];
    const node = make('button', 'bubble', `<span aria-hidden="true">${pic}</span><span>${words}</span>`);
    node.dataset.which = which;
    node.disabled = chosen === 'oops' && which === 'oops';
    node.addEventListener('click', () => choose(which));
    return node;
  }));
}

// Kind words make the friend happy. Others show how the friend feels, and then there is another try.
function choose(which) {
  chosen = which;
  const good = which === 'good';
  all('.friend:not(.kelip)').forEach(node => {
    if (node.dataset.name === STORY.hero) return;
    node.classList.toggle('shy', !good);
    node.classList.remove('hop');
    void node.offsetWidth;
    if (good) node.classList.add('hop');
  });
  if (good) play([[784, 0], [1047, 0.1], [1319, 0.2]], 0.35); else play([[659, 0], [587, 0.16]], 0.25);
  $('next').classList.toggle('ready', good);
  drawShine();
  drawWords();
  $('text').focus({ preventScroll: true });
  const words = [{ text: page().choices[which][lang], ...SPEAKERS[STORY.hero] }];
  tell(good ? [...storyParts(), askPart()] : [...words, ...storyParts(), askPart(), ...choiceParts()]);
}

// Every word can be tapped to hear it.
let shownText = '';
function drawStoryText() {
  const parts = pageParts();
  const key = JSON.stringify(parts);
  if (key === shownText) return;
  shownText = key;
  const nodes = parts.map(({ who, text }) => {
    const part = make('span', who && 'speech');
    for (const { 0: word, index } of text.matchAll(/\S+/g)) {
      const node = make('span', 'word');
      node.textContent = whole(word);
      node.dataset.at = index;
      node.addEventListener('click', () => {
        tell([{ text: word.replace(/[“”.,!?]/g, ''), rate: 0.75, onstart: () => node.classList.add('now'), onend: clearReading }]);
      });
      part.append(...(index ? [' '] : []), node);
    }
    return part;
  });
  $('text').replaceChildren(...nodes.flatMap((node, i) => (i ? [' ', node] : [node])));
}

function drawWords() {
  const t = TEXT[lang];
  document.documentElement.lang = lang;
  document.title = `${STORY.title[lang]} | Cahaya Kecil`;
  all('[data-lang]').forEach(node => node.setAttribute('aria-pressed', node.dataset.lang === lang));
  $('home').setAttribute('aria-label', t.home);
  $('sound').setAttribute('aria-label', t.sound);
  $('sound').setAttribute('aria-pressed', soundOn);
  $('sound').firstElementChild.textContent = soundOn ? '🔔' : '🔕';

  drawStoryText();
  drawBubbles();
  $('ask').lastElementChild.textContent = whole(askText());
  $('found').textContent = foundText();
  // Only the games and stories are saved on the device, so there is no home page to go to without internet.
  $('home').hidden = !navigator.onLine;

  const inside = at > COVER && at < END;
  $('choices').hidden = inside;
  $('turn').hidden = !inside;
  $('listen').hidden = at === COVER && !mightSpeak();
  $('listen').firstElementChild.textContent = at === END ? '🔁' : '🔊';
  $('read').firstElementChild.textContent = at === END ? '🔢' : '📖';
  $('listen').lastElementChild.textContent = at === END ? t.restart : t.listen;
  $('read').lastElementChild.textContent = at === END ? t.games : t.read;
  $('back').setAttribute('aria-label', t.back);
  $('next').setAttribute('aria-label', t.next);
  $('again').setAttribute('aria-label', t.again);
  $('again').hidden = !mightSpeak();
  $('pages').setAttribute('aria-label', t.page(at + 1, END));

  const jar = Boolean(page()?.lights) && !page().countAll;
  $('jar').hidden = !jar;
  if (jar) {
    const total = before() + found;
    [...$('jar').children].forEach((slot, i) => slot.classList.toggle('on', i < total));
    $('jar').setAttribute('aria-label', t.jar(total));
  }
  all('.friend').forEach(node => node.setAttribute('aria-label', t.names[node.dataset.name]));
  all('.light').forEach(node => node.setAttribute('aria-label', node.dataset.n ? `${t.light} ${node.dataset.n}` : t.light));
}

// Where little lights glow in the tree at a happy moment.
const TREE = [[11, 42], [27, 22], [43, 12], [60, 14], [77, 27], [90, 44], [26, 53], [41, 36], [58, 38], [74, 52]];
// Where the ten pieces are blown to.
const BLOWN = [[8, 78], [14, 52], [26, 90], [36, 60], [44, 14], [70, 18], [80, 84], [88, 60], [94, 34], [92, 92]];

function go(to) {
  const forward = to > at;
  at = to;
  found = 0;
  chosen = '';
  if (Math.random() < 0.5) order.reverse();
  hush();
  const cover = at === COVER || at === END;
  const p = page() || STORY.cover;
  document.body.dataset.page = cover ? 'cover' : 'inside';
  $('scene').parentNode.classList.toggle('choosing', Boolean(p.choices || (at === END && STORY.words)));
  $('scene').className = p.party ? 'party' : '';
  // Friends walk in when the page turns, but not when going back.
  $('scene').classList.toggle('arriving', forward && !cover);
  $('scene').replaceChildren(make('div', 'place', `<svg viewBox="0 0 400 300" aria-hidden="true">${PLACES[p.place]}</svg>`));
  if (p.party) for (const [x, y] of TREE) $('scene').append(put(make('i', 'glow'), x, y));
  if (p.blown) for (const [x, y] of BLOWN) $('scene').append(put(make('i', 'glow blown'), x, y));
  for (const friend of p.friends || []) addFriend(...friend);
  for (const [thing, ...spot] of p.things || []) $('scene').append(put(make('i', 'thing', thing), ...spot));
  if (p.friend) addFriend(...p.friend);
  addFriend('kelip', ...p.kelip);
  for (const light of p.lights || []) addLight(...light, p.cover);
  drawShine();
  $('pages').replaceChildren(...STORY.pages.map((_, i) => make('i', i < at ? 'done' : i === at ? 'now' : '')));
  $('next').classList.toggle('ready', !p.lights && !p.choices);
  drawWords();
  tendNight();
  window.scrollTo(0, 0);
  $('text').focus({ preventScroll: true });
  if (p.blown) whoosh();
  if (narrate && at > COVER) tell(pageAloud());
  else if (p.friend) VOICES[p.friend[0]]();
}

/* ---------- Buttons ---------- */

$('listen').addEventListener('click', () => {
  if (at === END) return go(COVER);
  narrate = true;
  go(0);
});
$('read').addEventListener('click', () => {
  if (at === END) { location.href = '../learning-game/'; return; }
  narrate = false;
  go(0);
});
$('next').addEventListener('click', () => {
  if (at + 1 === END - 1) play([[1047, 0], [1319, 0.15], [1568, 0.3], [2093, 0.5]]); // Kelip lights up again
  else play([[784, 0]], 0.2);
  go(at + 1);
});
$('back').addEventListener('click', () => go(at - 1));
$('again').addEventListener('click', () => tell(storyParts()));
$('ask').addEventListener('click', () => tell([askPart()]));
all('[data-lang]').forEach(node => node.addEventListener('click', () => {
  lang = node.dataset.lang;
  store.set('lang', lang);
  hush();
  drawWords();
  if (narrate && page()) tell(pageAloud());
}));
$('sound').addEventListener('click', () => {
  soundOn = !soundOn;
  store.set('sound', soundOn ? 'on' : 'off');
  hush();
  clearReading();
  dropAudio();
  badVoices.clear();
  VOICES.kelip();
  drawWords();
});
// Some browsers load their voices a moment after the page.
synth?.addEventListener?.('voiceschanged', drawWords);
addEventListener('online', drawWords);
addEventListener('offline', drawWords);

$('jar').replaceChildren(...Array.from({ length: 10 }, () => make('i')));
go(COVER);

// Saves the story on the device, so it can be read without internet.
if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(() => { });
