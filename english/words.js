'use strict';
// The words to learn. Each one is: English, Malay, picture, and how it sits in a sentence.

const blob = colour => `<svg viewBox="0 0 100 100"><path fill="${colour}" stroke="#1f2a5a" stroke-opacity=".25" stroke-width="2" d="M50 6c20-4 36 10 38 28 12 12 8 32-4 40-6 16-26 22-40 16C26 96 10 84 12 66 0 54 6 34 18 28 22 14 36 6 50 6Z"/></svg>`;

const TOPICS = {
  animals: {
    en: 'Animals', ms: 'Haiwan', pics: '🐱🐰', colour: '#ffc93c',
    find: w => `Find the ${w[0]}.`, two: (a, b) => `Find the ${a[0]} and the ${b[0]}.`, ask: w => `Is it ${w[3]}?`, tell: w => `It’s ${w[3]}.`, line: w => `It’s ${w[3]}.`,
    words: [
      ['cat', 'kucing', '🐱', 'a cat'], ['bird', 'burung', '🐦', 'a bird'], ['fish', 'ikan', '🐟', 'a fish'], ['frog', 'katak', '🐸', 'a frog'],
      ['duck', 'itik', '🦆', 'a duck'], ['cow', 'lembu', '🐄', 'a cow'], ['rabbit', 'arnab', '🐰', 'a rabbit'], ['elephant', 'gajah', '🐘', 'an elephant'],
    ],
    alike: [['bird', 'duck']],
    tip: { en: 'Point to animals outside or in books and ask, “What is it?”', ms: 'Tunjuk haiwan di luar atau di dalam buku dan tanya, “What is it?”' },
  },
  food: {
    en: 'Food', ms: 'Makanan', pics: '🍎🍚', colour: '#ff9d8a',
    find: w => `Find the ${w[0]}.`, two: (a, b) => `Find the ${a[0]} and the ${b[0]}.`, ask: w => `Is it ${w[3]}?`, tell: w => `It’s ${w[3]}.`, line: w => `I like ${w[4] || w[3]}.`,
    words: [
      ['apple', 'epal', '🍎', 'an apple', 'apples'], ['banana', 'pisang', '🍌', 'a banana', 'bananas'], ['egg', 'telur', '🥚', 'an egg', 'eggs'], ['bread', 'roti', '🍞', 'bread'],
      ['rice', 'nasi', '🍚', 'rice'], ['milk', 'susu', '🥛', 'milk'], ['carrot', 'lobak merah', '🥕', 'a carrot', 'carrots'], ['watermelon', 'tembikai', '🍉', 'a watermelon', 'watermelon'],
    ],
    alike: [],
    tip: { en: 'At mealtimes, ask “Do you like rice?” and answer “I like rice!”', ms: 'Semasa makan, tanya “Do you like rice?” dan jawab “I like rice!”' },
  },
  colours: {
    en: 'Colours', ms: 'Warna', pics: '🔴🔵', colour: '#c9abf7',
    find: w => `Find ${w[0]}.`, two: (a, b) => `Find ${a[0]} and ${b[0]}.`, ask: w => `Is it ${w[0]}?`, tell: w => `It’s ${w[0]}.`, line: w => `It’s ${w[0]}.`,
    words: [
      ['red', 'merah', blob('#e23b2e')], ['blue', 'biru', blob('#2b6fe0')], ['green', 'hijau', blob('#2fa557')], ['yellow', 'kuning', blob('#ffd92e')],
      ['orange', 'jingga', blob('#ff8a1f')], ['purple', 'ungu', blob('#8a3fc9')], ['black', 'hitam', blob('#1b1b1f')], ['white', 'putih', blob('#ffffff')],
    ],
    alike: [['red', 'orange'], ['blue', 'purple'], ['yellow', 'orange']],
    tip: { en: 'Choose a colour of the day. Who can find the most red things?', ms: 'Pilih satu warna hari ini. Siapa boleh cari paling banyak benda “red”?' },
  },
  body: {
    en: 'My body', ms: 'Badan saya', pics: '👃✋', colour: '#6ed3cf',
    find: w => `Find the ${w[0]}.`, two: (a, b) => `Find the ${a[0]} and the ${b[0]}.`, ask: w => `Is it ${w[3]}?`, tell: w => `It’s ${w[3]}.`, line: w => `This is my ${w[0]}.`,
    words: [
      ['eye', 'mata', '👁️', 'an eye'], ['ear', 'telinga', '👂', 'an ear'], ['nose', 'hidung', '👃', 'a nose'], ['mouth', 'mulut', '👄', 'a mouth'],
      ['hand', 'tangan', '✋', 'a hand'], ['foot', 'kaki', '🦶', 'a foot'], ['arm', 'lengan', '💪', 'an arm'], ['tooth', 'gigi', '🦷', 'a tooth'],
    ],
    alike: [['hand', 'arm'], ['mouth', 'tooth']],
    tip: { en: 'At bath time, say “Wash your hands, wash your nose!”', ms: 'Semasa mandi, sebut “Wash your hands, wash your nose!”' },
  },
  feelings: {
    en: 'Feelings', ms: 'Perasaan', pics: '😀😢', colour: '#f9a8d0',
    find: w => `Who is ${w[0]}?`, two: (a, b) => `Find ${a[0]} and ${b[0]}.`, ask: w => `Is he ${w[0]}?`, tell: w => `He is ${w[0]}.`, line: w => `I am ${w[0]}.`,
    words: [
      ['happy', 'gembira', '😀'], ['sad', 'sedih', '😢'], ['angry', 'marah', '😠'], ['sleepy', 'mengantuk', '😴'],
      ['scared', 'takut', '😱'], ['hot', 'panas', '🥵'], ['cold', 'sejuk', '🥶'], ['sick', 'sakit', '🤒'],
    ],
    alike: [['hot', 'sick'], ['cold', 'scared'], ['hot', 'angry'], ['cold', 'sick']],
    tip: { en: 'Make a face and let your child guess: “Are you happy?”', ms: 'Buat mimik muka dan biar anak teka: “Are you happy?”' },
  },
  things: {
    en: 'Around me', ms: 'Di sekeliling saya', pics: '⚽📖', colour: '#7fd8a4',
    find: w => `Find the ${w[0]}.`, two: (a, b) => `Find the ${a[0]} and the ${b[0]}.`, ask: w => `Is it ${w[3]}?`, tell: w => `It’s ${w[3]}.`, line: w => `It’s ${w[3]}.`,
    words: [
      ['ball', 'bola', '⚽', 'a ball'], ['book', 'buku', '📖', 'a book'], ['car', 'kereta', '🚗', 'a car'], ['chair', 'kerusi', '🪑', 'a chair'],
      ['bed', 'katil', '🛏️', 'a bed'], ['door', 'pintu', '🚪', 'a door'], ['key', 'kunci', '🔑', 'a key'], ['shoe', 'kasut', '👟', 'a shoe'],
    ],
    alike: [],
    tip: { en: 'Play “Bring me the book, please” around the house.', ms: 'Main “Bring me the book, please” di dalam rumah.' },
  },
};

// Things to do with the whole body: what Kelip says, what it means, and a picture.
const SAYS = [
  ['Jump like a frog!', 'Lompat macam katak!', '🐸'], ['Clap your hands!', 'Tepuk tangan!', '👏'], ['Touch your nose!', 'Sentuh hidung!', '👃'],
  ['Fly like a bird!', 'Terbang macam burung!', '🐦'], ['Walk slowly like a turtle!', 'Jalan perlahan macam kura-kura!', '🐢'], ['Wave hello!', 'Lambai dan kata “hello”!', '👋'],
  ['Make a happy face!', 'Buat muka gembira!', '😀'], ['Swim like a fish!', 'Berenang macam ikan!', '🐟'], ['Stamp your feet!', 'Hentak kaki!', '🦶'],
  ['Point to something red!', 'Tunjuk sesuatu yang merah!', '🔴'], ['Hop like a rabbit!', 'Lompat macam arnab!', '🐰'], ['Show me five fingers!', 'Tunjuk lima jari!', '🖐️'],
  ['Give someone a hug!', 'Peluk seseorang!', '🤗'], ['Pretend to sleep!', 'Pura-pura tidur!', '😴'],
];
