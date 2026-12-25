'use strict';

// Each page has a place, who is in it, and the little lights to find there.
// Places are percentages of the picture: [across, down], and for friends also how wide.
// "|" splits the words where the reading voice changes, and "frog:" says whose voice it is.
// "Then" is what happens once every light on the page is found.
const STORY = {
  title: { en: 'Kelip and the Lost Light', ms: 'Kelip dan Cahaya yang Hilang' },
  together: { en: 'A hide-and-seek story to read and count together', ms: 'Cerita sorok-sorok untuk dibaca dan dikira bersama' },
  end: { en: 'The end', ms: 'Tamat' },
  endAsk: { en: 'Who helped you today?', ms: 'Siapa yang tolong awak hari ini?' },
  cover: { place: 'river', kelip: [50, 40, 44, 'lit'], party: true },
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
