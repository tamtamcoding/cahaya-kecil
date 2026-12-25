// Listens to everything the site says, in every section, with a quick, a slow and a very slow voice.
//   whole:   a line is only ever cut short by a tap, never by the site itself
//   in sync: the words being said are on the screen, from the first sound to the last
//   clear:   the voice doesn't start on top of a sound effect, and nothing is said in the wrong language
//   prompt:  the voice is asked to start soon after the tap
// Usage: node tests/speaking.test.cjs [show]
const { chromium } = require('playwright');
const assert = require('node:assert');
const { server } = require('./server.cjs');

// Time is pretend, so a whole section takes seconds. Records what is said, and when.
function pretendVoice(lag) {
  window.lines = [];
  window.problems = [];
  window.lastTap = -1e9;
  window.effects = []; // when each note starts
  let queue = [];
  let now = null;
  let deafUntil = 0; // many phones drop words spoken just after others were stopped
  addEventListener('click', () => { lastTap = performance.now(); }, true);
  const plain = text => text.toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ').trim();
  const onScreen = text => {
    // The praise at the end is in the language being learnt, and the screen has the family's own language.
    if (typeof STORY === 'undefined' && screen === 'end') return true;
    if (text === 'Kelip says:') return true; // Kelip is on the screen, saying it
    const want = plain(text.replace(/^(\d+)\. /, '')); // "5. Ada 5" shows as "Ada 5"
    const seen = plain(document.body.innerText);
    if (` ${seen} `.includes(` ${want} `) || (/[\u4e00-\u9fff]/.test(want) && seen.includes(want))) return true;
    // A number being counted is on its picture, or is how far the frog has hopped.
    return /^\d+$/.test(want) && Boolean(document.querySelector(`[data-n="${want}"], .frog`));
  };
  const note = (what, line) => problems.push(`${what}: "${line.text}"`);
  const next = () => {
    if (now || !queue.length) return;
    const line = now = queue.shift();
    line.timer = setTimeout(() => {
      line.started = performance.now();
      const covered = effects.filter(at => at > line.started - 180 && at < line.started + 200);
      if (covered.length) note(`a sound effect ${Math.round(covered.at(-1) - line.started)} ms from the start covers`, line);
      if (!onScreen(line.text)) note('said but not on the screen', line);
      line.words.onstart?.({});
      line.timer = setTimeout(() => {
        now = null;
        line.ended = performance.now();
        if (!onScreen(line.text)) note('the screen changed while saying', line);
        line.words.onend?.({});
        next();
      }, (250 + line.text.length * 62) / line.words.rate);
    }, line.first ? lag : 60);
  };
  const voices = [['Amira', 'ms-MY'], ['Samantha', 'en-US'], ['Tingting', 'zh-CN'], ['Sinji', 'zh-HK'], ['Lekha', 'hi-IN']]
    .map(([name, code]) => ({ name, lang: code, localService: true }));
  Object.defineProperty(window, 'speechSynthesis', { value: {
    getVoices: () => voices, resume() { }, addEventListener() { },
    get speaking() { return Boolean(now); },
    get pending() { return queue.length > 0; },
    speak(words) {
      const line = { text: words.text, code: words.voice?.lang, words, asked: performance.now(), first: !now && !queue.length };
      lines.push(line);
      if (line.asked < deafUntil) return note('lost, too soon after stopping', line);
      if (line.first && line.asked - lastTap > 700 && lastTap > 0 && screen !== 'end') note(`asked for ${Math.round(line.asked - lastTap)} ms after the tap`, line);
      if (words.rate < 0.6 || words.rate > 1.1) note('too fast or slow', line);
      queue.push(line);
      next();
    },
    cancel() {
      if (!now && !queue.length) return;
      deafUntil = performance.now() + 100;
      // Only a tap may cut a line short.
      const byTap = performance.now() - lastTap < 30;
      for (const line of [now, ...queue]) if (line && !byTap) note(line.started ? 'cut short by the site' : 'dropped by the site', line);
      clearTimeout(now?.timer);
      now = null;
      queue = [];
    },
  } });
  window.SpeechSynthesisUtterance = function (text) { this.text = text; };
}

(async () => {
  await new Promise(done => server.listen(0, '127.0.0.1', done));
  const browser = await chromium.launch();
  let total = 0;
  const failures = [];

  const visit = async (address, locale, voice, lag, steps) => {
    const context = await browser.newContext({ viewport: { width: 375, height: 667 }, locale, serviceWorkers: 'block' });
    const page = await context.newPage();
    page.setDefaultTimeout(8000);
    page.on('pageerror', e => failures.push(`${address} ${e.message}`));
    await page.clock.install();
    await page.addInitScript(pretendVoice, lag);
    await page.goto(`http://127.0.0.1:${server.address().port}/${address}`);
    await page.evaluate(() => {
      const real = play;
      play = (notes, volume) => { effects.push(...notes.map(([, start]) => performance.now() + start * 1000)); return real(notes, volume); };
    });
    // Waits until nothing is being said or about to be.
    const quiet = async () => {
      for (let still = 0, i = 0; still < 3 || (still < 8 && await page.evaluate(() => typeof STORY === 'undefined' && screen === 'end')); i++) {
        assert(i < 400, `${address} never stops talking`);
        await page.clock.runFor(300);
        still = await page.evaluate(() => speechSynthesis.speaking || speechSynthesis.pending) ? 0 : still + 1;
      }
    };
    // Taps something (a selector, or js: and what to run), listens to the end, and gives back what was said since the tap.
    const tap = async (target, wait = quiet) => {
      const from = await page.evaluate(() => { lastTap = performance.now(); return lines.length; });
      if (typeof target === 'string' && target.startsWith('js:')) await page.evaluate(target.slice(3));
      else if (typeof target === 'string') await page.evaluate(selector => document.querySelector(selector).click(), target);
      else await page.evaluate(target);
      await wait();
      return page.evaluate(k => lines.slice(k).map(x => x.text), from);
    };
    try { await steps({ page, tap, quiet }); } catch (e) { failures.push(`${address} ${voice}: ${e.message.slice(0, 300)}`); }
    const { problems, count, codes } = await page.evaluate(() => ({ problems, count: lines.length, codes: [...new Set(lines.map(x => x.code))] }));
    total += count;
    if (codes.length !== 1) failures.push(`${address} ${voice}: ${count} lines in the voices ${codes}`);
    if (process.argv[2] === 'show') console.log(`${address} ${voice}: ${count} lines, ${codes}`);
    failures.push(...problems.map(x => `${address} ${voice} voice: ${x}`));
    await context.close();
  };

  // Learns every word or letter, plays a round (sometimes wrong), and looks at the end screen.
  const lessons = (topics, right, extra) => async kit => {
    const { page, tap } = kit;
    for (const [n, topic] of topics.entries()) {
      assert((await tap(topic)).length > 0, 'silent lesson');
      const words = await page.locator('.word').count();
      for (let i = 0; i < words; i++) {
        const said = await tap(`.word:nth-child(${i + 1})`);
        assert(said.length >= 2, `said only "${said}"`);
        // A child who doesn't wait: the next word must still be said in full.
        if (i % 3 === 1) await tap(`.word:nth-child(${i})`, () => page.clock.runFor(400));
      }
      let said = await tap('#start');
      for (let k = 0; await page.isVisible('#screen-play'); k++) {
        assert(k < 12, 'the round never ends');
        const prompt = await page.textContent('#prompt');
        assert.deepEqual(said, [prompt]);
        assert.deepEqual(await tap('#speak'), [prompt]);
        const before = await page.evaluate(() => question);
        if ((k + n) % 3 === 0) assert.deepEqual(await page.evaluate(r => {
          const wrong = [...document.querySelectorAll('.answer')].find(b => ![].concat(eval(r)).includes(b.dataset.name));
          const from = lines.length;
          wrong?.click();
          return lines.slice(from).map(x => x.text);
        }, right), [], 'talked after a wrong answer');
        said = await tap(`js:for (const a of [].concat(${right})) document.querySelector('.answer[data-name="' + a + '"]').click()`);
        assert.notDeepEqual(await page.evaluate(() => [question, screen]), [before, 'play'], 'stuck');
      }
      assert.equal(said.length, 1, `end screen said "${said}"`);
      if (extra) await extra(kit, n);
      if (!await page.isVisible('#screen-menu')) await tap('#home');
    }
  };
  // Traces every letter in a lesson, going on at once after some of them.
  const trace = async ({ page, tap }) => {
    await tap('#more');
    let asked = await tap('#dots');
    for (let k = 0; await page.isVisible('#screen-play'); k++) {
      assert(k < 12, 'the dots game never ends');
      assert.deepEqual(asked, [await page.textContent('#prompt')]);
      asked = await tap(`js:document.querySelector('.answer[data-name="' + answerTo(question) + '"]').click()`);
    }
    await tap('#more');
    for (let lesson = 0; lesson < 4; lesson++) {
      await tap(`[data-lesson="${lesson}"]`);
      let said = await tap('#write');
      for (let k = 0; await page.isVisible('#screen-write'); k++) {
        const name = await page.textContent('#write-name');
        assert.deepEqual(said, [name]);
        await page.waitForFunction(() => points.length);
        const praise = await tap(`js:{
          const box = board.getBoundingClientRect();
          for (const [x, y] of points) { lastSpot = null; paint({ clientX: box.left + x / SIZE * box.width, clientY: box.top + y / SIZE * box.height }); }
        }`, k % 2 ? () => page.clock.runFor(700) : undefined);
        assert.deepEqual(praise, [name]);
        said = await tap('#write-next');
      }
      await tap('#more');
    }
  };
  const games = async ({ page, tap }) => {
    for (const game of ['count', 'find', 'order', 'more', 'add', 'take', 'pattern', 'shapes']) {
      let said = await tap(`.game[data-game=${game}]`);
      for (let k = 0; await page.isVisible('#screen-play'); k++) {
        assert(k < 11, 'the round never ends');
        assert.deepEqual(said, [await page.evaluate(() => promptText())]);
        // Counts everything that can be counted.
        const count = await page.evaluate(() => (question.kind === 'hop' ? -question.hop.by : [...document.querySelectorAll('#picture button.item')].filter(x => question.kind === 'missing' ? x.matches('.leaving') : !x.matches('.leaving')).length));
        if (k % 4 === 0) for (let i = 0; i < Math.abs(count); i++) {
          const heard = await tap(count < 0 ? '.frog' : `js:(() => { const list = [...document.querySelectorAll('#picture button.item')].filter(x => question.kind === 'missing' ? x.matches('.leaving') : !x.matches('.leaving')); list[${i}].click(); })()`);
          assert(heard.length === 1 && heard[0].startsWith(String(i + 1)), `counted ${i + 1} but said "${heard}"`);
        }
        if (k % 4 === 1) assert.deepEqual(await tap(() => all('.answer')[question.choices.findIndex(c => c !== question.answer)].click()), [], 'talked after a wrong answer');
        said = await tap(() => all('.answer')[question.choices.indexOf(question.answer)].click());
      }
      await tap('#end-home');
    }
  };
  const story = async ({ page, tap }) => {
    let said = await tap('#listen');
    const pages = await page.evaluate(() => STORY.pages.length);
    for (let i = 0; i < pages; i++) {
      assert(said.length > 0, `page ${i + 1} is silent`);
      assert(said.length >= await page.locator('#text > span').count(), `page ${i + 1} is not read to the end`);
      await tap('#ask');
      await tap('#text .word');
      const lights = await page.locator('.light').count();
      for (let k = 0; k < lights; k++) assert.equal((await tap(`.light:not([data-n])`))[0], String(k + 1));
      if (await page.evaluate(() => Boolean(page().choices))) {
        for (const which of ['oops', 'good']) assert((await tap(`js:choose('${which}')`)).length > 1);
      }
      said = await tap('#next');
    }
  };

  const topics = async file => {
    const page = await browser.newPage();
    await page.goto(`http://127.0.0.1:${server.address().port}/${file}/`);
    const list = await page.$$eval('[data-topic]', l => l.map(x => `[data-topic=${x.dataset.topic}]`));
    await page.close();
    return list;
  };
  const english = await topics('english');
  const chinese = await topics('chinese');
  const says = async ({ page, tap }, n) => {
    if (n) return;
    await tap('#more');
    let heard = await tap('#says');
    while (await page.isVisible('#screen-says')) {
      assert.deepEqual(heard, ['Kelip says:', await page.textContent('#says-line')]);
      heard = await tap('#did');
    }
  };
  const jawi = [0, 1, 2, 3].map(n => `[data-lesson="${n}"]`);
  const jobs = [];
  for (const [voice, lag] of [['quick', 80], ['slow', 900], ['very slow', 1900]]) {
    jobs.push(
      ['jawi/', 'ms-MY', voice, lag, lessons(jawi, 'answerTo(question)', (kit, n) => (n === 3 ? trace(kit) : null))],
      ['english/', 'ms-MY', voice, lag, lessons(english, 'question.answers', says)],
      ['chinese/', 'en-GB', voice, lag, lessons(chinese, 'question.answer')],
      ['hindi/', 'en-GB', voice, lag, lessons(chinese, 'question.answer')],
      ['learning-game/', voice === 'slow' ? 'en-GB' : 'ms-MY', voice, lag, games],
      ['stories/', voice === 'slow' ? 'en-GB' : 'ms-MY', voice, lag, story],
      ['friends/', voice === 'slow' ? 'en-GB' : 'ms-MY', voice, lag, story],
    );
  }
  await Promise.all(Array.from({ length: 5 }, async () => { while (jobs.length) await visit(...jobs.shift()); }));

  await browser.close();
  server.close();
  if (failures.length) {
    // The same problem in many places is listed once, with how often it happened.
    const groups = {};
    for (const f of failures) (groups[f.replace(/ -?\d+ ms/, ' … ms').replace(/"[^"]*"$/, '')] ??= []).push(f);
    const list = Object.values(groups).sort((a, b) => b.length - a.length);
    throw new Error(`${failures.length} problems in ${total} lines\n` + list.slice(0, 40).map(g => `  ${g.length} x ${g[0]}`).join('\n'));
  }
  console.log(`speaking PASS, ${total} lines heard`);
})().catch(e => { console.error('speaking', e.message.slice(0, 6000)); process.exit(1); });
