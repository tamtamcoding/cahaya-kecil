// An impatient child: taps anything, very fast, in every section. Looks for errors, dead ends and
// screens that don't fit, with a normal browser and with one that has no voice, sound or storage.
// Usage: node tests/tapping.test.cjs [seconds for each section]
const { chromium } = require('playwright');
const assert = require('node:assert');
const { SIZES, server } = require('./server.cjs');

const seconds = Number(process.argv[2]) || 8;
const SECTIONS = ['learning-game/', 'stories/', 'friends/', 'english/', 'jawi/', 'chinese/', 'hindi/'];

// A pretend voice that takes a little time to speak, like a real one.
function talkingVoice() {
  let queue = [];
  let now = null;
  const next = () => {
    if (now || !queue.length) return;
    const words = now = queue.shift();
    words.timer = setTimeout(() => {
      words.onstart?.({});
      words.timer = setTimeout(() => { now = null; words.onend?.({}); next(); }, 200 + words.text.length * 40);
    }, 60);
  };
  const voices = ['ms-MY', 'en-US', 'zh-CN', 'hi-IN'].map(lang => ({ name: lang, lang, localService: true }));
  Object.defineProperty(window, 'speechSynthesis', { value: {
    getVoices: () => voices, get speaking() { return Boolean(now); }, get pending() { return queue.length > 0; },
    resume() { }, addEventListener() { }, speak(words) { queue.push(words); next(); },
    cancel() { queue = []; clearTimeout(now?.timer); now = null; },
  } });
  window.SpeechSynthesisUtterance = function (text) { this.text = text; };
}
function bareBrowser() {
  Object.defineProperty(window, 'speechSynthesis', { value: undefined });
  window.SpeechSynthesisUtterance = window.AudioContext = undefined;
  Object.defineProperty(window, 'localStorage', { get() { throw new Error('blocked'); } });
}

// Runs inside the page: one tap on something a child could tap, then a look at the screen.
function tapSomething() {
  const buttons = [...document.querySelectorAll('button:not(:disabled)')].filter(b => b.offsetParent && !['home', 'read'].includes(b.id));
  const settings = buttons.filter(b => b.closest('.lang') || b.id === 'sound');
  const rest = buttons.filter(b => !settings.includes(b));
  const list = Math.random() < 0.05 || !rest.length ? settings : rest;
  list[Math.floor(Math.random() * list.length)]?.click();
  const page = document.documentElement;
  return { waiting: !rest.length, wide: page.scrollWidth - innerWidth, tall: page.scrollHeight - innerHeight };
}

(async () => {
  await new Promise(done => server.listen(0, '127.0.0.1', done));
  const browser = await chromium.launch();
  let taps = 0;
  const play = async (section, size, setup, locale) => {
    const name = `${section} ${size} ${setup.name}`;
    const [width, height] = SIZES[size];
    const context = await browser.newContext({ viewport: { width, height }, locale, serviceWorkers: 'block' });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.addInitScript(setup);
    await page.goto(`http://127.0.0.1:${server.address().port}/${section}`);
    let lastUseful = Date.now();
    for (const end = Date.now() + seconds * 1000; Date.now() < end;) {
      const { waiting, wide, tall } = await page.evaluate(tapSomething);
      taps++;
      assert(wide <= 0 && tall <= 0, `${name}: does not fit, ${wide} too wide or ${tall} too tall`);
      if (!waiting) lastUseful = Date.now();
      assert(Date.now() - lastUseful < 10000, `${name}: nothing left to tap`);
      await page.waitForTimeout([15, 40, 120, 500][Math.floor(Math.random() * 4)]);
    }
    assert.deepEqual(errors, [], name);
    await context.close();
  };
  const jobs = SECTIONS.flatMap(s => [[s, 'phone', talkingVoice, 'ms-MY'], [s, 'small', talkingVoice, 'en-GB'], [s, 'small', bareBrowser, 'ms-MY']]);
  while (jobs.length) await Promise.all(jobs.splice(0, 7).map(job => play(...job)));
  console.log(`tapping PASS, ${taps} taps`);
  await browser.close();
  server.close();
})().catch(e => { console.error('tapping', e.message.slice(0, 600)); process.exit(1); });
