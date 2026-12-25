'use strict';

const TEXT = {
  en: {
    title: 'Jawi with Kelip', lesson: 'Letters', dots: 'Look at the dots!', play: 'Play', write: 'Trace', next: 'Next', wipe: 'Start again',
    done: 'Well done!', again: 'Again', more: 'More letters', tipLabel: 'For grown-ups', needsSound: 'Turn the sound on to hear the letters', noVoice: 'No Malay voice here. Please read aloud.',
    home: 'Cahaya Kecil home page', back: 'Back to all the letters', sound: 'Sound', speak: 'Listen', pad: name => `Trace the letter ${name} with your finger`,
    progress: (n, of) => `Question ${n} of ${of}`, stars: n => `${n} of 3 stars`,
    tips: ['Jawi is read from right to left. Run your finger under the words that way.', 'Look for Jawi on road signs and shops when you go out.', 'Draw a letter in the air or in sand, then let your child guess it.', 'When writing, make the shape first and add the dots last.', 'Count the dots together. One dot can change the letter!'],
  },
  ms: {
    title: 'Jawi dengan Kelip', lesson: 'Huruf', dots: 'Tengok titik!', play: 'Main', write: 'Surih', next: 'Seterusnya', wipe: 'Mula semula',
    done: 'Syabas!', again: 'Sekali lagi', more: 'Huruf lain', tipLabel: 'Untuk ibu bapa', needsSound: 'Hidupkan bunyi untuk dengar huruf', noVoice: 'Tiada suara Melayu. Tolong bacakan, ya.',
    home: 'Laman utama Cahaya Kecil', back: 'Kembali ke semua huruf', sound: 'Bunyi', speak: 'Dengar', pad: name => `Surih huruf ${name} dengan jari`,
    progress: (n, of) => `Soalan ${n} daripada ${of}`, stars: n => `${n} daripada 3 bintang`,
    tips: ['Jawi dibaca dari kanan ke kiri. Tunjuk dengan jari ikut arah itu semasa membaca.', 'Cari tulisan Jawi pada papan tanda dan kedai semasa keluar.', 'Lukis satu huruf di udara atau di atas pasir, dan biar anak teka.', 'Semasa menulis, buat bentuk huruf dahulu dan letak titik akhir sekali.', 'Kira titik bersama-sama. Satu titik boleh menukar huruf!'],
  },
};

const $ = id => document.getElementById(id);
const all = selector => [...document.querySelectorAll(selector)];
const pick = list => list[Math.floor(Math.random() * list.length)];
function shuffle(list) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
// Shares the language and sound choices with the games and stories.
const store = {
  get(key) { try { return localStorage.getItem('learning-game:' + key); } catch { return null; } },
  set(key, value) { try { localStorage.setItem('learning-game:' + key, value); } catch { /* private mode */ } },
};

const lang = 'ms'; // the voice in sound.js always speaks Malay here
const spareLang = 'id'; // an Indonesian voice says these names and words almost the same way
let helper = store.get('lang') || (navigator.language || '').toLowerCase().split('-')[0]; // the language of the buttons and meanings
if (!TEXT[helper]) helper = 'en';
let soundOn = store.get('sound') !== 'off';

const DOTS = 'dots';
let screen = 'menu';
let lesson = 0; // which lesson is open, or DOTS
let shown = null; // the letter on the big card
let round = [];
let index = 0;
let question = null;
let missed = false;
let firstTry = 0;
let earned = 0; // stars, or 0 after tracing, which has no score
let busy = false;
let timer = 0; // the next thing to say
let nextTimer = 0; // the next question

const SLOW = 0.75;
const [LETTER, NAME, WORD, RUMI, ENGLISH, PICTURE] = [0, 1, 2, 3, 4, 5];
const L = key => LETTERS[key];
const Rumi = key => L(key)[RUMI][0].toUpperCase() + L(key)[RUMI].slice(1);
const notes = {
  right: () => play([[1047, 0], [1319, 0.1], [1568, 0.2]], 0.3),
  wrong: () => play([[659, 0], [587, 0.16]], 0.25),
  stars: n => play([[1047, 0], [1319, 0.3], [1568, 0.6]].slice(0, n).concat([[2093, n * 0.3]])),
};
// Notes first, then words, so neither covers the other.
function soon(what, wait) {
  clearTimeout(timer);
  timer = setTimeout(what, wait);
}

/* ---------- Questions ----------
   find:   hear a name, pick the letter
   is:     is this letter ba?
   begins: see a letter, pick the picture that starts with it
   first:  see a picture, pick its first letter */

const mixedUp = (a, b) => a !== b && MIXED_UP.some(pair => pair.includes(a) && pair.includes(b));

// Every letter in the lesson comes up at least once, then two of them again in another way.
const PLAN = ['find', 'find', 'begins', 'is', 'first', 'find', 'begins', 'first'];
function makeRound(which) {
  if (which === DOTS) return makeDots();
  const { letters } = LESSONS[which];
  const names = shuffle(letters);
  const again = shuffle(names.slice(0, 4)).slice(0, 2);
  return [...names, ...again].map((key, i) => {
    const kind = PLAN[i];
    const others = shuffle(letters.filter(x => x !== key && !mixedUp(x, key)));
    if (kind === 'is') return makeIs(key, others[0]);
    return { kind, key, choices: shuffle([key, ...others.slice(0, i === 0 ? 1 : 2)]) };
  });
}
function makeIs(key, other) {
  const yes = Math.random() < 0.5;
  return { kind: 'is', key, shows: yes ? key : other, answer: yes ? 'yes' : 'no', choices: ['yes', 'no'] };
}
// Look-alikes side by side: only the dots tell them apart.
function makeDots() {
  return shuffle(FAMILIES).map((family, i) => {
    const key = pick(family);
    if (i === 3 || i === 6) return makeIs(key, pick(family.filter(x => x !== key)));
    return { kind: 'find', key, choices: shuffle(family) };
  });
}
const answerTo = q => q.answer || q.key;

function promptText() {
  const { kind, key } = question;
  if (kind === 'is') return `Adakah ini huruf ${L(key)[NAME]}?`;
  if (kind === 'begins') return `Mana yang bermula dengan ${L(key)[NAME]}?`;
  if (kind === 'first') return `${Rumi(key)} bermula dengan huruf apa?`;
  return `Cari huruf ${L(key)[NAME]}.`;
}
function promptMeaning() {
  const { kind, key } = question;
  if (kind === 'is') return `Is this the letter ${L(key)[NAME]}?`;
  if (kind === 'begins') return `Which one starts with ${L(key)[NAME]}?`;
  if (kind === 'first') return `Which letter does ${L(key)[RUMI]} (${L(key)[ENGLISH]}) start with?`;
  return `Find the letter ${L(key)[NAME]}.`;
}
// What a choice really is, so a miss teaches something too.
function truthAbout(name) {
  const { kind, shows } = question;
  if (kind === 'is') return `Ini huruf ${L(shows)[NAME]}.`;
  if (kind === 'find') return `Ini huruf ${L(name)[NAME]}.`;
  return `${Rumi(name)} bermula dengan ${L(name)[NAME]}.`;
}

/* ---------- Drawing ---------- */

function make(tag, className, html = '') {
  const node = document.createElement(tag);
  if (className) node.className = className;
  node.innerHTML = html;
  return node;
}

function show(name) {
  screen = name;
  hush();
  clearTimeout(timer);
  clearTimeout(nextTimer);
  for (const s of ['menu', 'learn', 'play', 'write', 'end']) $('screen-' + s).hidden = s !== name;
  // Only one Kelip at a time, because a hidden one would take the colour of her light with it.
  all('.kelip').forEach(node => { node.innerHTML = node.closest('section').hidden ? '' : `<svg viewBox="0 0 100 100">${drawKelip(true)}</svg>`; });
  drawText();
  window.scrollTo(0, 0);
}

// Everything that depends on the language or sound setting. Safe to call at any time.
function drawText() {
  const t = TEXT[helper];
  document.documentElement.lang = helper;
  document.title = `${t.title} | Cahaya Kecil`;
  all('[data-text]').forEach(node => { node.textContent = t[node.dataset.text]; });
  all('[data-lang]').forEach(node => node.setAttribute('aria-pressed', node.dataset.lang === helper));
  $('home').setAttribute('aria-label', screen === 'menu' ? t.home : t.back);
  $('home').hidden = screen === 'menu' && !navigator.onLine;
  $('sound').setAttribute('aria-label', t.sound);
  $('sound').setAttribute('aria-pressed', soundOn);
  $('sound').firstElementChild.textContent = soundOn ? '🔔' : '🔕';
  // These letters are for listening to, so say so when nothing can be heard.
  $('needs-sound').hidden = screen === 'end' || mightSpeak();
  $('needs-sound').lastElementChild.textContent = !soundOn ? t.needsSound : synth ? t.noVoice : OPEN_IN[helper];
  $('needs-sound').firstElementChild.textContent = soundOn ? '💬' : '🔔';
  for (const id of ['speak', 'write-speak']) {
    $(id).hidden = !mightSpeak();
    $(id).setAttribute('aria-label', t.speak);
  }
  $('wipe').setAttribute('aria-label', t.wipe);
  all('.topic').forEach(node => {
    const which = node.dataset.lesson;
    if (which !== DOTS) node.querySelector('b').textContent = `${t.lesson} ${Number(which) + 1}`;
    const n = Math.min(3, Number(store.get('jawi:' + which)) || 0);
    const best = node.querySelector('small');
    best.textContent = '⭐'.repeat(n);
    if (n) { best.setAttribute('role', 'img'); best.setAttribute('aria-label', t.stars(n)); }
  });
  $('card-meaning').hidden = $('meaning').hidden = helper !== 'en';
  if (screen === 'play') $('progress').setAttribute('aria-label', t.progress(index + 1, round.length));
  if (screen === 'write') $('pad').setAttribute('aria-label', t.pad(L(round[index])[NAME]));
  if (screen === 'end') {
    $('stars').setAttribute('aria-label', t.stars(earned));
    $('tip').textContent = earned ? t.tips[lesson === DOTS ? 4 : lesson % 3] : t.tips[3];
  }
}

const letterHtml = key => `<span class="jawi" dir="rtl">${L(key)[LETTER]}</span>`;
const pictureHtml = key => `<span class="pic">${L(key)[PICTURE]}</span>`;

/* ---------- Learning the letters ---------- */

function openLesson(which) {
  lesson = which;
  document.body.style.setProperty('--topic', LESSONS[which].colour);
  $('words').replaceChildren(...LESSONS[which].letters.map(key => {
    const button = make('button', 'word', letterHtml(key));
    button.dataset.key = key;
    button.lang = 'ms';
    button.setAttribute('aria-label', L(key)[NAME]);
    button.addEventListener('click', () => showLetter(key));
    return button;
  }));
  show('learn');
  showLetter(LESSONS[which].letters[0]);
}

function showLetter(key) {
  const l = L(key);
  shown = key;
  $('card-letter').textContent = l[LETTER];
  $('card-name').textContent = l[NAME];
  $('card-pic').innerHTML = l[PICTURE];
  $('card-word').textContent = l[WORD];
  $('card-rumi').textContent = l[RUMI];
  $('card-meaning').textContent = l[ENGLISH];
  all('.word').forEach(node => node.setAttribute('aria-pressed', node.dataset.key === key));
  hop($('card-letter'));
  // The name twice, then the word, with room to copy it.
  say([{ text: l[NAME], rate: 0.65 }, { text: l[NAME], rate: SLOW }, { text: l[RUMI], rate: SLOW }]);
}

function hop(node) {
  node.classList.remove('hop');
  void node.offsetWidth; // restarts the movement
  node.classList.add('hop');
}

/* ---------- Playing ---------- */

function startRound() {
  round = makeRound(lesson);
  index = firstTry = 0;
  drawQuestion();
}

function drawQuestion() {
  question = round[index];
  missed = busy = false;
  show('play');
  const { kind, key, shows, choices } = question;
  $('progress').replaceChildren(...round.map((_, i) => make('i', i < index ? 'done' : i === index ? 'now' : '')));
  $('prompt').textContent = promptText();
  $('meaning').textContent = promptMeaning();
  $('feedback').textContent = '';
  $('picture').hidden = kind === 'find';
  $('picture').innerHTML = kind === 'is' ? letterHtml(shows) : kind === 'begins' ? letterHtml(key) : kind === 'first' ? pictureHtml(key) : '';
  $('answers').className = `${kind} of${choices.length}`;
  $('answers').replaceChildren(...choices.map(name => {
    const button = make('button', 'answer', kind === 'is' ? `<span aria-hidden="true">${name === 'yes' ? '👍' : '👎'}</span> ${name === 'yes' ? 'Ya' : 'Bukan'}` : kind === 'begins' ? pictureHtml(name) : letterHtml(name));
    button.lang = 'ms';
    button.dataset.name = name;
    if (kind !== 'is') button.setAttribute('aria-label', kind === 'begins' ? L(name)[RUMI] : L(name)[NAME]);
    button.addEventListener('click', () => answer(button, name));
    return button;
  }));
  $('prompt').focus({ preventScroll: true });
  ask();
}

const ask = () => say([{ text: promptText(), rate: SLOW }]);

function respond(text, repeat) {
  $('feedback').textContent = text;
  hush();
  soon(() => say([{ text, rate: SLOW }, ...(repeat ? [{ text: promptText(), rate: SLOW }] : [])]), 300);
}

function answer(button, name) {
  if (busy) return;
  if (name !== answerTo(question)) {
    missed = true;
    button.classList.add('wrong');
    button.disabled = true;
    notes.wrong();
    respond(truthAbout(name), true);
    return;
  }
  busy = true;
  if (!missed) firstTry++;
  button.classList.add('right');
  all('.answer').forEach(b => { b.disabled = true; });
  notes.right();
  respond(`${name === 'no' ? 'Bukan' : 'Ya'}! ${truthAbout(name)}`, false);
  whenQuiet(next, 1700, (what, wait) => { nextTimer = setTimeout(what, wait); });
}

function next() {
  index++;
  if (index < round.length) return drawQuestion();
  earned = firstTry >= round.length - 1 ? 3 : firstTry >= round.length / 2 ? 2 : 1;
  if (earned > (Number(store.get('jawi:' + lesson)) || 0)) store.set('jawi:' + lesson, earned);
  finish();
}

function finish() {
  $('stars').replaceChildren(...[1, 2, 3].map(n => {
    const star = make('span', n > earned ? 'off' : '', '⭐');
    star.style.animationDelay = n * 0.3 + 's';
    return star;
  }));
  $('stars').hidden = !earned;
  show('end');
  notes.stars(earned || 3);
  $('end-title').focus({ preventScroll: true });
  soon(() => say([{ text: 'Syabas!', rate: 0.85 }]), 1500);
}

/* ---------- Tracing: painting a letter with light ---------- */

const board = $('pad');
const pen = board.getContext('2d');
const SIZE = board.width;
const layer = options => Object.assign(document.createElement('canvas'), { width: SIZE, height: SIZE }).getContext('2d', options);
const shape = layer({ willReadFrequently: true }); // the whole letter
const dim = layer(); // the same letter before it is lit
const gold = layer(); // and after
const glow = layer(); // the part that is lit so far
const light = layer(); // where the finger has been
let points = []; // spots spread over the letter that need to be touched: [across, down, touched]
let redraw = 0;
let lastSpot = null;
let traced = false;
const ENOUGH = 0.9;
const BRUSH = 46;

function startWriting() {
  round = LESSONS[lesson].letters;
  index = 0;
  drawWriting();
}

async function drawWriting() {
  const key = round[index];
  show('write');
  $('write-name').textContent = L(key)[NAME];
  $('write-name').focus({ preventScroll: true });
  sayName();
  await document.fonts.load('700 100px "Jawi"', L(key)[LETTER]).catch(() => { });
  if (screen === 'write' && round[index] === key) preparePad(L(key)[LETTER]);
}
const sayName = () => say([{ text: L(round[index])[NAME], rate: 0.65 }]);

// Draws the letter as big as it fits. Only a little thicker, so that dots stay apart.
function preparePad(letter) {
  const EDGE = 3;
  shape.setTransform(1, 0, 0, 1, 0, 0);
  shape.clearRect(0, 0, SIZE, SIZE);
  shape.font = '700 100px "Jawi"';
  const m = shape.measureText(letter);
  const [w, h] = [m.actualBoundingBoxLeft + m.actualBoundingBoxRight, m.actualBoundingBoxAscent + m.actualBoundingBoxDescent];
  const scale = Math.min((SIZE - 70) / w, (SIZE - 70) / h, 3.4);
  shape.translate((SIZE - w * scale) / 2, (SIZE - h * scale) / 2);
  shape.scale(scale, scale);
  shape.lineWidth = EDGE / scale;
  shape.lineJoin = 'round';
  shape.fillText(letter, m.actualBoundingBoxLeft, m.actualBoundingBoxAscent);
  shape.strokeText(letter, m.actualBoundingBoxLeft, m.actualBoundingBoxAscent);
  shape.setTransform(1, 0, 0, 1, 0, 0);
  const { data } = shape.getImageData(0, 0, SIZE, SIZE);
  points = [];
  for (let y = 4; y < SIZE; y += 8) for (let x = 4; x < SIZE; x += 8) if (data[(y * SIZE + x) * 4 + 3] > 200) points.push([x, y, false]);
  for (const [copy, colour] of [[dim, '#4a5fae'], [gold, '#ffd95a']]) {
    copy.globalCompositeOperation = 'copy';
    copy.drawImage(shape.canvas, 0, 0);
    copy.globalCompositeOperation = 'source-in';
    copy.fillStyle = colour;
    copy.fillRect(0, 0, SIZE, SIZE);
  }
  wipe();
}

function wipe() {
  light.clearRect(0, 0, SIZE, SIZE);
  for (const point of points) point[2] = false;
  lastSpot = null;
  traced = false;
  $('write-next').classList.add('plain');
  board.classList.remove('traced');
  drawPad();
}

function drawPad() {
  redraw = 0;
  glow.globalCompositeOperation = 'copy';
  glow.drawImage(light.canvas, 0, 0);
  glow.globalCompositeOperation = 'source-in';
  glow.drawImage(gold.canvas, 0, 0);
  pen.clearRect(0, 0, SIZE, SIZE);
  pen.drawImage(dim.canvas, 0, 0);
  pen.drawImage(glow.canvas, 0, 0);
}

// How far a spot is from the line the finger just drew.
function distance([x, y], [ax, ay], [bx, by]) {
  const [dx, dy] = [bx - ax, by - ay];
  const along = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(x - ax - along * dx, y - ay - along * dy);
}

function paint(event) {
  if (traced) return;
  const box = board.getBoundingClientRect();
  const spot = [((event.clientX - box.left) / box.width) * SIZE, ((event.clientY - box.top) / box.height) * SIZE];
  const from = lastSpot || spot;
  light.lineWidth = BRUSH;
  light.lineCap = 'round';
  light.beginPath();
  light.moveTo(...from);
  light.lineTo(...spot);
  light.stroke();
  lastSpot = spot;
  for (const point of points) if (!point[2] && distance(point, from, spot) <= BRUSH / 2) point[2] = true;
  const touched = points.filter(point => point[2]).length;
  if (points.length && touched / points.length >= ENOUGH) {
    traced = true;
    light.fillRect(0, 0, SIZE, SIZE);
    board.classList.add('traced');
    $('write-next').classList.remove('plain');
    notes.right();
    soon(sayName, 500);
  }
  // Fingers move faster than the screen can draw, so draw once for each screen refresh.
  redraw ||= requestAnimationFrame(drawPad);
}
board.addEventListener('pointerdown', event => {
  try { board.setPointerCapture(event.pointerId); } catch { /* already lifted */ }
  lastSpot = null;
  paint(event);
});
board.addEventListener('pointermove', event => { if (lastSpot && event.buttons) paint(event); });
for (const end of ['pointerup', 'pointercancel']) board.addEventListener(end, () => { lastSpot = null; });

/* ---------- Buttons ---------- */

$('topics').replaceChildren(...LESSONS.map(({ letters, colour }, i) => {
  const button = make('button', 'topic', `<span class="pics jawi" dir="rtl" aria-hidden="true">${letters.slice(0, 3).map(key => L(key)[LETTER]).join(' ')}</span><b></b><small></small>`);
  button.dataset.lesson = i;
  button.style.setProperty('--topic', colour);
  button.addEventListener('click', () => openLesson(i));
  return button;
}));
$('dots').dataset.lesson = DOTS;
$('dots').addEventListener('click', () => {
  lesson = DOTS;
  document.body.style.setProperty('--topic', '#f9a8d0');
  startRound();
});
$('card').addEventListener('click', () => showLetter(shown));
$('start').addEventListener('click', startRound);
$('write').addEventListener('click', startWriting);
$('speak').addEventListener('click', ask);
$('write-speak').addEventListener('click', sayName);
$('wipe').addEventListener('click', wipe);
$('write-next').addEventListener('click', () => {
  if (++index < round.length) return drawWriting();
  earned = 0;
  finish();
});
$('again').addEventListener('click', () => (earned ? startRound() : startWriting()));
$('more').addEventListener('click', () => show('menu'));
$('home').addEventListener('click', () => {
  if (screen === 'menu') location.href = '../';
  else show('menu');
});
all('[data-lang]').forEach(node => node.addEventListener('click', () => {
  helper = node.dataset.lang;
  store.set('lang', helper);
  drawText();
}));
function switchSound() {
  soundOn = !soundOn;
  store.set('sound', soundOn ? 'on' : 'off');
  hush();
  dropAudio();
  badVoices.clear();
  drawText();
  if (soundOn) notes.right();
}
$('sound').addEventListener('click', switchSound);
$('needs-sound').addEventListener('click', () => { if (!soundOn) switchSound(); });
// Some browsers load their voices a moment after the page.
synth?.addEventListener?.('voiceschanged', drawText);
addEventListener('online', drawText);
addEventListener('offline', drawText);

show('menu');

// Saves this section on the device, so it can be used without internet.
if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(() => { });
