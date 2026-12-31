# Little Pond

A pixel art fishing game for phones. Plain HTML and JavaScript, no build step, no packages.

- Check: `npm run check`
- Run: `npx serve public`

## Rules

- A new fish needs a row in `FISH` in `public/engine.js` and art in `LOOK` in `public/index.html`. The check fails if they do not match.
- A new file the game loads goes in `FILES` in `public/sw.js`, or it is missing offline.
- Every push to `main` publishes to GitHub Pages. Ask before pushing.
- Saves live in the player's `localStorage`. Never rename a fish id or a save field; add to `fresh()` and let `mend()` fill it in.
- To try a late game, set `window.PREVIEW = true` in the console and open the menu.
- The check does not open the page. Say so when a change to `index.html` was not seen in a browser.
