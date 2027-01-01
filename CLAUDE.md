# Little Pond

A pixel art fishing game for phones. Plain HTML and JavaScript, no build step. The game itself uses no packages; the only one is `playwright-core`, for the tests.

- Check: `npm run check` (run `npm install` once first; needs Google Chrome)
- Run: `npx serve public`

## Rules

- A new fish needs a row in `FISH` in `public/engine.js` and art in `LOOK` in `public/index.html`. The check fails if they do not match.
- A new file the game loads goes in `FILES` in `public/sw.js`, or it is missing offline.
- Every push to `main` publishes to GitHub Pages. Ask before pushing.
- Saves live in the player's `localStorage`. Never rename a fish id or a save field; add to `fresh()` and let `mend()` fill it in.
- To try a late game, set `window.PREVIEW = true` in the console and open the menu.
- `test/page.test.js` plays the page in Chrome like a player: taps, cards and the saved game. The page script is sealed in a block; `window.__pond` at the bottom of `index.html` is the one way in, for reading state and hurrying things along. A change to something a player does gets a step in that test.
- The test checks that things work, not how they look. Say so when new art or layout was not looked at.
