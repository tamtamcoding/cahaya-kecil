'use strict';

// Each page has a place, who is in it, and the little lights to find there.
// Places are percentages of the picture: [across, down], and for friends also how wide.
const STORY = {
  title: { en: 'Kelip and the Lost Light', ms: 'Kelip dan Cahaya yang Hilang' },
  end: { en: 'The end', ms: 'Tamat' },
  endAsk: { en: 'Who helped you today?', ms: 'Siapa yang tolong awak hari ini?' },
  pages: [
    {
      place: 'river', kelip: [50, 40, 34, 'lit'],
      en: 'Night has come to the river. Kelip the firefly glows bright.', enAsk: 'What can you see by the river?',
      ms: 'Malam sudah tiba di tepi sungai. Kelip si kelip-kelip bercahaya terang.', msAsk: 'Apa yang awak nampak di tepi sungai?',
    },
    {
      place: 'wind', kelip: [57, 62, 32, 'sad'],
      en: 'Whoosh! The wind blows hard. Kelip’s light is gone!', enAsk: 'How does Kelip feel?',
      ms: 'Wuuus! Angin bertiup kuat. Cahaya Kelip sudah hilang!', msAsk: 'Apa perasaan Kelip?',
    },
    {
      place: 'pond', friend: ['frog', 35, 58, 42], kelip: [65, 25, 18, 'sad'], lights: [[78, 74]],
      en: '“I found 1 little light,” says Frog.', enAsk: 'Where did Frog find it?',
      ms: '“Saya jumpa 1 cahaya kecil,” kata Katak.', msAsk: 'Di mana Katak menjumpainya?',
    },
    {
      place: 'bank', friend: ['turtle', 30, 62, 46], kelip: [66, 28, 18, 'sad'], lights: [[70, 78], [87, 70]],
      en: '“I found 2 more,” says Turtle.', enAsk: 'Who else could help?',
      ms: '“Saya jumpa 2 lagi,” kata Kura-kura.', msAsk: 'Siapa lagi yang boleh tolong?',
    },
    {
      place: 'grass', friend: ['mousedeer', 36, 54, 48], kelip: [68, 28, 18, 'sad'], lights: [[10, 72], [64, 68], [86, 76]],
      en: '“I found 3 more,” says Mousedeer.', enAsk: 'Why are the friends helping Kelip?',
      ms: '“Saya jumpa 3 lagi,” kata Kancil.', msAsk: 'Kenapa kawan-kawan tolong Kelip?',
    },
    {
      place: 'branch', friend: ['owl', 48, 51, 44], kelip: [18, 34, 18, 'sad'], lights: [[24, 63], [72, 60], [70, 28], [90, 58]],
      en: '“I found 4 more,” says Owl.', enAsk: 'Is that enough light for Kelip?',
      ms: '“Saya jumpa 4 lagi,” kata Burung Hantu.', msAsk: 'Cukupkah cahaya untuk Kelip?',
    },
    {
      place: 'river', kelip: [50, 74, 22, 'hope'], countAll: true,
      lights: [[11, 42], [27, 22], [43, 12], [60, 14], [77, 27], [90, 44], [26, 53], [41, 36], [58, 38], [74, 52]],
      en: 'How many little lights are there now? Let’s count them all!', enAsk: 'Can you show me 10 fingers?',
      ms: 'Ada berapa cahaya kecil semuanya? Jom kira!', msAsk: 'Boleh tunjuk 10 jari?',
    },
    {
      place: 'river', kelip: [50, 40, 44, 'lit'], friends: [['turtle', 11, 80, 22], ['frog', 32, 85, 19], ['mousedeer', 69, 80, 24], ['owl', 89, 79, 21]], party: true,
      en: 'Kelip is glowing again! “Thank you, my friends!”', enAsk: 'How does Kelip feel now?',
      ms: 'Kelip bercahaya semula! “Terima kasih, kawan-kawan!”', msAsk: 'Apa perasaan Kelip sekarang?',
    },
  ],
};

const TEXT = {
  en: {
    listen: 'Read to me', read: 'I will read', again: 'Read this page', restart: 'Read again', games: 'Play the games', back: 'Back', next: 'Next page',
    home: 'Cahaya Kecil home page', sound: 'Sound', together: 'A story to read and count together', light: 'Little light',
    now: n => (n === 1 ? 'Now there is 1 light.' : `Now there are ${n} lights.`), all: 'Ten little lights!', page: (n, all) => `Page ${n} of ${all}`, jar: n => `Lights found: ${n} of 10`,
    names: { kelip: 'Kelip', frog: 'Frog', turtle: 'Turtle', mousedeer: 'Mousedeer', owl: 'Owl' },
  },
  ms: {
    listen: 'Bacakan untuk saya', read: 'Kita baca sendiri', again: 'Baca halaman ini', restart: 'Baca sekali lagi', games: 'Main permainan', back: 'Kembali', next: 'Halaman seterusnya',
    home: 'Laman utama Cahaya Kecil', sound: 'Bunyi', together: 'Cerita untuk dibaca dan dikira bersama', light: 'Cahaya kecil',
    now: n => `Sekarang ada ${n} cahaya.`, all: 'Sepuluh cahaya kecil!', page: (n, all) => `Halaman ${n} daripada ${all}`, jar: n => `Cahaya dijumpai: ${n} daripada 10`,
    names: { kelip: 'Kelip', frog: 'Katak', turtle: 'Kura-kura', mousedeer: 'Kancil', owl: 'Burung Hantu' },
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
  const happy = look !== 'sad';
  const art = name === 'kelip' ? drawKelip(look === 'lit', happy) : FRIENDS[name];
  const button = put(make('button', `friend ${name} ${look || ''}`, `<svg viewBox="0 0 100 100" aria-hidden="true">${art}</svg>`), x, y, w);
  button.dataset.name = name;
  button.addEventListener('click', () => {
    if (look === 'sad') play([[659, 0], [587, 0.16]], 0.3); else VOICES[name]();
    button.classList.remove('hop');
    void button.offsetWidth; // restarts the movement
    button.classList.add('hop');
  });
  $('scene').append(button);
}

function addLight(x, y) {
  const button = put(make('button', 'light'), x, y);
  button.style.setProperty('--wait', `${-(x % 7) * 0.4}s`);
  button.addEventListener('click', () => {
    if (button.dataset.n) return;
    button.dataset.n = ++found;
    play([[SCALE[found - 1], 0]]);
    if (!page().countAll) fly(button, before() + found - 1);
    const done = found === page().lights.length;
    say(done ? `${found}. ${foundText()}` : String(found));
    if (done) {
      $('next').classList.add('ready');
      if (page().countAll) all('.friend.kelip').forEach(node => node.classList.add('lit', 'hop'));
    }
    drawWords();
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

function foundText() {
  if (!page()?.lights || found < page().lights.length) return '';
  return page().countAll ? TEXT[lang].all : TEXT[lang].now(before() + found);
}

const pageText = () => (at === COVER ? STORY.title[lang] : at === END ? STORY.end[lang] : page()[lang]);

function drawWords() {
  const t = TEXT[lang];
  document.documentElement.lang = lang;
  document.title = `${STORY.title[lang]} | Cahaya Kecil`;
  all('[data-lang]').forEach(node => node.setAttribute('aria-pressed', node.dataset.lang === lang));
  $('home').setAttribute('aria-label', t.home);
  $('sound').setAttribute('aria-label', t.sound);
  $('sound').setAttribute('aria-pressed', soundOn);
  $('sound').firstElementChild.textContent = soundOn ? '🔔' : '🔕';

  // A hyphen that never splits a word like kelip-kelip over two lines.
  const whole = words => words.replaceAll('-', '\u2011');
  $('text').textContent = whole(pageText());
  $('ask').lastElementChild.textContent = whole(at === COVER ? t.together : at === END ? STORY.endAsk[lang] : page()[lang + 'Ask']);
  $('found').textContent = foundText();
  $('found').hidden = !page()?.lights;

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

function go(to) {
  at = to;
  found = 0;
  hush();
  const cover = at === COVER || at === END;
  const p = page() || { place: 'river', kelip: [50, 40, 44, 'lit'] };
  document.body.dataset.page = cover ? 'cover' : 'inside';
  $('scene').className = p.party || cover ? 'party' : '';
  $('scene').replaceChildren(make('div', 'place', `<svg viewBox="0 0 400 300" aria-hidden="true">${PLACES[p.place]}</svg>`));
  if (p.party || cover) for (const [x, y] of STORY.pages.find(q => q.countAll).lights) $('scene').append(put(make('i', 'glow'), x, y));
  for (const friend of p.friends || []) addFriend(...friend);
  if (p.friend) addFriend(...p.friend);
  addFriend('kelip', ...p.kelip);
  for (const light of p.lights || []) addLight(...light);
  $('pages').replaceChildren(...STORY.pages.map((_, i) => make('i', i < at ? 'done' : i === at ? 'now' : '')));
  $('next').classList.toggle('ready', !p.lights);
  drawWords();
  tendNight();
  window.scrollTo(0, 0);
  $('text').focus({ preventScroll: true });
  if (narrate && at > COVER) say(pageText());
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
$('again').addEventListener('click', () => say(pageText()));
all('[data-lang]').forEach(node => node.addEventListener('click', () => {
  lang = node.dataset.lang;
  store.set('lang', lang);
  hush();
  drawWords();
  if (narrate && page()) say(pageText());
}));
$('sound').addEventListener('click', () => {
  soundOn = !soundOn;
  store.set('sound', soundOn ? 'on' : 'off');
  hush();
  dropAudio();
  badVoices.clear();
  VOICES.kelip();
  drawWords();
});
// Some browsers load their voices a moment after the page.
synth?.addEventListener?.('voiceschanged', drawWords);

$('jar').replaceChildren(...Array.from({ length: 10 }, () => make('i')));
go(COVER);
