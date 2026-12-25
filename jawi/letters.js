'use strict';
// The letters to learn. Each one is: letter, its name, then a word that starts with it: Jawi, Rumi, English, picture.

// A few pictures that older phones don't have.
const DRAWN = {
  wau: '<svg viewBox="0 0 100 100"><path fill="#e8543f" d="M50 6Q58 30 94 34 72 50 50 50 28 50 6 34 42 30 50 6Z"/><path fill="#ffc93c" d="M50 20Q55 34 74 37 62 43 50 43 38 43 26 37 45 34 50 20Z"/><path stroke="#5a4334" stroke-width="3" d="M50 8v62"/><path fill="#2b7de0" d="M50 58Q82 60 86 92 66 78 50 78 34 78 14 92 18 60 50 58Z"/><circle cx="50" cy="69" r="6" fill="#ffc93c"/></svg>',
  yoyo: '<svg viewBox="0 0 100 100"><path fill="none" stroke="#1f2a5a" stroke-width="3" stroke-linecap="round" d="M50 34V8q0-5 6-5t5 6-9 3"/><circle cx="50" cy="62" r="33" fill="#e8543f"/><circle cx="50" cy="62" r="22" fill="#ffc93c"/><circle cx="50" cy="62" r="8" fill="#e8543f"/></svg>',
  syiling: '<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="42" fill="#d99a1c"/><circle cx="50" cy="50" r="35" fill="#ffcf4a"/><path fill="none" stroke="#d99a1c" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" d="M41 38l11-8v40M40 70h24"/></svg>',
  foto: '<svg viewBox="0 0 100 100"><path fill="#fff" stroke="#c5cbe0" stroke-width="3" d="M12 6h76v88H12Z"/><path fill="#8dcbff" d="M20 14h60v56H20Z"/><path fill="#7fd8a4" d="M20 58q30-12 60 0v12H20Z"/><circle cx="50" cy="42" r="15" fill="#ffd2a6"/><g fill="#1f2a5a"><circle cx="45" cy="40" r="2.2"/><circle cx="55" cy="40" r="2.2"/></g><path fill="none" stroke="#1f2a5a" stroke-width="2.5" stroke-linecap="round" d="M44 46q6 6 12 0"/></svg>',
};

const LETTERS = {
  alif: ['ا', 'alif', 'ايم', 'ayam', 'chicken', '🐔'], ba: ['ب', 'ba', 'بولا', 'bola', 'ball', '⚽'], jim: ['ج', 'jim', 'جم', 'jam', 'clock', '⏰'],
  dal: ['د', 'dal', 'داون', 'daun', 'leaf', '🍃'], sin: ['س', 'sin', 'سوسو', 'susu', 'milk', '🥛'], mim: ['م', 'mim', 'ماتهاري', 'matahari', 'sun', '☀️'],
  ta: ['ت', 'ta', 'توڤي', 'topi', 'hat', '🧢'], ra: ['ر', 'ra', 'رومه', 'rumah', 'house', '🏠'], kaf: ['ک', 'kaf', 'کوچيڠ', 'kucing', 'cat', '🐱'],
  lam: ['ل', 'lam', 'لمبو', 'lembu', 'cow', '🐄'], wau: ['و', 'wau', 'واو', 'wau', 'kite', DRAWN.wau], ha: ['ه', 'ha', 'هيدوڠ', 'hidung', 'nose', '👃'],
  nun: ['ن', 'nun', 'ناسي', 'nasi', 'rice', '🍚'], ya: ['ي', 'ya', 'يويو', 'yoyo', 'yo-yo', DRAWN.yoyo], ca: ['چ', 'ca', 'چاون', 'cawan', 'cup', '☕'],
  ga: ['ݢ', 'ga', 'ݢاجه', 'gajah', 'elephant', '🐘'], pa: ['ڤ', 'pa', 'ڤيسڠ', 'pisang', 'banana', '🍌'], nga: ['ڠ', 'nga', 'ڠاڠ', 'nganga', 'mouth wide open', '😮'],
  nya: ['ڽ', 'nya', 'ڽاموق', 'nyamuk', 'mosquito', '🦟'], zai: ['ز', 'zai', 'زيرافه', 'zirafah', 'giraffe', '🦒'], syin: ['ش', 'syin', 'شيليڠ', 'syiling', 'coin', DRAWN.syiling],
  fa: ['ف', 'fa', 'فوتو', 'foto', 'photo', DRAWN.foto], kha: ['خ', 'kha', 'خيمه', 'khemah', 'tent', '⛺'], sad: ['ص', 'sad', 'صابون', 'sabun', 'soap', '🧼'],
};

// Letters in one lesson look different from each other. Look-alikes come later, in the dots game.
const LESSONS = [
  { letters: ['alif', 'ba', 'jim', 'dal', 'sin', 'mim'], colour: '#ffc93c' },
  { letters: ['ta', 'ra', 'kaf', 'lam', 'wau', 'ha'], colour: '#ff9d8a' },
  { letters: ['nun', 'ya', 'ca', 'ga', 'pa', 'nga'], colour: '#6ed3cf' },
  { letters: ['nya', 'zai', 'syin', 'fa', 'kha', 'sad'], colour: '#c9abf7' },
];
// Pairs in the same lesson that are easy to mix up, by eye or by ear, so they are never offered together there.
const MIXED_UP = [['ra', 'wau'], ['ca', 'nga'], ['syin', 'sad'], ['ga', 'nga'], ['kaf', 'ha']];
// The same shape with different dots or marks.
const FAMILIES = [['ba', 'ta', 'nun'], ['jim', 'ca', 'kha'], ['sin', 'syin'], ['ra', 'zai'], ['kaf', 'ga'], ['fa', 'pa'], ['nun', 'nya'], ['ba', 'ta', 'ya']];
