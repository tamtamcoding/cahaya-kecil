'use strict';
// Words for learning Chinese (Mandarin, simplified) and Hindi.

const blob = colour => `<svg viewBox="0 0 100 100"><path fill="${colour}" stroke="#1f2a5a" stroke-opacity=".25" stroke-width="2" d="M50 6c20-4 36 10 38 28 12 12 8 32-4 40-6 16-26 22-40 16C26 96 10 84 12 66 0 54 6 34 18 28 22 14 36 6 50 6Z"/></svg>`;
const digit = n => `<span class="digit">${n}</span>`;

// Each word is: English, Malay, picture, Chinese and how to say it, Hindi and how to say it.
const TOPICS = {
  greetings: {
    en: 'Greetings', ms: 'Sapaan', zh: '问候', pics: '👋🌙', colour: '#f9a8d0',
    words: [
      ['hello', 'helo', '👋', '你好', 'nǐ hǎo', 'नमस्ते', 'namaste'],
      ['thank you', 'terima kasih', '🎁', '谢谢', 'xièxie', 'धन्यवाद', 'dhanyavaad'],
      ['sorry', 'maaf', '🙇', '对不起', 'duìbuqǐ', 'माफ़ कीजिए', 'maaf keejiye'],
      ['good morning', 'selamat pagi', '🌅', '早安', 'zǎo’ān', 'सुप्रभात', 'suprabhaat'],
      ['good night', 'selamat malam', '🌙', '晚安', 'wǎn’ān', 'शुभ रात्रि', 'shubh raatri'],
      ['see you again', 'jumpa lagi', '🚌', '再见', 'zàijiàn', 'फिर मिलेंगे', 'phir milenge'],
    ],
    alike: [['hello', 'see you again']],
  },
  animals: {
    en: 'Animals', ms: 'Haiwan', zh: '动物', pics: '🐱🐰', colour: '#ffc93c',
    words: [
      ['cat', 'kucing', '🐱', '猫', 'māo', 'बिल्ली', 'billi'],
      ['bird', 'burung', '🐦', '鸟', 'niǎo', 'चिड़िया', 'chidiya'],
      ['fish', 'ikan', '🐟', '鱼', 'yú', 'मछली', 'machhli'],
      ['frog', 'katak', '🐸', '青蛙', 'qīngwā', 'मेंढक', 'mendhak'],
      ['duck', 'itik', '🦆', '鸭子', 'yāzi', 'बत्तख', 'battakh'],
      ['cow', 'lembu', '🐄', '牛', 'niú', 'गाय', 'gaay'],
      ['rabbit', 'arnab', '🐰', '兔子', 'tùzi', 'खरगोश', 'khargosh'],
      ['elephant', 'gajah', '🐘', '大象', 'dàxiàng', 'हाथी', 'haathi'],
    ],
    alike: [['bird', 'duck'], ['bird', 'cow']],
  },
  food: {
    en: 'Food', ms: 'Makanan', zh: '食物', pics: '🍎🍚', colour: '#ff9d8a',
    words: [
      ['apple', 'epal', '🍎', '苹果', 'píngguǒ', 'सेब', 'seb'],
      ['banana', 'pisang', '🍌', '香蕉', 'xiāngjiāo', 'केला', 'kela'],
      ['egg', 'telur', '🥚', '鸡蛋', 'jīdàn', 'अंडा', 'anda'],
      ['bread', 'roti', '🍞', '面包', 'miànbāo', 'ब्रेड', 'bred'],
      ['rice', 'nasi', '🍚', '米饭', 'mǐfàn', 'चावल', 'chaawal'],
      ['milk', 'susu', '🥛', '牛奶', 'niúnǎi', 'दूध', 'doodh'],
      ['carrot', 'lobak merah', '🥕', '红萝卜', 'hóng luóbo', 'गाजर', 'gaajar'],
      ['watermelon', 'tembikai', '🍉', '西瓜', 'xīguā', 'तरबूज़', 'tarbooz'],
    ],
    alike: [],
  },
  colours: {
    en: 'Colours', ms: 'Warna', zh: '颜色', pics: '🔴🔵', colour: '#c9abf7',
    words: [
      ['red', 'merah', blob('#e23b2e'), '红色', 'hóngsè', 'लाल', 'laal'],
      ['blue', 'biru', blob('#2b6fe0'), '蓝色', 'lánsè', 'नीला', 'neela'],
      ['green', 'hijau', blob('#2fa557'), '绿色', 'lǜsè', 'हरा', 'hara'],
      ['yellow', 'kuning', blob('#ffd92e'), '黄色', 'huángsè', 'पीला', 'peela'],
      ['orange', 'jingga', blob('#ff8a1f'), '橙色', 'chéngsè', 'नारंगी', 'naarangi'],
      ['purple', 'ungu', blob('#8a3fc9'), '紫色', 'zǐsè', 'बैंगनी', 'baingani'],
      ['black', 'hitam', blob('#1b1b1f'), '黑色', 'hēisè', 'काला', 'kaala'],
      ['white', 'putih', blob('#ffffff'), '白色', 'báisè', 'सफ़ेद', 'safed'],
    ],
    alike: [['red', 'orange'], ['blue', 'purple'], ['yellow', 'orange'], ['blue', 'yellow']],
  },
  body: {
    en: 'My body', ms: 'Badan saya', zh: '我的身体', pics: '👃✋', colour: '#6ed3cf',
    words: [
      ['eye', 'mata', '👁️', '眼睛', 'yǎnjing', 'आँख', 'aankh'],
      ['ear', 'telinga', '👂', '耳朵', 'ěrduo', 'कान', 'kaan'],
      ['nose', 'hidung', '👃', '鼻子', 'bízi', 'नाक', 'naak'],
      ['mouth', 'mulut', '👄', '嘴巴', 'zuǐba', 'मुँह', 'munh'],
      ['hand', 'tangan', '✋', '手', 'shǒu', 'हाथ', 'haath'],
      ['foot', 'kaki', '🦶', '脚', 'jiǎo', 'पैर', 'pair'],
      ['arm', 'lengan', '💪', '手臂', 'shǒubì', 'बाँह', 'baanh'],
      ['tooth', 'gigi', '🦷', '牙齿', 'yáchǐ', 'दाँत', 'daant'],
    ],
    alike: [['hand', 'arm'], ['mouth', 'tooth'], ['ear', 'nose']],
  },
  numbers: {
    en: 'Numbers', ms: 'Nombor', zh: '数字', pics: '1 2 3', colour: '#7fd8a4',
    words: [
      ['one', 'satu', digit(1), '一', 'yī', 'एक', 'ek'], ['two', 'dua', digit(2), '二', 'èr', 'दो', 'do'],
      ['three', 'tiga', digit(3), '三', 'sān', 'तीन', 'teen'], ['four', 'empat', digit(4), '四', 'sì', 'चार', 'chaar'],
      ['five', 'lima', digit(5), '五', 'wǔ', 'पाँच', 'paanch'], ['six', 'enam', digit(6), '六', 'liù', 'छह', 'chhah'],
      ['seven', 'tujuh', digit(7), '七', 'qī', 'सात', 'saat'], ['eight', 'lapan', digit(8), '八', 'bā', 'आठ', 'aath'],
      ['nine', 'sembilan', digit(9), '九', 'jiǔ', 'नौ', 'nau'], ['ten', 'sepuluh', digit(10), '十', 'shí', 'दस', 'das'],
    ],
    alike: [['four', 'ten'], ['one', 'seven'], ['six', 'nine'], ['seven', 'eight']],
  },
};

// How each language asks and answers. `at` is where its words sit in the lists above.
const COURSES = {
  zh: {
    at: 3, help: ['en', 'ms'], names: { en: 'Chinese', ms: 'Bahasa Cina' },
    find: (w, topic) => (topic === 'greetings' ? `哪个是“${w}”？` : `${w}在哪里？`),
    is: (w, topic) => (topic === 'greetings' ? `这是“${w}”吗？` : `这是${w}吗？`),
    tell: (w, topic) => (topic === 'greetings' ? `这是“${w}”。` : `这是${w}。`),
    right: '对！', yes: '是', no: '不是', wrong: '不是！', done: '真棒！',
  },
  hi: {
    at: 5, help: ['en', 'ms', 'zh'], names: { en: 'Hindi', ms: 'Bahasa Hindi', zh: '印地语' },
    find: (w, topic) => (topic === 'greetings' ? `“${w}” कौन-सा है?` : `${w}${topic === 'colours' ? ' रंग' : ''} कहाँ है?`),
    is: (w, topic) => (topic === 'greetings' ? `क्या यह “${w}” है?` : `क्या यह ${w}${topic === 'colours' ? ' रंग' : ''} है?`),
    tell: (w, topic) => (topic === 'greetings' ? `यह “${w}” है।` : `यह ${w}${topic === 'colours' ? ' रंग' : ''} है।`),
    right: 'हाँ!', yes: 'हाँ', no: 'नहीं', wrong: 'नहीं!', done: 'शाबाश!',
  },
};

// The buttons and notes for grown-ups, in the language the family already speaks.
const TEXT = {
  en: {
    title: name => `${name} with Kelip`, noVoice: name => `No ${name} voice on this device. Please read aloud.`,
    play: 'Play', done: 'Well done!', again: 'Play again', more: 'More words', tipLabel: 'For grown-ups', needsSound: 'Turn the sound on to hear the words',
    home: 'Cahaya Kecil home page', back: 'Back to all the words', sound: 'Sound', speak: 'Listen',
    progress: (n, of) => `Question ${n} of ${of}`, stars: n => `${n} of 3 stars`,
    tips: ['Use one new greeting with your family today.', 'Say the word together, then let your child say it alone.', 'Hide a toy and ask where it is, using the new words.'],
  },
  ms: {
    title: name => `${name} dengan Kelip`, noVoice: name => `Tiada suara ${name}. Tolong bacakan, ya.`,
    play: 'Main', done: 'Syabas!', again: 'Main lagi', more: 'Perkataan lain', tipLabel: 'Untuk ibu bapa', needsSound: 'Hidupkan bunyi untuk dengar perkataan',
    home: 'Laman utama Cahaya Kecil', back: 'Kembali ke semua perkataan', sound: 'Bunyi', speak: 'Dengar',
    progress: (n, of) => `Soalan ${n} daripada ${of}`, stars: n => `${n} daripada 3 bintang`,
    tips: ['Guna satu sapaan baharu dengan keluarga hari ini.', 'Sebut bersama-sama, kemudian biar anak sebut sendiri.', 'Sorokkan mainan dan tanya di mana, guna perkataan baharu.'],
  },
  zh: {
    title: name => `和 Kelip 学${name}`, noVoice: name => `这个设备没有${name}语音，请您读给孩子听。`,
    play: '开始玩', done: '真棒！', again: '再玩一次', more: '更多词语', tipLabel: '给家长', needsSound: '打开声音，听一听词语',
    home: 'Cahaya Kecil 首页', back: '回到所有词语', sound: '声音', speak: '听一听',
    progress: (n, of) => `第 ${n} 题，共 ${of} 题`, stars: n => `3 颗星中的 ${n} 颗`,
    tips: ['今天和家人用一个新的问候语。', '先一起说，再让孩子自己说。', '把玩具藏起来，用新学的词语问它在哪里。'],
  },
};
