// Plays the Jawi section in a real browser.
// Usage: node tests/jawi.test.cjs [phone|small|landscape|tablet|desktop] [en|ms] [screenshot folder]
const { chromium } = require('playwright');
const assert = require('node:assert');
const path = require('node:path');
const { SIZES, server } = require('./server.cjs');

const [size = 'phone', helper = 'en', shots] = process.argv.slice(2);
const other = helper === 'en' ? 'ms' : 'en';

// Runs inside the page: checks the letter list, then thousands of random rounds.
function checkRounds() {
  const same = (a, b) => JSON.stringify(Object.keys(a).sort()) === JSON.stringify(Object.keys(b).sort());
  if (!same(TEXT.en, TEXT.ms) || TEXT.en.tips.length !== TEXT.ms.tips.length) throw Error('words are missing in one language');
  const keys = Object.keys(LETTERS);
  for (const [i, what] of ['letter', 'name', 'word', 'rumi', 'english', 'picture'].entries()) if (new Set(keys.map(k => LETTERS[k][i])).size !== keys.length) throw Error(`two letters share a ${what}`);
  for (const k of keys) {
    const [letter, , word] = LETTERS[k];
    if ([...letter].length !== 1 || !word.startsWith(letter)) throw Error(`${k}: the word must start with the letter`);
    // Arabic keyboards have their own kaf and ga, which are not the Jawi ones.
    if (/[^ابتثجچحخدذرزسشصضطظعغڠفڤقکݢلمنوۏهيڽء]/.test(word)) throw Error(`${k}: not a Jawi letter in ${word}`);
  }
  if (LESSONS.flatMap(l => l.letters).sort().join() !== [...keys].sort().join()) throw Error('every letter needs one lesson');
  for (const pair of [...MIXED_UP, ...FAMILIES]) if (pair.some(k => !LETTERS[k])) throw Error('unknown letter in ' + pair);
  for (const which of [0, 1, 2, 3, DOTS]) {
    const yes = { yes: 0, no: 0 };
    for (let i = 0; i < 400; i++) {
      const r = makeRound(which);
      if (r.length !== 8) throw Error('round length');
      if (which !== DOTS && new Set(r.map(q => q.key)).size !== 6) throw Error('a letter was left out');
      r.forEach((q, k) => {
        const fail = why => { throw Error(`${which}: ${why} ${JSON.stringify(q)}`); };
        if (which !== DOTS && k && r[k - 1].key === q.key) fail('same letter twice in a row');
        if (new Set(q.choices).size !== q.choices.length || q.choices.length < 2 || !q.choices.includes(answerTo(q))) fail('choices');
        if (q.kind === 'is') {
          yes[q.answer]++;
          if (!q.shows || (q.shows === q.key) !== (q.answer === 'yes')) fail('yes or no');
        } else if (which === DOTS) {
          if (!FAMILIES.some(f => q.choices.every(c => f.includes(c)))) fail('not look-alikes');
        } else if (q.choices.some(c => mixedUp(c, q.key))) fail('too alike');
      });
    }
    if (Math.min(yes.yes, yes.no) < 140) throw Error('yes and no should be about equal');
  }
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
  // Pretend voices, and record what is said and by which one.
  await page.addInitScript(() => {
    window.said = [];
    window.voices = [{ name: 'Damayanti', lang: 'id-ID' }, { name: 'Samantha', lang: 'en-US' }, { name: 'Amira', lang: 'ms-MY' }];
    speechSynthesis.getVoices = () => voices;
    window.SpeechSynthesisUtterance = function (text) { this.text = text; };
    speechSynthesis.speak = u => { said.push(u.text); window.speaker = u.voice.name; };
  });
  await page.clock.install();
  const said = () => page.evaluate(() => said.splice(0));
  const shot = async name => { if (shots) await page.screenshot({ path: path.join(shots, `jawi-${size}-${helper}-${name}.png`) }); };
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

  await page.goto(`http://127.0.0.1:${server.address().port}/`);
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'home page too wide');
  await page.click('#jawi');
  await page.waitForSelector('#dots');
  await page.evaluate(checkRounds);
  assert.equal(await page.getAttribute('html', 'lang'), helper);
  assert(await page.evaluate(() => document.fonts.load('700 40px "Jawi"', 'ڽ').then(list => list.length === 1)), 'the Jawi font did not load');
  await fits('menu');
  await shot('menu');

  const play = async (name, misses, stars) => {
    for (let i = 0; i < 8; i++) {
      const q = await page.evaluate(() => ({ ...question, right: answerTo(question) }));
      const prompt = await page.textContent('#prompt');
      assert.deepEqual(await said(), [prompt]);
      assert.equal(await page.isVisible('#meaning'), helper === 'en');
      await fits(`${name} ${q.kind}`);
      if (name === '0' || name === 'dots') await shot(`${name}-${q.kind}`);
      if (i < misses) {
        const wrong = q.choices.find(c => c !== q.right);
        await page.click(`.answer[data-name="${wrong}"]`);
        await page.clock.runFor(700);
        assert.deepEqual(await said(), []); // only the wrong sound
        const real = await page.evaluate(k => LETTERS[k][1], q.kind === 'is' ? q.shows : wrong);
        assert((await page.textContent('#feedback')).includes(real));
        await fits(`${name} ${q.kind} missed`);
      }
      await page.click(`.answer[data-name="${q.right}"]`);
      await page.clock.runFor(250);
      assert.deepEqual(await said(), []); // only the right sound
      assert((await page.textContent('#feedback')).startsWith(q.right === 'no' ? 'Bukan! ' : 'Ya! '));
      await fits(`${name} ${q.kind} right`);
      await page.clock.runFor(500);
    }
    assert.equal(await page.locator('#stars span:not(.off)').count(), stars);
    await fits('end');
    await page.clock.runFor(2000);
    assert.deepEqual(await said(), ['Syabas!']);
    await page.click('#more');
    assert.equal([...await page.textContent(`[data-lesson="${name}"] small`)].length, stars);
  };

  for (const [n, misses, stars] of [[0, 0, 3], [1, 3, 2], [2, 7, 1], [3, 0, 3]]) {
    await page.click(`[data-lesson="${n}"]`);
    await said();
    const letters = await page.evaluate(i => LESSONS[i].letters.map(k => LETTERS[k]), n);
    for (const [i, l] of letters.entries()) {
      await page.locator('.word').nth(i).click();
      assert.deepEqual(await said(), [l[1], l[1], l[3]]);
      assert.equal(await page.textContent('#card-letter'), l[0]);
      assert.equal(await page.textContent('#card-word'), l[2]);
      assert.equal(await page.isVisible('#card-meaning'), helper === 'en');
      await fits(`letter ${l[1]}`);
      if (i === 1) await shot(`${n}-learn`);
    }
    // The first letter sits on the right, because Jawi goes from right to left.
    const [first, second] = [await page.locator('.word').nth(0).boundingBox(), await page.locator('.word').nth(1).boundingBox()];
    assert(first.x > second.x);
    await page.click('#start');
    await play(String(n), misses, stars);
  }
  await page.click('#dots');
  await play('dots', 0, 3);

  // Tracing: a scribble in the corner isn't enough, going over the whole letter is.
  await page.click('[data-lesson="2"]');
  await said();
  await page.click('#write');
  for (let i = 0; i < 6; i++) {
    const name = await page.textContent('#write-name');
    await page.waitForFunction(() => points.length > 20);
    assert.deepEqual(await said(), [name]);
    await fits(`trace ${name}`);
    const box = await page.locator('#pad').boundingBox();
    const at = ([x, y]) => [box.x + (x / 300) * box.width, box.y + (y / 300) * box.height];
    await page.mouse.move(...at([20, 20]));
    await page.mouse.down();
    await page.mouse.move(...at([60, 24]));
    await page.mouse.up();
    assert(!await page.evaluate(() => traced));
    const spots = (await page.evaluate(() => points)).filter((_, k) => k % 3 === 0);
    const half = Math.floor(spots.length / 2);
    await page.mouse.move(...at(spots[0]));
    await page.mouse.down();
    for (const spot of spots.slice(0, half)) await page.mouse.move(...at(spot));
    await page.mouse.up();
    assert(!await page.evaluate(() => traced), 'half a letter is not enough');
    if (i === 0) await shot('trace-half');
    if (i === 1) {
      await page.click('#wipe');
      assert.equal(await page.evaluate(() => light.getImageData(0, 0, SIZE, SIZE).data.some(Boolean)), false);
    }
    await page.mouse.move(...at(spots[0]));
    await page.mouse.down();
    for (const spot of spots) await page.mouse.move(...at(spot));
    await page.mouse.up();
    assert(await page.evaluate(() => traced), `${name} should be finished`);
    await page.clock.runFor(700);
    assert.deepEqual(await said(), [name]);
    if (i === 4) await shot('trace-done');
    await page.evaluate(() => { points = []; });
    await page.click('#write-next');
  }
  assert(!await page.isVisible('#stars')); // tracing has no score
  await fits('trace end');
  await page.click('#again');
  assert(await page.isVisible('#pad'));
  await page.click('#home');

  // The switch changes the help, never the letters.
  await page.click('[data-lesson="0"]');
  await page.click(`[data-lang=${other}]`);
  assert.equal(await page.isVisible('#card-meaning'), other === 'en');
  await fits('other language');
  // Without a Malay voice, an Indonesian one reads. Without either, it asks a grown-up to.
  assert.equal(await page.evaluate(() => speaker), 'Amira');
  await page.evaluate(() => { voices.pop(); });
  await page.click('#card');
  assert.equal(await page.evaluate(() => speaker), 'Damayanti');
  await page.evaluate(() => { voices.shift(); drawText(); });
  assert(await page.isVisible('#needs-sound'));
  await fits('no voice');
  await page.click('#home');
  await fits('menu, no voice');
  // The bell is remembered.
  await page.click('#sound');
  await fits('menu, sound off');
  await page.reload();
  await page.click('#needs-sound');
  assert(!await page.isVisible('#needs-sound'));

  // Opens without internet after the first visit, with its own letters.
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => { }));
  await context.setOffline(true);
  await page.reload();
  assert(await page.evaluate(() => document.fonts.load('700 40px "Jawi"', 'ڽ').then(list => list.length === 1)), 'no Jawi font offline');
  await page.click('[data-lesson="3"]');
  assert.equal(await page.textContent('#card-letter'), 'ڽ');
  await context.setOffline(false);

  assert.deepEqual(errors, []);
  console.log('jawi', size, helper, 'PASS');
  await browser.close();
  server.close();
})().catch(e => { console.error('jawi', size, helper, e.message.slice(0, 700)); process.exit(1); });
