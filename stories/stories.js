'use strict';

// Each page has a place, who is in it, and the little lights to find there.
// Places are percentages of the picture: [across, down], and for friends also how wide.
// "|" splits the words where the reading voice changes, and "frog:" says whose voice it is.
// "Then" is what happens once every light on the page is found.
const STORY = {
  title: { en: 'Kelip and the Lost Light', ms: 'Kelip dan Cahaya yang Hilang' },
  end: { en: 'The end', ms: 'Tamat' },
  endAsk: { en: 'Who helped you today?', ms: 'Siapa yang tolong awak hari ini?' },
  pages: [
    {
      place: 'river', kelip: [50, 40, 34, 'lit'],
      en: 'Night has come to the river. | Kelip the firefly shines the brightest of all.', enAsk: 'What can you see by the river?',
      ms: 'Malam sudah tiba di tepi sungai. | Kelip si kelip-kelip bersinar paling terang.', msAsk: 'Apa yang awak nampak di tepi sungai?',
    },
    {
      place: 'wind', kelip: [57, 62, 32, 'sad'], blown: true,
      en: 'Whoosh! goes the wind. | Kelip’s light breaks into ten little lights, and they all blow away!', enAsk: 'How does Kelip feel?',
      ms: 'Wuuus! Angin bertiup kuat. | Cahaya Kelip berpecah menjadi sepuluh cahaya kecil, lalu terbang jauh!', msAsk: 'Apa perasaan Kelip?',
    },
    {
      place: 'pond', friend: ['frog', 35, 58, 42], kelip: [65, 25, 18, 'sad'], cover: 'pad', lights: [[79, 74]],
      en: 'frog:“Don’t cry, Kelip!” | says Frog. | frog:“I saw 1 light hide under a lily pad.”', enAsk: 'Can you find it?',
      ms: 'frog:“Jangan menangis, Kelip!” | kata Katak. | frog:“Saya nampak 1 cahaya di bawah daun teratai.”', msAsk: 'Boleh awak cari?',
      enThen: 'kelip:“Is that enough?” | asks Kelip. | frog:“Not yet!” | says Frog. | frog:“Let’s keep looking!”', enThenAsk: 'Say it with Frog: “Not yet!”',
      msThen: 'kelip:“Sudah cukup?” | tanya Kelip. | frog:“Belum lagi!” | kata Katak. | frog:“Jom cari lagi!”', msThenAsk: 'Sebut dengan Katak: “Belum lagi!”',
    },
    {
      place: 'bank', friend: ['turtle', 30, 62, 46], kelip: [66, 28, 18, 'sad'], cover: 'stone', lights: [[68, 80], [87, 72]],
      en: 'Slowly, slowly, here comes Turtle. | turtle:“I saw 2 lights hide behind the stones.”', enAsk: 'Can you walk slowly like Turtle?',
      ms: 'Perlahan-lahan, Kura-kura pun datang. | turtle:“Saya nampak 2 cahaya di sebalik batu.”', msAsk: 'Boleh awak berjalan perlahan macam Kura-kura?',
      enThen: 'kelip:“Is that enough?” | asks Kelip. | turtle:“Not yet!” | says Turtle. | turtle:“Let’s keep looking!”', enThenAsk: 'Say it with Turtle: “Not yet!”',
      msThen: 'kelip:“Sudah cukup?” | tanya Kelip. | turtle:“Belum lagi!” | kata Kura-kura. | turtle:“Jom cari lagi!”', msThenAsk: 'Sebut dengan Kura-kura: “Belum lagi!”',
    },
    {
      place: 'grass', friend: ['mousedeer', 36, 54, 48], kelip: [68, 28, 18, 'sad'], cover: 'tuft', lights: [[10, 74], [64, 72], [87, 78]],
      en: 'Hop, hop, hop! Here comes clever Mousedeer. | mousedeer:“I saw 3 lights hide in the grass!”', enAsk: 'Why are the friends helping Kelip?',
      ms: 'Hop, hop, hop! Sang Kancil yang cerdik pun tiba. | mousedeer:“Saya nampak 3 cahaya di dalam rumput!”', msAsk: 'Kenapa kawan-kawan tolong Kelip?',
      enThen: 'kelip:“Is that enough?” | asks Kelip. | mousedeer:“Not yet!” | says Mousedeer. | mousedeer:“Let’s keep looking!”', enThenAsk: 'Say it with Mousedeer: “Not yet!”',
      msThen: 'kelip:“Sudah cukup?” | tanya Kelip. | mousedeer:“Belum lagi!” | kata Sang Kancil. | mousedeer:“Jom cari lagi!”', msThenAsk: 'Sebut dengan Sang Kancil: “Belum lagi!”',
    },
    {
      place: 'branch', friend: ['owl', 48, 51, 44], kelip: [18, 34, 18, 'sad'], cover: 'leaves', lights: [[21, 70], [74, 72], [80, 45], [92, 64]],
      en: 'owl:“Hoo, hoo!” | calls Owl from the tree. | owl:“I saw 4 lights hide behind the leaves.”', enAsk: 'Can you hoot like Owl?',
      ms: 'owl:“Huu, huu!” | panggil Burung Hantu dari atas pokok. | owl:“Saya nampak 4 cahaya di sebalik daun.”', msAsk: 'Boleh awak buat bunyi Burung Hantu?',
      enThen: 'kelip:“Is that enough?” | asks Kelip. | owl:“Let’s count them and see!” | says Owl.', enThenAsk: 'How many do you think there are?',
      msThen: 'kelip:“Sudah cukup?” | tanya Kelip. | owl:“Jom kira dan tengok!” | kata Burung Hantu.', msThenAsk: 'Agak-agak, ada berapa semuanya?',
    },
    {
      place: 'river', kelip: [50, 74, 22, 'sad'], countAll: true,
      lights: [[11, 42], [27, 22], [43, 12], [60, 14], [77, 27], [90, 44], [26, 53], [41, 36], [58, 38], [74, 52]],
      en: 'Everyone counts together. | How many little lights are there?', enAsk: 'Can you show me 10 fingers?',
      ms: 'Semua kawan mengira bersama-sama. | Ada berapa cahaya kecil?', msAsk: 'Boleh tunjuk 10 jari?',
      enThen: 'all:“Ten!” | shout the friends. | all:“Yes! That is enough!”', enThenAsk: 'Shout it together: “Ten!”',
      msThen: 'all:“Sepuluh!” | jerit kawan-kawan. | all:“Ya! Sudah cukup!”', msThenAsk: 'Jerit sama-sama: “Sepuluh!”',
    },
    {
      place: 'river', kelip: [50, 40, 44, 'lit'], friends: [['turtle', 11, 80, 22], ['frog', 32, 85, 19], ['mousedeer', 69, 80, 24], ['owl', 89, 79, 21]], party: true,
      en: 'Kelip shines again, brighter than the moon! | kelip:“Thank you, my friends. I shine because of you.”', enAsk: 'How does Kelip feel now?',
      ms: 'Kelip bersinar semula, lebih terang daripada bulan! | kelip:“Terima kasih, kawan-kawan. Saya bersinar kerana kamu semua.”', msAsk: 'Apa perasaan Kelip sekarang?',
    },
  ],
};

// How each friend sounds when the device reads. Everything else is the storyteller.
const SPEAKERS = {
  '': { rate: 0.85 }, kelip: { pitch: 1.6, rate: 0.9 }, frog: { pitch: 0.7, rate: 0.95 }, turtle: { pitch: 0.75, rate: 0.7 },
  mousedeer: { pitch: 1.35, rate: 1 }, owl: { pitch: 0.9, rate: 0.75 }, all: { pitch: 1.25, rate: 0.95 },
};

const TEXT = {
  en: {
    listen: 'Read to me', read: 'I will read', again: 'Read this page', restart: 'Read again', games: 'Play the games', back: 'Back', next: 'Next page',
    home: 'Cahaya Kecil home page', sound: 'Sound', together: 'A hide-and-seek story to read and count together', light: 'Little light',
    now: n => (n === 1 ? 'Now there is 1 light.' : `Now there are ${n} lights.`), page: (n, all) => `Page ${n} of ${all}`, jar: n => `Lights found: ${n} of 10`,
    names: { kelip: 'Kelip', frog: 'Frog', turtle: 'Turtle', mousedeer: 'Mousedeer', owl: 'Owl' },
  },
  ms: {
    listen: 'Bacakan untuk saya', read: 'Kita baca sendiri', again: 'Baca halaman ini', restart: 'Baca sekali lagi', games: 'Main permainan', back: 'Kembali', next: 'Halaman seterusnya',
    home: 'Laman utama Cahaya Kecil', sound: 'Bunyi', together: 'Cerita sorok-sorok untuk dibaca dan dikira bersama', light: 'Cahaya kecil',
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
    volume.gain.value = 0.5;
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
  const shine = !p || p.kelip[3] === 'lit' ? 1 : p.countAll ? 0.5 + found / 20 : (before() + found) / 20;
  kelip.style.setProperty('--shine', shine);
  if (!allFound() || !kelip.classList.contains('sad')) return;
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
const foundText = () => (allFound() ? TEXT[lang].now(page().countAll ? found : before() + found) : '');

// A hyphen that never splits a word like kelip-kelip over two lines.
const whole = words => words.replaceAll('-', '\u2011');
const askText = () => (at === COVER ? TEXT[lang].together : at === END ? STORY.endAsk[lang] : page()[lang + (allFound() ? 'ThenAsk' : 'Ask')]);
// The words on this page now, split by who is speaking.
function pageParts() {
  const words = at === COVER ? STORY.title[lang] : at === END ? STORY.end[lang] : page()[lang + (allFound() ? 'Then' : '')];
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
const pageAloud = () => [...storyParts(), ...(page()?.lights && !allFound() ? [] : [askPart()])];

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

// Where the ten pieces are blown to.
const BLOWN = [[8, 78], [14, 52], [26, 90], [36, 60], [44, 14], [70, 18], [80, 84], [88, 60], [94, 34], [92, 92]];

function go(to) {
  const forward = to > at;
  at = to;
  found = 0;
  hush();
  const cover = at === COVER || at === END;
  const p = page() || { place: 'river', kelip: [50, 40, 44, 'lit'] };
  document.body.dataset.page = cover ? 'cover' : 'inside';
  $('scene').className = p.party || cover ? 'party' : '';
  // Friends walk in when the page turns, but not when going back.
  $('scene').classList.toggle('arriving', forward && !cover);
  $('scene').replaceChildren(make('div', 'place', `<svg viewBox="0 0 400 300" aria-hidden="true">${PLACES[p.place]}</svg>`));
  if (p.party || cover) for (const [x, y] of STORY.pages.find(q => q.countAll).lights) $('scene').append(put(make('i', 'glow'), x, y));
  if (p.blown) for (const [x, y] of BLOWN) $('scene').append(put(make('i', 'glow blown'), x, y));
  for (const friend of p.friends || []) addFriend(...friend);
  if (p.friend) addFriend(...p.friend);
  addFriend('kelip', ...p.kelip);
  for (const light of p.lights || []) addLight(...light, p.cover);
  drawShine();
  $('pages').replaceChildren(...STORY.pages.map((_, i) => make('i', i < at ? 'done' : i === at ? 'now' : '')));
  $('next').classList.toggle('ready', !p.lights);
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
