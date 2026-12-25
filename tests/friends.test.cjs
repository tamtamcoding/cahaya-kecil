// Reads the story about greetings and kind words in a real browser, choosing words on every page.
// Usage: node tests/friends.test.cjs [phone|small|landscape|tablet|desktop] [en|ms] [screenshot folder]
const { chromium } = require('playwright');
const assert = require('node:assert');
const path = require('node:path');
const { SIZES, server } = require('./server.cjs');

const [size = 'phone', lang = 'en', shots] = process.argv.slice(2);
const other = lang === 'en' ? 'ms' : 'en';

(async () => {
  await new Promise(done => server.listen(0, '127.0.0.1', done));
  const browser = await chromium.launch();
  const [width, height] = SIZES[size];
  const context = await browser.newContext({ viewport: { width, height }, locale: lang === 'ms' ? 'ms-MY' : 'en-GB', reducedMotion: 'reduce' });
  const page = await context.newPage();
  page.setDefaultTimeout(8000);
  const errors = [];
  page.on('console', m => m.type() === 'error' && errors.push(m.text()));
  page.on('pageerror', e => errors.push(String(e)));
  await page.addInitScript(() => {
    window.said = [];
    speechSynthesis.getVoices = () => [{ name: 'Samantha', lang: 'en-US' }, { name: 'Amira', lang: 'ms-MY' }];
    window.SpeechSynthesisUtterance = function (text) { this.text = text; };
    speechSynthesis.speak = u => { said.push([u.text, u.pitch]); };
  });
  const said = () => page.evaluate(() => said.splice(0));
  const shot = async name => { if (shots) await page.screenshot({ path: path.join(shots, `friends-${size}-${lang}-${name}.png`) }); };
  const fits = async name => {
    const problems = await page.evaluate(() => {
      const d = document.documentElement;
      const out = [];
      if (d.scrollWidth > innerWidth) out.push(`too wide by ${d.scrollWidth - innerWidth}`);
      if (d.scrollHeight > innerHeight) out.push(`too tall by ${d.scrollHeight - innerHeight}`);
      const bar = [...document.querySelectorAll('header button')].filter(b => b.offsetParent).map(b => b.getBoundingClientRect());
      for (const node of document.querySelectorAll('main button, main h1')) {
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
  await page.click('#friends');
  await page.waitForSelector('#listen');
  // Every page has all its words in both languages, and the kind words are said again once they are chosen.
  const pages = await page.evaluate(() => {
    for (const [i, p] of STORY.pages.entries()) {
      for (const l of ['en', 'ms']) {
        for (const k of ['', 'Then', 'ThenAsk', 'Oops']) if (!p[l + k]) throw Error(`page ${i + 1} is missing ${l}${k}`);
        if (!p[l + 'Then'].startsWith(`mousedeer:“${p.choices.good[l]}”`)) throw Error(`page ${i + 1}: the kind words are not repeated`);
        const speech = p[l + 'ThenAsk'].match(/“(.+?)[!?]?”/)[1].toLowerCase();
        if (!p.choices.good[l].toLowerCase().replace(/^i’m sorry, frog.*/, 'i’m sorry').includes(speech) && !/^(thank you|terima kasih|maafkan saya|i’m sorry|good night|selamat malam|silakan|you go first)$/.test(speech)) throw Error(`page ${i + 1}: asks to say other words: ${speech}`);
      }
      const parts = l => ['', 'Then', 'Oops'].map(k => p[l + k].split(' | ').map(x => x.match(/^(?:([a-z]+):)?/)[1] || '').join()).join('/');
      if (parts('en') !== parts('ms')) throw Error(`page ${i + 1}: different speakers in each language`);
    }
    return STORY.pages.length;
  });
  assert.equal(await page.getAttribute('html', 'lang'), lang);
  await fits('cover');
  await shot('cover');
  await page.click('#listen');

  const firsts = new Set();
  for (let i = 0; i < pages; i++) {
    const p = await page.evaluate(() => ({ ...page(), order: [...order] }));
    firsts.add(p.order[0]);
    // Reads the page, the question, and then both bubbles, for children who can't read yet.
    const heard = (await said()).map(x => x[0]);
    assert.deepEqual(heard.slice(-2), p.order.map(w => p.choices[w][lang]));
    assert(!await page.evaluate(() => $('next').classList.contains('ready')));
    await fits(`page ${i + 1}`);
    await shot(`${i + 1}`);
    if (i % 2 === 0) {
      await page.click('.bubble[data-which=oops]');
      await page.waitForFunction(() => said.length > 3);
      const reply = (await said()).map(x => x[0]);
      assert.equal(reply[0], p.choices.oops[lang]);
      assert.equal(reply.at(-1), p.choices.good[lang]); // only the kind words are offered again
      assert(await page.isDisabled('.bubble[data-which=oops]'));
      assert(await page.locator('.friend.shy').count() > 0);
      await fits(`page ${i + 1} oops`);
      await shot(`${i + 1}-oops`);
    }
    if (i === 2) {
      // Changing language part-way keeps the place.
      await page.click(`[data-lang=${other}]`);
      assert.equal(await page.textContent('.bubble[data-which=good] span:last-child'), p.choices.good[other]);
      await fits('other language');
      await page.click(`[data-lang=${lang}]`);
      await page.waitForTimeout(150);
      await said();
    }
    await page.click('.bubble[data-which=good]');
    await page.waitForFunction(() => said.length > 2);
    const reply = await said();
    assert.equal(reply[0][0], `“${p.choices.good[lang]}”`);
    assert(reply[0][1] !== reply[1][1], 'the friends should sound different');
    assert(!await page.isVisible('#bubbles'));
    assert.equal(await page.locator('.friend.shy').count(), 0);
    assert(await page.evaluate(() => $('next').classList.contains('ready')));
    await fits(`page ${i + 1} good`);
    if (i < 2) await shot(`${i + 1}-good`);
    await page.click('#next');
  }
  // All eight kind words can be practised at the end.
  assert.equal(await page.locator('.bubble').count(), 8);
  await fits('end');
  await shot('end');
  await said();
  for (let i = 0; i < 8; i++) {
    await page.locator('.bubble').nth(i).click();
    assert.equal((await said())[0][0], await page.evaluate(([k, l]) => STORY.words[k][l], [i, lang]));
  }
  // Going back shows the choice again, and the kind words are not always in the same place.
  await page.click('#listen');
  await page.click('#read');
  for (let i = 0; i < 12; i++) {
    firsts.add(await page.evaluate(() => order[0]));
    await page.click('#next');
    await page.click('#back');
  }
  assert.equal(firsts.size, 2);
  assert.equal(await page.locator('.bubble').count(), 2);

  assert.deepEqual(errors, []);
  console.log('friends', size, lang, 'PASS');
  await browser.close();
  server.close();
})().catch(e => { console.error('friends', size, lang, e.message.slice(0, 600)); process.exit(1); });
