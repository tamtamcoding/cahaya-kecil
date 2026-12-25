// Plays the English section in a real browser.
// Usage: node tests/english.test.cjs [phone|small|landscape|tablet|desktop] [en|ms] [screenshot folder]
const { chromium } = require('playwright');
const assert = require('node:assert');
const path = require('node:path');
const { SIZES, server } = require('./server.cjs');

const [size = 'phone', helper = 'en', shots] = process.argv.slice(2);
const other = helper === 'en' ? 'ms' : 'en';

// Runs inside the page: thousands of random rounds, checked against the word list.
function checkRounds() {
  const same = (a, b) => JSON.stringify(Object.keys(a).sort()) === JSON.stringify(Object.keys(b).sort());
  if (!same(TEXT.en, TEXT.ms)) throw Error('words are missing in one language');
  if (new Set(SAYS.map(s => s[0])).size !== SAYS.length || SAYS.some(s => s.length !== 3)) throw Error('Kelip says');
  for (const [key, t] of Object.entries(TOPICS)) {
    const names = t.words.map(w => w[0]);
    if (names.length !== 8 || new Set(names).size !== 8 || new Set(t.words.map(w => w[2])).size !== 8) throw Error(key + ' needs 8 different words');
    if (t.alike.flat().some(x => !names.includes(x))) throw Error(key + ' alike');
    topic = key;
    for (const w of t.words) for (const line of [t.find(w), t.ask(w), t.tell(w), t.line(w)]) {
      if (/undefined|\ba [aeiou]|\ban [^aeiou]/i.test(line)) throw Error('grammar: ' + line);
    }
    const yes = { yes: 0, no: 0 };
    for (let i = 0; i < 400; i++) {
      const r = makeRound(key);
      if (new Set(r.map(q => q.name)).size !== 8) throw Error('a word was repeated or left out');
      for (const q of r) {
        const fail = why => { throw Error(`${key}: ${why} ${JSON.stringify(q)}`); };
        if (new Set(q.choices).size !== q.choices.length || q.answers.some(a => !q.choices.includes(a))) fail('choices');
        if (q.kind === 'is') {
          yes[q.answers[0]]++;
          if ((q.shows === q.name) !== (q.answers[0] === 'yes') || areAlike(key, q.shows, q.name)) fail('yes or no');
        } else {
          if (q.choices.length < 2 || (q.kind === 'two' && (q.choices.length !== 4 || q.answers.length !== 2))) fail('how many');
          for (const a of q.answers) if (q.choices.some(c => areAlike(key, a, c))) fail('too alike');
        }
      }
    }
    if (Math.min(yes.yes, yes.no) < 300) throw Error('yes and no should be about equal');
  }
  topic = null;
}

(async () => {
  await new Promise(done => server.listen(0, '127.0.0.1', done));
  const browser = await chromium.launch();
  const [width, height] = SIZES[size];
  const context = await browser.newContext({ viewport: { width, height }, locale: helper === 'ms' ? 'ms-MY' : 'en-GB' });
  const page = await context.newPage();
  page.setDefaultTimeout(8000);
  const errors = [];
  page.on('console', m => m.type() === 'error' && errors.push(m.text()));
  page.on('pageerror', e => errors.push(String(e)));
  // Pretend the device has both voices, and record what is said and by which one.
  await page.addInitScript(() => {
    window.said = [];
    speechSynthesis.getVoices = () => [{ name: 'Amira', lang: 'ms-MY' }, { name: 'Samantha', lang: 'en-US' }];
    window.SpeechSynthesisUtterance = function (text) { this.text = text; };
    speechSynthesis.speak = u => { said.push(u.text); if (u.voice.name !== 'Samantha') throw Error('not an English voice'); };
  });
  await page.clock.install();
  const said = () => page.evaluate(() => said.splice(0));
  const shot = async name => { if (shots) await page.screenshot({ path: path.join(shots, `english-${size}-${helper}-${name}.png`) }); };
  const fits = async name => {
    const problems = await page.evaluate(() => {
      const d = document.documentElement;
      const out = [];
      if (d.scrollWidth > innerWidth) out.push(`too wide by ${d.scrollWidth - innerWidth}`);
      if (d.scrollHeight > innerHeight) out.push(`too tall by ${d.scrollHeight - innerHeight}`);
      const bar = [...document.querySelectorAll('header button')].filter(b => b.offsetParent).map(b => b.getBoundingClientRect());
      for (const node of document.querySelectorAll('main button, main h1, main p')) {
        const r = node.getBoundingClientRect();
        if (!r.width) continue;
        if (node.tagName === 'BUTTON' && r.height < 34) out.push('small button ' + node.id);
        // Text is measured by its words, not by its whole box.
        const range = document.createRange();
        range.selectNodeContents(node);
        const t = node.tagName === 'BUTTON' ? r : range.getBoundingClientRect();
        if (bar.some(b => t.left < b.right && t.right > b.left && t.top < b.bottom && t.bottom > b.top)) out.push(`${node.id || node.className || node.tagName} is under the top buttons`);
      }
      return out;
    });
    assert.deepEqual(problems, [], `${name}: ${problems}`);
  };

  // From the home page.
  await page.goto(`http://127.0.0.1:${server.address().port}/`);
  const home = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  assert(home <= 0, `home page too wide by ${home}`);
  await shot('home');
  await page.click('#english');
  await page.waitForSelector('#says');
  await page.evaluate(checkRounds);
  assert.equal(await page.getAttribute('html', 'lang'), helper);
  await fits('menu');
  await shot('menu');

  const topics = await page.$$eval('#topics .topic', list => list.map(x => x.dataset.topic));
  assert.equal(topics.length, 6);
  for (const [n, topic] of topics.entries()) {
    await page.click(`[data-topic=${topic}]`);
    const words = await page.evaluate(t => TOPICS[t].words, topic);
    await said();
    for (const [i, w] of words.entries()) {
      await page.locator('.word').nth(i).click();
      const heard = await said();
      assert.deepEqual(heard.slice(0, 2), [w[0], w[0]]);
      assert.equal(heard[2], await page.textContent('#card-line'));
      assert.equal(await page.textContent('#card-word'), w[0]);
      assert.equal(await page.isVisible('#card-meaning'), helper === 'ms');
      await fits(`${topic} ${w[0]}`);
      if (i === 1) await shot(`${topic}-learn`);
    }
    await page.click('#start');
    // In the first topics everything is right, then there are a few misses, then many.
    const misses = [0, 3, 6, 0, 0, 0][n];
    for (let i = 0; i < 8; i++) {
      const q = await page.evaluate(() => question);
      const prompt = await page.textContent('#prompt');
      assert.deepEqual(await said(), [prompt]);
      assert(prompt.includes(q.name));
      await fits(`${topic} ${q.kind}`);
      if (n < 2) await shot(`${topic}-${q.kind}${q.choices.length}`);
      const wrong = q.choices.find(c => !q.answers.includes(c));
      if (i < misses && wrong) {
        await page.click(`.answer[data-name="${wrong}"]`);
        await page.clock.runFor(700);
        const real = q.kind === 'is' ? q.shows : wrong;
        const heard = await said();
        assert(heard[0].includes(real) && heard[1] === prompt, heard.join());
        assert.equal(await page.textContent('#feedback'), heard[0]);
        await fits(`${topic} ${q.kind} missed`);
      }
      for (const a of q.answers) await page.click(`.answer[data-name="${a}"]`);
      await page.clock.runFor(700);
      // With two to find, a slow machine may have said the first one already.
      const heard = (await said()).slice(q.answers.length > 1 ? -1 : 0);
      assert(heard.length === 1 && heard[0].startsWith(q.answers[0] === 'no' ? 'No! ' : 'Yes! '), heard.join());
      const last = q.kind === 'is' ? q.shows : q.answers.at(-1);
      assert(heard[0].includes(last));
      const meaning = words.find(w => w[0] === last)[1];
      assert.equal((await page.textContent('#feedback')).includes(`= ${meaning}`), helper === 'ms');
      await fits(`${topic} ${q.kind} right`);
      if (n === 0 && i === 4) await shot('right');
      await page.clock.runFor(2500);
    }
    const stars = misses === 0 ? 3 : misses < 5 ? 2 : 1;
    assert.equal(await page.locator('#stars span:not(.off)').count(), stars);
    await fits('end');
    assert.equal(await page.locator('.kelip svg').count(), 1);
    if (n === 1) await shot('end');
    await page.clock.runFor(2000);
    assert.deepEqual(await said(), ['Well done!']);
    await page.click('#more');
    assert.equal([...await page.textContent(`[data-topic=${topic}] small`)].length, stars);
  }

  // Kelip says: eight different things to do, and no score.
  await page.click('#says');
  const lines = new Set();
  for (let i = 0; i < 8; i++) {
    const line = await page.textContent('#says-line');
    lines.add(line);
    assert.deepEqual(await said(), ['Kelip says:', line]);
    assert.equal(await page.isVisible('#says-meaning'), helper === 'ms');
    await fits(`says ${line}`);
    if (i === 0) await shot('says');
    await page.click('#did');
  }
  assert.equal(lines.size, 8);
  assert(!await page.isVisible('#stars'));
  await fits('says end');
  await page.click('#again');
  assert(await page.isVisible('#says-line'));
  await page.click('#home');

  // Leaving during an answer and starting again doesn't skip a question.
  await page.click('[data-topic=animals]');
  await page.click('#start');
  await page.click(`.answer[data-name="${await page.evaluate(() => question.answers[0])}"]`);
  await page.click('#home');
  await page.click('[data-topic=food]');
  await page.click('#start');
  await page.clock.runFor(6000);
  assert.equal(await page.evaluate(() => index), 0);
  await page.click('#home');

  // The switch changes the help, never the English.
  await page.click('[data-topic=animals]');
  await page.click(`[data-lang=${other}]`);
  assert.equal(await page.isVisible('#card-meaning'), other === 'ms');
  assert.equal(await page.textContent('#card-word'), 'cat');
  await fits('other language');
  // With the sound off, it says so and stays quiet. That message turns it back on.
  await said();
  await page.click('#sound');
  await fits('sound off');
  await page.locator('.word').nth(2).click();
  assert.deepEqual(await said(), []);
  await page.click('#home');
  await fits('menu, sound off');
  await page.reload();
  assert.equal(await page.getAttribute('html', 'lang'), other);
  await page.click('#needs-sound');
  assert(!await page.isVisible('#needs-sound'));
  assert.equal([...await page.textContent('[data-topic=animals] small')].length, 3);

  // Browsers inside other apps often have no voice, so it says what to do.
  const quiet = await browser.newContext({ viewport: { width, height }, locale: helper === 'ms' ? 'ms-MY' : 'en-GB', serviceWorkers: 'block' });
  const bare = await quiet.newPage();
  bare.on('pageerror', e => errors.push(String(e)));
  await bare.addInitScript(() => { Object.defineProperty(window, 'speechSynthesis', { value: undefined }); });
  for (const place of ['', 'english/', 'jawi/', 'hindi/']) {
    await bare.goto(`http://127.0.0.1:${server.address().port}/${place}`);
    const hint = bare.locator(place ? '#needs-sound' : '#open-in');
    assert((await hint.textContent()).includes('Chrome') && await hint.isVisible(), 'no hint on /' + place);
    assert(await bare.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `/${place} too wide without a voice`);
    if (place) assert(await bare.evaluate(() => document.documentElement.scrollHeight <= innerHeight), `/${place} too tall without a voice`);
  }
  // The Back button brings the home page back in the language that was picked since.
  await bare.goto(`http://127.0.0.1:${server.address().port}/`);
  await bare.evaluate(to => {
    localStorage.setItem('learning-game:lang', to);
    dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true }));
  }, other);
  assert.equal(await bare.getAttribute('html', 'lang'), other);
  await quiet.close();

  // Opens without internet after the first visit.
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => { }));
  await context.setOffline(true);
  await page.reload();
  assert(!await page.isVisible('#home'));
  await page.click('[data-topic=body]');
  assert.equal(await page.textContent('#card-word'), 'eye');
  await page.click('#home');
  await context.setOffline(false);
  await page.click('#home');
  await page.waitForSelector('#play');

  assert.deepEqual(errors, []);
  console.log('english', size, helper, 'PASS');
  await browser.close();
  server.close();
})().catch(e => { console.error('english', size, helper, e.message.slice(0, 900)); process.exit(1); });
