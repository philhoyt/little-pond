# Little Pond

A cozy pixel art fishing game for phones. No ads or timers.

Play it at [philhoyt.github.io/little-pond](https://philhoyt.github.io/little-pond/).

Tap the water near a shadow to cast. When the bobber goes under, tap again. Rare fish start a catch bar. Relax mode fishes for you, even with the game closed. The light follows the real time of day. Dress up the angler, and keep up to four cats to pet and feed.

There are 72 fish across six places. Bigger fish earn up to three stars each, and golden fish show up as golden shadows. Three requests come every day, badges track the long goals and unlock prize hats, and three shy animals may start following you around.

A neighbor lives at each place and asks for fish from there. Give it one from the creel, or a fresh catch, and it asks again three hours later. Each gift makes you better friends, up to level 15, and friends give coins, collar colors for the cats and hats.

## Layout

- `public/engine.js`: fish, odds, levels, shop, goals and the catch bar. Runs in the page and in Node.
- `public/index.html`: drawing, sound and menus. All the art is drawn in code.
- `public/sw.js`: offline play.
- `scripts/icon.py`: draws the app icon from the game's own art.
- `test/`: rules tests, a check that the fish, their art and the offline file list match, and a test that plays the page in Chrome.

No build step. Run locally with `npx serve public`.

Test with `npm install` once, then `npm run check`. The last test plays the game in Google Chrome, so Chrome has to be installed.

## Publishing

Every push to `main` runs the tests and, if they pass, publishes `public/` to GitHub Pages.

To host it yourself: `docker build -t little-pond . && docker run -p 8080:8080 little-pond`. Installing to the home screen and offline play need HTTPS.

## Credits

Sounds are from [freesound.org](https://freesound.org) through [ESC-50](https://github.com/karolpiczak/ESC-50), trimmed and leveled. Nature: Adam_N, Elfman-Rox, urupin and adneonlux (CC0), Julien Nicolas and reinsamba ([CC BY 3.0](https://creativecommons.org/licenses/by/3.0/)). Meows: telesik and dobroide (CC BY 3.0), peridactyloptrix (CC0). Keep the credit in the game menu.

Font: Jersey 20, under the license in `public/font-license.txt`.
