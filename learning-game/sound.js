'use strict';
// Notes and voice, shared by the games and the stories.
// The page that uses this keeps two settings: soundOn, and lang ('en', 'ms', 'zh' or 'hi').

/* ---------- Sounds, made in the browser so there are no files to load ---------- */

const AudioContextClass = window.AudioContext || window.webkitAudioContext;
let audio = null;
let audioMade = 0;
let lastClock = null;

function wakeAudio() {
  // Tells iPhones this is a game to listen to, so silent mode doesn't mute it.
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch { /* older phones */ }
  if (!audio) {
    const fresh = audio = new AudioContextClass();
    audioMade = performance.now();
    lastClock = null;
    // Speaking, calls and alarms can pause the notes, so ask for them back straight away.
    fresh.onstatechange = () => {
      if (fresh === audio && fresh.state !== 'running' && soundOn && !document.hidden) fresh.resume().catch(() => { });
    };
  }
  return audio.state === 'running' ? Promise.resolve() : audio.resume();
}

function dropAudio() {
  const old = audio;
  audio = null;
  old?.close().catch(() => { });
}

// Phones sometimes leave sound paused or frozen for good, and asking it to resume does nothing.
function audioIsStuck() {
  const now = performance.now();
  if (now - audioMade < 1000) return false; // still starting up
  if (audio.state !== 'running') return true;
  const frozen = lastClock && now - lastClock.at > 500 && audio.currentTime === lastClock.time;
  lastClock = { at: now, time: audio.currentTime };
  return Boolean(frozen);
}

// Browsers only allow new sound to start during a tap, so every tap checks it and replaces it if needed.
document.addEventListener('click', () => {
  if (!soundOn || !AudioContextClass) return;
  if (audio && audioIsStuck()) dropAudio();
  wakeAudio().catch(() => { });
}, true);

document.addEventListener('visibilitychange', () => {
  if (!document.hidden) {
    // Back again, so repeat what was missed.
    if (unheard) say(unheard);
    return;
  }
  dropAudio();
  const missed = isTalking() ? lastSaid : unheard;
  hush();
  unheard = missed;
});

// Bright wooden-bar notes. Each note is [pitch in Hz, start in seconds].
// Phone speakers can barely play low notes, so everything stays above 500 Hz.
function play(notes, volume = 0.45) {
  if (!soundOn || !AudioContextClass || document.hidden) return;
  const asked = Date.now();
  wakeAudio().then(() => {
    // Phones keep sound locked until a tap. Don't play notes that are long out of date.
    if (soundOn && audio && Date.now() - asked < 1500) schedule(notes, volume);
  }).catch(() => { /* no sound on this device */ });
}

function schedule(notes, volume) {
  for (const [pitch, start] of notes) {
    for (const [multiple, loudness, length] of [[1, 1, 0.8], [2, 0.3, 0.4], [4, 0.2, 0.12]]) {
      const at = audio.currentTime + 0.02 + start;
      const osc = audio.createOscillator();
      const gain = audio.createGain();
      osc.frequency.value = pitch * multiple;
      gain.gain.setValueAtTime(0.0001, at);
      gain.gain.exponentialRampToValueAtTime(volume * loudness, at + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
      osc.connect(gain).connect(audio.destination);
      osc.start(at);
      osc.stop(at + length + 0.02);
    }
  }
}

// One step up the scale for each number, so bigger numbers sound higher.
const SCALE = [523, 587, 659, 784, 880, 1047, 1175, 1319, 1568, 1760];

/* ---------- Voice ---------- */

const synth = window.speechSynthesis;
// Apple devices list joke and robot voices next to the real ones.
const ODD_VOICES = /albert|bad news|bahh|bells|boing|bubbles|cellos|good news|jester|organ|superstar|trinoids|whisper|wobble|zarvox|fred|junior|ralph|kathy|eddy|flo\b|grandma|grandpa|reed|rocko|sandy|shelley/i;
const CLEAR_VOICES = /natural|google|enhanced|premium|samantha|karen|moira|daniel|amira/i;

const badVoices = new Set(); // voices that failed while playing

function voiceScore(voice) {
  let score = voice.default ? 1 : 0;
  if (CLEAR_VOICES.test(voice.name)) score += 2;
  if (ODD_VOICES.test(voice.name)) score -= 5;
  // Internet voices can cut out part-way through a game, so prefer ones on the device.
  if (voice.localService === false) score -= navigator.onLine ? 4 : 10;
  if (badVoices.has(voice.name)) score -= 20;
  return score;
}
function findVoice() {
  // Cantonese voices are listed as Chinese too, but would read the Mandarin words wrongly.
  const speaking = code => synth?.getVoices().filter(v => v.lang.toLowerCase().split(/[-_]/)[0] === code && !/[-_](hk|mo)\b/i.test(v.lang)) || [];
  let voices = speaking(lang);
  // A page can name a second language that sounds close enough, for devices without the first.
  if (!voices.length && typeof spareLang === 'string') voices = speaking(spareLang);
  return voices.sort((a, b) => voiceScore(b) - voiceScore(a))[0];
}
// A voice we know is there. Questions that can't be understood without hearing them need this.
const canSpeak = () => soundOn && Boolean(findVoice());
// Some Android browsers never list their voices but can still speak, so it's worth trying.
const mightSpeak = () => canSpeak() || (soundOn && Boolean(synth) && !synth.getVoices().length);

let speech = null; // kept here because some browsers stop talking if it is thrown away
let speechTimer = 0;
let speechCheck = 0;
let quietUntil = 0; // when it is safe to speak again after stopping
let reportsStart = false; // whether this browser tells us when it starts talking
let talk = null; // when the latest words were asked for, and whether they have started and ended

// Links opened inside apps like Facebook often have no voice at all.
const OPEN_IN = {
  en: 'Open in Chrome or Safari to hear the words.', ms: 'Buka di Chrome atau Safari untuk dengar suara.', zh: '请用 Chrome 或 Safari 打开，才能听到声音。',
};

let lastSaid = null;
let unheard = null; // words that came while the page was out of sight

// What to say is some words, or a list of parts that can each have their own pitch, speed and
// things to do when the part starts, reaches a word, or ends.
function say(text) {
  hushTimers();
  unheard = null;
  if (!mightSpeak()) return;
  // Never talk from a page that has been left, such as when the phone is locked.
  if (document.hidden) {
    unheard = text;
    return;
  }
  lastSaid = text;
  if (synth.speaking || synth.pending) return restartSpeech(text, true);
  // The first words must be spoken during the tap itself, so only wait when something was just stopped.
  const wait = quietUntil - performance.now();
  if (wait > 0) speechTimer = setTimeout(() => speak(text, true), wait);
  else speak(text, true);
}

// Many browsers drop words that are spoken at the same moment as others are stopped, so wait a little.
const SETTLE = 120;
function restartSpeech(text, canRetry) {
  hushTimers();
  synth.cancel();
  speechTimer = setTimeout(() => speak(text, canRetry), SETTLE);
}

function speak(text, canRetry) {
  const voice = findVoice();
  const parts = Array.isArray(text) ? text : [{ text }];
  let started = false;
  const thisTalk = talk = { asked: performance.now(), started: false, ended: false };
  const all = speech = parts.map((part, i) => {
    const words = new SpeechSynthesisUtterance(part.text);
    if (voice) words.voice = voice;
    words.lang = voice ? voice.lang : { en: 'en-US', ms: 'ms-MY', zh: 'zh-CN', hi: 'hi-IN' }[lang];
    words.rate = part.rate ?? 0.9;
    words.pitch = part.pitch ?? 1;
    words.volume = 1;
    words.onstart = () => {
      started = thisTalk.started = reportsStart = true;
      if (all === speech) part.onstart?.();
    };
    words.onboundary = event => { if (all === speech && event.name !== 'sentence') part.onword?.(event.charIndex); };
    words.onend = () => {
      if (i === parts.length - 1) thisTalk.ended = true;
      if (all === speech) part.onend?.();
    };
    words.onerror = event => {
      if (all !== speech || ['interrupted', 'canceled', 'not-allowed'].includes(event.error)) return;
      if (voice) badVoices.add(voice.name);
      if (canRetry) restartSpeech(parts.slice(i), false);
    };
    return words;
  });
  synth.resume();
  all.forEach(words => synth.speak(words));
  // If the voice has jammed, clear it and try once more.
  if (canRetry) {
    speechCheck = setTimeout(() => {
      if (all === speech && reportsStart && !started) restartSpeech(text, false);
    }, 1500);
  }
}

// True while words are being said, or are just about to be.
const isTalking = () => Boolean(speech && talk && !talk.ended && (talk.started || (reportsStart && performance.now() - talk.asked < 2500)));

// Moves on once the voice has finished its sentence, so it is never cut off and nobody waits in silence.
// `wait` is how the page keeps its timers, so that leaving the screen stops this one too.
function whenQuiet(what, least, wait = setTimeout) {
  const latest = performance.now() + 9000;
  let heard = false;
  const check = () => {
    if (isTalking() && performance.now() < latest) {
      heard = true;
      return wait(check, 80);
    }
    if (heard) wait(what, 250); else what();
  };
  wait(check, least);
}

function hushTimers() {
  clearTimeout(speechTimer);
  clearTimeout(speechCheck);
}
function hush() {
  hushTimers();
  speech = null;
  unheard = null;
  if (synth?.speaking || synth?.pending) quietUntil = performance.now() + SETTLE;
  synth?.cancel();
}
