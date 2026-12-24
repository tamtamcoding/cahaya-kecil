# Learning Game

A math game for kids aged 4–5, in English and Bahasa Melayu. It has three games: counting, finding a number, and adding with pictures.

## How it teaches

- **Touch to count:** each picture shows and says its number, with a note that gets higher.
- **Mistakes are explained:** the game counts the pictures aloud, says the total, and lets the child answer again.
- **The level follows the child:** three right in a row makes it harder, two misses in a row makes it easier.
- **Sound with a purpose:** short sounds only, no background music. The bell button turns all sound off.

There are no accounts, ads or tracking. The language, sound setting, level and best stars are saved only on the child's device.

## Play it on your computer

Open `learning-game/index.html` in a browser. There is nothing to install.

## Put it online with GitHub Pages

1. Make the repo public: **Settings → General → Danger Zone → Change visibility**.
2. Go to **Settings → Pages**, choose **Deploy from a branch**, then `main` and `/ (root)`.

The site appears at `https://<username>.github.io/<repo-name>/`. Renaming the repo changes this address.

## Test it

With [Playwright](https://playwright.dev) installed: `node tests/game.test.cjs phone` (or `tablet`, `desktop`).

## Files

- `learning-game/index.html`: page structure
- `learning-game/style.css`: colours and layout
- `learning-game/game.js`: questions, and all text in both languages (see `TEXT` at the top)
- `index.html`: sends visitors to the game
