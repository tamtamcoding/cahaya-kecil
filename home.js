'use strict';

// Your Buy Me a Coffee page, for example 'https://buymeacoffee.com/yourname'.
// The support section stays hidden while this is empty.
const COFFEE_LINK = '';

const TEXT = {
  en: {
    title: 'Cahaya Kecil | Free maths games for ages 4 to 5',
    headline: 'Every little light can learn to count.',
    intro: 'Free maths games for ages 4 to 5, in English and Bahasa Melayu.',
    play: 'Play now',
    tap: 'Tap the fireflies to light them up', all: 'All 10 are glowing! Tap to start again', light: 'Firefly',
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
    tap: 'Sentuh kelip-kelip untuk menyalakannya', all: 'Semua 10 menyala! Sentuh untuk mula semula', light: 'Kelip-kelip',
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

if (COFFEE_LINK) {
  $('coffee').href = COFFEE_LINK;
  $('support').hidden = false;
}
draw();
