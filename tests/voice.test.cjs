// Checks that no words go missing when a child taps on while the device is still talking.
// Usage: node tests/voice.test.cjs
const { chromium } = require('playwright');
const assert = require('node:assert');
const { server } = require('./server.cjs');

// A pretend voice like the ones on many phones: words spoken in the same moment as others are stopped are lost.
function strictVoice() {
  window.heard = [];
  window.lost = [];
  let queue = [];
  let now = null;
  let deafUntil = 0;
  const next = () => {
    if (now || !queue.length) return;
    const words = now = queue.shift();
    heard.push(words.text);
    setTimeout(() => words.onstart?.(), 5);
    words.timer = setTimeout(() => { now = null; words.onend?.(); next(); }, 900);
  };
  const voice = {
    getVoices: () => [{ name: 'Samantha', lang: 'en-US', localService: true }, { name: 'Amira', lang: 'ms-MY', localService: true }],
    get speaking() { return Boolean(now); },
    get pending() { return queue.length > 0; },
    resume() { }, pause() { }, addEventListener() { },
    cancel() {
      if (now || queue.length) deafUntil = performance.now() + 60;
      queue = [];
      if (!now) return;
      const words = now;
      now = null;
      clearTimeout(words.timer);
      setTimeout(() => words.onerror?.({ error: 'interrupted' }), 0);
    },
    speak(words) {
      if (performance.now() < deafUntil) { lost.push(words.text); return; }
      queue.push(words);
      next();
    },
  };
  Object.defineProperty(window, 'speechSynthesis', { value: voice });
  window.SpeechSynthesisUtterance = function (text) { this.text = text; };
}

(async () => {
  await new Promise(done => server.listen(0, '127.0.0.1', done));
  const browser = await chromium.launch();
  const visit = async (name, address, steps) => {
    const page = await browser.newPage({ viewport: { width: 375, height: 667 }, locale: 'en-GB' });
    page.setDefaultTimeout(8000);
    const errors = [];
    page.on('pageerror', e => errors.push(String(e)));
    await page.addInitScript(strictVoice);
    await page.goto(`http://127.0.0.1:${server.address().port}/${address}`);
    // Waits a moment, as a quick child would, then checks that the newest words were started.
    const hears = async words => {
      await page.waitForTimeout(350);
      const heard = await page.evaluate(() => heard);
      assert(heard.at(-1) && words.includes(heard.at(-1)), `${name}: expected "${words}" but last heard "${heard.at(-1)}"`);
    };
    await steps(page, hears, id => page.textContent(id));
    assert.deepEqual(await page.evaluate(() => lost), [], `${name}: words were lost`);
    assert.deepEqual(errors, []);
    await page.close();
  };
  await Promise.all([
    visit('story', 'stories/', async (page, hears, text) => {
      await page.click('#listen');
      for (let i = 0; i < 6; i++) { await hears(await text('#text')); await page.click('#next'); }
      await page.click('#back');
      await hears(await text('#text'));
      await page.click('[data-lang=ms]');
      await hears(await text('#text'));
    }),
    visit('English words', 'english/', async (page, hears, text) => {
      await page.click('[data-topic=food]');
      for (let i = 1; i < 4; i++) { await page.locator('.word').nth(i).click(); await hears(await text('#card-word')); }
      await page.click('#start');
      await hears(await text('#prompt'));
      await page.click('#home');
      await page.click('[data-topic=animals]');
      await hears('cat');
    }),
    visit('Kelip says', 'english/', async (page, hears) => {
      await page.click('#says');
      for (let i = 0; i < 4; i++) { await hears('Kelip says:'); await page.click('#did'); }
    }),
    visit('games', 'learning-game/', async (page, hears, text) => {
      for (const game of ['count', 'find', 'shapes', 'take']) {
        await page.click(`.game[data-game=${game}]`);
        await hears(await text('#prompt'));
        await page.click('#home');
      }
    }),
  ]);
  // Leaving part-way, such as locking the phone: nothing more is said until the child comes back.
  const page = await browser.newPage({ locale: 'en-GB' });
  await page.addInitScript(strictVoice);
  await page.addInitScript(() => {
    window.away = false;
    Object.defineProperty(document, 'hidden', { get: () => away });
    window.leave = yes => { away = yes; document.dispatchEvent(new Event('visibilitychange')); };
  });
  await page.goto(`http://127.0.0.1:${server.address().port}/learning-game/`);
  await page.click('.game[data-game=count]');
  await page.waitForTimeout(300);
  await page.evaluate(() => {
    all('.answer')[question.choices.findIndex(c => c === question.answer)].click(); // the next question is about to be asked
    leave(true);
    heard.length = 0;
  });
  await page.waitForTimeout(3500);
  assert.deepEqual(await page.evaluate(() => heard), [], 'talked after the page was left');
  await page.evaluate(() => leave(false));
  await page.waitForTimeout(400);
  assert.equal(await page.evaluate(() => heard.length), 1, 'should pick up again on coming back');

  console.log('voice PASS');
  await browser.close();
  server.close();
})().catch(e => { console.error('voice', e.message.slice(0, 900)); process.exit(1); });
