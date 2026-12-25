// Reads the story in a real browser.
// Usage: node tests/story.test.cjs [phone|small|landscape|tablet|desktop] [en|ms]
const { chromium } = require('playwright');
const assert = require('node:assert');
const { SIZES, server } = require('./server.cjs');

const [size = 'phone', lang = 'en'] = process.argv.slice(2);
const other = lang === 'en' ? 'ms' : 'en';

(async () => {
  await new Promise(done => server.listen(0, '127.0.0.1', done));
  const browser = await chromium.launch();
  const [width, height] = SIZES[size];
  const page = await browser.newPage({ viewport: { width, height }, locale: lang === 'ms' ? 'ms-MY' : 'en-GB' });
  page.setDefaultTimeout(8000);
  const errors = [];
  page.on('console', m => m.type() === 'error' && errors.push(m.text()));
  page.on('pageerror', e => errors.push(String(e)));
  // Pretend the device has a voice for each language, and record what it says.
  await page.addInitScript(() => {
    window.said = [];
    speechSynthesis.getVoices = () => [{ name: 'Samantha', lang: 'en-US' }, { name: 'Amira', lang: 'ms-MY' }];
    window.spoken = [];
    window.SpeechSynthesisUtterance = function (text) { this.text = text; };
    speechSynthesis.speak = u => { said.push(u.text); spoken.push(u); };
  });
  const text = async id => (await page.textContent(id)).replaceAll('\u2011', '-');
  const said = () => page.evaluate(() => said.splice(0));
  const ask = async () => (await text('#ask span:last-child'));
  const check = async name => {
    const problems = await page.evaluate(() => {
      const d = document.documentElement;
      const out = [];
      if (d.scrollWidth > innerWidth) out.push('too wide');
      if (d.scrollHeight > innerHeight) out.push(`too tall by ${d.scrollHeight - innerHeight}`);
      const scene = document.querySelector('#scene').getBoundingClientRect();
      const lights = [...document.querySelectorAll('.light')];
      // Every light can be tapped: inside the picture, not under a friend, and apart from the others.
      for (const light of lights) {
        const r = light.getBoundingClientRect();
        const x = r.left + r.width / 2;
        const y = r.top + r.height / 2;
        if (x < scene.left || x > scene.right || y < scene.top || y > scene.bottom) out.push('light outside the picture');
        if (document.elementFromPoint(x, y) !== light) out.push('light is covered');
        for (const b of lights) {
          const s = b.getBoundingClientRect();
          if (b !== light && Math.hypot(r.left - s.left, r.top - s.top) < 36) out.push('lights too close');
        }
      }
      const words = document.querySelector('#text').getBoundingClientRect();
      const bar = document.querySelector('.lang').getBoundingClientRect();
      if (words.top < bar.bottom && words.right > bar.left && words.bottom > bar.top) out.push('words under the buttons');
      return out;
    });
    assert.deepEqual(problems, [], `${size} ${lang} ${name}: ${problems}`);
  };

  // From the home page to the story.
  await page.goto(`http://127.0.0.1:${server.address().port}/`);
  await page.click('#kelip');
  await page.waitForSelector('#read');
  assert.equal(await page.getAttribute('html', 'lang'), lang);
  await check('cover');
  // Both languages have all the same words, and the lights make exactly ten.
  await page.evaluate(() => {
    const keys = x => JSON.stringify(Object.keys(x).sort());
    if (keys(TEXT.en) !== keys(TEXT.ms) || keys(TEXT.en.names) !== keys(TEXT.ms.names)) throw Error('words are missing in one language');
    for (const p of STORY.pages) for (const k of ['en', 'ms', 'enAsk', 'msAsk', ...(p.lights ? ['enThen', 'msThen', 'enThenAsk', 'msThenAsk'] : [])]) if (!p[k]) throw Error('a page is missing ' + k);
    // Every voice exists, both languages use the same ones, and no marks are left in the words.
    for (const p of STORY.pages) for (const k of ['', 'Then']) if (p.en && p['en' + k]) {
      const who = l => [...new Set(p[l + k].split(' | ').map(x => x.match(/^([a-z]+):/)?.[1] || ''))].sort().join();
      if (who('en') !== who('ms') || who('en').split(',').some(x => !SPEAKERS[x])) throw Error('voices differ: ' + p.en);
    }
    const sizes = STORY.pages.filter(p => p.lights && !p.countAll).map(p => p.lights.length);
    if (sizes.join() !== '1,2,3,4' || STORY.pages.find(p => p.countAll).lights.length !== 10) throw Error('the lights do not make ten');
  });

  // Read aloud: each page speaks by itself, and each light is counted.
  await page.click('#listen');
  let total = 0;
  let nextAt = null;
  const pages = await page.evaluate(() => STORY.pages.length);
  for (let i = 0; i < pages; i++) {
    await check(`page ${i + 1}`);
    const words = await text('#text');
    assert(!/[|:]/.test(words), 'marks left in the words');
    const lightsHere = await page.locator('.light').count();
    assert.equal((await said()).join(' '), lightsHere ? words : `${words} ${await ask()}`);
    const spot = await page.locator('#next').boundingBox();
    assert(!nextAt || Math.abs(spot.y - nextAt.y) < 2, 'the arrow moved');
    nextAt = spot;
    const friends = page.locator('.friend');
    for (let f = 0; f < await friends.count(); f++) await friends.nth(f).click({ position: { x: 20, y: 20 }, force: true });
    const lights = page.locator('.light');
    const n = await lights.count();
    assert.equal(await page.locator('.cover').count(), n < 10 ? n : 0);
    const shine = () => page.evaluate(() => Number(document.querySelector('.kelip').style.getPropertyValue('--shine')));
    const dim = await shine();
    for (let k = 0; k < n; k++) {
      assert(!await page.locator('#next.ready').count(), 'next is ready too early');
      await lights.nth(k).click();
      assert.equal(await lights.nth(k).getAttribute('data-n'), String(k + 1));
      const heard = await said();
      assert.equal(heard[0], String(k + 1));
      if (k < n - 1) assert.equal(heard.length, 1);
      else {
        // Finding the last light moves the story on.
        assert.notEqual(await text('#text'), words);
        assert(heard.join(' ').endsWith(`${await text('#text')} ${await ask()}`), heard.join(' '));
      }
    }
    if (n) {
      await lights.first().click(); // already counted, so nothing changes
      assert.deepEqual(await said(), []);
      if (n < 10) {
        total += n;
        assert.equal(await page.locator('#jar .on').count(), total);
        assert(new RegExp(`\\b${total}\\b`).test(await text('#found')), 'wrong total');
      } else assert(!await page.isVisible('#jar'));
      assert(await shine() > dim, 'Kelip should get brighter');
      if (n === 10) assert.equal(await shine(), 1);
      await check(`page ${i + 1} counted`);
    }
    assert(await page.locator('#next.ready').count());
    await page.click('#next');
  }
  assert.equal(total, 10);
  await check('end');
  await page.click('#listen'); // read again

  // Read by a grown-up: quiet until asked, and lights that were skipped still count.
  await said();
  await page.click('#read');
  await page.waitForFunction(() => audio?.state === 'running' && night);
  for (let i = 0; i < 4; i++) await page.click('#next');
  assert.deepEqual(await said(), []);
  assert.equal(await page.locator('#jar .on').count(), 3);
  await page.click('#again');
  assert.equal((await said()).join(' '), await text('#text'));
  // The part being read lights up, then the word, and it all clears at the end.
  const lit = selector => page.$$eval(selector, l => l.map(x => x.textContent));
  await page.evaluate(() => { const u = spoken.at(-1); u.onstart(); u.onboundary({ name: 'word', charIndex: u.text.lastIndexOf(' ') + 1 }); });
  const last = await page.evaluate(() => spoken.at(-1).text);
  assert.deepEqual(await lit('.reading'), [last]);
  assert.deepEqual(await lit('.word.now'), [last.split(' ').at(-1)]);
  await page.evaluate(() => spoken.at(-1).onend());
  assert.equal(await page.locator('.reading, .word.now').count(), 0);
  // Any word or question can be tapped to hear it.
  await page.evaluate(() => { voiceLag = null; }); // so words don't wait for notes here; speaking.test.cjs checks that
  await page.locator('.word').first().click();
  assert.deepEqual(await said(), [(await page.locator('.word').first().textContent()).replace(/[“”.,!?]/g, '').replaceAll('\u2011', '-')]);
  await page.click('#ask');
  assert.deepEqual(await said(), [await ask()]);
  // Reading it yourself, a light only says its number.
  await page.locator('.light').first().click();
  assert.deepEqual(await said(), ['1']);
  await page.click(`[data-lang=${other}]`);
  assert.equal(await page.getAttribute('html', 'lang'), other);
  await check('other language');
  await page.click('#back');
  assert.equal(await page.locator('#jar .on').count(), 1);
  // The bell turns everything off.
  await said();
  await page.click('#sound');
  await page.locator('.light').first().click();
  assert.deepEqual(await page.evaluate(() => [said.length, audio, night]), [0, null, null]);
  assert(!await page.isVisible('#again'));
  // Opens without internet after the first visit.
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => { }));
  await page.context().setOffline(true);
  await page.reload();
  await page.click('#read');
  await check('offline');
  assert(!await page.isVisible('#home'));
  await page.context().setOffline(false);
  await page.waitForSelector('#home');
  await page.click('#home');
  await page.waitForSelector('#play');

  assert.deepEqual(errors, []);
  console.log('story', size, lang, 'PASS');
  await browser.close();
  server.close();
})().catch(e => { console.error('story', size, lang, e.message.slice(0, 1200)); process.exit(1); });
