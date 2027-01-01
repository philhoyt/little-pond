// Run with: node test/page.test.js
// Opens the real page in Chrome and plays it the way a person would. Needs Google Chrome installed.
const assert = require('assert'), fs = require('fs'), path = require('path'), { chromium } = require('playwright-core'), E = require('../public/engine.js');
const pub = path.join(__dirname, '..', 'public'), HOME = 'http://pond.test/', KEY = 'little-pond-1';
const TYPES = { html: 'text/html', js: 'text/javascript', mp3: 'audio/mpeg', png: 'image/png', woff2: 'font/woff2', webmanifest: 'application/manifest+json', txt: 'text/plain' };

// Before the game starts: remember every buzz so the test can feel a bite, and keep rare fish away so no catch needs the catch bar.
const SETUP = `(() => {
  window.buzzes = []; navigator.vibrate = p => { window.buzzes.push([].concat(p).join()); return true; };
  let pond; Object.defineProperty(window, 'Pond', { get: () => pond, set(v) { const bite = v.bite; v.bite = (s, ph, rnd) => { if (window.onlyBite) return { id: window.onlyBite, size: v.BY[window.onlyBite].min }; let c; do c = bite(s, ph, rnd); while (v.BY[c.id].r > 1); return c; }; pond = v; } });
})()`;

let browser;
// A phone with its own storage. save is the game it starts with, as text. only makes every bite that kind of fish.
async function phone(save, only) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 760 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true, serviceWorkers: 'block' }), errors = [];
  await ctx.route('**/*', r => { const u = new URL(r.request().url()), f = path.join(pub, u.pathname === '/' ? 'index.html' : decodeURIComponent(u.pathname)); if (u.origin + '/' !== HOME || !f.startsWith(pub) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' }); r.fulfill({ body: fs.readFileSync(f), contentType: TYPES[f.split('.').pop()] || 'application/octet-stream' }); });
  if (only) await ctx.addInitScript(id => { window.onlyBite = id; }, only);
  await ctx.addInitScript(SETUP);
  if (save !== undefined) await ctx.addInitScript(([k, v]) => { if (!sessionStorage.getItem('seeded')) { sessionStorage.setItem('seeded', 1); localStorage.setItem(k, v); } }, [KEY, save]);
  const page = await ctx.newPage(); page.on('pageerror', e => errors.push(String(e))); page.on('console', m => { if (m.type() === 'error' && !/404/.test(m.text())) errors.push(m.text()); });
  await page.goto(HOME); await drawn(page);
  return { ctx, page, errors };
}
// Waits until the pond has been painted: many colors, not one flat one.
const colors = page => page.evaluate(() => { const c = document.getElementById('cv'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data, seen = new Set(); for (let i = 0; i < d.length; i += 4 * 97) seen.add(d[i] << 16 | d[i + 1] << 8 | d[i + 2]); return seen.size; });
async function drawn(page) { for (let i = 0; i < 100; i++) { if (await colors(page) > 12) return; await page.waitForTimeout(100); } assert.fail('the pond was never painted'); }
const saved = (page, key) => page.evaluate(k => localStorage.getItem(k), key || KEY);
const cardText = page => page.locator('#card').innerText();
const shut = async page => { await page.click('#x'); await page.waitForSelector('#veil', { state: 'hidden' }); };
// A finished game: every fish caught at its biggest, and golden.
const full = () => { const s = E.fresh(); s.xp = 5e6; s.coins = 1234; s.told = true; s.big = true; s.pals = { heron: 1, king: 1, otter: 1 }; s.hood = { fox: { pts: 266, n: 0, asks: [null, null] } }; for (const f of E.FISH) s.book[f.id] = { n: 3, best: f.max, gold: 1 }; return JSON.stringify(s); };

// Casts, waits for the bobber to go under and taps again, until a fish is landed. Gives back a way to tap the same water again.
async function landOne(page) {
  const box = await page.locator('#cv').boundingBox(), tap = () => page.mouse.click(box.x + box.width * .3, box.y + box.height * .5), count = k => Object.values(JSON.parse(localStorage.getItem(k) || '{}').book || {}).reduce((a, b) => a + b.n, 0), was = await page.evaluate(count, KEY);
  for (let tries = 0; tries < 3; tries++) {
    await page.evaluate(() => { window.buzzes.length = 0; }); await tap();
    await page.waitForFunction(() => window.buzzes.includes('70,40,70'), null, { timeout: 20000, polling: 30 }); await tap();
    if (await page.waitForFunction(`(${count})(${JSON.stringify(KEY)}) > ${was}`, null, { timeout: 3000 }).then(() => true, () => false)) return tap;
  }
  assert.fail('a cast and a tap on the bite did not land a fish');
}

(async () => {
  browser = await chromium.launch({ channel: 'chrome' });

  // A new player sees the pond and the first hint, and nothing breaks.
  const a = await phone();
  assert.strictEqual(await a.page.locator('#lvn').innerText(), 'Level 1');
  assert(/Tap the water/.test(await a.page.locator('#say').innerText()), 'the first hint is missing');

  // Cast, wait for the bobber to go under, tap again: the fish is in the book and paid for.
  const tap = await landOne(a.page);
  const first = JSON.parse(await saved(a.page)); assert(first.coins > 0 && first.xp > 0);
  assert.notStrictEqual(await a.page.locator('#cn').innerText(), '0');
  await tap(); await a.page.waitForTimeout(500); // Puts the catch away.

  // The fish book lists every fish under its place, each with a picture.
  await a.page.click('#bookBtn'); await a.page.waitForSelector('#card [data-f] canvas');
  assert.strictEqual(await a.page.locator('#card [data-f]').count(), E.FISH.length); assert.strictEqual(await a.page.locator('#card [data-f] canvas').count(), E.FISH.length);
  assert.strictEqual(await a.page.locator('#card h3').count(), E.SPOTS.length); assert((await cardText(a.page)).includes('1 of ' + E.FISH.length + ' found'));
  // A tap on a fish opens its page: where it lives, when it bites and the catches so far. Back returns to the book.
  const mineId = Object.keys(JSON.parse(await saved(a.page)).book)[0], known = E.BY[mineId], hid = E.FISH.find(f => f.spot === 5 && f.when === 'n');
  await a.page.click(`#card [data-f="${mineId}"]`); assert.strictEqual(await a.page.locator('#card h2').innerText(), known.name); let page1 = await cardText(a.page);
  for (const part of [E.RARE[known.r], E.SPOTS[known.spot].name, '1 caught', 'Biting now', `from ${known.min} to ${known.max} in`]) assert(page1.includes(part), 'the fish page does not say: ' + part);
  await a.page.click('#shut'); assert.strictEqual(await a.page.locator('#card h2').innerText(), 'Fish book'); assert.strictEqual(await a.page.locator('#card [data-f] canvas').count(), E.FISH.length);
  // A fish not caught yet keeps its name secret but still says when and where.
  await a.page.click(`#card [data-f="${hid.id}"]`); assert.strictEqual(await a.page.locator('#card h2').innerText(), 'Not found yet'); page1 = await cardText(a.page);
  for (const part of ['Night', '7 pm to 5 am', E.SPOTS[5].name, 'opens at level ' + E.SPOTS[5].need]) assert(page1.includes(part), 'the page of a fish not found does not say: ' + part); assert(!page1.includes(hid.name), 'a fish not found gave its name away');
  await a.page.click('#x'); assert.strictEqual(await a.page.locator('#card h2').innerText(), 'Fish book');
  await shut(a.page);
  // Every other card opens and closes.
  for (const [id, title] of [['shop', 'Tackle shop'], ['goalsBtn', 'Goals'], ['creel', 'Creel'], ['menuBtn', 'Little Pond']]) { await a.page.click('#' + id); assert((await a.page.locator('#card h2').first().innerText()).includes(title), id + ' did not open ' + title); await shut(a.page); }
  for (const [id, title] of [['m1', 'Your angler'], ['m2', 'Your cats']]) { await a.page.click('#menuBtn'); await a.page.click('#' + id); await a.page.waitForSelector('#card canvas'); assert.strictEqual(await a.page.locator('#card h2').first().innerText(), title); await shut(a.page); }
  // Prize hats and gift collars stay locked until earned: the hat arrows skip them, their color buttons cannot be tapped, and a new cat never wears one.
  const hatsOn = async page => { const seen = new Set(); await page.click('#menuBtn'); await page.click('#m1'); for (let i = 0; i < 20; i++) { await page.click('#card [data-k="hat"][data-d="1"]'); seen.add(await page.locator('#n-hat').innerText()); } await shut(page); return seen; };
  const plain = await hatsOn(a.page); assert.strictEqual(plain.size, 6); for (const name of Object.values(E.HATS)) assert(!plain.has(name), name + ' could be worn before it was earned');
  await a.page.click('#menuBtn'); await a.page.click('#m2'); assert.strictEqual(await a.page.locator('#card [data-c="collar"]').count(), 12); assert.strictEqual(await a.page.locator('#card [data-c="collar"]:disabled').count(), 6);
  for (let i = 0; i < 3; i++) await a.page.click('#more'); await shut(a.page); const four = JSON.parse(await saved(a.page)).cats; assert.strictEqual(four.length, 4); assert(four.every(c => c.collar < 6), 'a new cat wore a gift collar');
  assert.deepStrictEqual(a.errors, []);
  // Earned ones can be chosen, and a save wearing something it never earned has it taken off.
  const h = await phone(JSON.stringify(Object.assign(E.fresh(), { told: true, big: true, unlock: { reed: 1, 'collar-fox': 1 }, look: { hat: 12, hatC: 0, hair: 0, hairC: 0, skin: 1, top: 0, topC: 0, legs: 0, face: 0 }, cats: [{ name: 'Fig', coat: 0, eyes: 0, collar: 8, fluff: 0 }] })));
  await h.page.click('#menuBtn'); await h.page.click('#m1'); assert.notStrictEqual(await h.page.locator('#n-hat').innerText(), 'Shell hat'); await shut(h.page);
  const some = await hatsOn(h.page); assert(some.has('Reed hat') && !some.has('Shell hat') && some.size === 7);
  await h.page.click('#menuBtn'); await h.page.click('#m2'); assert.strictEqual(await h.page.locator('#card [data-c="collar"][aria-pressed="true"]').getAttribute('data-i'), '0');
  assert(await h.page.locator('#card [data-c="collar"][data-i="8"]').isDisabled()); await h.page.click('#card [data-c="collar"][data-i="11"]'); assert.strictEqual(JSON.parse(await saved(h.page)).cats[0].collar, 11); assert.deepStrictEqual(h.errors, []); await h.ctx.close();

  // Neighbors. The heron at Lily Pond wants a fish that is in the creel: tapping it opens its card, Give hands over exactly that fish, and the ask goes to rest.
  const ns = E.mend(E.fresh()); Object.assign(ns, { told: true, big: true }); E.calls(ns, Date.now()); const want = ns.hood.heron.asks[0]; ns.hood.heron.asks[1] = { due: 1 }; // The second ask has finished resting, so a new one is due on load.
  ns.creel = [...Array(want.n).fill([want.id, E.BY[want.id].max]), ['rockbass', 8], ['rockbass', 9]];
  const nbr = await phone(JSON.stringify(ns)), at = async () => { const b = await nbr.page.locator('#cv').boundingBox(), s = await nbr.page.evaluate(() => __pond.seat); return [b.x + s.x, b.y + s.y]; }, game = async () => JSON.parse(await saved(nbr.page));
  // Feeding a cat from the pail and selling the creel both leave the fish the heron is waiting for.
  const pail = await nbr.page.evaluate(() => [__pond.l.pail[0] * __pond.l.k, __pond.l.pail[1] * __pond.l.k]), cvBox = await nbr.page.locator('#cv').boundingBox(); await nbr.page.mouse.click(cvBox.x + pail[0], cvBox.y + pail[1]);
  await nbr.page.waitForFunction(([k, n]) => JSON.parse(localStorage.getItem(k)).creel.length === n, [KEY, want.n + 1]); assert.strictEqual((await game()).creel.filter(c => c[0] === want.id).length, want.n);
  // A mark over the heron, on the map pin and in Goals says it wants something from the creel.
  assert.strictEqual(await nbr.page.evaluate(() => __pond.marked), true); await nbr.page.click('#spot'); assert.strictEqual(await nbr.page.locator('#card .pin.ready').count(), 1); assert.strictEqual(await nbr.page.locator('#card .pin.ready').getAttribute('data-s'), '0'); await shut(nbr.page);
  await nbr.page.click('#goalsBtn'); assert.strictEqual(await nbr.page.locator('#hood .item').count(), 6); assert(/The heron, Lily Pond\s*Wants a fish that is in your creel/.test(await nbr.page.locator('#hood').innerText())); assert(/Someone at Cedar Lake/.test(await nbr.page.locator('#hood').innerText())); await shut(nbr.page);
  await nbr.page.click('#creel'); assert(/waiting for/.test(await cardText(nbr.page))); assert.strictEqual(await nbr.page.locator('#sell').innerText(), 'Sell the rest'); await nbr.page.click('#sell');
  let g = await game(); assert.strictEqual(g.creel.length, want.n); assert(g.creel.every(c => c[0] === want.id)); const purse = g.coins; assert(purse > 0);
  await nbr.page.mouse.click(...await at()); assert.strictEqual(await nbr.page.locator('#card h2').innerText(), 'The heron'); assert(/Friendship 1 of 15/.test(await cardText(nbr.page)));
  assert.strictEqual(await nbr.page.locator('#card [data-g]').count(), 2, 'the rested ask did not come back'); assert(await nbr.page.locator('#card [data-g="0"]').isEnabled()); assert(await nbr.page.locator('#card [data-g="1"]').isDisabled(), 'Give was on with nothing to give');
  for (let i = 0; i < want.n; i++) await nbr.page.click('#card [data-g="0"]');
  g = await game(); assert.strictEqual(g.creel.length, 0); assert.strictEqual(g.coins, purse + want.coins); assert.strictEqual(g.hood.heron.pts, want.pts); assert(g.hood.heron.asks[0].due > Date.now());
  assert(/delighted/.test(await cardText(nbr.page))); assert(/Back in (3 h|2 h 59 min)/.test(await cardText(nbr.page))); assert.strictEqual(await nbr.page.locator('#card [data-g]').count(), 1); await shut(nbr.page);
  assert.strictEqual(await nbr.page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => r(__pond.marked))))), false, 'the mark stayed after the fish was given'); await nbr.page.click('#spot'); assert.strictEqual(await nbr.page.locator('#card .pin.ready').count(), 0); await shut(nbr.page);
  // The neighbor can be visited while relaxing, which is when the creel fills.
  await nbr.page.click('#relax'); await nbr.page.mouse.click(...await at()); assert.strictEqual(await nbr.page.locator('#card h2').innerText(), 'The heron'); await shut(nbr.page); await nbr.page.click('#relax');
  assert.deepStrictEqual(nbr.errors, []); await nbr.ctx.close();

  // A fresh catch the heron asked for can be handed over from the catch card: the card waits, a tap on the heron gives it, and the catch's own coins are not kept too.
  const fs2 = E.mend(E.fresh()); Object.assign(fs2, { told: true, big: true, dressTip: true, hoodTip: true, xp: 400, book: { perch: { n: 5, best: E.BY.perch.max, gold: 0 } } }); E.calls(fs2, Date.now());
  fs2.hood.heron.asks = [{ k: 'kind', id: 'perch', n: 1, have: 0, coins: 45, xp: 5, pts: 2 }, { k: 'kind', id: 'bluegill', n: 3, have: 0, coins: 90, xp: 7, pts: 3 }];
  const fc = await phone(JSON.stringify(fs2), 'perch'); await landOne(fc.page); let got = JSON.parse(await saved(fc.page)); assert.strictEqual(got.book.perch.n, 6); assert(got.coins > 0 && !got.hood.heron.asks[0].due);
  await fc.page.waitForTimeout(2500); // A perch that is no record would have left the screen by now, were it not wanted.
  const fb = await fc.page.locator('#cv').boundingBox(), fseat = await fc.page.evaluate(() => __pond.seat); await fc.page.mouse.click(fb.x + fseat.x, fb.y + fseat.y);
  await fc.page.waitForFunction(k => !!JSON.parse(localStorage.getItem(k)).hood.heron.asks[0].due, KEY); got = JSON.parse(await saved(fc.page)); assert.strictEqual(got.coins, 45, 'the catch was paid for twice'); assert.strictEqual(got.hood.heron.pts, 2); assert.strictEqual(got.book.perch.n, 6);
  assert.strictEqual(await fc.page.locator('#veil').isHidden(), true, 'the tap opened the card when it should have given the fish'); assert.deepStrictEqual(fc.errors, []); await fc.ctx.close();

  // A finished game with every visitor moved in: the book shows every fish in color and gold, every place on the map can be visited and is painted, and every neighbor has a picture.
  const b = await phone(full());
  await b.page.click('#bookBtn'); await b.page.waitForSelector('#card [data-f] canvas');
  const n = E.FISH.length; assert((await cardText(b.page)).includes(`${n} of ${n} found, ${n * 3} of ${n * 3} stars, ${n} golden`));
  assert.strictEqual(await b.page.locator('#card .au').count(), n); await shut(b.page);
  for (const nb of E.NEIGHBORS) for (const f of [0, 1]) assert(await b.page.evaluate(([id, f]) => { const c = __pond.home(id, f); return c.width > 8 && c.height > 8; }, [nb.id, f]), 'the ' + nb.name + ' has no picture');
  for (let i = E.SPOTS.length - 1; i >= 0; i--) {
    await b.page.click('#spot'); await b.page.click(`#card .pin[data-s="${i}"]`); await b.page.waitForSelector('#veil', { state: 'hidden' });
    assert.strictEqual(await b.page.locator('#spot').innerText(), E.SPOTS[i].name); await b.page.waitForTimeout(700); assert(await colors(b.page) > 12, E.SPOTS[i].name + ' was not painted');
    // The neighbor who lives here answers a tap with its card and two asks. The fox is already a best friend and still asks.
    const bb = await b.page.locator('#cv').boundingBox(), bs = await b.page.evaluate(() => __pond.seat); await b.page.mouse.click(bb.x + bs.x, bb.y + bs.y);
    assert.strictEqual(await b.page.locator('#card h2').innerText(), 'The ' + E.NEIGHBORS[i].name); assert.strictEqual(await b.page.locator('#card [data-g]').count(), 2); assert((await cardText(b.page)).includes(i === 5 ? 'Best friends' : 'Friendship 1 of 15')); await shut(b.page);
  }
  assert.deepStrictEqual(b.errors, []);

  // Relaxing, then going somewhere else at every point of a catch: the pond keeps moving and the next fish still comes.
  await b.page.click('#relax'); assert.strictEqual(await b.page.locator('#relax').innerText(), 'Stop');
  const reach = at => b.page.waitForFunction(s => { const a = __pond.auto; if (a && a.s === 'wait') __pond.soon(); return !!a && a.s === s; }, at, { polling: 'raf', timeout: 20000 });
  for (const [i, at] of ['cast', 'wait', 'bite', 'lift', 'hold', 'drop'].entries()) {
    await reach(at); await b.page.click('#spot'); await b.page.click(`#card .pin[data-s="${i % 2 ? 0 : 1}"]`); await b.page.waitForSelector('#veil', { state: 'hidden' });
    await b.page.waitForTimeout(300); assert.deepStrictEqual(b.errors.slice(0, 1), [], 'the game broke after travelling during ' + at);
  }
  const had = JSON.parse(await saved(b.page)).creel.length; await reach('hold'); await b.page.waitForFunction(([k, n]) => JSON.parse(localStorage.getItem(k)).creel.length > n, [KEY, had]);
  await b.page.click('#relax'); assert.strictEqual(await b.page.locator('#relax').innerText(), 'Relax'); assert.deepStrictEqual(b.errors, []);

  // Back up on one phone, load on another: the whole game moves across.
  await b.page.click('#menuBtn'); await b.page.click('#a4'); const code = await b.page.locator('#out').inputValue(); assert(code.startsWith('LP1:')); const before = JSON.parse(await saved(b.page));
  const c = await phone();
  await c.page.click('#menuBtn'); await c.page.click('#a4'); await c.page.fill('#in', 'not a game'); await c.page.click('#load'); assert(/not a saved game/.test(await c.page.locator('#load').innerText()));
  await c.page.fill('#in', code); await c.page.click('#load'); assert(/Tap again/.test(await c.page.locator('#load').innerText()));
  await Promise.all([c.page.waitForNavigation(), c.page.click('#load')]); await drawn(c.page);
  const moved = JSON.parse(await saved(c.page)); assert.strictEqual(Object.keys(moved.book).length, n); assert.strictEqual(moved.coins, before.coins); assert.strictEqual(moved.xp, before.xp); assert.deepStrictEqual(moved.won, before.won); assert.deepStrictEqual(moved.cats, before.cats); assert.deepStrictEqual(moved.look, before.look); assert.deepStrictEqual(moved.hood, before.hood); assert.strictEqual(Object.keys(moved.hood).length, 6); assert.strictEqual(moved.hood.fox.pts, 266);
  assert(await saved(c.page, KEY + '-before-load'), 'the game that was replaced was not kept');
  await c.page.click('#bookBtn'); assert((await cardText(c.page)).includes(`${n} of ${n} found`)); assert.deepStrictEqual(c.errors, []);

  // A save from the first, smaller game still opens, keeps its fish and is told what is new.
  const small = { xp: 9000, coins: 50, up: { rod: 1, float: 0, bait: 2, creel: 1 }, book: { bluegill: { n: 9, best: 8 }, koi: { n: 1, best: 20 } }, spot: 0, creel: [], relax: false, seen: 1, sound: true, told: true };
  const d = await phone(JSON.stringify(small));
  await d.page.waitForSelector('#veil:not([hidden])'); assert((await cardText(d.page)).includes(E.FISH.length + ' in all')); await shut(d.page);
  await d.page.click('#bookBtn'); assert((await cardText(d.page)).includes('2 of ' + E.FISH.length + ' found'));
  const grown = JSON.parse(await saved(d.page)); assert.strictEqual(grown.coins >= 50, true); assert.strictEqual(grown.hood.heron.pts, 0); assert.strictEqual(grown.hood.heron.asks.filter(q => q && q.k).length, 2, 'an old save did not get its neighbor'); assert.deepStrictEqual(d.errors, []);

  // Someone who already plays is told about neighbors once. A brand-new player is not, yet.
  const told = Object.assign(E.fresh(), { told: true, big: true, dressTip: true }), t1 = await phone(JSON.stringify(told));
  await t1.page.waitForFunction(() => /Neighbors have moved in. Tap the heron at Lily Pond/.test(document.getElementById('say').textContent)); assert.strictEqual(JSON.parse(await saved(t1.page)).hoodTip, true);
  await t1.page.reload(); await drawn(t1.page); await t1.page.waitForTimeout(600); assert(!/Neighbors have moved in/.test(await t1.page.locator('#say').textContent())); assert.deepStrictEqual(t1.errors, []); await t1.ctx.close();
  assert(!/Neighbors/.test(await a.page.locator('#say').textContent()));

  // A save that cannot be read starts a new game and is set aside, not lost.
  const e = await phone('{broken');
  assert.strictEqual(await e.page.locator('#lvn').innerText(), 'Level 1'); assert.strictEqual(await saved(e.page, KEY + '-broken'), '{broken'); assert.deepStrictEqual(e.errors, []);

  await browser.close(); console.log('ok');
})().catch(async err => { console.error(err); if (browser) await browser.close(); process.exit(1); });
