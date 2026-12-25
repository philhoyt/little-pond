// Little Pond rules: fish, odds, levels, upgrades and time away. No drawing code in here.
(function (root) {
  // when: a any time, d day, g golden hours, n night. r: 0 common, 1 uncommon, 2 rare, 3 legendary.
  const FISH = [
    ['bluegill', 'Bluegill', 0, 0, 'a', 4, 10], ['pumpkinseed', 'Pumpkinseed', 0, 0, 'd', 4, 9], ['perch', 'Yellow perch', 0, 0, 'a', 6, 14],
    ['bullhead', 'Brown bullhead', 0, 1, 'n', 8, 16], ['largemouth', 'Largemouth bass', 0, 1, 'a', 10, 24], ['goldfish', 'Runaway goldfish', 0, 1, 'dg', 4, 12],
    ['koi', 'Sunset koi', 0, 2, 'dg', 14, 30], ['moonkoi', 'Moon koi', 0, 3, 'n', 20, 36],
    ['rockbass', 'Rock bass', 1, 0, 'a', 6, 12], ['crappie', 'Black crappie', 1, 0, 'a', 7, 16], ['carp', 'Common carp', 1, 0, 'dg', 14, 32],
    ['smallmouth', 'Smallmouth bass', 1, 1, 'a', 9, 22], ['rainbow', 'Rainbow trout', 1, 1, 'dg', 10, 26], ['walleye', 'Walleye', 1, 1, 'gn', 14, 31],
    ['pike', 'Northern pike', 1, 2, 'a', 20, 44], ['muskie', 'Old Tooth, the muskie', 1, 3, 'g', 40, 58],
    ['whitefish', 'Lake whitefish', 2, 0, 'a', 12, 25], ['smelt', 'Rainbow smelt', 2, 0, 'dg', 5, 10], ['burbot', 'Burbot', 2, 0, 'n', 14, 32],
    ['laker', 'Lake trout', 2, 1, 'a', 16, 38], ['steelhead', 'Steelhead', 2, 1, 'dg', 20, 36], ['channel', 'Channel catfish', 2, 1, 'n', 15, 40],
    ['sturgeon', 'Lake sturgeon', 2, 2, 'a', 36, 78], ['ghost', 'Ghost sturgeon', 2, 3, 'n', 60, 96]
  ].map(([id, name, spot, r, when, min, max]) => ({ id, name, spot, r, when, min, max }));
  const BY = Object.fromEntries(FISH.map(f => [f.id, f]));
  const SPOTS = [{ name: 'Lily Pond', need: 1 }, { name: 'Cedar Lake', need: 8 }, { name: 'Misty Cove', need: 18 }];
  const RARE = ['Common', 'Uncommon', 'Rare', 'Legendary'], ODDS = [62, 29, 8, 1], XP = [10, 24, 80, 300], COIN = [5, 14, 60, 350];
  const MAX = 50;
  // Five steps each. val is what the upgrade does at each step.
  const SHOP = {
    rod:   { name: 'Rod', what: 'Bigger catch bar for rare fish', val: [.28, .31, .34, .37, .40, .44] },
    float: { name: 'Bobber', what: 'More time to react to a bite', val: [1000, 1120, 1240, 1360, 1480, 1600] },
    bait:  { name: 'Bait', what: 'Quicker bites and more rare fish', val: [1, 1.2, 1.4, 1.65, 1.9, 2.2] },
    creel: { name: 'Creel', what: 'Relax for longer before it fills', val: [28, 60, 120, 200, 320, 480] }
  };
  const PRICE = [60, 220, 700, 2000, 5000];
  const NEAR = 25, AWAY = 90; // seconds per relaxed fish with the game open, and closed

  const phase = h => h >= 21 || h < 5 ? 'n' : h < 8 || h >= 17 ? 'g' : 'd';
  const fits = (f, ph) => f.when === 'a' || f.when.includes(ph);
  const pool = (spot, ph) => FISH.filter(f => f.spot === spot && fits(f, ph));
  // Relaxing only brings in common and uncommon fish. The rare ones need you.
  function roll(spot, ph, bait, rnd, relaxed) {
    const p = pool(spot, ph), w = p.map(f => relaxed && f.r > 1 ? 0 : ODDS[f.r] * (f.r > 1 ? bait : 1) / p.filter(q => q.r === f.r).length);
    let n = rnd() * w.reduce((a, b) => a + b, 0), i = 0;
    while (i < p.length - 1 && (n -= w[i]) > 0) i++;
    while (!w[i]) i--;
    const f = p[i], q = (rnd() + rnd() + rnd()) / 3;
    return { id: f.id, size: Math.round((f.min + (f.max - f.min) * q) * 4) / 4 };
  }
  const worth = (id, size) => { const f = BY[id]; return Math.round(COIN[f.r] * (1 + f.spot * .8) * (.7 + .6 * (size - f.min) / (f.max - f.min))); };
  const gain = (id, relaxed) => Math.round(XP[BY[id].r] * (1 + BY[id].spot * .5) * (relaxed ? .5 : 1));
  const step = l => Math.floor(160 * Math.pow(1.14, l - 1));
  function level(xp) { let l = 1; while (l < MAX && xp >= step(l)) xp -= step(l++); return { l, into: l === MAX ? 1 : xp, of: l === MAX ? 1 : step(l) }; }

  const fresh = () => ({ xp: 0, coins: 0, up: { rod: 0, float: 0, bait: 0, creel: 0 }, book: {}, spot: 0, creel: [], relax: false, seen: 0, carry: 0, sound: true, nature: true, motion: null, told: false });
  const stat = (s, k) => SHOP[k].val[s.up[k]];
  const room = s => stat(s, 'creel') - s.creel.length;
  // Writes a catch into the book. Says whether it is new or a record.
  function log(s, c) {
    const b = s.book[c.id], out = { first: !b, record: !!b && c.size > b.best };
    s.book[c.id] = { n: (b ? b.n : 0) + 1, best: Math.max(c.size, b ? b.best : 0) };
    return out;
  }
  function land(s, c) { const o = log(s, c), a = level(s.xp).l; o.coins = worth(c.id, c.size); o.xp = gain(c.id); s.coins += o.coins; s.xp += o.xp; o.up = level(s.xp).l > a ? level(s.xp).l : 0; return o; }
  function rest(s, ph, rnd) { if (room(s) <= 0) return null; const c = roll(s.spot, ph, stat(s, 'bait'), rnd, true), a = level(s.xp).l; Object.assign(c, log(s, c)); s.creel.push([c.id, c.size]); s.xp += gain(c.id, true); c.up = level(s.xp).l > a ? level(s.xp).l : 0; return c; }
  // Catch up on time spent closed. hourAt turns a timestamp into a local hour.
  function away(s, nowMs, hourAt, rnd) {
    if (!s.relax || !s.seen || nowMs <= s.seen) return [];
    const every = AWAY * 1000 / Math.sqrt(stat(s, 'bait')), n = Math.min(room(s), Math.floor((nowMs - s.seen) / every)), got = [];
    for (let i = 0; i < n; i++) got.push(rest(s, phase(hourAt(s.seen + (i + 1) * every)), rnd));
    return got;
  }
  function empty(s) { const n = s.creel.reduce((a, [id, z]) => a + worth(id, z), 0); s.coins += n; s.creel = []; return n; }
  function buy(s, k) { const c = PRICE[s.up[k]]; if (c === undefined || s.coins < c) return false; s.coins -= c; s.up[k]++; return true; }

  // Catch bar. Positions run 0 (bottom) to 1 (top). Tougher fish swim further and rest less.
  function fight(f, bar) { return { f, bar, y: .5 - bar / 2, v: 0, fy: .5, fv: 0, aim: .5, turn: .9, p: .4, t: 0 }; }
  function pull(b, dt, hold, rnd) {
    const wild = (b.f.r === 3 ? 1.55 : 1.2) * Math.max(.6, 1 - Math.max(0, b.t - 6) * .025); // Fish tire out.
    b.t += dt; b.turn -= dt;
    if (b.turn <= 0) {
      // The nearer it is to an end, the likelier it turns back, so it never sulks in a corner.
      const up = rnd() < 1.25 - b.fy * 1.5, room = up ? .9 - b.fy : b.fy - .1, far = Math.min(room, (.12 + rnd() * .3) * wild);
      b.aim = b.fy + (up ? far : -far); b.turn = (.8 + rnd() * 1) / wild;
    }
    b.fv += ((b.aim - b.fy) * 13 * wild - b.fv * 6) * dt; b.fy = Math.min(.96, Math.max(.04, b.fy + b.fv * dt));
    b.v += ((hold ? 2.1 : -1.9) - b.v * 1.1) * dt; b.y += b.v * dt;
    const top = 1 - b.bar;
    if (b.y < 0) { b.y = 0; b.v = 0; } if (b.y > top) { b.y = top; b.v = 0; }
    b.on = b.fy >= b.y - .03 && b.fy <= b.y + b.bar + .03;
    b.p += (b.on ? .19 : b.t < 2 ? 0 : -.12) * dt;
    return b.p >= 1 ? 'win' : b.p <= 0 ? 'lose' : '';
  }
  const api = { FISH, BY, SPOTS, RARE, SHOP, PRICE, NEAR, AWAY, MAX, phase, fits, pool, roll, worth, gain, level, fresh, stat, room, land, rest, away, empty, buy, fight, pull };
  if (typeof module !== 'undefined') module.exports = api; else root.Pond = api;
})(this);
