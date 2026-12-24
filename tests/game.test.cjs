// Plays the game in a real browser. Usage: node tests/game.test.cjs [phone|tablet|desktop] [screenshot folder]
const { chromium } = require('playwright');
const assert = require('node:assert');
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const SIZES = { phone: [375, 667], tablet: [768, 1024], desktop: [1280, 720] };
const size = process.argv[2] || 'phone';
const shots = process.argv[3];
const root = path.join(__dirname, '..');
const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript' };

const server = http.createServer((req, res) => {
  let file = path.join(root, path.normalize(new URL(req.url, 'http://x').pathname));
  if (file.endsWith(path.sep)) file += 'index.html';
  fs.readFile(file, (err, data) => {
    res.writeHead(err ? 404 : 200, { 'Content-Type': types[path.extname(file)] || 'text/plain' });
    res.end(data);
  });
});

(async () => {
  await new Promise(done => server.listen(0, '127.0.0.1', done));
  const browser = await chromium.launch();
  const [width, height] = SIZES[size];
  const page = await browser.newPage({ viewport: { width, height } });
  const errors = [];
  page.on('console', m => m.type() === 'error' && errors.push(m.text()));
  page.on('pageerror', e => errors.push(String(e)));

  // Pretend the device has an English voice only, and record speech and notes.
  await page.addInitScript(() => {
    window.said = [];
    window.notes = 0;
    speechSynthesis.getVoices = () => [{ lang: 'en-US' }];
    window.SpeechSynthesisUtterance = function (text) { this.text = text; };
    speechSynthesis.speak = u => said.push(u.text);
    const start = OscillatorNode.prototype.start;
    OscillatorNode.prototype.start = function (...a) { notes++; return start.apply(this, a); };
  });
  await page.clock.install();
  const shot = async name => shots && page.screenshot({ path: path.join(shots, `${size}-${name}.png`) });
  const fits = async name => {
    const [x, y] = await page.evaluate(() => {
      const d = document.documentElement;
      return [d.scrollWidth - innerWidth, d.scrollHeight - innerHeight];
    });
    assert(x <= 0 && y <= 0, `${size} ${name} does not fit: ${x}, ${y}`);
  };
  const read = async game => {
    const prompt = await page.textContent('#prompt');
    const want = game === 'find' ? Number(prompt.match(/\d+/)[0]) : await page.locator('#picture .item').count();
    const values = await page.$$eval('.answer', (list, g) => list.map(b =>
      g === 'find' ? b.querySelectorAll('.item').length : Number(b.textContent)), game);
    assert.equal(values.filter(v => v === want).length, 1);
    assert.equal(new Set(values).size, 3);
    const tap = right => page.locator('.answer').nth(values.findIndex(v => (v === want) === right)).click();
    return { prompt, want, tap };
  };

  await page.goto(`http://127.0.0.1:${server.address().port}/`);
  await page.waitForURL('**/learning-game/');
  await page.waitForSelector('.game');
  await fits('home');

  // Many random questions at every level.
  await page.evaluate(() => {
    for (const g of ['count', 'find', 'add']) for (let l = 0; l < LEVELS.length; l++) {
      let last;
      for (let i = 0; i < 2000; i++) {
        const q = makeQuestion(g, l, 'x', last);
        const bad = q.answer === last || q.answer < 1 || q.answer > LEVELS[l][1] || q.answer < LEVELS[l][0]
          || q.choices.length !== 3 || new Set(q.choices).size !== 3 || !q.choices.includes(q.answer)
          || q.choices.some(c => c < 1 || c > MAX);
        if (bad) throw Error(JSON.stringify([g, l, last, q]));
        last = q.answer;
      }
    }
  });

  for (const lang of ['en', 'ms']) {
    for (const [game, misses] of [['count', 0], ['find', 3], ['add', 6]]) {
      await page.evaluate(g => localStorage.removeItem('learning-game:level:' + g), game);
      await page.click(`[data-lang=${lang}]`);
      await page.click(`[data-game=${game}]`);
      assert.equal(await page.isVisible('#speak'), lang === 'en');
      for (let i = 0; i < 10; i++) {
        const q = await read(game);
        await fits(`${game} ${i}`);
        if (i < misses) {
          await page.evaluate(() => { said.length = 0; notes = 0; });
          await q.tap(false);
          await page.clock.runFor(12000);
          const n = await page.locator('.item[data-n]').count();
          if (game !== 'find') assert.equal(n, q.want);
          assert.match(await page.textContent('#feedback'), new RegExp(`${n}$`));
          assert(await page.evaluate(() => notes) >= n * 2);
          if (lang === 'en') {
            const said = await page.evaluate(() => window.said);
            assert.deepEqual(said.slice(1, n + 1), Array.from({ length: n }, (_, k) => String(k + 1)));
            assert.match(said.at(-1), new RegExp(`That makes ${n}`));
          }
          if (i === misses - 1) await shot(`${game}-counted-${lang}`);
        } else if (game !== 'find' && i === 9) {
          await page.evaluate(() => { said.length = 0; });
          const items = page.locator('#picture .item');
          for (let k = 0; k < q.want; k++) { await items.nth(k).click(); await items.nth(k).click(); }
          assert.equal(await items.last().getAttribute('data-n'), String(q.want));
          if (lang === 'en') assert.equal(await page.evaluate(() => said.length), q.want);
          await fits(`${game} touched`);
          await shot(`${game}-touched-${lang}`);
        }
        if (i === 1) {
          await page.click(`[data-lang=${lang === 'en' ? 'ms' : 'en'}]`);
          assert.notEqual(await page.textContent('#prompt'), q.prompt);
          await page.click(`[data-lang=${lang}]`);
          assert.equal(await page.textContent('#prompt'), q.prompt);
        }
        await q.tap(true);
        await page.clock.runFor(2000);
      }
      assert.equal(await page.locator('#stars span:not(.off)').count(), { 0: 3, 3: 2, 6: 1 }[misses]);
      // Ten right: up after 3, 6 and 9. Three misses: seven right after. Six misses: four right after.
      const level = await page.evaluate(g => localStorage.getItem('learning-game:level:' + g), game);
      assert.equal(level, { count: '3', find: '2', add: '1' }[game]);
      await page.click('#end-home');
    }
  }

  // Answering while the game is still counting stops the counting.
  await page.click('[data-lang=en]');
  await page.click('[data-game=count]');
  let q = await read('count');
  await q.tap(false);
  await page.clock.runFor(1500);
  await q.tap(true);
  await page.clock.runFor(2000);
  assert.equal(await page.locator('.item[data-n]').count(), 0);
  // Two misses in a row makes it easier.
  await page.evaluate(() => { level = 3; streak = -1; });
  q = await read('count');
  await q.tap(false);
  await q.tap(true);
  assert.equal(await page.evaluate(() => level), 2);
  // Going home stops everything.
  await page.click('#home');
  await page.clock.runFor(5000);
  assert(await page.isVisible('#screen-home'));

  // Sound off is silent and remembered.
  await page.click('#sound');
  await page.evaluate(() => { said.length = 0; notes = 0; });
  await page.click('[data-game=add]');
  await page.locator('#picture .item').first().click();
  assert.deepEqual(await page.evaluate(() => [said.length, notes]), [0, 0]);
  assert(!await page.isVisible('#speak'));
  await page.reload();
  assert.equal(await page.getAttribute('#sound', 'aria-pressed'), 'false');
  assert.deepEqual(await page.$$eval('.best', list => list.map(x => [...x.textContent].length)), [3, 2, 1]);
  await shot('home');

  assert.deepEqual(errors, []);
  console.log(size, 'PASS');
  await browser.close();
  server.close();
})().catch(e => { console.error(size, e); process.exit(1); });
