# Cahaya Kecil

A math game for kids aged 4–5, in English and Bahasa Melayu. It has eight games:

| Game | Skill |
|---|---|
| Count / Kira | Counting up to 20 pictures |
| Find / Cari | Matching a number to a group |
| Order / Turutan | Number order, forwards and backwards |
| More / Banding | Comparing two groups |
| Add / Tambah | Joining two groups, and hopping a frog forward along the numbers |
| Take away / Tolak | Counting what is left, hopping a frog back, and later finding how many went away |
| Patterns / Pola | Working out what comes next |
| Shapes / Bentuk | Naming shapes, spotting them in real things, and counting corners |

The title is a big play button that mixes all eight games at the child's level, and brings back the two they find hardest.

After the first visit it opens straight away, even on a weak signal or without internet. Updates are fetched quietly and show the next time it is opened. On a phone, use **Add to Home Screen** to open it like an app.

There is also a story to read together, **Kelip and the Lost Light / Kelip dan Cahaya yang Hilang**. The wind breaks Kelip's light into ten little lights. The child finds 1, 2, 3 and 4 of them hiding under lily pads, stones, grass and leaves, then counts all 10. The device can read it aloud, with a voice for each friend and the words lighting up, or a grown-up can. Every page has something to talk about or say together.

**Mousedeer Makes Friends / Sang Kancil Mencari Kawan** is a story about greetings and kind words. On each of eight pages the child picks what Mousedeer should say. Unkind words show how the friend feels, and then there is another try. All eight phrases can be practised at the end.

**English with Kelip / Belajar Inggeris dengan Kelip** teaches 48 first words in six topics. The child taps a picture to hear the word, then plays listening games (find it, yes or no, find two). In Kelip says, they move to instructions like "Jump like a frog!" The voice is always English, and the switch puts the buttons and meanings in Malay.

**Jawi with Kelip / Jawi dengan Kelip** teaches 24 Jawi letters in four groups, each with a word that starts with it. The child hears the letter, plays matching games, tells look-alikes apart by their dots, and traces letters with a finger. The spellings have not been checked by a Jawi teacher yet.

**Chinese and Hindi with Kelip** teach the same 48 first words in six topics: greetings, animals, food, colours, body and numbers. Chinese is Mandarin with pinyin, with help in English or Malay. Hindi has help in English, Malay or Chinese. A fluent speaker has not checked the words yet.

## How it teaches

- **Touch to count:** each picture shows and says its number, with a note that gets higher.
- **Quick answers:** a tap plays only a right or wrong sound, and the next question comes after half a second. After a mistake the game shows why without talking, by numbering the pictures or naming the shape, and the child can answer again at any time.
- **The level follows the child:** three right in a row makes it harder, two misses in a row makes it easier.
- **Up to 20:** the number games start small, reach 10 at level 4, then 15 and 20 at levels 5 and 6. Bigger groups are drawn as a full ten and the ones left over.
- **Grown-ups set the limit:** the 1–20 button on the games menu keeps the numbers up to 5, 10 or 20. The level a child has reached is kept for when it is opened up again.
- **Fresh questions:** each game remembers its last few questions and picks a new one that is least like them.
- **Sound with a purpose:** short sounds only, no background music. The bell button turns all sound off.

There are no accounts, ads or tracking. The language, sound setting, number limit, level and best stars are saved only on the child's device.

## Play it on your computer

Open `learning-game/index.html` in a browser. There is nothing to install.

## Put it online with GitHub Pages

1. Make the repo public: **Settings → General → Danger Zone → Change visibility**.
2. Go to **Settings → Pages**, choose **Deploy from a branch**, then `main` and `/ (root)`.

The site appears at `https://<username>.github.io/<repo-name>/`. Renaming the repo changes this address.

## Test it

With [Playwright](https://playwright.dev) installed: `node tests/game.test.cjs phone en`, `node tests/story.test.cjs phone en`, `node tests/friends.test.cjs phone en` `node tests/english.test.cjs phone en` `node tests/jawi.test.cjs phone en` and `node tests/languages.test.cjs phone zh en` (sizes: `phone`, `small`, `landscape`, `tablet`, `desktop`; languages: `en`, `ms`). `node tests/speed.test.cjs` checks that saved sections open at once and the next question comes quickly after an answer. `node tests/tapping.test.cjs` taps very fast at random in every section, looking for errors and dead ends. `node tests/speaking.test.cjs` listens to every line in every section, with a quick, a slow and a very slow pretend voice: each line must be said to the end, match the screen, and not be covered by a sound effect. `node tests/voice.test.cjs` checks that no spoken words go missing when a child taps on quickly.

## Files

- `learning-game/index.html`: page structure
- `learning-game/style.css`: colours and layout
- `learning-game/game.js`: the eight games (see `GAMES`), and all text in both languages (see `TEXT` at the top)
- `learning-game/sw.js`: saves a copy for playing offline. Add any new file to its list
- `index.html`, `home.css`, `home.js`: the Cahaya Kecil home page. The Buy Me a Coffee address is `COFFEE_LINK` at the top of `home.js`; leave it empty to hide that section. `FEEDBACK_LINK` works the same way
- `stories/lost-light.js` and `friends/story.js`: the stories, page by page, in both languages. `stories/stories.js` reads both of them, and `art.js` holds the drawings
- `english/words.js`: the English words, their Malay meanings and pictures, and what Kelip says. `english.js` runs the section
- `jawi/letters.js`: the Jawi letters, words and pictures. `jawi.js` runs the section. The font is a small cut of Noto Naskh Arabic (SIL Open Font License)
- `languages/words.js`: the Chinese and Hindi words and sentences. `languages.js` runs both sections, and `chinese/` and `hindi/` hold a page for each
- `learning-game/offline.js`: saves every section on the device, so it opens quickly and works without internet
- `learning-game/sound.js`: notes and voice, shared by the games and the stories
- `learning-game/night.js`: the crickets, water and frog, shared by the home page and the game menu
