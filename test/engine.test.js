// Run with: node test/engine.test.js
const assert = require('assert'), E = require('../public/engine.js'), R = Math.random;

// Every roll fits the spot and time of day, and jumping fish are never rare.
for (const s of [0, 1, 2]) for (const p of 'dgn') for (let i = 0; i < 5000; i++) {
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
console.log('ok');
