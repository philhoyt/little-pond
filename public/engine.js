// Little Pond rules: fish, odds, levels, upgrades, goals and time away. No drawing code in here.
(function (root) {
  // when: a any time, d day, g golden hours, n night. r: 0 common, 1 uncommon, 2 rare, 3 legendary.
  const FISH = [
    ['bluegill', 'Bluegill', 0, 0, 'a', 4, 10], ['pumpkinseed', 'Pumpkinseed', 0, 0, 'd', 4, 9], ['perch', 'Yellow perch', 0, 0, 'a', 6, 14], ['shiner', 'Golden shiner', 0, 0, 'dg', 3, 8],
    ['bullhead', 'Brown bullhead', 0, 1, 'n', 8, 16], ['largemouth', 'Largemouth bass', 0, 1, 'a', 10, 24], ['goldfish', 'Runaway goldfish', 0, 1, 'dg', 4, 12],
    ['warmouth', 'Warmouth', 0, 1, 'gn', 5, 10], ['pickerel', 'Chain pickerel', 0, 1, 'a', 12, 26],
    ['koi', 'Sunset koi', 0, 2, 'dg', 14, 30], ['bowfin', 'Bowfin', 0, 2, 'gn', 18, 32], ['moonkoi', 'Moon koi', 0, 3, 'n', 20, 36],
    ['rockbass', 'Rock bass', 1, 0, 'a', 6, 12], ['crappie', 'Black crappie', 1, 0, 'a', 7, 16], ['carp', 'Common carp', 1, 0, 'dg', 14, 32], ['whitebass', 'White bass', 1, 0, 'a', 8, 16],
    ['smallmouth', 'Smallmouth bass', 1, 1, 'a', 9, 22], ['rainbow', 'Rainbow trout', 1, 1, 'dg', 10, 26], ['walleye', 'Walleye', 1, 1, 'gn', 14, 31],
    ['sauger', 'Sauger', 1, 1, 'n', 10, 20], ['drum', 'Freshwater drum', 1, 1, 'a', 12, 28],
    ['pike', 'Northern pike', 1, 2, 'a', 20, 44], ['gar', 'Longnose gar', 1, 2, 'd', 24, 50], ['muskie', 'Old Tooth, the muskie', 1, 3, 'g', 40, 58],
    ['whitefish', 'Lake whitefish', 2, 0, 'a', 12, 25], ['smelt', 'Rainbow smelt', 2, 0, 'dg', 5, 10], ['burbot', 'Burbot', 2, 0, 'n', 14, 32], ['sculpin', 'Deepwater sculpin', 2, 0, 'gn', 2, 6],
    ['laker', 'Lake trout', 2, 1, 'a', 16, 38], ['steelhead', 'Steelhead', 2, 1, 'dg', 20, 36], ['channel', 'Channel catfish', 2, 1, 'n', 15, 40],
    ['coho', 'Coho salmon', 2, 1, 'dg', 16, 30], ['splake', 'Splake', 2, 1, 'a', 12, 24],
    ['sturgeon', 'Lake sturgeon', 2, 2, 'a', 36, 78], ['flathead', 'Flathead catfish', 2, 2, 'n', 24, 50], ['ghost', 'Ghost sturgeon', 2, 3, 'n', 60, 96],
    ['chub', 'Creek chub', 3, 0, 'a', 4, 10], ['dace', 'Redbelly dace', 3, 0, 'dg', 2, 4], ['sucker', 'White sucker', 3, 0, 'a', 10, 20], ['darter', 'Rainbow darter', 3, 0, 'd', 1.5, 3],
    ['brookie', 'Brook trout', 3, 1, 'dg', 7, 16], ['brown', 'Brown trout', 3, 1, 'gn', 10, 26], ['eel', 'American eel', 3, 1, 'n', 16, 36],
    ['fallfish', 'Fallfish', 3, 1, 'a', 8, 17], ['redhorse', 'Shorthead redhorse', 3, 1, 'dg', 12, 22],
    ['salmon', 'King salmon', 3, 2, 'a', 24, 46], ['tigertrout', 'Tiger trout', 3, 2, 'gn', 12, 24], ['paddle', 'Spoonbill, the paddlefish', 3, 3, 'd', 40, 70],
    ['mackerel', 'Atlantic mackerel', 4, 0, 'a', 10, 18], ['herring', 'Atlantic herring', 4, 0, 'dg', 8, 14], ['flounder', 'Summer flounder', 4, 0, 'a', 12, 26], ['scup', 'Scup', 4, 0, 'a', 8, 16],
    ['seabass', 'Black sea bass', 4, 1, 'a', 10, 22], ['bluefish', 'Bluefish', 4, 1, 'dg', 14, 32], ['striper', 'Striped bass', 4, 1, 'gn', 18, 40],
    ['weakfish', 'Weakfish', 4, 1, 'gn', 14, 32], ['tautog', 'Tautog', 4, 1, 'd', 12, 28],
    ['tuna', 'Bluefin tuna', 4, 2, 'a', 40, 90], ['mahi', 'Mahi-mahi', 4, 2, 'dg', 30, 60], ['sword', 'Admiral, the swordfish', 4, 3, 'dg', 60, 120],
    ['cisco', 'Cisco', 5, 0, 'a', 8, 16], ['stickle', 'Ninespine stickleback', 5, 0, 'a', 1.5, 3], ['grayling', 'Arctic grayling', 5, 0, 'dg', 10, 20], ['roundwhite', 'Round whitefish', 5, 0, 'a', 9, 18],
    ['char', 'Arctic char', 5, 1, 'a', 14, 30], ['dolly', 'Dolly Varden', 5, 1, 'dg', 12, 28], ['inconnu', 'Inconnu', 5, 1, 'gn', 20, 44],
    ['kokanee', 'Kokanee', 5, 1, 'dg', 10, 20], ['lenok', 'Lenok', 5, 1, 'gn', 14, 28],
    ['taimen', 'Taimen', 5, 2, 'a', 36, 70], ['bulltrout', 'Bull trout', 5, 2, 'n', 22, 40], ['aurora', 'Aurora, the northern light', 5, 3, 'n', 30, 50]
  ].map(([id, name, spot, r, when, min, max]) => ({ id, name, spot, r, when, min, max }));
  const BY = Object.fromEntries(FISH.map(f => [f.id, f]));
  const SPOTS = [{ name: 'Lily Pond', need: 1 }, { name: 'Cedar Lake', need: 8 }, { name: 'Misty Cove', need: 18 }, { name: 'Willow Creek', need: 26 }, { name: 'Gull Harbor', need: 34 }, { name: 'Aurora Lake', need: 42 }];
  const RARE = ['Common', 'Uncommon', 'Rare', 'Legendary'], ODDS = [62, 29, 8, 1], XP = [10, 24, 80, 300], COIN = [5, 14, 60, 350];
  const MAX = 50, GOLD_COINS = 5, GOLD_XP = 3, LUCKY = 600, LUCKY_BAIT = 2500; // lucky time is in seconds of fishing
  // Five steps each. val is what the upgrade does at each step.
  const PRICE = [60, 220, 700, 2000, 5000], DEAR = [1500, 4000, 9000, 20000, 45000];
  const SHOP = {
    rod:   { name: 'Rod', what: 'Bigger catch bar for rare fish', val: [.28, .31, .34, .37, .40, .44], cost: PRICE },
    float: { name: 'Bobber', what: 'More time to react to a bite', val: [1000, 1120, 1240, 1360, 1480, 1600], cost: PRICE },
    bait:  { name: 'Bait', what: 'Quicker bites and more rare fish', val: [1, 1.2, 1.4, 1.65, 1.9, 2.2], cost: PRICE },
    creel: { name: 'Creel', what: 'Relax for longer before it fills', val: [28, 60, 120, 200, 320, 480], cost: PRICE },
    hook:  { name: 'Hook', what: 'Bigger fish, for more stars', val: [1, 1.1, 1.2, 1.3, 1.42, 1.55], cost: DEAR },
    charm: { name: 'Lucky charm', what: 'More golden fish', val: [1 / 120, 1 / 100, 1 / 84, 1 / 70, 1 / 56, 1 / 45], cost: DEAR }
  };
  const NEAR = 25, AWAY = 90; // seconds per relaxed fish with the game open, and closed

  // Night runs 7 PM to 5 AM, with sunrise until 8 AM and sunset from 4 PM.
  const phase = h => h >= 19 || h < 5 ? 'n' : h < 8 || h >= 16 ? 'g' : 'd';
  const fits = (f, ph) => f.when === 'a' || f.when.includes(ph);
  const pool = (spot, ph) => FISH.filter(f => f.spot === spot && fits(f, ph));
  // Relaxing only brings in common and uncommon fish. The rare ones need you. big above 1 leans the size upward.
  function roll(spot, ph, bait, rnd, relaxed, big) {
    const p = pool(spot, ph), w = p.map(f => relaxed && f.r > 1 ? 0 : ODDS[f.r] * (f.r > 1 ? bait : 1) / p.filter(q => q.r === f.r).length);
    let n = rnd() * w.reduce((a, b) => a + b, 0), i = 0;
    while (i < p.length - 1 && (n -= w[i]) > 0) i++;
    while (!w[i]) i--;
    const f = p[i], q = 1 - Math.pow(1 - (rnd() + rnd() + rnd()) / 3, big || 1);
    return { id: f.id, size: Math.round((f.min + (f.max - f.min) * q) * 4) / 4 };
  }
  const worth = (id, size, gold) => { const f = BY[id]; return Math.round(COIN[f.r] * (1 + f.spot * .8) * (.7 + .6 * (size - f.min) / (f.max - f.min)) * (gold ? GOLD_COINS : 1)); };
  const gain = (id, relaxed, gold) => Math.round(XP[BY[id].r] * (1 + BY[id].spot * .5) * (relaxed ? .5 : 1) * (gold ? GOLD_XP : 1));
  const step = l => Math.floor(160 * Math.pow(1.14, l - 1));
  function level(xp) { let l = 1; while (l < MAX && xp >= step(l)) xp -= step(l++); return { l, into: l === MAX ? 1 : xp, of: l === MAX ? 1 : step(l) }; }

  // Stars: one for catching a kind, two for a big one, three for a giant. Rarer fish need less of their size range.
  const STAR = [[.72, .87], [.72, .87], [.62, .78], [.55, .7]];
  const starSize = (id, n) => { const f = BY[id]; return Math.ceil((f.min + (f.max - f.min) * STAR[f.r][n - 2]) * 4) / 4; };
  const stars = (id, best) => !best ? 0 : 1 + (best >= starSize(id, 2)) + (best >= starSize(id, 3));

  const fresh = () => ({ xp: 0, coins: 0, up: { rod: 0, float: 0, bait: 0, creel: 0, hook: 0, charm: 0 }, book: {}, spot: 0, creel: [], relax: false, seen: 0, carry: 0, sound: true, nature: true, motion: null, told: false,
    tally: { hand: 0, jump: 0, fight: 0, feed: 0, pet: 0, gold: 0, req: 0, sets: 0, gave: 0 }, pals: {}, won: {}, unlock: {}, board: null, lucky: 0, hood: {} });
  // Fills in anything an older save does not have yet.
  function mend(s) {
    const f = fresh(); for (const k in f) if (s[k] === undefined || s[k] === null && f[k] !== null && k !== 'board') s[k] = f[k];
    for (const k of ['up', 'tally']) s[k] = Object.assign(f[k], s[k]);
    if (typeof s.hood !== 'object' || Array.isArray(s.hood)) s.hood = {};
    // A neighbor's record that is the wrong shape starts over, so a bad backup cannot break its card.
    for (const k in s.hood) { const h = s.hood[k]; if (!h || !(h.pts >= 0) || !(h.n >= 0) || !Array.isArray(h.asks) || h.asks.length !== 2 || !NEIGHBORS.some(n => n.id === k)) delete s.hood[k]; }
    for (const k in s.up) s.up[k] = Math.max(0, Math.min(SHOP[k] ? SHOP[k].cost.length : 0, Math.floor(s.up[k]) || 0));
    if (!SPOTS[s.spot] || level(s.xp).l < SPOTS[s.spot].need) s.spot = 0;
    return s;
  }
  const stat = (s, k) => SHOP[k].val[s.up[k]];
  const room = s => stat(s, 'creel') - s.creel.length;
  const goldOdds = s => stat(s, 'charm') * (s.lucky > 0 ? 3 : 1);
  // A fish for the water in front of you. Only fish you catch by hand can be golden.
  function bite(s, ph, rnd) { const c = roll(s.spot, ph, stat(s, 'bait'), rnd, false, stat(s, 'hook')); if (rnd() < goldOdds(s)) c.gold = true; return c; }
  // Writes a catch into the book. Says whether it is new, a record, or earned a star.
  function log(s, c) {
    const b = s.book[c.id], was = b ? stars(c.id, b.best) : 0, out = { first: !b, record: !!b && c.size > b.best, shiny: !!c.gold && !(b && b.gold) };
    s.book[c.id] = { n: (b ? b.n : 0) + 1, best: Math.max(c.size, b ? b.best : 0), gold: (b && b.gold || 0) + (c.gold ? 1 : 0) };
    out.stars = stars(c.id, s.book[c.id].best); out.star = !out.first && out.stars > was;
    return out;
  }
  function land(s, c) { const o = log(s, c), a = level(s.xp).l; o.coins = worth(c.id, c.size, c.gold); o.xp = gain(c.id, false, c.gold); s.coins += o.coins; s.xp += o.xp; o.up = level(s.xp).l > a ? level(s.xp).l : 0; return o; }
  function rest(s, ph, rnd) { if (room(s) <= 0) return null; const c = roll(s.spot, ph, stat(s, 'bait'), rnd, true, stat(s, 'hook')), a = level(s.xp).l; Object.assign(c, log(s, c)); s.creel.push([c.id, c.size]); s.xp += gain(c.id, true); c.up = level(s.xp).l > a ? level(s.xp).l : 0; return c; }
  // Catch up on time spent closed. hourAt turns a timestamp into a local hour.
  function away(s, nowMs, hourAt, rnd) {
    if (!s.relax || !s.seen || nowMs <= s.seen) return [];
    const every = AWAY * 1000 / Math.sqrt(stat(s, 'bait')), n = Math.min(room(s), Math.floor((nowMs - s.seen) / every)), got = [];
    for (let i = 0; i < n; i++) got.push(rest(s, phase(hourAt(s.seen + (i + 1) * every)), rnd));
    return got;
  }
  // Sells the creel, but keeps any fish a neighbor is waiting for.
  function empty(s) { const keep = wanted(s); let n = 0; s.creel = s.creel.filter(([id, z], i) => keep.has(i) || (n += worth(id, z), false)); s.coins += n; return n; }
  // Lucky bait: ten more minutes of triple golden fish odds.
  function lure(s) { if (s.coins < LUCKY_BAIT) return false; s.coins -= LUCKY_BAIT; s.lucky += LUCKY; return true; }
  function buy(s, k) { const c = SHOP[k].cost[s.up[k]]; if (c === undefined || s.coins < c) return false; s.coins -= c; s.up[k]++; return true; }

  /* ---------- neighbors: one animal at home at each place, asking for fish ---------- */
  const NEIGHBORS = [['heron', 'heron', 'reed'], ['beaver', 'beaver', 'plaid'], ['otter', 'otter', 'shell'], ['king', 'kingfisher', 'feather'], ['gull', 'gull', 'sailor'], ['fox', 'arctic fox', 'fur']].map(([id, name, hat], spot) => ({ id, name, spot, hat }));
  // Friendship: level 1 to 15. Each level takes a little more than the last, 266 points in all.
  const BEST = 15, bondStep = l => 4 + 2 * l;
  const friends = (s, l) => NEIGHBORS.filter(n => s.hood[n.id] && bond(s.hood[n.id].pts).l >= l).length;
  function bond(pts) { let l = 1; while (l < BEST && pts >= bondStep(l)) pts -= bondStep(l++); return { l, into: l === BEST ? 1 : pts, of: l === BEST ? 1 : bondStep(l) }; }
  // Asks: each neighbor holds two, for fish from its own place. The first is always a plain one that relaxing can fill.
  // kind: a fish, or three of a common one. big: a fish of two-star size. rare and gold: any such fish from here, and only a fresh catch will do.
  const REST = 3 * 3600e3, PTS = { kind: 2, big: 4, rare: 6, gold: 10 }, OPENS = { big: 3, rare: 6, gold: 9 };
  const byHand = q => q.k === 'rare' || q.k === 'gold';
  // Only common and uncommon fish ever reach the creel, so those are the only ones asked for by name.
  const askable = nb => FISH.filter(f => f.spot === nb.spot && f.r < 2);
  function makeAsk(nb, slot, serial, lv, mine, not) {
    const r = seeded('ask ' + nb.id + ' ' + serial), int = n => Math.floor(r() * n), kinds = slot ? ['kind', ...Object.keys(OPENS).filter(k => lv >= OPENS[k])] : ['kind'];
    const k = kinds[int(kinds.length)], pool = askable(nb).filter(f => f.id !== not), f = pool[int(pool.length)], far = 1 + nb.spot * .8, q = { k, n: 1, have: 0 };
    if (k === 'kind') { q.id = f.id; if (!f.r && r() < .35) q.n = 3; q.coins = worth(f.id, (f.min + f.max) / 2) * 3 * q.n; }
    if (k === 'big') { q.id = f.id; q.min = starSize(f.id, 2); q.coins = worth(f.id, q.min) * 4; }
    if (k === 'rare') q.coins = COIN[2] * far * 3; if (k === 'gold') q.coins = COIN[1] * far * GOLD_COINS * 3;
    q.pts = q.n > 1 ? 3 : PTS[k]; q.coins = Math.round(q.coins / 5) * 5; q.xp = Math.round(step(Math.min(mine, MAX - 1)) * .01 * q.pts);
    return q;
  }
  // Gives every neighbor at an open place its asks, and wakes the ones that have rested. A resting ask is just { due }. Says whether anything changed.
  function calls(s, nowMs) {
    const lv = level(s.xp).l; let changed = false;
    for (const nb of NEIGHBORS) if (lv >= SPOTS[nb.spot].need) {
      const h = s.hood[nb.id] || (s.hood[nb.id] = { pts: 0, n: 0, asks: [null, null] });
      h.asks.forEach((q, i) => {
        if (q && q.due > nowMs + REST) { q.due = nowMs + REST; changed = true; } // A clock that was wrong and is then fixed cannot leave an ask resting for days.
        if (!q || q.due <= nowMs) { const o = h.asks[1 - i]; h.asks[i] = makeAsk(nb, i, h.n++, bond(h.pts).l, lv, o && o.id); changed = true; }
      });
    }
    return changed;
  }
  const suits = (q, c, nb) => !!q && !q.due && BY[c.id].spot === nb.spot && { kind: c.id === q.id, big: c.id === q.id && c.size >= q.min, rare: BY[c.id].r > 1, gold: !!c.gold }[q.k];
  // The creel fish that fit an ask, cheapest first, as places in the creel.
  const fitting = (s, q, nb, skip) => byHand(q) ? [] : s.creel.map(([id, size], i) => ({ i, id, size })).filter(c => !(skip && skip.has(c.i)) && suits(q, c, nb)).sort((a, b) => worth(a.id, a.size) - worth(b.id, b.size)).map(c => c.i);
  // The places in the creel of fish some neighbor is waiting for. Selling and feeding the cats leave these alone.
  function wanted(s) {
    const keep = new Set();
    for (const nb of NEIGHBORS) for (const q of s.hood[nb.id] ? s.hood[nb.id].asks : []) if (q && !q.due) fitting(s, q, nb, keep).slice(0, q.n - q.have).forEach(i => keep.add(i));
    return keep;
  }
  // How many of a neighbor's asks could be given something from the creel right now.
  const ready = (s, id) => { const nb = NEIGHBORS.find(n => n.id === id), h = s.hood[id]; return h ? h.asks.filter(q => q && !q.due && fitting(s, q, nb).length).length : 0; };
  // What a friendship level pays. Every level pays coins; level 5 adds a collar color and level 10 a hat.
  const prize = (nb, l) => ({ coins: l === BEST ? 20000 : 100 * l * (nb.spot + 1), collar: l === 5 ? nb.id : '', hat: l === 10 ? nb.hat : '' });
  // Hands a neighbor a fish for one of its asks. c is a fresh catch: { id, size, gold }. Without c the fish comes out of the creel.
  // Returns the news, which is empty while a three-fish ask is part done, or null when nothing fits.
  function give(s, id, slot, nowMs, c) {
    const nb = NEIGHBORS.find(n => n.id === id), h = s.hood[id], q = h && h.asks[slot]; if (!q || q.due) return null;
    if (c) { if (!suits(q, c, nb)) return null; } else { const i = fitting(s, q, nb)[0]; if (i === undefined) return null; s.creel.splice(i, 1); }
    s.tally.gave++; if (++q.have < q.n) return [];
    const was = bond(h.pts).l, lv = level(s.xp).l, news = [{ k: 'ask', id, text: 'The ' + nb.name + ' is delighted! +' + q.coins.toLocaleString() + ' coins', coins: q.coins }];
    h.pts += q.pts; s.coins += q.coins; s.xp += q.xp; h.asks[slot] = { due: nowMs + REST };
    for (let l = was + 1; l <= bond(h.pts).l; l++) {
      const p = prize(nb, l); s.coins += p.coins; if (p.collar) s.unlock['collar-' + p.collar] = 1; if (p.hat) s.unlock[p.hat] = 1;
      news.push({ k: 'bond', id, l, coins: p.coins, text: (l === BEST ? 'Best friends with the ' + nb.name + '!' : 'The ' + nb.name + ' likes you more: friendship ' + l + '!') + (p.hat ? ' New hat: ' + HATS[p.hat] : p.collar ? ' New collar color' : '') + ' +' + p.coins.toLocaleString() + ' coins' });
    }
    award(s, news); if (level(s.xp).l > lv) news.push({ k: 'level', l: level(s.xp).l, text: 'Level ' + level(s.xp).l + '!' });
    return news;
  }
  const want = q => q.k === 'rare' ? 'Any rare or legendary fish from here' : q.k === 'gold' ? 'Any golden fish from here' : q.k === 'big' ? BY[q.id].name + ', ' + q.min + ' in or bigger' : (q.n > 1 ? q.n + ' ' : '') + BY[q.id].name;

  /* ---------- goals: daily requests, badges and visitors ---------- */
  const total = s => Object.values(s.book).reduce((a, b) => a + b.n, 0), kinds = s => Object.keys(s.book).length;
  const starCount = s => Object.entries(s.book).reduce((a, [id, b]) => a + stars(id, b.best), 0), goldKinds = s => Object.values(s.book).filter(b => b.gold).length;
  const found = (s, test) => FISH.filter(f => test(f) && s.book[f.id]).length;
  const coins = n => ({ coins: n });
  const BADGES = [
    ['fish1', 'Getting the hang of it', 'Catch 100 fish', 100, total, coins(300)], ['fish2', 'Regular', 'Catch 1,000 fish', 1000, total, coins(3000)],
    ['fish3', 'Old hand', 'Catch 5,000 fish', 5000, total, coins(15000)], ['fish4', 'Lives on the dock', 'Catch 20,000 fish', 20000, total, coins(60000)],
    ['kind1', 'Naturalist', 'Find 24 kinds of fish', 24, kinds, coins(2000)], ['kind2', 'Fish professor', 'Find every kind of fish', FISH.length, kinds, { hat: 'crown' }],
    ...SPOTS.map((p, i) => ['spot' + i, p.name + ' expert', 'Find every fish at ' + p.name, FISH.filter(f => f.spot === i).length, s => found(s, f => f.spot === i), i === 4 ? { hat: 'captain' } : coins(500 * (i + 1) * (i + 1))]),
    ['leg', 'Legend hunter', 'Land every legendary fish', FISH.filter(f => f.r === 3).length, s => found(s, f => f.r === 3), coins(20000)],
    ['star1', 'Stargazer', 'Earn 30 stars', 30, starCount, coins(2500)], ['star2', 'Trophy room', 'Earn 80 stars', 80, starCount, { hat: 'flowers' }], ['star3', 'Perfectionist', 'Earn every star', FISH.length * 3, starCount, coins(100000)],
    ['gold1', 'Gold fever', 'Catch a golden fish', 1, goldKinds, coins(1000)], ['gold2', 'Midas', 'Find 12 golden kinds', 12, goldKinds, { hat: 'fishhat' }], ['gold3', 'Gilded book', 'Find every golden kind', FISH.length, goldKinds, coins(150000)],
    ['jump', 'Quick hands', 'Grab 40 jumping fish', 40, s => s.tally.jump, coins(2500)], ['fight', 'Tug of war', 'Win 60 catch bar fights', 60, s => s.tally.fight, coins(5000)],
    ['feed', 'Dinner bell', 'Give your cats 60 fish', 60, s => s.tally.feed, coins(2000)], ['pet', 'Purr machine', 'Pet your cats 300 times', 300, s => s.tally.pet, coins(1500)],
    ['req1', 'Good neighbor', 'Finish 15 requests', 15, s => s.tally.req, coins(4000)], ['req2', 'Pillar of the pond', 'Finish 100 requests', 100, s => s.tally.req, coins(40000)],
    ['set', 'Perfect week', 'Finish all three requests on 7 days', 7, s => s.tally.sets, coins(10000)],
    ['lv1', 'Seasoned', 'Reach level 25', 25, s => level(s.xp).l, coins(2500)], ['lv2', 'Master angler', 'Reach level ' + MAX, MAX, s => level(s.xp).l, coins(50000)],
    ['pals', 'Good company', 'Get all three followers', 3, s => Object.keys(s.pals).length, coins(25000)],
    ['bond1', 'Welcome wagon', 'Reach friendship 5 with every neighbor', NEIGHBORS.length, s => friends(s, 5), coins(15000)], ['bond2', 'Best friends', 'Reach friendship ' + BEST + ' with every neighbor', NEIGHBORS.length, s => friends(s, BEST), coins(100000)]
  ].map(([id, name, what, goal, have, prize]) => ({ id, name, what, goal, have, prize }));
  const HATS = { captain: 'Captain cap', flowers: 'Flower crown', crown: 'Crown', fishhat: 'Fish hat', reed: 'Reed hat', plaid: 'Plaid cap', shell: 'Shell hat', feather: 'Feather cap', sailor: 'Sailor hat', fur: 'Fur hat' };
  // Visitors turn up by chance and then stay for good.
  const PALS = [
    { id: 'heron', name: 'heron', how: 'Comes to anglers who fish by hand', odds: 1 / 300, on: e => e.hand && !e.jump },
    { id: 'king', name: 'kingfisher', how: 'Likes a good jumping fish grab', odds: 1 / 30, on: e => e.jump },
    { id: 'otter', name: 'otter', how: 'Shows up when you relax', odds: 1 / 700, on: e => e.relax }];

  // The same day gives the same requests to everyone at the same places.
  function seeded(text) { let a = 2166136261; for (const ch of text) a = Math.imul(a ^ ch.charCodeAt(0), 16777619); return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function board(day, lv) {
    const r = seeded('requests ' + day), int = n => Math.floor(r() * n), open = SPOTS.map((p, i) => i).filter(i => lv >= SPOTS[i].need), top = open[open.length - 1];
    const easy = FISH.filter(f => open.includes(f.spot) && f.r < 2 && f.when === 'a');
    const makers = {
      spot: () => ({ spot: open[Math.max(0, open.length - 1 - int(2))], n: 10 + int(3) * 2 }), kind: () => { const f = easy[int(easy.length)]; return { id: f.id, n: f.r ? 2 : 3 }; },
      rare: () => ({ n: 1 }), jump: () => ({ n: 2 + int(2) }), feed: () => ({ n: 3 }), mix: () => ({ n: 5 + int(3), seen: [] }), star: () => ({ n: 1 }), hand: () => ({ n: 15 + int(3) * 5 }), pet: () => ({ n: 12 }) };
    const left = Object.keys(makers), list = [];
    while (list.length < 3) { const k = left.splice(int(left.length), 1)[0]; list.push(Object.assign({ k, have: 0, done: false, coins: Math.round((120 + lv * 45) / 10) * 10, xp: Math.round(step(Math.min(lv, MAX - 1)) * .08) }, makers[k]())); }
    return { day, list, set: false, top };
  }
  const ask = q => ({ spot: () => `Catch ${q.n} fish at ${SPOTS[q.spot].name}`, kind: () => `Catch ${q.n} ${BY[q.id].name}`, rare: () => 'Land a rare or legendary fish', jump: () => `Grab ${q.n} jumping fish`, feed: () => `Give your cats ${q.n} fish`,
    mix: () => `Catch ${q.n} different kinds of fish`, star: () => 'Catch a fish big enough for two stars', hand: () => `Catch ${q.n} fish by hand`, pet: () => `Pet your cats ${q.n} times` })[q.k]();
  // Makes sure today's requests are up. Says whether they are new.
  function refresh(s, day) { if (s.board && s.board.day === day) return false; s.board = board(day, level(s.xp).l); return true; }
  const counts = (q, e) => {
    const fish = e.k === 'catch';
    if (q.k === 'mix') { if (fish && !q.seen.includes(e.id)) { q.seen.push(e.id); return 1; } return 0; }
    return { spot: fish && e.spot === q.spot, kind: fish && e.id === q.id, rare: fish && BY[e.id] && BY[e.id].r > 1, jump: fish && e.jump, feed: e.k === 'feed', star: fish && stars(e.id, e.size) > 1, hand: fish && e.hand, pet: e.k === 'pet' }[q.k] ? 1 : 0;
  };
  // Hands out any badge that has just been earned, and adds it to the news.
  function award(s, news) {
    for (const b of BADGES) if (!s.won[b.id] && b.have(s) >= b.goal) {
      s.won[b.id] = 1; if (b.prize.coins) s.coins += b.prize.coins; if (b.prize.hat) s.unlock[b.prize.hat] = 1;
      news.push({ k: 'badge', id: b.id, text: 'Badge: ' + b.name + '! ' + (b.prize.hat ? 'New hat: ' + HATS[b.prize.hat] : '+' + b.prize.coins.toLocaleString() + ' coins'), coins: b.prize.coins || 0 });
    }
  }
  // Tell the goals about something that happened. Returns the news: finished requests, new badges, visitors, levels.
  // e: { k: 'catch', id, size, spot, hand, jump, fight, gold, relax } or { k: 'feed' } or { k: 'pet' } or { k: 'look' }.
  function note(s, e, day, rnd) {
    const T = s.tally, news = [], lv = level(s.xp).l;
    if (e.k === 'catch') { for (const k of ['hand', 'jump', 'fight', 'gold']) if (e[k]) T[k]++; for (const p of PALS) if (!s.pals[p.id] && p.on(e) && rnd() < p.odds) { s.pals[p.id] = 1; news.push({ k: 'pal', id: p.id, text: 'The ' + p.name + ' follows you everywhere now!' }); } }
    if (e.k === 'feed' || e.k === 'pet') T[e.k]++;
    const B = s.board;
    if (B && B.day === day && !B.set) {
      for (const q of B.list) if (!q.done) { q.have = Math.min(q.n, q.have + counts(q, e)); if (q.have >= q.n) { q.done = true; T.req++; s.coins += q.coins; s.xp += q.xp; news.push({ k: 'req', text: 'Request done! +' + q.coins.toLocaleString() + ' coins', coins: q.coins }); } }
      if (B.list.every(q => q.done)) { B.set = true; T.sets++; s.lucky = LUCKY; const c = B.list[0].coins * 2; s.coins += c; news.push({ k: 'set', text: 'All three done! +' + c.toLocaleString() + ' coins and 10 lucky minutes', coins: c }); }
    }
    award(s, news);
    const now = level(s.xp).l; if (now > lv) news.push({ k: 'level', l: now, text: 'Level ' + now + '!' });
    return news;
  }
  const badges = s => BADGES.map(b => ({ id: b.id, name: b.name, what: b.what, goal: b.goal, have: Math.min(b.goal, b.have(s)), done: !!s.won[b.id], prize: b.prize.hat ? HATS[b.prize.hat] : b.prize.coins.toLocaleString() + ' coins' }));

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
  const api = { FISH, BY, SPOTS, RARE, SHOP, PRICE, NEAR, AWAY, MAX, LUCKY, LUCKY_BAIT, HATS, PALS, phase, fits, pool, roll, bite, worth, gain, level, stars, starSize, starCount, goldKinds, goldOdds, fresh, mend, stat, room, land, rest, away, empty, buy, lure,
    board, ask, refresh, note, badges, fight, pull, NEIGHBORS, BEST, bond, REST, byHand, makeAsk, calls, want, suits, wanted, ready, prize, give };
  if (typeof module !== 'undefined') module.exports = api; else root.Pond = api;
})(this);
