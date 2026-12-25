'use strict';

// The Buy Me a Coffee page.
// The support section stays hidden while this is empty.
const COFFEE_LINK = 'https://buymeacoffee.com/timtamtumtech';

// Where people can say what they think or report a wrong word, such as a form or a post.
// The link stays hidden while this is empty.
const FEEDBACK_LINK = '';

const TEXT = {
  en: {
    title: 'Cahaya Kecil | Free maths, stories and languages for ages 4 to 5',
    headline: 'Every little light can learn to count.',
    intro: 'Free maths games, stories and first words in English, Jawi, Chinese and Hindi, for ages 4 to 5.',
    play: 'Play now', stories: 'Stories', languages: 'Languages',
    openIn: 'To hear the voices, open this page in Chrome or Safari.',
    tap: 'Tap the fireflies to light them up', all: 'All 10 are glowing! Tap to start again', light: 'Firefly', sound: 'Sound',
    gamesTitle: 'Eight games to grow with',
    games: ['Count up to 20', 'Match a number to a group', 'Find the missing number', 'See which has more', 'Add two groups', 'Take some away', 'Work out what comes next', 'Name the shapes'],
    storyTitle: 'Stories to share', storyName: 'Kelip and the Lost Light',
    storyText: 'The wind has blown Kelip’s light away! Find the ten little lights hiding by the river, and count them together.',
    friendsName: 'Mousedeer Makes Friends', friendsText: 'Mousedeer is new by the river. Help him choose kind words, from “How are you?” to “I’m sorry”.',
    languagesTitle: 'Learn languages with Kelip', englishName: 'English',
    englishText: 'Hear first words, play listening games, then jump like a frog when Kelip says so!',
    jawiName: 'Jawi', jawiText: 'Meet 24 letters, spot them by their dots, and trace them with a glowing finger.',
    chineseName: 'Chinese', chineseText: '48 first Mandarin words with pinyin, from “hello” to “ten”.',
    hindiName: 'Hindi', hindiText: 'The same first words in Hindi, with help in English, Malay or Chinese.',
    checking: 'Jawi, Chinese and Hindi are new, and their words are still being checked.', feedback: 'See a mistake? Tell me',
    parentsTitle: 'For grown-ups',
    facts: [
      ['No ads, no sign-up', 'Open it and play. Progress is saved only on your device.'],
      ['Follows your child', 'Games get harder after a few right answers and easier after a few misses.'],
      ['Mistakes are part of it', 'A wrong answer shows your child how to work it out, then lets them try again.'],
      ['Works without internet', 'Open each part once, and after that it works offline.'],
    ],
    coffeeTitle: 'Help keep the light on',
    coffeeText: 'Cahaya Kecil is free for every child. If your family enjoys it, you can help me make more.',
    coffeeButton: 'Buy me a coffee',
  },
  ms: {
    title: 'Cahaya Kecil | Matematik, cerita dan bahasa percuma untuk umur 4 hingga 5 tahun',
    headline: 'Setiap cahaya kecil boleh belajar mengira.',
    intro: 'Permainan matematik, cerita, Jawi dan perkataan pertama dalam Bahasa Inggeris, Cina dan Hindi. Percuma untuk umur 4 hingga 5 tahun.',
    play: 'Main sekarang', stories: 'Cerita', languages: 'Bahasa',
    openIn: 'Untuk dengar suara, buka laman ini di Chrome atau Safari.',
    tap: 'Sentuh kelip-kelip untuk menyalakannya', all: 'Semua 10 menyala! Sentuh untuk mula semula', light: 'Kelip-kelip', sound: 'Bunyi',
    gamesTitle: 'Lapan permainan untuk si kecil',
    games: ['Kira hingga 20', 'Padankan nombor dengan kumpulan', 'Cari nombor yang hilang', 'Lihat mana lebih banyak', 'Tambah dua kumpulan', 'Tolak sebahagian', 'Teka apa yang seterusnya', 'Namakan bentuk'],
    storyTitle: 'Cerita untuk dikongsi', storyName: 'Kelip dan Cahaya yang Hilang',
    storyText: 'Angin telah menerbangkan cahaya Kelip! Cari sepuluh cahaya kecil yang bersembunyi di tepi sungai, dan kira bersama-sama.',
    friendsName: 'Sang Kancil Mencari Kawan', friendsText: 'Sang Kancil baru berpindah ke tepi sungai. Tolong dia pilih kata-kata yang baik, dari “Apa khabar?” hingga “Maafkan saya”.',
    languagesTitle: 'Belajar bahasa dengan Kelip', englishName: 'Bahasa Inggeris',
    englishText: 'Dengar perkataan pertama, main permainan mendengar, kemudian lompat macam katak bila Kelip suruh!',
    jawiName: 'Jawi', jawiText: 'Kenal 24 huruf, bezakan titiknya, dan surih dengan jari yang bercahaya.',
    chineseName: 'Bahasa Cina', chineseText: '48 perkataan Mandarin pertama dengan pinyin, dari “helo” hingga “sepuluh”.',
    hindiName: 'Bahasa Hindi', hindiText: 'Perkataan yang sama dalam Bahasa Hindi, dengan bantuan Melayu, Inggeris atau Cina.',
    checking: 'Bahagian Jawi, Cina dan Hindi masih baharu, dan perkataannya masih disemak.', feedback: 'Ada yang silap? Beritahu saya',
    parentsTitle: 'Untuk ibu bapa',
    facts: [
      ['Tiada iklan, tiada pendaftaran', 'Buka dan terus main. Kemajuan disimpan pada peranti anda sahaja.'],
      ['Ikut tahap anak anda', 'Permainan jadi lebih sukar selepas beberapa jawapan betul, dan lebih mudah selepas beberapa kesilapan.'],
      ['Belajar daripada kesilapan', 'Jawapan salah menunjukkan cara mengira, kemudian anak anda boleh cuba lagi.'],
      ['Boleh guna tanpa internet', 'Buka setiap bahagian sekali, dan selepas itu ia boleh dibuka tanpa internet.'],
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

/* ---------- Sound. The night itself is in learning-game/night.js ---------- */

const AudioContextClass = window.AudioContext || window.webkitAudioContext;
const SCALE = [523, 587, 659, 784, 880, 1047, 1175, 1319, 1568, 1760];
let audio = null;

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
  startNight(audio, 1);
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

// A frog says hello and every firefly lights up on the way into the games.
$('play').addEventListener('click', event => {
  if (!soundOn || !AudioContextClass || event.ctrlKey || event.metaKey || event.shiftKey) return;
  event.preventDefault();
  setTimeout(() => { location.href = $('play').href; }, 400);
  $('lights').classList.add('glow');
  startSound();
  croak(audio);
});
// Coming back with the back button.
window.addEventListener('pageshow', event => {
  $('lights').classList.remove('glow');
  if (!event.persisted) return;
  // The language or sound may have been changed in a game since.
  try {
    if (TEXT[localStorage.getItem(KEY)]) lang = localStorage.getItem(KEY);
    soundOn = localStorage.getItem(SOUND_KEY) !== 'off';
  } catch { /* private mode */ }
  draw();
});

if (FEEDBACK_LINK) all('.feedback').forEach(node => { node.href = FEEDBACK_LINK; node.hidden = false; });
// Links opened inside apps like Facebook often have no voice at all.
$('open-in').hidden = Boolean(window.speechSynthesis);
if (COFFEE_LINK) {
  $('coffee').href = COFFEE_LINK;
  $('support').hidden = false;
}
draw();
// Coming back from the games, some browsers let the crickets carry on without another tap.
if (navigator.userActivation?.hasBeenActive) startSound();
