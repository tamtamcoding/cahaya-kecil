'use strict';

// The Buy Me a Coffee page.
// The support section stays hidden while this is empty.
const COFFEE_LINK = 'https://buymeacoffee.com/timtamtumtech';

const TEXT = {
  en: {
    title: 'Cahaya Kecil | Free maths games for ages 4 to 5',
    headline: 'Every little light can learn to count.',
    intro: 'Free maths games for ages 4 to 5, in English and Bahasa Melayu.',
    play: 'Play now',
    tap: 'Tap the fireflies to light them up', all: 'All 10 are glowing! Tap to start again', light: 'Firefly', sound: 'Sound',
    gamesTitle: 'Eight games to grow with',
    games: ['Count up to 10', 'Match a number to a group', 'Find the missing number', 'See which has more', 'Add two groups', 'Take some away', 'Work out what comes next', 'Name the shapes'],
    parentsTitle: 'For grown-ups',
    facts: [
      ['No ads, no sign-up', 'Open it and play. Progress is saved only on your device.'],
      ['Follows your child', 'Games get harder after a few right answers and easier after a few misses.'],
      ['Mistakes are part of it', 'A wrong answer shows your child how to work it out, then lets them try again.'],
      ['Works without internet', 'Open the game once, and after that you can play it offline.'],
    ],
    coffeeTitle: 'Help keep the light on',
    coffeeText: 'Cahaya Kecil is free for every child. If your family enjoys it, you can help me make more.',
    coffeeButton: 'Buy me a coffee',
  },
  ms: {
    title: 'Cahaya Kecil | Permainan matematik percuma untuk umur 4 hingga 5 tahun',
    headline: 'Setiap cahaya kecil boleh belajar mengira.',
    intro: 'Permainan matematik percuma untuk umur 4 hingga 5 tahun, dalam Bahasa Melayu dan Inggeris.',
    play: 'Main sekarang',
    tap: 'Sentuh kelip-kelip untuk menyalakannya', all: 'Semua 10 menyala! Sentuh untuk mula semula', light: 'Kelip-kelip', sound: 'Bunyi',
    gamesTitle: 'Lapan permainan untuk si kecil',
    games: ['Kira hingga 10', 'Padankan nombor dengan kumpulan', 'Cari nombor yang hilang', 'Lihat mana lebih banyak', 'Tambah dua kumpulan', 'Tolak sebahagian', 'Teka apa yang seterusnya', 'Namakan bentuk'],
    parentsTitle: 'Untuk ibu bapa',
    facts: [
      ['Tiada iklan, tiada pendaftaran', 'Buka dan terus main. Kemajuan disimpan pada peranti anda sahaja.'],
      ['Ikut tahap anak anda', 'Permainan jadi lebih sukar selepas beberapa jawapan betul, dan lebih mudah selepas beberapa kesilapan.'],
      ['Belajar daripada kesilapan', 'Jawapan salah menunjukkan cara mengira, kemudian anak anda boleh cuba lagi.'],
      ['Boleh main tanpa internet', 'Buka permainan sekali, dan selepas itu ia boleh dimainkan tanpa internet.'],
    ],
    coffeeTitle: 'Bantu cahaya ini terus menyala',
    coffeeText: 'Cahaya Kecil percuma untuk setiap anak. Jika keluarga anda menyukainya, anda boleh bantu saya menghasilkan lebih banyak lagi.',
    coffeeButton: 'Belanja saya kopi',
  },
};
// Picture and colour for each game, in the same order as the words above.
const GAMES = [['🐥🐥🐥', '#ffc93c'], ['5', '#ff9d8a'], ['1 2 ?', '#6ed3cf'], ['🍌 | 🍌🍌', '#8dbbff'], ['🍎+🍎', '#7fd8a4'], ['🎈🎈−🎈', '#ffb066'], ['🐸🌼🐸?', '#c9abf7'], ['🔺🔵', '#f9a8d0']];
// Where the fireflies sit in the tree, in percent.
const LIGHTS = [[12, 40], [28, 22], [45, 12], [62, 18], [80, 30], [20, 60], [37, 42], [54, 34], [70, 50], [88, 54]];

const $ = id => document.getElementById(id);
const all = selector => [...document.querySelectorAll(selector)];
const el = (tag, text) => Object.assign(document.createElement(tag), { textContent: text ?? '' });

// Shares the language choice with the game.
const KEY = 'learning-game:lang';
let lang;
try { lang = localStorage.getItem(KEY); } catch { /* private mode */ }
lang ||= (navigator.language || '').toLowerCase().split('-')[0];
if (!TEXT[lang]) lang = 'en';
let lit = 0;
const SOUND_KEY = 'learning-game:sound';
let soundOn = true;
try { soundOn = localStorage.getItem(SOUND_KEY) !== 'off'; } catch { /* private mode */ }

/* ---------- Night sounds, made in the browser so there are no files to load ---------- */

const AudioContextClass = window.AudioContext || window.webkitAudioContext;
const NIGHT_SECONDS = 12;
const SCALE = [523, 587, 659, 784, 880, 1047, 1175, 1319, 1568, 1760];
let audio = null;

// Two crickets, one on each side, over soft water. Ends where it starts, so it can repeat.
function makeNight(context) {
  const rate = 22050;
  const length = rate * NIGHT_SECONDS;
  const buffer = context.createBuffer(2, length, rate);
  const crickets = [
    { pitch: 4100, every: 1.5, pulses: 4, loud: 0.16, sides: [1, 0.3] },
    { pitch: 3500, every: 2.4, pulses: 3, loud: 0.11, sides: [0.25, 1] },
  ];
  for (let side = 0; side < 2; side++) {
    const data = buffer.getChannelData(side);
    // Water: noise with the sharpness taken off, rising and falling slowly.
    let slow = 0;
    let slower = 0;
    const overlap = rate;
    const water = new Float32Array(length + overlap);
    for (let i = 0; i < water.length; i++) {
      slow += 0.35 * (Math.random() * 2 - 1 - slow);
      slower += 0.08 * (slow - slower);
      water[i] = slow - slower;
    }
    for (let i = 0; i < length; i++) {
      // The end is blended into the beginning so there is no click.
      const blend = Math.min(1, i / overlap);
      const noise = water[i] * Math.sqrt(blend) + (i < overlap ? water[length + i] * Math.sqrt(1 - blend) : 0);
      const swell = 0.7 + 0.3 * Math.sin((2 * Math.PI * 2 * i) / length + side);
      data[i] = noise * swell * 0.12;
    }
    for (const { pitch, every, pulses, loud, sides } of crickets) {
      for (let at = 0.4; at < NIGHT_SECONDS - 0.5; at += every) {
        for (let p = 0; p < pulses; p++) {
          const from = Math.floor((at + p * 0.045) * rate);
          const long = Math.floor(0.03 * rate);
          for (let i = 0; i < long; i++) {
            data[from + i] += Math.sin((2 * Math.PI * pitch * i) / rate) * Math.sin((Math.PI * i) / long) ** 2 * loud * sides[side];
          }
        }
      }
    }
  }
  return buffer;
}

function stopSound() {
  const old = audio;
  audio = null;
  old?.close().catch(() => { });
  drawSound();
}

// The bell rings only while there is something to hear.
function drawSound() {
  $('sound').setAttribute('aria-pressed', Boolean(audio));
  $('sound').firstElementChild.textContent = audio ? '🔔' : '🔕';
}

// True when a phone has paused the sound, or says it is playing while its clock stands still.
function soundIsStuck() {
  const now = performance.now();
  if (now - audio.madeAt < 1000) return false; // still starting up
  if (audio.state !== 'running') return true;
  const last = audio.lastClock;
  audio.lastClock = { at: now, time: audio.currentTime };
  return Boolean(last && now - last.at > 500 && last.time === audio.currentTime);
}

// Browsers only allow sound to start from a tap. Also replaces sound that a phone has paused.
function startSound() {
  if (!soundOn || !AudioContextClass) return;
  if (audio && soundIsStuck()) stopSound();
  if (audio) return;
  // Tells iPhones this is something to listen to, so silent mode doesn't mute it.
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch { /* older phones */ }
  const fresh = audio = new AudioContextClass();
  fresh.madeAt = performance.now();
  fresh.onstatechange = () => { if (fresh === audio && fresh.state !== 'running') fresh.resume().catch(() => { }); };
  fresh.resume().catch(() => { });
  drawSound();
  const night = audio.createBufferSource();
  night.buffer = makeNight(audio);
  night.loop = true;
  const volume = audio.createGain();
  volume.gain.setValueAtTime(0, audio.currentTime);
  volume.gain.linearRampToValueAtTime(1, audio.currentTime + 1.5);
  night.connect(volume).connect(audio.destination);
  night.start();
}

// The same rising notes as the games, and as loud.
function chime(n) {
  if (!audio) return;
  for (const [multiple, loud, long] of [[1, 0.4, 0.8], [2, 0.12, 0.4], [4, 0.08, 0.12]]) {
    const at = audio.currentTime + 0.02;
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.frequency.value = SCALE[n - 1] * multiple;
    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.exponentialRampToValueAtTime(loud, at + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + long);
    osc.connect(gain).connect(audio.destination);
    osc.start(at);
    osc.stop(at + long + 0.02);
  }
}

document.addEventListener('visibilitychange', () => { if (document.hidden) stopSound(); });
window.addEventListener('pagehide', stopSound);
// Any tap on the page starts it, except the bell, which decides for itself, and links, which leave.
document.addEventListener('click', event => { if (!event.target.closest('#sound, a')) startSound(); }, true);


function drawCount() {
  const t = TEXT[lang];
  $('count').textContent = lit === 0 ? t.tap : lit === LIGHTS.length ? t.all : lit;
  $('count').classList.toggle('number', lit > 0 && lit < LIGHTS.length);
  all('.light').forEach(b => b.setAttribute('aria-label', b.dataset.n ? `${t.light} ${b.dataset.n}` : t.light));
}

function draw() {
  const t = TEXT[lang];
  document.documentElement.lang = lang;
  document.title = t.title;
  all('[data-text]').forEach(node => { node.textContent = t[node.dataset.text]; });
  all('[data-lang]').forEach(node => node.setAttribute('aria-pressed', node.dataset.lang === lang));
  $('games').replaceChildren(...t.games.map((words, i) => {
    const row = el('li');
    const art = el('span', GAMES[i][0]);
    art.setAttribute('aria-hidden', 'true');
    art.style.background = GAMES[i][1];
    row.append(art, words);
    return row;
  }));
  $('facts').replaceChildren(...t.facts.map(([name, words]) => {
    const row = el('div');
    row.append(el('dt', name), el('dd', words));
    return row;
  }));
  $('sound').setAttribute('aria-label', t.sound);
  drawSound();
  drawCount();
}

LIGHTS.forEach(([x, y], i) => {
  const button = el('button');
  button.className = 'light';
  button.style.cssText = `left:${x}%;top:${y}%;--wait:${(i * 0.7) % 3}s`;
  button.addEventListener('click', () => {
    if (lit === LIGHTS.length) {
      lit = 0;
      all('.light').forEach(b => delete b.dataset.n);
    } else if (!button.dataset.n) {
      button.dataset.n = ++lit;
      chime(lit);
    }
    drawCount();
  });
  $('lights').append(button);
});

all('[data-lang]').forEach(node => node.addEventListener('click', () => {
  lang = node.dataset.lang;
  try { localStorage.setItem(KEY, lang); } catch { /* private mode */ }
  draw();
}));

$('sound').addEventListener('click', () => {
  soundOn = !audio || soundIsStuck();
  try { localStorage.setItem(SOUND_KEY, soundOn ? 'on' : 'off'); } catch { /* private mode */ }
  stopSound();
  startSound();
});

if (COFFEE_LINK) {
  $('coffee').href = COFFEE_LINK;
  $('support').hidden = false;
}
draw();
