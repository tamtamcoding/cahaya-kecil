// Plays the game in a real browser.
// Usage: node tests/game.test.cjs [phone|small|landscape|tablet|desktop] [en|ms] [screenshot folder]
const { chromium } = require('playwright');
const assert = require('node:assert');
const path = require('node:path');

const { SIZES, server } = require('./server.cjs');
const [size = 'phone', lang = 'en', shots] = process.argv.slice(2);
const other = lang === 'en' ? 'ms' : 'en';

// Runs inside the page: thousands of random questions, checked without trusting the game's own answer.
function checkQuestions() {
  const sidesOk = { rectangle: ['square'], oval: ['circle'] };
  for (const name of Object.keys(GAMES)) for (let at = 0; at <= topLevel(name); at++) {
    let before = [];
    let last;
    const seen = {};
    const top = Math.min(most, at < 4 ? 10 : 20);
    const keys = new Set();
    const answers = new Set();
    let biggest = 0;
    const places = new Set();
    for (let i = 0; i < 1500; i++) {
      const q = makeQuestion(name, at, 'x', before);
      before = remember(before, q);
      const fail = why => { throw Error(`${name} level ${at}: ${why} ${JSON.stringify(q)}`); };
      if (q.key === last) fail('repeated');
      last = q.key;
      const n = name === 'more' ? 2 : 3;
      if (q.choices.length !== n || new Set(q.choices).size !== n) fail('choices');
      if (!q.choices.includes(q.answer)) fail('no answer');
      if (name === 'count' || name === 'find' || name === 'add') {
        const [min, max] = name === 'add' ? SUM_LEVELS[at].total : NUMBER_LEVELS[at];
        if (q.parts.reduce((a, b) => a + b) !== q.answer || q.answer < min || q.answer > max) fail('answer');
      }
      if (name === 'take' && (q.total - q.gone !== q.left || q.answer !== (q.kind === 'missing' ? q.gone : q.left) || q.gone < 1 || q.left < 1 || q.total > MAX)) fail('answer');
      if (name === 'take' && q.kind === 'missing' && at < 2) fail('too hard');
      if (name === 'take' || name === 'add') {
        const [a, sign, b, , c] = q.sum.map(x => (x === '?' ? q.answer : x));
        if (q.sum.filter(x => x === '?').length !== 1 || (sign === '+' ? a + b : a - b) !== c) fail('sum');
        const lands = q.hop.from + q.hop.step * q.hop.by;
        if (q.kind === 'hop' && (lands !== q.answer || Math.max(lands, q.hop.from) > q.hop.max || Math.min(lands, q.hop.from) < q.hop.min || q.hop.min < 1 || q.hop.max > top || q.hop.max - q.hop.min > 9)) fail('hop');
      }
      if (name === 'order') {
        const shown = q.cells.map((x, k) => (k === q.gap ? q.answer : x));
        const step = shown[1] - shown[0];
        if (Math.abs(step) !== 1 || shown.some((x, k) => (k && x - shown[k - 1] !== step) || x < 1 || x > Math.min(most, ORDER_LEVELS[at].max))) fail('order');
        if (at < 3 && step !== 1) fail('backwards too early');
        if (at < 2 && most > 5 && q.gap !== q.cells.length - 1) fail('gap too early');
      }
      if (name !== 'pattern' && name !== 'shapes' && q.choices.some(c => c < 1 || c > top)) fail('range');
      if ([q.total, ...(q.cells || [])].some(x => name !== 'pattern' && x > top)) fail('past the range');
      keys.add(q.key);
      answers.add(q.answer);
      if (name !== 'pattern' && name !== 'shapes') biggest = Math.max(biggest, name === 'take' ? q.total : q.answer);
      if (name === 'more' && q.answer !== (q.less ? Math.min : Math.max)(...q.choices)) fail('answer');
      if (q.kind && name !== 'shapes') seen[q.kind] = (seen[q.kind] || 0) + 1;
      if (name === 'shapes') {
        seen[q.kind] = (seen[q.kind] || 0) + 1;
        if (q.kind === 'corners' && q.answer !== { triangle: 3, square: 4, rectangle: 4, pentagon: 5, hexagon: 6 }[q.shape]) fail('corners');
        if (q.kind === 'thing' && q.choices.some((c, k) => !THINGS[c][q.things[k]] || !TEXT.en.thing[q.things[k]] || !TEXT.ms.thing[q.things[k]])) fail('thing');
      }
      if (name === 'shapes' && q.choices.some(c => c !== q.answer && sidesOk[q.answer]?.includes(c))) fail('unfair');
      if (name === 'pattern') {
        // Exactly one choice may fit a repeating unit of 2 or 3 that is seen in full before the gap.
        const fits = q.choices.filter(c => [2, 3].some(u => {
          const cells = q.cells.map((x, k) => (k === q.gap ? c : x));
          return q.gap >= u && cells.every((x, k) => k < u || x === cells[k - u]);
        }));
        if (fits.length !== 1 || fits[0] !== q.answer) fail('ambiguous ' + fits);
        if (q.cells.length > 7) fail('too long');
        places.add(q.answer);
      }
    }
    if (!GAMES[name].levels && (keys.size < 3 || answers.size < 3)) throw Error(`${name} level ${at} up to ${most}: only ${keys.size} questions and ${answers.size} answers`);
    if (at === 5 && biggest !== 20) throw Error(`${name} never reaches 20`);
    // Every kind of shape question comes up about as often as the others.
    if (name === 'shapes' && (Object.keys(seen).length !== (at ? 3 : 2) || Math.min(...Object.values(seen)) < 1500 / (at ? 3 : 2) * 0.8)) throw Error('shapes kinds ' + JSON.stringify(seen));
    if ((name === 'take' || name === 'add') && (Object.keys(seen).length !== (name === 'take' && at >= 2 ? 3 : 2) || Math.min(...Object.values(seen)) < 300)) throw Error(name + ' kinds ' + JSON.stringify(seen));
    if (name === 'pattern' && places.size < 2) throw Error('pattern answer is always the same');
  }
}

// Breaks the sound the way phones do, then checks that the next tap brings it back.
async function checkRecovery(page, lang) {
  const breaks = {
    interrupted: () => {
      Object.defineProperty(audio, 'state', { value: 'interrupted' });
      audio.resume = () => new Promise(() => { });
    },
    refused: () => {
      Object.defineProperty(audio, 'state', { value: 'interrupted' });
      audio.resume = () => Promise.reject(Error('no'));
    },
    frozen: () => Object.defineProperty(audio, 'currentTime', { value: 5 }),
  };
  for (const [name, damage] of Object.entries(breaks)) {
    await page.click('#home');
    await page.click('.game[data-game=count]');
    await page.waitForFunction(() => audio?.state === 'running');
    await page.clock.runFor(1500);
    await page.evaluate(damage);
    await page.evaluate(() => { window.broken = audio; });
    // The first tap notices a frozen clock, and the next one replaces it.
    if (name === 'frozen') { await page.click('h2'); await page.clock.runFor(1000); }
    await page.evaluate(() => { notes = 0; });
    await page.locator('#picture .item').first().click();
    await page.waitForFunction(() => notes > 0 && audio !== broken && audio.state === 'running', null, { timeout: 3000 })
      .catch(() => { throw Error(`sound did not come back after: ${name}`); });
  }
  if (lang !== 'en') return;
  await page.clock.runFor(1000); // the last notes fade, so the voice doesn't wait for them
  const heard = await page.evaluate(() => {
    window.tries = [];
    window.speakBefore = speechSynthesis.speak;
    speechSynthesis.speak = u => { tries.push(`${u.text}/${u.voice.name}`); if (tries.length !== 2) u.onstart?.(); };
    say('one'); // works
    say('two'); // jams: never starts
    return tries.length;
  });
  assert.equal(heard, 2);
  // A voice that is only slow to start is left alone. After 4 seconds it must be stuck.
  await page.clock.runFor(3500);
  assert.equal(await page.evaluate(() => tries.length), 2);
  await page.clock.runFor(1000);
  assert.deepEqual(await page.evaluate(() => tries), ['one/Samantha', 'two/Samantha', 'two/Samantha']);
  // A voice that fails is swapped for another one.
  await page.evaluate(() => {
    tries.length = 0;
    speechSynthesis.speak = u => {
      tries.push(u.voice.name);
      if (u.voice.name === 'Samantha') u.onerror({ error: 'network' }); else u.onstart();
    };
    say('three');
  });
  await page.clock.runFor(2000);
  assert.deepEqual(await page.evaluate(() => tries), ['Samantha', 'Albert']);
  await page.evaluate(() => { speechSynthesis.speak = speakBefore; });
}

// The Cahaya Kecil page: language, fireflies, and the support link.
async function checkHomePage(page, context, picture) {
  assert.equal(await page.getAttribute('html', 'lang'), lang);
  const wide = () => page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  assert(await wide() <= 0, 'home page is too wide');
  assert(await page.locator('#play').evaluate(a => a.getBoundingClientRect().bottom <= innerHeight), 'play button is off screen');
  assert.equal(await page.locator('#games li').count(), 8);
  // Both languages have all the same words.
  await page.evaluate(() => {
    const shape = x => (Array.isArray(x) ? x.map(shape) : typeof x);
    const same = (a, b) => JSON.stringify(Object.entries(a).map(([k, v]) => [k, shape(v)]).sort()) === JSON.stringify(Object.entries(b).map(([k, v]) => [k, shape(v)]).sort());
    if (!same(TEXT.en, TEXT.ms)) throw Error('home page words are missing in one language');
  });
  const lights = page.locator('.light');
  // Nothing plays until a tap. The bell shows whether there is sound, and turns it on or off.
  const bell = () => page.textContent('#sound');
  await page.evaluate(() => Object.defineProperty(navigator, 'audioSession', { value: { type: 'auto' }, configurable: true }));
  assert.equal(await page.evaluate(() => audio), null);
  assert.equal(await bell(), '🔕');
  await page.click('#sound');
  await page.waitForFunction(() => audio?.state === 'running');
  assert.equal(await page.evaluate(() => navigator.audioSession.type), 'playback', 'iPhone silent mode would mute the home page');
  assert.equal(await bell(), '🔔');
  await lights.nth(0).click();
  await page.waitForFunction(() => notes > 0);
  // What reaches the speaker is loud enough to hear, and never distorts.
  const heard = await page.evaluate(async () => {
    const night = makeNight(new OfflineAudioContext(2, 1, 44100)).getChannelData(0);
    return { peak: night.reduce((a, b) => Math.max(a, Math.abs(b)), 0), average: Math.sqrt(night.reduce((a, b) => a + b * b, 0) / night.length) };
  });
  assert(heard.peak > 0.15 && heard.peak < 0.4 && heard.average > 0.02, JSON.stringify(heard));
  await page.click('#sound');
  assert.equal(await page.evaluate(() => audio), null);
  await page.evaluate(() => { notes = 0; });
  await lights.nth(1).click();
  assert.deepEqual(await page.evaluate(() => [audio, notes]), [null, 0]);
  assert.equal(await bell(), '🔕');
  await page.click('#sound');
  await page.waitForFunction(() => audio?.state === 'running');
  await page.evaluate(() => {
    window.first = audio;
    Object.defineProperty(audio, 'state', { value: 'interrupted' });
  });
  await page.clock.runFor(1500);
  for (let i = 2; i < 9; i++) await lights.nth(i).click();
  assert.equal(await page.textContent('#count'), '9');
  assert(await page.evaluate(() => audio !== first && audio.state === 'running'), 'night sound did not come back');
  await lights.nth(0).click(); // already lit, so it isn't counted twice
  assert.equal(await page.textContent('#count'), '9');
  if (picture) await page.screenshot({ path: picture, fullPage: true });
  await lights.nth(9).click();
  assert.match(await page.textContent('#count'), /10/);
  await lights.nth(3).click();
  assert.equal(await page.locator('.light[data-n]').count(), 0);
  // The support section shows only when there is a real link to open.
  const link = await page.evaluate(() => COFFEE_LINK);
  assert.equal(await page.isVisible('#support'), Boolean(link));
  if (link) assert.match(await page.getAttribute('#coffee', 'href'), /^https:\/\/(www\.)?buymeacoffee\.com\/\w/);
  await page.click(`[data-lang=${other}]`);
  assert.equal(await page.getAttribute('html', 'lang'), other);
  assert(await wide() <= 0, 'home page is too wide in the other language');
  await page.click(`[data-lang=${lang}]`);
}

(async () => {
  await new Promise(done => server.listen(0, '127.0.0.1', done));
  const browser = await chromium.launch();
  const [width, height] = SIZES[size];
  const context = await browser.newContext({ viewport: { width, height }, locale: lang === 'ms' ? 'ms-MY' : 'en-GB' });
  const page = await context.newPage();
  page.setDefaultTimeout(8000);
  const errors = [];
  page.on('console', m => m.type() === 'error' && errors.push(m.text()));
  page.on('pageerror', e => errors.push(String(e)));

  // Pretend the device has English voices only (a joke voice first), and record speech and notes.
  await page.addInitScript(() => {
    window.said = [];
    window.notes = 0;
    window.voices = new Set();
    speechSynthesis.getVoices = () => [
      { name: 'Albert', lang: 'en-US', default: true }, { name: 'Samantha', lang: 'en-US' }];
    window.SpeechSynthesisUtterance = function (text) { this.text = text; };
    speechSynthesis.speak = u => { said.push(u.text); voices.add(u.voice.name); };
    const start = OscillatorNode.prototype.start;
    OscillatorNode.prototype.start = function (...a) { notes++; return start.apply(this, a); };
  });
  await page.clock.install();
  const shot = async name => shots && page.screenshot({ path: path.join(shots, `${size}-${lang}-${name}.png`) });
  const tooBig = new Set();
  const fits = async name => {
    const [x, y] = await page.evaluate(() => {
      const d = document.documentElement;
      return [d.scrollWidth - innerWidth, d.scrollHeight - innerHeight];
    });
    assert(x <= 0, `${size} ${name} is ${x}px too wide`);
    if (y > 0) tooBig.add(`${name} by ${y}px`);
  };
  // Pictures and words on the home cards must stay inside their card and not overlap.
  const cardsAreTidy = async () => {
    const problems = await page.evaluate(() => [...document.querySelectorAll('.game')].flatMap(card => {
      const box = card.getBoundingClientRect();
      const name = card.querySelector('.name');
      const range = document.createRange();
      range.selectNodeContents(name);
      const words = range.getBoundingClientRect();
      const parts = [...card.querySelectorAll('.art > *')].map(x => x.getBoundingClientRect());
      const out = [...parts, words].some(r => r.left < box.left + 2 || r.right > box.right - 2 || r.top < box.top + 2 || r.bottom > box.bottom - 2);
      const clash = parts.some(r => r.left < words.right && r.right > words.left && r.top < words.bottom - 4 && r.bottom > words.top + 4);
      return out || clash ? [`${card.dataset.game}${out ? ' spills out' : ''}${clash ? ' overlaps its name' : ''}`] : [];
    }));
    assert.deepEqual(problems, [], `${size} home cards: ${problems}`);
  };
  const tap = right => page.evaluate(() => question.choices.map(c => c === question.answer))
    .then(list => page.locator('.answer').nth(list.indexOf(right)).click());

  await page.goto(`http://127.0.0.1:${server.address().port}/`);
  await checkHomePage(page, context, shots && path.join(shots, `${size}-${lang}-site.png`));
  // Play lets a frog croak, then opens the games, where the crickets carry on in the menu only.
  await page.evaluate(() => { const real = croak; croak = context => { console.log('croaked', context.state); real(context); }; });
  const croaked = page.waitForEvent('console', m => m.text().startsWith('croaked'));
  await page.click('#play');
  await croaked;
  await page.waitForURL('**/learning-game/');
  await page.waitForSelector('.game');
  assert.equal(await page.getAttribute('html', 'lang'), lang); // follows the device's language
  await fits('home');
  await cardsAreTidy();
  await shot('home-new');
  // The house on the menu leads back to the Cahaya Kecil page, and doesn't sit on the title.
  assert(await page.evaluate(() => {
    const [a, b, c] = ['#sound', '.lang', '#mix'].map(x => document.querySelector(x).getBoundingClientRect());
    return a.bottom <= c.top || (a.right < c.left && c.right < b.left);
  }), 'the menu buttons cover the title');
  await page.click('#home');
  await page.waitForSelector('#play');
  await page.click('#play');
  await page.waitForSelector('.game');
  await page.click(`[data-lang=${lang}]`);
  await page.waitForFunction(() => audio?.state === 'running' && night?.gain.value > 0);
  await page.evaluate(() => { window.quiet = night; });
  await page.click('#mix');
  assert.equal(await page.evaluate(() => night), null);
  await page.waitForFunction(() => quiet.gain.value < 0.01);
  await page.click('#home');
  await page.waitForFunction(() => night && night !== quiet);
  await page.click('#sound');
  assert.deepEqual(await page.evaluate(() => [night, audio]), [null, null]);
  await page.click('#sound');
  await page.waitForFunction(() => night?.context === audio);
  await page.evaluate(checkQuestions);

  // A grown-up picks how high the numbers go. It is kept, and no question goes past it.
  await page.evaluate(() => { store.set('level:count', 5); progressIn('count'); });
  for (const n of [5, 10, 20]) {
    await page.click('#range');
    assert.equal(await page.textContent('#range'), `1–${n}`);
    assert.match(await page.textContent('#range-note'), new RegExp(`(up to|hingga) ${n}$`));
    await fits(`range ${n}`);
    // It must not cover the other buttons or the title.
    assert(await page.evaluate(() => {
      const box = x => document.querySelector(x).getBoundingClientRect();
      const range = box('#range');
      return ['#home', '#sound', '.lang', '#mix'].every(x => { const b = box(x); return b.right <= range.left || b.left >= range.right || b.bottom <= range.top || b.top >= range.bottom; });
    }), 'the range button covers something');
    if (n === 5) await shot('range');
    await page.evaluate(checkQuestions);
    await page.click('.game[data-game=count]');
    assert(!await page.isVisible('#range') && await page.textContent('#range-note') === '');
    assert.equal(await page.evaluate(() => level), { 5: 1, 10: 3, 20: 5 }[n]);
    assert(await page.evaluate(() => question.answer) <= n);
    if (n === 5) {
      await page.evaluate(() => { streak = 2; saveProgress(); });
      await tap(true);
      assert.equal(await page.evaluate(() => level), 1);
    }
    // The level reached before is still there when the range is opened up again.
    assert.equal(await page.evaluate(() => store.get('level:count')), '5');
    await page.click('#home');
  }
  await page.evaluate(() => { store.set('level:count', 0); store.set('streak:count', 0); delete progress.count; delete recent.count; });

  const plan = { count: 0, find: 3, order: 2, more: 2, add: 6, take: 2, pattern: 2, shapes: 2 };
  for (const [game, misses] of Object.entries(plan)) {
    await page.click(`.game[data-game=${game}]`);
    assert.equal(await page.isVisible('#speak'), lang === 'en');
    for (let i = 0; i < 10; i++) {
      await fits(game);
      const answer = await page.evaluate(() => question.answer);
      const prompt = await page.textContent('#prompt');
      if (game === 'shapes') {
        const level = await page.evaluate(() => level);
        const kind = await page.evaluate(() => question.kind);
        assert.equal(await page.isVisible('.model'), kind !== 'corners' && (lang === 'ms' || level < 2));
        if (kind === 'corners') {
          const corners = page.locator('.corner');
          assert.equal(await corners.count(), answer);
          for (let k = 0; k < answer; k++) await corners.nth(k).click();
          assert.match(await page.textContent('#feedback'), new RegExp(`\\b${answer}\\b`));
          await fits('corners');
        }
        if (shots) await shot(`shapes-${kind}`);
      }
      if (game === 'more') {
        const sizes = await page.$$eval('.answer', l => l.map(b => b.querySelectorAll('.item').length));
        assert.equal(answer, (/fewer|sedikit/.test(prompt) ? Math.min : Math.max)(...sizes));
        if (lang === 'ms') assert.match(prompt, /banyak/); // no voice, so never the hard-to-see question
      }
      const kind = await page.evaluate(() => question.kind);
      if (game === 'take' || game === 'add') {
        assert.equal(await page.locator('.sum .blank').textContent(), '?');
        if (shots) await shot(`${game}-${kind}`);
      }
      if (kind === 'hop') {
        const { by, from } = await page.evaluate(() => question.hop);
        assert.equal(Number(prompt.match(/\d+/)[0]), by);
        assert.equal(await page.textContent('.pad.here'), String(from));
        if (i % 2) {
          for (let k = 0; k <= by; k++) await page.click('.frog', { force: true }); // one tap too many does nothing
          assert.equal(await page.textContent('.pad.here'), String(answer));
          assert.match(await page.textContent('#feedback'), new RegExp(`\\b${answer}\\b`));
          await fits(`${game} hopped`);
        }
      } else if (game === 'take') {
        const [total, second] = prompt.match(/\d+/g).map(Number);
        assert.equal(total - second, answer);
        const gone = kind === 'missing' ? answer : second;
        assert.equal(await page.locator('#picture .item').count(), total);
        assert.equal(await page.locator('.leaving').count(), gone);
        assert.equal(await page.locator('.gone').count(), 0); // everything is shown first
        if (i === 9) {
          await page.evaluate(() => { notes = 0; });
          await page.clock.runFor(6000);
          assert.equal(await page.locator('.gone').count(), gone);
          assert(await page.evaluate(() => notes) >= gone);
          await page.locator('.gone').first().click();
          assert.equal(await page.locator('.item[data-n]').count(), kind === 'missing' ? 1 : 0); // what has gone can only be counted when it is the question
          if (kind === 'missing') await page.evaluate(() => { counted = 0; all('.item').forEach(x => delete x.dataset.n); });
        }
      }
      if (i < misses) {
        await page.evaluate(() => { said.length = 0; notes = 0; });
        await tap(false);
        const early = await page.textContent('#feedback');
        assert(early.length > 0);
        if (game === 'take') assert.equal(await page.locator('.leaving:not(.gone)').count(), 0);
        await fits(`${game} missed`);
        await page.clock.runFor(20000);
        assert.equal(await page.evaluate(() => busy), false);
        if (kind === 'hop') {
          assert.equal(await page.textContent('.pad.here'), String(answer));
        } else if (['count', 'add', 'take', 'find'].includes(game)) {
          const n = await page.locator('.item[data-n]').count();
          if (game === 'add' || game === 'take') assert.equal(n, answer);
          assert.match(await page.textContent('#feedback'), new RegExp(`\\b${n}\\b`));
        }
        if (game === 'more') assert.equal(await page.locator('.item:not([data-n])').count(), 0);
        if (game === 'order') {
          const cells = await page.$$eval('.cell', l => l.map(c => c.textContent));
          assert.equal(cells.filter(c => c === '?').length, 1);
        }
        if (game === 'shapes') assert.equal(await page.isVisible('.model'), await page.evaluate(() => question.kind !== 'corners'));
        // Only the wrong sound: nothing is said, before or after.
        assert.deepEqual(await page.evaluate(() => [said, notes > 0]), [[], true]);
        if (i === misses - 1) await shot(`${game}-explained`);
      } else if (['count', 'add', 'take'].includes(game) && kind !== 'hop' && i === 9) {
        const things = page.locator(kind === 'missing' ? '#picture .leaving' : '#picture .item:not(.leaving)');
        for (let k = 0; k < answer; k++) { await things.nth(k).click(); await things.nth(k).click(); }
        assert.equal(await things.last().getAttribute('data-n'), String(answer));
        await fits(`${game} touched`);
        await shot(`${game}-touched`);
      } else if (i === 9) {
        if (game === 'order') {
          await page.evaluate(() => { said.length = 0; });
          const tile = page.locator('button.cell').first();
          await tile.click();
          if (lang === 'en') assert.deepEqual(await page.evaluate(() => said), [await tile.textContent()]);
        }
        await shot(`${game}-last`);
      }
      if (i === 1) {
        await page.click(`[data-lang=${other}]`);
        assert.notEqual(await page.textContent('#prompt'), prompt);
        await page.click(`[data-lang=${lang}]`);
        assert.equal(await page.textContent('#prompt'), prompt);
      }
      await page.evaluate(() => { said.length = 0; notes = 0; });
      await tap(true);
      await page.clock.runFor(250);
      assert.deepEqual(await page.evaluate(() => [said, notes > 0]), [[], true]); // only the right sound
      if (game === 'order') assert.equal(await page.textContent('.cell.gap'), String(answer));
      if (game === 'take' || game === 'add') assert.equal(await page.textContent('.sum .blank'), String(answer));
      if (kind === 'hop') assert.equal(await page.textContent('.pad.here'), String(answer));
      if (i === 5 && (game === 'pattern' || game === 'order')) await shot(`${game}-right`);
      await page.clock.runFor(1000);
    }
    assert.equal(await page.locator('#stars span:not(.off)').count(), 10 - misses >= 9 ? 3 : 10 - misses >= 6 ? 2 : 1);
    assert((await page.textContent('#tip')).length > 10);
    await fits('end');
    await shot('end');
    await page.click('#end-home');
  }
  if (lang === 'en') assert.deepEqual(await page.evaluate(() => [...voices]), ['Samantha']);

  // A mixed round has every game, with the two hardest ones twice and never twice in a row.
  await page.evaluate(() => {
    for (let i = 0; i < 500; i++) {
      const list = makeMix();
      const count = name => list.filter(x => x === name).length;
      const names = Object.keys(GAMES);
      const twice = names.filter(x => count(x) === 2);
      const once = names.filter(x => count(x) === 1);
      const worst = Math.max(...twice.map(mastery));
      if (list.length !== ROUND || twice.length !== 2 || once.length !== names.length - 2) throw Error('mix ' + list);
      if (once.some(x => mastery(x) < worst)) throw Error('wrong games repeated ' + list);
      if (list.some((x, k) => x === list[k - 1])) throw Error('same game twice in a row ' + list);
    }
  });
  await page.evaluate(() => { for (const g of Object.keys(GAMES)) progress[g] = { level: 0, streak: 2 }; });
  await page.click('#mix');
  const played = [];
  for (let i = 0; i < 10; i++) {
    const name = await page.evaluate(() => game);
    played.push(name);
    assert.equal(await page.getAttribute('body', 'data-game'), name);
    await fits(`mix ${name}`);
    if (i === 4) {
      await shot('mix');
      await tap(false);
      await page.clock.runFor(20000);
    }
    await tap(true);
    await page.clock.runFor(1000);
  }
  assert.equal(new Set(played).size, 8);
  // One more right answer than before moves a game up a level, even in a mixed round.
  const levels = await page.evaluate(() => Object.fromEntries(Object.keys(GAMES).map(g => [g, progress[g].level])));
  for (const [name, at] of Object.entries(levels)) assert.equal(at, name === played[4] ? 0 : 1, `${name} level`);
  assert.equal(await page.locator('#stars span:not(.off)').count(), 3);
  assert.equal(await page.textContent('#tip'), await page.evaluate(([l, g]) => TEXT[l].tip[g], [lang, played[4]]));
  await page.click('#again');
  assert.equal(await page.evaluate(() => mode), 'mix');
  await page.click('#home');

  // Numbers past 10: everything fits, and a full ten is counted in one go.
  for (const game of ['count', 'find', 'order', 'more', 'add', 'take']) for (const at of [4, 5]) {
    const kinds = new Set();
    for (let i = 0; i < 12; i++) {
      await page.evaluate(([g, at, big]) => {
        progress[g] = { level: at, streak: 0 };
        // Every other question is one of the biggest, which needs the most room.
        const size = q => q.total ?? Math.max(...q.choices);
        do start(g); while (big && size(question) < 18);
      }, [game, at, at === 5 && i % 2]);
      const { kind = '', answer, total, parts } = await page.evaluate(() => question);
      await fits(`${game} ${kind} level ${at}`);
      if (at === 5 && !kinds.has(kind)) await shot(`big-${game}${kind}`);
      kinds.add(kind);
      if (kind === 'hop') assert.equal(await page.locator('.pad').count(), 10);
      if (kind === 'leave' || kind === 'missing') assert.equal(await page.locator('#picture .item').count(), total);
      if (kind === 'groups') assert.equal(await page.locator('#picture .item').count(), parts[0] + parts[1]);
      if (game === 'count' && i === 0) {
        assert.equal(await page.locator('#picture .item').count(), answer);
        await page.evaluate(() => { said.length = 0; });
        await tap(false);
        await page.clock.runFor(20000);
        assert.equal(await page.locator('.item[data-n]').count(), answer);
        assert.match(await page.textContent('#feedback'), new RegExp(`\\b${answer}\\b`));
        assert.deepEqual(await page.evaluate(() => said), []);
        await fits(`${game} level ${at} explained`);
      }
    }
  }
  await page.evaluate(() => { for (const g of Object.keys(GAMES)) progress[g] = { level: 1, streak: 0 }; });
  await page.click('#home');

  // Answering while the game is still explaining stops the explanation.
  await page.click('.game[data-game=count]');
  await tap(false);
  await page.clock.runFor(1500);
  await tap(true);
  await page.clock.runFor(2000);
  assert.equal(await page.locator('.item[data-n]').count(), 0);
  // Two misses in a row makes it easier.
  await page.evaluate(() => { level = 3; streak = -1; });
  await tap(false);
  await tap(true);
  assert.equal(await page.evaluate(() => level), 2);
  // Going home stops everything.
  await page.click('#home');
  await page.clock.runFor(5000);
  assert(await page.isVisible('#screen-home'));

  // Sound off is silent and remembered, and shapes are then always shown.
  await page.click('#sound');
  await page.evaluate(() => { said.length = 0; notes = 0; });
  await page.click('.game[data-game=shapes]');
  while (await page.evaluate(() => question.kind === 'corners')) { await page.click('#home'); await page.click('.game[data-game=shapes]'); }
  assert(await page.isVisible('.model'));
  await tap(false);
  assert.deepEqual(await page.evaluate(() => [said.length, notes]), [0, 0]);
  assert(!await page.isVisible('#speak'));

  // Turning sound back on plays and says something, and asks iPhones to ignore silent mode.
  await page.evaluate(() => Object.defineProperty(navigator, 'audioSession', { value: { type: 'auto' }, configurable: true }));
  await page.click('#sound');
  await page.waitForFunction(() => notes > 0);
  assert.equal(await page.evaluate(() => navigator.audioSession.type), 'playback');
  assert.equal(await page.evaluate(() => said.length), lang === 'en' ? 1 : 0);
  // Words that interrupt other words wait a moment, so browsers don't drop them.
  if (lang === 'en') {
    await page.evaluate(() => {
      Object.defineProperty(speechSynthesis, 'speaking', { value: true, configurable: true });
      said.length = 0;
      say('one');
      say('two');
    });
    assert.deepEqual(await page.evaluate(() => said), []);
    await page.clock.runFor(200);
    assert.deepEqual(await page.evaluate(() => said), ['two']);
    await page.evaluate(() => delete speechSynthesis.speaking);
  }
  await checkRecovery(page, lang);

  // Browsers that don't list their voices still get spoken to, in the right language.
  const spoken = await page.evaluate(() => {
    const list = speechSynthesis.getVoices;
    const speak = speechSynthesis.speak;
    let heard;
    speechSynthesis.getVoices = () => [];
    speechSynthesis.speak = u => { heard = u.lang; };
    say('hello');
    speechSynthesis.getVoices = list;
    speechSynthesis.speak = speak;
    return heard;
  });
  assert.equal(spoken, lang === 'en' ? 'en-US' : 'ms-MY');
  await page.click('#sound');

  // Still opens with no internet, with everything remembered.
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => { }));
  await context.setOffline(true);
  await page.reload();
  assert.equal(await page.getAttribute('#sound', 'aria-pressed'), 'false');
  assert(!await page.isVisible('#home'), 'the home page is not saved for offline use');
  const best = await page.$$eval('.best', list => list.map(x => [...x.textContent].length));
  assert.deepEqual(best, [3, 2, 2, 2, 1, 2, 2, 2]);
  await page.click('.game[data-game=pattern]');
  assert(await page.isVisible('.cell.gap'));
  await page.click('#home');
  await fits('home');
  await cardsAreTidy();
  await shot('home');

  assert.deepEqual(errors, []);
  assert.equal([...tooBig].join(', '), '', `${size} needs scrolling: ${[...tooBig].join(', ')}`);
  console.log(size, lang, 'PASS');
  await browser.close();
  server.close();
})().catch(e => { console.error(size, lang, e.message.slice(0, 1500)); process.exit(1); });
