// Run with: node test/engine.test.js
const assert = require('assert'), E = require('../public/engine.js'), R = Math.random;

// Every roll fits the spot and time of day, and jumping fish are never rare.
for (let s = 0; s < E.SPOTS.length; s++) for (const p of 'dgn') for (let i = 0; i < 5000; i++) {
  const f = E.BY[E.roll(s, p, 1, R).id]; assert(E.fits(f, p) && f.spot === s); assert(E.BY[E.roll(s, p, 1, R, true).id].r < 2);
}

// A slightly slow, imperfect player with the starter rod still lands nearly every strong fish.
for (const r of [2, 3]) {
  let wins = 0; const n = 400;
  for (let k = 0; k < n; k++) {
    const b = E.fight(E.FISH.find(f => f.r === r), E.SHOP.rod.val[0]), seen = []; let o = '';
    while (!o && b.t < 90) { seen.push(b.fy); const y = seen.length > 12 ? seen.shift() : b.fy; o = E.pull(b, 1 / 60, b.y + b.bar / 2 + b.v * .28 < y + (R() - .5) * .12, R); }
    if (o === 'win') wins++;
  }
  assert(wins / n > .85, 'rarity ' + r + ' won only ' + wins / n);
}

// Time away fills the creel but never past its size, and a clock set back gives nothing.
const s = E.fresh(); s.relax = true; s.seen = 1; assert(E.away(s, 1 + 3600e3, () => 12, R).length > 0); assert(E.room(s) >= 0);
s.seen = 1; E.away(s, 1 + 900 * 3600e3, () => 12, R); assert.strictEqual(E.room(s), 0); s.seen = 1e15; assert.strictEqual(E.away(s, 5, () => 1, R).length, 0);

// Every place has twelve fish, one of them legendary, and every fish has a place and its own name.
E.SPOTS.forEach((p, i) => { const f = E.FISH.filter(f => f.spot === i); assert.strictEqual(f.length, 12); assert.strictEqual(f.filter(f => f.r === 3).length, 1); });
assert.strictEqual(E.FISH.length, 72); assert.strictEqual(new Set(E.FISH.map(f => f.id)).size, 72); assert.strictEqual(new Set(E.FISH.map(f => f.name)).size, 72);
// Something of every rarity up to rare bites at every place at every time of day.
for (let i = 0; i < E.SPOTS.length; i++) for (const p of 'dgn') for (const r of [0, 1, 2]) assert(E.pool(i, p).some(f => f.r === r), E.SPOTS[i].name + ' has no rarity ' + r + ' fish at ' + p);

// Stars: one for any catch, three for the biggest, and the star sizes sit inside each fish's range.
for (const f of E.FISH) { assert.strictEqual(E.stars(f.id, f.min), 1); assert.strictEqual(E.stars(f.id, f.max), 3); assert(E.starSize(f.id, 2) < E.starSize(f.id, 3) && E.starSize(f.id, 3) <= f.max); }

// A save from before goals existed still loads, keeps its fish, and gets credit for what it already did.
const old = E.mend({ xp: 52000, coins: 100, up: { rod: 5, float: 2, bait: 9, creel: 0 }, book: Object.fromEntries(E.FISH.filter(f => f.spot < 3).map(f => [f.id, { n: 50, best: f.max }])), spot: 9, creel: [], relax: false, seen: 1 });
assert.strictEqual(old.spot, 0); assert.strictEqual(old.up.bait, 5); assert.strictEqual(old.up.hook, 0); assert.strictEqual(Object.keys(old.book).length, 36);
E.refresh(old, 'today'); const news = E.note(old, { k: 'look' }, 'today', R);
assert(news.some(n => n.id === 'spot2') && old.won.kind1 && old.coins > 100 && E.starCount(old) === 108);
assert.strictEqual(E.note(old, { k: 'look' }, 'today', R).length, 0, 'badges are only given once');

// Requests: the same day gives the same three, they count the right things, and all three start lucky time.
assert.deepStrictEqual(E.board('a day', 30), E.board('a day', 30)); assert.strictEqual(E.board('a day', 30).list.length, 3);
const q = E.mend(E.fresh()); q.board = { day: 'd', set: false, list: [{ k: 'feed', n: 1, have: 0, done: false, coins: 10, xp: 5 }, { k: 'jump', n: 1, have: 0, done: false, coins: 10, xp: 5 }, { k: 'mix', n: 2, seen: [], have: 0, done: false, coins: 10, xp: 5 }] };
E.note(q, { k: 'feed' }, 'another day', R); assert.strictEqual(q.board.list[0].have, 0, 'yesterday does not count');
E.note(q, { k: 'feed' }, 'd', R); E.note(q, { k: 'catch', id: 'perch', size: 8, spot: 0, hand: true, jump: true }, 'd', R); E.note(q, { k: 'catch', id: 'perch', size: 8, spot: 0, hand: true }, 'd', R);
assert(q.board.list[0].done && q.board.list[1].done && !q.board.list[2].done && !q.lucky);
const done = E.note(q, { k: 'catch', id: 'bluegill', size: 5, spot: 0, hand: true }, 'd', R); assert(done.some(n => n.k === 'set') && q.board.set && q.lucky === E.LUCKY && q.coins === 50 && q.tally.req === 3);
for (const day of ['1', '2', '3', '4', '5']) for (const lv of [1, 20, 50]) for (const w of E.board(day, lv).list) assert(E.ask(w).length > 5 && w.coins > 0 && (w.spot === undefined || lv >= E.SPOTS[w.spot].need));

// Golden fish only come by hand, pay more, and lucky time makes them likelier.
const lucky = E.mend(E.fresh()); let plain = 0, shiny = 0; for (let i = 0; i < 30000; i++) if (E.bite(lucky, 'd', R).gold) plain++; lucky.lucky = 60; for (let i = 0; i < 30000; i++) if (E.bite(lucky, 'd', R).gold) shiny++;
assert(plain > 150 && plain < 400 && shiny > plain * 2); assert(E.worth('perch', 10, true) > E.worth('perch', 10) * 4); assert(!E.rest(Object.assign(lucky, { relax: true }), 'd', R).gold);
lucky.coins = E.LUCKY_BAIT; lucky.lucky = 0; assert(E.lure(lucky) && lucky.lucky === E.LUCKY && lucky.coins === 0 && !E.lure(lucky));

// Neighbors: one at home at every place, and friendship runs from level 1 to 15 on 266 points.
assert.strictEqual(E.NEIGHBORS.length, E.SPOTS.length); E.NEIGHBORS.forEach((n, i) => assert.strictEqual(n.spot, i)); assert.strictEqual(new Set(E.NEIGHBORS.map(n => n.id)).size, 6);
assert.strictEqual(E.bond(0).l, 1); assert.strictEqual(E.bond(5).l, 1); assert.strictEqual(E.bond(6).l, 2); assert.strictEqual(E.bond(265).l, 14); assert.strictEqual(E.bond(266).l, 15); assert.strictEqual(E.bond(9999).l, 15);
// A save from before neighbors gains a place to keep them and loses nothing.
assert.deepStrictEqual(old.hood, {}); assert.strictEqual(old.tally.gave, 0); assert.strictEqual(Object.keys(old.book).length, 36); assert.deepStrictEqual(E.mend({ hood: 'junk' }).hood, {}); assert.deepStrictEqual(Object.keys(E.mend({ hood: { heron: { pts: 4, n: 2, asks: [null, null] }, fox: { pts: 'x' }, otter: { pts: 1, n: 1, asks: [] }, moose: { pts: 1, n: 1, asks: [null, null] } } }).hood), ['heron']);

// Asks: two each, only at open places, only for fish from that place that the creel can hold, and the first is always a plain one.
const HOUR = 3600e3, nb = E.mend(E.fresh()); assert(E.calls(nb, 1e12) && !E.calls(nb, 1e12)); assert.deepStrictEqual(Object.keys(nb.hood), ['heron']); assert.strictEqual(nb.hood.heron.asks.length, 2);
for (const n of E.NEIGHBORS) for (let i = 0; i < 400; i++) for (const lv of [1, 3, 6, 9, 15]) for (const slot of [0, 1]) {
  const q = E.makeAsk(n, slot, i, lv, 30, 'perch'), f = E.BY[q.id]; assert(q.coins > 0 && q.pts > 1 && q.xp > 0 && E.want(q).length > 3);
  if (!slot) assert.strictEqual(q.k, 'kind'); if (q.k === 'big') assert(lv >= 3 && q.min === E.starSize(q.id, 2)); if (q.k === 'rare') assert(lv >= 6); if (q.k === 'gold') assert(lv >= 9);
  if (E.byHand(q)) assert(!q.id); else assert(f.spot === n.spot && f.r < 2 && q.id !== 'perch' && (q.n === 1 || q.n === 3 && f.r === 0));
}
assert.deepStrictEqual(E.makeAsk(E.NEIGHBORS[0], 1, 7, 9, 30), E.makeAsk(E.NEIGHBORS[0], 1, 7, 9, 30), 'the same ask every time');
for (const k of ['kind', 'big', 'rare', 'gold']) assert([...Array(400)].some((_, i) => E.makeAsk(E.NEIGHBORS[2], 1, i, 15, 30).k === k), 'no ' + k + ' asks');
// A filled ask rests three hours and not a minute less, with the game open or closed.
nb.hood.heron.asks[0] = { due: 1e12 + 3 * HOUR }; assert(!E.calls(nb, 1e12 + 3 * HOUR - 1)); assert(nb.hood.heron.asks[0].due); assert(E.calls(nb, 1e12 + 3 * HOUR)); assert.strictEqual(nb.hood.heron.asks[0].k, 'kind'); assert.strictEqual(nb.hood.heron.n, 3);
// A clock set back gives nothing new, and a rest is never more than three hours away.
nb.hood.heron.asks[1] = { due: 1e12 + 3 * HOUR }; E.calls(nb, 1e12 - 900 * HOUR); assert.strictEqual(nb.hood.heron.asks[1].due, 1e12 - 897 * HOUR); assert.strictEqual(nb.hood.heron.n, 3); assert(nb.hood.heron.asks[0].k);
// Every place open means every neighbor is home.
const all = E.mend(E.fresh()); all.xp = 5e6; E.calls(all, 1e12); assert.strictEqual(Object.keys(all.hood).length, 6);

// Giving from the creel: exactly one fish leaves, the cheapest that fits, and the ask pays and goes to rest.
const g = E.mend(E.fresh()); E.calls(g, 1e12); const H = g.hood.heron; H.asks = [{ k: 'kind', id: 'perch', n: 1, have: 0, coins: 40, xp: 5, pts: 2 }, { k: 'kind', id: 'bluegill', n: 3, have: 0, coins: 90, xp: 7, pts: 3 }];
assert.strictEqual(E.give(g, 'heron', 0, 1e12), null, 'nothing to give yet'); assert.strictEqual(E.ready(g, 'heron'), 0);
g.creel = [['perch', 12], ['bluegill', 5], ['perch', 7], ['rockbass', 8], ['bluegill', 6]]; assert.strictEqual(E.ready(g, 'heron'), 2); assert.deepStrictEqual([...E.wanted(g)].sort(), [1, 2, 4]);
let told = E.give(g, 'heron', 0, 1e12); assert(told.some(n => n.k === 'ask')); assert.deepStrictEqual(g.creel, [['perch', 12], ['bluegill', 5], ['rockbass', 8], ['bluegill', 6]]);
assert.strictEqual(g.coins, 40); assert.strictEqual(g.xp, 5); assert.strictEqual(H.pts, 2); assert.strictEqual(H.asks[0].due, 1e12 + E.REST); assert.strictEqual(E.give(g, 'heron', 0, 1e12), null, 'a resting ask takes nothing');
// A three-fish ask takes three gives, and only pays on the third.
assert.deepStrictEqual(E.give(g, 'heron', 1, 1e12), []); assert.deepStrictEqual(E.give(g, 'heron', 1, 1e12), []); assert.strictEqual(H.asks[1].have, 2); assert.strictEqual(g.coins, 40); assert.strictEqual(E.give(g, 'heron', 1, 1e12), null, 'no third bluegill');
g.creel.push(['bluegill', 9]); assert(E.give(g, 'heron', 1, 1e12).length); assert.strictEqual(g.coins, 130); assert.strictEqual(H.pts, 5); assert.strictEqual(g.tally.gave, 4); assert.deepStrictEqual(g.creel, [['perch', 12], ['rockbass', 8]]);
// Selling keeps a fish a neighbor is waiting for, and sells the rest.
H.asks[0] = { k: 'big', id: 'perch', n: 1, have: 0, min: E.starSize('perch', 2), coins: 60, xp: 5, pts: 4 }; g.creel = [['perch', 8], ['perch', 13], ['rockbass', 8]];
assert.deepStrictEqual([...E.wanted(g)], [1], 'only the big perch is wanted'); const sold = E.empty(g); assert(sold > 0); assert.deepStrictEqual(g.creel, [['perch', 13]]);
// Rare and golden asks take only a fresh catch from that place, never a creel fish.
H.asks[1] = { k: 'rare', n: 1, have: 0, coins: 180, xp: 9, pts: 6 }; g.creel.push(['koi', 20]); assert.strictEqual(E.give(g, 'heron', 1, 1e12), null); assert.strictEqual(E.give(g, 'heron', 1, 1e12, { id: 'pike', size: 30 }), null, 'a pike is not from here');
assert.strictEqual(E.give(g, 'heron', 1, 1e12, { id: 'perch', size: 9 }), null); assert(E.give(g, 'heron', 1, 1e12, { id: 'koi', size: 20 })); assert.strictEqual(g.creel.length, 2, 'a fresh catch leaves the creel alone');
H.asks[1] = { k: 'gold', n: 1, have: 0, coins: 300, xp: 9, pts: 10 }; assert.strictEqual(E.give(g, 'heron', 1, 1e12, { id: 'perch', size: 9 }), null); assert(E.give(g, 'heron', 1, 1e12, { id: 'perch', size: 9, gold: true }));
// Each friendship level pays once: coins every time, a collar color at 5, a hat at 10, and best friends at 15.
const f = E.mend(E.fresh()); f.xp = 5e6; E.calls(f, 1e12); E.note(f, { k: 'look' }, 'd', R); let paid = f.coins, levels = []; // The look hands out the level badges first, so only friendship pays below.
for (let i = 0; i < 200 && E.bond(f.hood.fox.pts).l < E.BEST; i++) { f.hood.fox.asks[0] = { k: 'kind', id: 'cisco', n: 1, have: 0, coins: 0, xp: 0, pts: 2 }; const was = f.coins; for (const n of E.give(f, 'fox', 0, 1e12, { id: 'cisco', size: 10 })) if (n.k === 'bond') { levels.push(n.l); paid += n.coins; assert.strictEqual(n.coins, E.prize(E.NEIGHBORS[5], n.l).coins); } assert(f.coins >= was); }
assert.deepStrictEqual(levels, [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15]); assert.strictEqual(f.coins, paid); assert(f.unlock['collar-fox'] && f.unlock.fur && !f.unlock['collar-heron'] && !f.unlock.reed);
f.hood.fox.asks[0] = { k: 'kind', id: 'cisco', n: 1, have: 0, coins: 0, xp: 0, pts: 2 }; assert(!E.give(f, 'fox', 0, 1e12, { id: 'cisco', size: 10 }).some(n => n.k === 'bond'), 'nothing past best friends');
// The two friendship badges have prizes and come when every neighbor gets there, and a level earned by giving is in the news.
assert(E.badges(f).filter(b => b.id.startsWith('bond')).every(b => /coins/.test(b.prize) && !b.done && b.have === 1));
for (const n of E.NEIGHBORS) f.hood[n.id].pts = 265; f.hood.fox.asks[0] = { k: 'kind', id: 'cisco', n: 1, have: 0, coins: 0, xp: 0, pts: 2 }; f.hood.fox.pts = 266;
for (const n of E.NEIGHBORS.slice(0, 5)) { f.hood[n.id].asks[0] = { k: 'rare', n: 1, have: 0, coins: 0, xp: 0, pts: 1 }; told = E.give(f, n.id, 0, 1e12, { id: E.FISH.find(q => q.spot === n.spot && q.r === 2).id, size: 99 }); }
assert(told.some(n => n.id === 'bond2') && f.won.bond1 && f.won.bond2);
const up = E.mend(E.fresh()); E.calls(up, 1e12); up.hood.heron.asks[0] = { k: 'kind', id: 'perch', n: 1, have: 0, coins: 0, xp: 500, pts: 2 }; assert(E.give(up, 'heron', 0, 1e12, { id: 'perch', size: 9 }).some(n => n.k === 'level' && n.l > 1));
console.log('ok');
