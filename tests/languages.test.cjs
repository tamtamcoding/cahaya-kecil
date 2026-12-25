// Plays the Chinese and Hindi sections in a real browser.
// Usage: node tests/languages.test.cjs [phone|small|landscape|tablet|desktop] [zh|hi] [en|ms|zh] [screenshot folder]
const { chromium } = require('playwright');
const assert = require('node:assert');
const path = require('node:path');
const { SIZES, server } = require('./server.cjs');

const [size = 'phone', learn = 'zh', helper = 'en', shots] = process.argv.slice(2);
const folder = { zh: 'chinese', hi: 'hindi' }[learn];

// Runs inside the page: checks the word lists, then thousands of random rounds.
function checkRounds() {
  const keys = Object.keys(TEXT.en).sort().join();
  for (const t of Object.values(TEXT)) if (Object.keys(t).sort().join() !== keys || t.tips.length !== 3) throw Error('words are missing in one language');
  const words = Object.values(TOPICS).flatMap(t => t.words);
  for (const at of [0, 1, 2, 3, 4, 5, 6]) if (new Set(words.map(w => w[at])).size !== words.length) throw Error(`two words are the same in place ${at}`);
  for (const w of words) {
    if (w.length !== 7 || w.some(x => !x)) throw Error(`${w[0]} is incomplete`);
    if (!/^[\u4e00-\u9fff]+$/.test(w[3])) throw Error(`${w[3]} is not all Chinese`);
    if (!/^[\u0900-\u097f ]+$/.test(w[5])) throw Error(`${w[5]} is not all Hindi`);
    // Pinyin has one marked or plain vowel group for each character.
    if (w[4].normalize('NFD').replace(/[\u0300-\u036f]/g, '').match(/[aeiou]+/g).length !== w[3].length) throw Error(`${w[3]}: ${w[4]} has the wrong number of sounds`);
  }
  for (const key of Object.keys(TOPICS)) {
    const names = TOPICS[key].words.map(w => w[0]);
    if (TOPICS[key].alike.flat().some(n => !names.includes(n))) throw Error('unknown word in ' + key);
    const yes = { yes: 0, no: 0 };
    for (let i = 0; i < 400; i++) {
      const r = makeRound(key);
      if (r.length !== Math.min(8, names.length) || new Set(r.map(q => q.name)).size !== r.length) throw Error('round');
      for (const q of r) {
        const fail = why => { throw Error(`${key}: ${why} ${JSON.stringify(q)}`); };
        if (new Set(q.choices).size !== q.choices.length || q.choices.length < 2 || !q.choices.includes(q.answer)) fail('choices');
        if (q.kind === 'is') {
          yes[q.answer]++;
          if (!q.shows || (q.shows === q.name) !== (q.answer === 'yes')) fail('yes or no');
        } else if (q.choices.some(c => areAlike(key, c, q.name))) fail('too alike');
      }
    }
    if (Math.min(yes.yes, yes.no) < 140) throw Error('yes and no should be about equal');
  }
}

(async () => {
  await new Promise(done => server.listen(0, '127.0.0.1', done));
  const browser = await chromium.launch();
  const [width, height] = SIZES[size];
  const context = await browser.newContext({ viewport: { width, height }, locale: { en: 'en-GB', ms: 'ms-MY', zh: 'zh-CN' }[helper] });
  const page = await context.newPage();
  page.setDefaultTimeout(8000);
  const errors = [];
  page.on('console', m => m.type() === 'error' && errors.push(m.text()));
  page.on('pageerror', e => errors.push(String(e)));
  // Pretend voices, and record what is said and by which one. The Cantonese one must never be used.
  await page.addInitScript(() => {
    window.said = [];
    window.voices = [{ name: 'Sin-ji', lang: 'zh-HK', default: true }, { name: 'Samantha', lang: 'en-US' }, { name: 'Tingting', lang: 'zh-CN' }, { name: 'Lekha', lang: 'hi-IN' }];
    speechSynthesis.getVoices = () => voices;
    window.SpeechSynthesisUtterance = function (text) { this.text = text; };
    speechSynthesis.speak = u => { said.push(u.text); window.speaker = u.voice.name; };
  });
  await page.clock.install();
  const said = () => page.evaluate(() => said.splice(0));
  const shot = async name => { if (shots) await page.screenshot({ path: path.join(shots, `lang-${learn}-${size}-${helper}-${name}.png`) }); };
  const fits = async name => {
    const problems = await page.evaluate(() => {
      const d = document.documentElement;
      const out = [];
      if (d.scrollWidth > innerWidth) out.push(`too wide by ${d.scrollWidth - innerWidth}`);
      if (d.scrollHeight > innerHeight) out.push(`too tall by ${d.scrollHeight - innerHeight}`);
      const bar = [...document.querySelectorAll('header button')].filter(b => b.offsetParent).map(b => b.getBoundingClientRect());
      for (const node of document.querySelectorAll('main button, main h1, main p, main canvas')) {
        const r = node.getBoundingClientRect();
        if (!r.width) continue;
        const range = document.createRange();
        range.selectNodeContents(node);
        const t = /BUTTON|CANVAS/.test(node.tagName) ? r : range.getBoundingClientRect();
        if (bar.some(b => t.left < b.right && t.right > b.left && t.top < b.bottom && t.bottom > b.top)) out.push(`${node.id || node.className || node.tagName} is under the top buttons`);
      }
      return out;
    });
    assert.deepEqual(problems, [], `${name}: ${problems}`);
  };

  // From the home page.
  await page.goto(`http://127.0.0.1:${server.address().port}/`);
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'home page too wide');
  await page.click('#' + folder);
  await page.waitForSelector('#topics .topic');
  await page.evaluate(checkRounds);
  assert.equal(await page.getAttribute('html', 'lang'), helper);
  await fits('menu');
  await shot('menu');

  const topics = await page.$$eval('.topic', list => list.map(x => x.dataset.topic));
  for (const [n, topic] of topics.entries()) {
    await page.click(`[data-topic=${topic}]`);
    await said();
    const words = await page.evaluate(t => TOPICS[t].words, topic);
    for (const [i, w] of words.entries()) {
      await page.locator('.word').nth(i).click();
      const [word, reading] = learn === 'zh' ? [w[3], w[4]] : [w[5], w[6]];
      assert.deepEqual(await said(), [word, word]);
      assert.equal(await page.textContent('#card-word'), word);
      assert.equal(await page.textContent('#card-line'), reading);
      assert.equal(await page.textContent('#card-meaning'), w[{ en: 0, ms: 1, zh: 3 }[helper]]);
      await fits(`${topic} ${w[0]}`);
      if (i === 1) await shot(`${topic}-learn`);
    }
    await page.click('#start');
    const length = Math.min(8, words.length);
    const misses = [0, 3, length][n % 3];
    for (let i = 0; i < length; i++) {
      const q = await page.evaluate(() => ({ ...question, w: written(question.name), real: question.shows && written(question.shows) }));
      const prompt = await page.textContent('#prompt');
      assert(prompt.includes(q.w));
      assert.deepEqual(await said(), [prompt]);
      await fits(`${topic} ${q.kind}`);
      if (n < 2) await shot(`${topic}-${q.kind}`);
      if (i < misses) {
        const wrong = q.choices.find(c => c !== q.answer);
        await page.click(`.answer[data-name="${wrong}"]`);
        await page.clock.runFor(700);
        assert.deepEqual(await said(), []); // only the wrong sound
        const real = q.real || await page.evaluate(name => written(name), wrong);
        assert((await page.textContent('#feedback')).includes(real));
        await fits(`${topic} ${q.kind} missed`);
      }
      await page.click(`.answer[data-name="${q.answer}"]`);
      await page.clock.runFor(500);
      assert.deepEqual(await said(), []); // only the right sound
      const shown = await page.textContent('#feedback');
      const start = await page.evaluate(no => (no ? course.wrong : course.right), q.answer === 'no');
      assert(shown.startsWith(start) && shown.includes(q.real || q.w), shown);
      await fits(`${topic} ${q.kind} right`);
      await page.clock.runFor(500);
    }
    const stars = [3, 2, 1][n % 3];
    assert.equal(await page.locator('#stars span:not(.off)').count(), stars);
    await fits('end');
    if (n === 0) await shot('end');
    await page.clock.runFor(2000);
    assert.equal((await said()).length, 1);
    await page.click('#more');
    assert.equal([...await page.textContent(`[data-topic=${topic}] small`)].length, stars);
  }
  assert.equal(await page.evaluate(() => speaker), learn === 'zh' ? 'Tingting' : 'Lekha');

  // Each help language changes the meaning, never the word being learnt.
  await page.click('[data-topic=animals]');
  const word = await page.textContent('#card-word');
  for (const code of await page.$$eval('[data-lang]', list => list.map(x => x.dataset.lang))) {
    await page.click(`[data-lang=${code}]`);
    assert.equal(await page.textContent('#card-word'), word);
    assert.equal(await page.textContent('#card-meaning'), { en: 'cat', ms: 'kucing', zh: '猫' }[code]);
    await fits(`help ${code}`);
    // Chinese buttons stay in this section. The rest of the site has none.
    assert.equal(await page.evaluate(() => localStorage.getItem('learning-game:lang')), code === 'zh' ? 'ms' : code);
    await page.reload();
    assert.equal(await page.getAttribute('html', 'lang'), code);
    await page.click('[data-topic=animals]');
  }
  // With only a Cantonese or English voice, it asks a grown-up to read.
  await page.evaluate(() => { voices.splice(2); drawText(); });
  assert(await page.isVisible('#needs-sound'));
  await fits('no voice');
  await page.click('#home');
  await fits('menu, no voice');
  await page.click('#sound');
  await fits('menu, sound off');
  await page.reload();
  await page.click('#needs-sound');
  assert(!await page.isVisible('#needs-sound'));

  // Opens without internet after the first visit.
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => { }));
  await context.setOffline(true);
  await page.reload();
  await page.click('[data-topic=animals]');
  assert.equal(await page.textContent('#card-word'), word);
  await context.setOffline(false);

  assert.deepEqual(errors, []);
  console.log('languages', size, learn, helper, 'PASS');
  await browser.close();
  server.close();
})().catch(e => { console.error('languages', size, learn, helper, e.message.slice(0, 600)); process.exit(1); });
