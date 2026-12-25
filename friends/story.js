'use strict';

// Greetings and kind words. On each page Mousedeer meets someone, and the child picks what he should say.
// How pages are written is explained in ../stories/lost-light.js. Here a page also has two choices:
// "good" words, which lead to "Then", and "oops" words, which show how the friend feels and lead to "Oops".
const STORY = {
  title: { en: 'Mousedeer Makes Friends', ms: 'Sang Kancil Mencari Kawan' },
  together: { en: 'Help Mousedeer choose kind words', ms: 'Tolong Sang Kancil pilih kata-kata yang baik' },
  hero: 'mousedeer',
  ask: { en: 'What should Mousedeer say?', ms: 'Apa yang patut Sang Kancil kata?' },
  askOops: { en: 'Let’s try kinder words.', ms: 'Jom cuba kata-kata yang lebih baik.' },
  end: { en: 'Kind words make friends', ms: 'Kata-kata baik, ramai kawan' },
  endAsk: { en: 'Which words will you use tomorrow?', ms: 'Yang mana awak nak guna esok?' },
  // To tap and practise at the end.
  words: [
    { pic: '👋', en: 'How are you?', ms: 'Apa khabar?' }, { pic: '😊', en: 'What’s your name?', ms: 'Siapa nama awak?' },
    { pic: '🙏', en: 'May I…, please?', ms: 'Boleh saya…?' }, { pic: '🙋', en: 'Can you help?', ms: 'Boleh tolong?' },
    { pic: '💛', en: 'Thank you', ms: 'Terima kasih' }, { pic: '🤝', en: 'I’m sorry', ms: 'Maafkan saya' },
    { pic: '👂', en: 'You go first', ms: 'Silakan' }, { pic: '🌙', en: 'Good night', ms: 'Selamat malam' },
  ],
  cover: { place: 'river', kelip: [50, 30, 24, 'lit'], party: true, friends: [['turtle', 13, 76, 26], ['frog', 33, 82, 20], ['mousedeer', 60, 74, 34], ['owl', 87, 76, 24]] },
  pages: [
    {
      place: 'bank', kelip: [90, 15, 15, 'lit'], friends: [['mousedeer', 28, 58, 40], ['turtle', 74, 66, 36]],
      en: 'Mousedeer is new by the river. | Here comes Turtle.',
      ms: 'Sang Kancil baru berpindah ke tepi sungai. | Kura-kura pun datang.',
      choices: {
        good: { pic: '👋', en: 'Hello, Turtle! How are you?', ms: 'Helo, Kura-kura! Apa khabar?' },
        oops: { pic: '📢', en: 'Hey, you!', ms: 'Hoi, kamu!' },
      },
      enThen: 'mousedeer:“Hello, Turtle! How are you?” | turtle:“I’m fine, thank you!”', enThenAsk: 'Say it with Mousedeer: “How are you?”',
      msThen: 'mousedeer:“Helo, Kura-kura! Apa khabar?” | turtle:“Khabar baik, terima kasih!”', msThenAsk: 'Sebut dengan Sang Kancil: “Apa khabar?”',
      enOops: 'Oh dear! Turtle is startled.',
      msOops: 'Alamak! Kura-kura terkejut.',
    },
    {
      place: 'pond', kelip: [90, 15, 15, 'lit'], friends: [['mousedeer', 26, 56, 40], ['frog', 72, 66, 36]],
      en: 'Splash! Out jumps Frog. | frog:“Who are you?”',
      ms: 'Kecebur! Katak melompat keluar. | frog:“Siapa awak?”',
      choices: {
        good: { pic: '😊', en: 'I’m Mousedeer. What’s your name?', ms: 'Saya Kancil. Siapa nama awak?' },
        oops: { pic: '🙅', en: 'I won’t tell you!', ms: 'Tak nak beritahu!' },
      },
      enThen: 'mousedeer:“I’m Mousedeer. What’s your name?” | frog:“I’m Frog. Nice to meet you!”', enThenAsk: 'Say it with Mousedeer: “What’s your name?”',
      msThen: 'mousedeer:“Saya Kancil. Siapa nama awak?” | frog:“Saya Katak. Gembira jumpa awak!”', msThenAsk: 'Sebut dengan Sang Kancil: “Siapa nama awak?”',
      enOops: 'Frog looks sad. | frog:“I just want to know you.”',
      msOops: 'Katak sedih. | frog:“Saya cuma nak berkenalan.”',
    },
    {
      place: 'grass', kelip: [90, 15, 15, 'lit'], friends: [['mousedeer', 18, 56, 34], ['frog', 52, 64, 28], ['turtle', 84, 64, 30]], things: [['⚽', 68, 84]],
      en: 'Frog and Turtle are playing ball. | It looks like fun!',
      ms: 'Katak dan Kura-kura sedang main bola. | Seronoknya!',
      choices: {
        good: { pic: '🙏', en: 'May I play too, please?', ms: 'Boleh saya main sekali?' },
        oops: { pic: '✊', en: 'Give me that ball!', ms: 'Bagi saya bola itu!' },
      },
      enThen: 'mousedeer:“May I play too, please?” | frog:“Yes! Come and play with us!”', enThenAsk: 'Say it with Mousedeer: “May I play too, please?”',
      msThen: 'mousedeer:“Boleh saya main sekali?” | frog:“Boleh! Jom main sama-sama!”', msThenAsk: 'Sebut dengan Sang Kancil: “Boleh saya main sekali?”',
      enOops: 'Frog holds the ball tight. | frog:“Please ask nicely.”',
      msOops: 'Katak memeluk bolanya. | frog:“Minta elok-elok, ya.”',
    },
    {
      place: 'branch', kelip: [90, 15, 15, 'lit'], friends: [['mousedeer', 22, 54, 36], ['owl', 62, 52, 38]], things: [['⚽', 84, 50]],
      en: 'Oops! The ball flies up into Owl’s tree.',
      ms: 'Alamak! Bola tersangkut di atas pokok Burung Hantu.',
      choices: {
        good: { pic: '🙋', en: 'Excuse me, Owl. Can you help us, please?', ms: 'Maafkan saya, Burung Hantu. Boleh tolong kami?' },
        oops: { pic: '😤', en: 'Get our ball, now!', ms: 'Ambil bola kami, cepat!' },
      },
      enThen: 'mousedeer:“Excuse me, Owl. Can you help us, please?” | owl:“Of course I can! Here you are.”', enThenAsk: 'Say it with Mousedeer: “Can you help us, please?”',
      msThen: 'mousedeer:“Maafkan saya, Burung Hantu. Boleh tolong kami?” | owl:“Boleh! Nah, ini bola kamu.”', msThenAsk: 'Sebut dengan Sang Kancil: “Boleh tolong kami?”',
      enOops: 'Owl blinks. | owl:“Hoo! Can you ask me kindly?”',
      msOops: 'Burung Hantu terkebil-kebil. | owl:“Huu! Boleh minta dengan baik?”',
    },
    {
      place: 'branch', kelip: [90, 15, 15, 'lit'], friends: [['mousedeer', 22, 54, 36], ['owl', 68, 52, 38]], things: [['⚽', 42, 72]],
      en: 'Owl gives the ball back to Mousedeer.',
      ms: 'Burung Hantu memulangkan bola kepada Sang Kancil.',
      choices: {
        good: { pic: '💛', en: 'Thank you for helping us, Owl!', ms: 'Terima kasih kerana tolong kami!' },
        oops: { pic: '🏃', en: 'Let’s go!', ms: 'Jom pergi!' },
      },
      enThen: 'mousedeer:“Thank you for helping us, Owl!” | owl:“You’re welcome!”', enThenAsk: 'Say it with Mousedeer: “Thank you!”',
      msThen: 'mousedeer:“Terima kasih kerana tolong kami!” | owl:“Sama-sama!”', msThenAsk: 'Sebut dengan Sang Kancil: “Terima kasih!”',
      enOops: 'Owl waits. | Did Mousedeer forget something?',
      msOops: 'Burung Hantu menunggu. | Sang Kancil terlupa sesuatu ke?',
    },
    {
      place: 'grass', kelip: [90, 15, 15, 'lit'], friends: [['mousedeer', 34, 56, 42], ['frog', 68, 66, 34]], things: [['💥', 52, 46]],
      en: 'Bump! Mousedeer runs into Frog.',
      ms: 'Gedebuk! Sang Kancil terlanggar Katak.',
      choices: {
        good: { pic: '🤝', en: 'I’m sorry, Frog. Are you okay?', ms: 'Maafkan saya, Katak. Awak okey?' },
        oops: { pic: '😠', en: 'You were in my way!', ms: 'Awak yang halang jalan!' },
      },
      enThen: 'mousedeer:“I’m sorry, Frog. Are you okay?” | frog:“I’m okay. Thank you for asking!”', enThenAsk: 'Say it with Mousedeer: “I’m sorry!”',
      msThen: 'mousedeer:“Maafkan saya, Katak. Awak okey?” | frog:“Saya okey. Terima kasih sebab tanya!”', msThenAsk: 'Sebut dengan Sang Kancil: “Maafkan saya!”',
      enOops: 'Frog starts to cry. | frog:“That hurt.”',
      msOops: 'Katak mula menangis. | frog:“Sakitlah.”',
    },
    {
      place: 'bank', kelip: [90, 15, 15, 'lit'], friends: [['mousedeer', 26, 58, 40], ['turtle', 72, 64, 42]], things: [['💬', 68, 34]],
      en: 'Turtle is telling a story, very slowly. | Mousedeer wants to talk too!',
      ms: 'Kura-kura sedang bercerita, perlahan-lahan. | Sang Kancil pun nak bercakap!',
      choices: {
        good: { pic: '👂', en: 'You go first, Turtle. I’m listening.', ms: 'Silakan, Kura-kura. Saya dengar.' },
        oops: { pic: '✋', en: 'Stop! Listen to me!', ms: 'Berhenti! Dengar cakap saya!' },
      },
      enThen: 'mousedeer:“You go first, Turtle. I’m listening.” | turtle:“Thank you for waiting. Now it’s your turn!”', enThenAsk: 'Say it with Mousedeer: “You go first!”',
      msThen: 'mousedeer:“Silakan, Kura-kura. Saya dengar.” | turtle:“Terima kasih kerana menunggu. Sekarang giliran awak!”', msThenAsk: 'Sebut dengan Sang Kancil: “Silakan!”',
      enOops: 'Turtle stops talking. | turtle:“I have not finished yet.”',
      msOops: 'Kura-kura terdiam. | turtle:“Saya belum habis cakap.”',
    },
    {
      place: 'river', kelip: [90, 15, 15, 'lit'], friends: [['mousedeer', 22, 72, 30], ['turtle', 47, 80, 24], ['frog', 69, 83, 20], ['owl', 89, 77, 22]],
      en: 'The moon is high. It is time to go home.',
      ms: 'Bulan sudah tinggi. Masa untuk pulang.',
      choices: {
        good: { pic: '🌙', en: 'Good night, friends! See you tomorrow!', ms: 'Selamat malam, kawan-kawan! Jumpa esok!' },
        oops: { pic: '😒', en: 'I don’t want to play anymore!', ms: 'Saya dah tak nak main!' },
      },
      enThen: 'mousedeer:“Good night, friends! See you tomorrow!” | all:“Good night, Mousedeer! See you tomorrow!”', enThenAsk: 'Say it with Mousedeer: “Good night!”',
      msThen: 'mousedeer:“Selamat malam, kawan-kawan! Jumpa esok!” | all:“Selamat malam, Sang Kancil! Jumpa esok!”', msThenAsk: 'Sebut dengan Sang Kancil: “Selamat malam!”',
      enOops: 'The friends feel sad.',
      msOops: 'Kawan-kawan rasa sedih.',
    },
  ],
};
