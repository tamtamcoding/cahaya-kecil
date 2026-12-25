// Checks that saved sections open at once on a bad signal, that updates still arrive, and that the
// next question comes quickly after an answer.
// Usage: node tests/speed.test.cjs
const { chromium } = require('playwright');
const assert = require('node:assert');
const http = require('node:http');
const { server } = require('./server.cjs');

let wait = 0;
let edit = null; // [address, what to add to the file], or [address, null] for a file that fails
let lastBusy = Date.now(); // when a request was last waiting or answered
let waiting = 0;
const slow = http.createServer((req, res) => {
  waiting++;
  res.on('close', () => { waiting--; lastBusy = Date.now(); });
  setTimeout(() => answerRequest(req, res), wait);
});
function answerRequest(req, res) {
  if (edit && req.url === edit[0] && edit[1] === null) return res.writeHead(500).end();
  if (edit && req.url === edit[0]) {
    const end = res.end.bind(res);
    res.end = data => end(data + edit[1]);
  }
  server.emit('request', req, res);
}

// A pretend voice like the one on some phones, which never says that it has finished.
function endlessVoice() {
  window.said = [];
  const voices = ['ms-MY', 'zh-CN', 'en-US'].map(lang => ({ name: lang, lang, localService: true }));
  Object.defineProperty(window, 'speechSynthesis', { value: {
    speaking: false, pending: false, getVoices: () => voices, resume() { }, cancel() { this.speaking = false; }, addEventListener() { },
    speak(words) { this.speaking = true; said.push(words.text); setTimeout(() => words.onstart?.({}), 100); },
  } });
  window.SpeechSynthesisUtterance = function (text) { this.text = text; };
}

(async () => {
  await new Promise(done => slow.listen(0, '127.0.0.1', done));
  const base = `http://127.0.0.1:${slow.address().port}`;
  const browser = await chromium.launch();

  const sections = await Promise.all(['learning-game/', 'stories/', 'friends/', 'english/', 'jawi/', 'chinese/', 'hindi/'].map(async folder => {
    const context = await browser.newContext();
    const page = await context.newPage();
    await page.goto(`${base}/${folder}`);
    await page.evaluate(() => navigator.serviceWorker.ready);
    await page.waitForTimeout(500);
    await page.close();
    return { folder, context };
  }));
  const opened = async ({ folder, context }) => {
    const page = await context.newPage();
    const start = Date.now();
    await page.goto(`${base}/${folder}`, { waitUntil: 'domcontentloaded' });
    const took = Date.now() - start;
    return { page, took };
  };

  // Everything takes 8 seconds to arrive, but the saved copies open straight away.
  wait = 8000;
  for (const section of sections) {
    const { page, took } = await opened(section);
    assert(took < 2500, `${section.folder} waited ${took} ms for a bad signal`);
    await page.close();
  }
  wait = 0;

  // Lets the slow requests finish first, so they can't pick up the update below.
  while (waiting || Date.now() - lastBusy < 3000) await new Promise(done => setTimeout(done, 100));

  // An update is fetched quietly, and is there the next time.
  const game = sections[0];
  // Opens the game, says which version showed, then waits until the saved copy is `saved`.
  // If it should never change, `saved` is left out and it waits long enough for a mistake to show.
  const visit = async saved => {
    const { page } = await opened(game);
    const seen = await page.evaluate(() => window.newVersion || 0);
    if (saved === undefined) await page.waitForTimeout(4000);
    else {
      const isSaved = () => page.evaluate(async wanted => {
        const copy = await caches.match(new URL('game.js', location.href).href);
        return (await copy.text()).includes('window.newVersion') === Boolean(wanted);
      }, saved);
      for (const end = Date.now() + 15000; !await isSaved();) {
        assert(Date.now() < end, 'the update was never saved');
        await page.waitForTimeout(200);
      }
    }
    await page.close();
    return seen;
  };
  edit = ['/learning-game/game.js', '\nwindow.newVersion = 1;'];
  assert.equal(await visit(1), 0, 'the saved copy should show first');
  assert.equal(await visit(1), 1, 'the update should show the next time');
  // If one file can't be fetched, all the old ones stay, so versions are never mixed.
  edit = ['/learning-game/style.css', null];
  await visit();
  assert.equal(await visit(), 1, 'a failed update should change nothing');
  edit = null;
  await visit(0);
  assert.equal(await visit(0), 0, 'the next good update should arrive');

  // After a right answer the next question comes quickly, whatever the phone's voice is doing.
  const answers = async (folder, open, right) => {
    const context = await browser.newContext({ locale: 'ms-MY', serviceWorkers: 'block' });
    const page = await context.newPage();
    await page.addInitScript(endlessVoice);
    await page.goto(`${base}/${folder}`);
    for (const button of open) await page.click(button);
    for (let i = 0; i < 6; i++) {
      await page.waitForTimeout(400);
      const { took, talked } = await page.evaluate(`(async () => {
        const asked = question;
        said.length = 0;
        const start = performance.now();
        (${right})().click();
        while (question === asked && performance.now() - start < 8000) {
          if (said.length) break;
          await new Promise(done => setTimeout(done, 10));
        }
        return { took: performance.now() - start, talked: question === asked && said.join() };
      })()`);
      assert(!talked, `${folder} said "${talked}" after an answer`);
      assert(took < 1400, `${folder} took ${Math.round(took)} ms to move on`);
    }
    await context.close();
  };
  await Promise.all([
    answers('learning-game/', ['.game[data-game=shapes]'], () => all('.answer')[question.choices.indexOf(question.answer)]),
    answers('learning-game/', ['.game[data-game=take]'], () => all('.answer')[question.choices.indexOf(question.answer)]),
    answers('jawi/', ['[data-lesson="0"]', '#start'], () => document.querySelector(`.answer[data-name="${answerTo(question)}"]`)),
    answers('chinese/', ['[data-topic=food]', '#start'], () => document.querySelector(`.answer[data-name="${question.answer}"]`)),
  ]);

  console.log('speed PASS');
  await browser.close();
  slow.close();
})().catch(e => { console.error('speed', e.message.slice(0, 600)); process.exit(1); });
