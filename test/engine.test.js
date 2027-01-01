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
assert.deepStrictEqual(old.hood, {}); assert.strictEqual(old.tally.gave, 0); assert.strictEqual(Object.keys(old.book).length, 36); assert.deepStrictEqual(E.mend({ hood: 'junk' }).hood, {});
console.log('ok');
