# Plan: Neighbors

- **Date:** 2027-01-01
- **Stack:** plain HTML and JavaScript, no build step; rules in `public/engine.js`, page in `public/index.html`; tests are Node scripts plus one Chrome test through `playwright-core`
- **Branch:** feat/neighbors
- **Release impact:** routine, the save gains new fields that `mend()` fills in, and nothing is renamed or removed
- **Status:** done

## Idea

The fish book is the only long goal, and a keen player finishes it in days. Neighbors give the game a goal that renews. One animal lives at each of the six places. Each has two asks at a time for fish from its own place. The player hands the fish over, the ask rests for three hours, then a new one comes. Each hand-over raises friendship with that neighbor, and each friendship level pays a reward. This is step one of a longer plan; foraged bait and secret fish come next and will plug into the same asks.

## Scope

### In scope

**Who lives where.** Six neighbors, each at home at one place from the moment the place opens:

| Place | Neighbor | Art |
|---|---|---|
| Lily Pond | heron | exists |
| Cedar Lake | beaver | new |
| Misty Cove | otter | exists, needs a sitting pose |
| Willow Creek | kingfisher | exists |
| Gull Harbor | gull | new |
| Aurora Lake | arctic fox | new |

**Asks.** Each neighbor holds two asks. An ask is always for fish from that neighbor's place. Four kinds, opened by friendship level:

| Kind | Example | From level | Filled from |
|---|---|---|---|
| kind | "A yellow perch" or "3 bluegill" | 1 | creel or a fresh catch |
| big | "A largemouth bass of 20.25 in or more" (its two-star size) | 3 | creel or a fresh catch |
| rare | "Any rare or legendary fish from here" | 6 | a fresh catch only |
| golden | "Any golden fish from here" | 9 | a fresh catch only |

Kind and big asks only name common and uncommon fish, because those are the only fish the creel ever holds. One of a neighbor's two asks is always a plain kind ask, so there is always one that relaxing can fill. Some of those fish bite only at certain hours, so the wait may be until night.

**Handing over.**

- From the creel: the neighbor's card has a Give button per ask. It takes one fitting fish out of the creel, the least valuable one that fits. A "3 bluegill" ask takes them one at a time and shows 1 of 3.
- From a fresh catch: when a fish caught by hand fits an ask of the neighbor at this place, the catch card stays up and says so. Tapping the neighbor gives it, and the coins the catch paid are taken back, the same as sharing with a cat. The catch still counts in the book and keeps its XP. A fish grabbed out of the air cannot be given; it has no catch card to give from.
- Keeping wanted fish safe: "Sell them all" becomes "Sell the rest" when a neighbor wants something in the creel, and keeps those fish. Feeding a cat from the pail takes an unwanted fish first.

**Rest.** A filled ask rests for 3 hours of real time, then a new one takes its place. The card shows how long is left and updates while it is open. A rest can never be longer than 3 hours from now, so a clock that was wrong and is then fixed cannot leave an ask resting for days.

**Friendship.** Each ask pays friendship points (kind 2, a count ask 3, big 4, rare 6, golden 10), plus coins worth about three times the fish and a little XP, so giving beats selling. Levels run 1 to 15. Level n+1 takes 4 + 2n points more than level n, 266 points in all per neighbor.

**Rewards**, paid once per level:

- Every level: coins, more at later places.
- Level 5: a collar color for the cats, one per neighbor.
- Level 10: a hat, one per neighbor.
- Level 15: a large coin prize, and the card says they are best friends.

Two new badges, each with a coin prize: every neighbor at level 5, and every neighbor at level 15. Neither is called "Good neighbor"; a requests badge already has that name. Badges and level-ups earned by giving are announced the same way as the ones earned by catching.

**Finding your way.**

- The neighbor sits at a fixed seat on the left bank at its place and shows a small mark when something in the creel fits one of its asks. The seat is clear of the pail, the cats and the angler. It can be tapped while relaxing, which is when the creel fills.
- The Goals card gets a Neighbors section: each neighbor, its place, its level, and whether it is waiting on something you have.
- Map pins show the same mark.
- A one-time hint for players who already have a game, shown after any other news on load: "Neighbors have moved in. Tap the heron at Lily Pond." A brand-new player still sees only the casting hint first.

**The three shy visitors stay as they are.** The heron, kingfisher and otter still "move in" by luck, and once they have, they still follow you to every place. At its own home place a visitor is drawn once, at home. Away from home, the following heron stands on the right side of the bank and the following kingfisher keeps its perch, so neither sits on a neighbor's seat or looks like one. The Goals card wording for visitors changes so a heron you can see at Lily Pond is not also listed as "Someone shy". The wardrobe line "Badges unlock the rest" changes to cover hats that friends give.

### Out of scope

- Foraging, baits and secret fish (step two).
- Weekly derby and dock decorations (step three).
- Paying coins to skip a rest or swap an ask.
- Names, speech or personalities for the neighbors beyond one line on the card.
- Asks for fish from a different place, or for a time of day. Creel fish do not record when they were caught.
- A "what's new" card. The one-time hint is the only notice.

### Acceptance criteria

- [x] At every open place its neighbor is on screen. Tapping it opens a card with its friendship level, two asks and the next reward. A place that is still locked has no neighbor to visit.
- [x] With a fitting fish in the creel, Give removes exactly one fish, and the ask, the friendship points and the coins all update. The filled ask then shows its rest time, and after 3 hours, with the game open or closed, a new ask is there.
- [x] With no fitting fish, Give is disabled and the card says what to do. A rare or golden ask says to catch it by hand. A fitting hand catch can be given by tapping the neighbor from the catch card, and the player does not also keep that catch's coins.
- [x] Reaching a friendship level pays its reward exactly once. The level 5 collar and the level 10 hat can then be chosen, and cannot before. At level 15 the card says best friends and asks still come.
- [x] A save from the current version loads with every fish, coin and cat intact and every neighbor at level 1 with two asks. A backup code carries friendship to another phone.
- [x] Setting the phone's clock back does not hand out new asks, lose asks, or break the card. `npm run check` passes, including relax and travel.

## Surface area

**Components and state**

- `public/engine.js`: new `NEIGHBORS` table, ask maker, level curve, reward table, and the functions the page calls. All of it is pure and runs in Node. New asks use the existing `seeded()`, so a neighbor's nth ask at a given friendship level can be worked out ahead of time in a test. New news kinds for `tell()`: an ask filled, a friendship level.
- `public/engine.js` `BADGES`: two new rows. `HATS`: six new names.
- `public/index.html`: three new animals and a sitting otter, drawn the way `heron` (line 857), `otter` (line 863) and `ART.king` are. A home seat per place in `pals()` (line 876). A hit test in `press()` (line 503), placed in the first block beside the cat and pail tests (lines 505 to 514), so it runs before the relax guard at line 516 and before the cast. A new neighbor card beside `goals()` (line 988). A Neighbors section in `goals()`. A mark on map pins in `map()`. One more line on the catch card (line 836) and a rule that a fitting catch is a "big" card so it waits for a tap.
- `public/index.html` wardrobe: six hats added to `OPT.hat` (line 587) and `PRIZE` (line 597); six colors added to `COLLAR` (line 595). Collars have no gate today: `mayWear` (line 597) only checks hats, the color dots (line 958) and `cattery` (line 978) set any index, a new cat gets a random collar from the whole list (line 975), and loading accepts any index in range (line 734). All four need the gate. Each new hat needs drawing in the angler code near line 657.
- `window.__pond` (line 1088): add where the neighbor sits, so the page test can tap it.
- `creel()` (line 941) and the pail tap (line 512): keep fish a neighbor wants.
- The neighbor card redraws once a minute while open, since `card()` (line 937) writes its HTML once.

**Browser storage**

- Key stays `little-pond-1`. `fresh()` gains `hood: {}`, holding per neighbor `{ pts, n, asks: [ask, ask] }`, where `n` counts asks made so far and a resting ask carries the time it comes back. Hat and collar prizes go in the existing `unlock`. The hint flag is one more boolean.
- A save from today has no `hood`. `mend()` adds it, and the first look fills each open neighbor's asks.
- A save from the new version pasted into an older copy of the game still loads: the old `mend()` ignores fields it does not know.

**Config and deploy**

- None. Pushing to `main` publishes, as now.

**Dependencies**

- None.

## Tasks

### Rules

- [x] Add `NEIGHBORS`, the level curve and `hood` to `fresh()` and `mend()` in `public/engine.js`, with tests in `test/engine.test.js`: six neighbors, one per place; 266 points reaches level 15 and no further; an old save gains `hood` and loses nothing
- [x] Add the ask maker and the rest timer in `public/engine.js`, with tests: asks only name fish from the neighbor's place; kind and big asks only name common and uncommon fish; kinds respect the level gates; one of the two asks is always a plain kind ask; a filled ask returns after 3 hours and not before; a clock set back gives nothing and breaks nothing; a rest is never more than 3 hours away; locked places get no asks
- [x] Add giving in `public/engine.js`, from the creel and from a fresh catch, with tests: the right fish leaves the creel and only one; a count ask takes three gives; a rare ask refuses a creel fish; points, coins and XP are paid; each level's reward is paid once; the two badges have prizes and are won at the right moment; a level-up caused by a give is in the news; selling keeps wanted fish

### Art

- [x] Draw the beaver, gull and arctic fox and a sitting otter in `public/index.html`, and move the following heron to the right bank. Add a page test step that visits every place with every visitor moved in and sees no error, since `test/files.test.js` only reads the fish table. Send a rendered sheet to look at
- [x] Add six hats and six collar colors in `public/index.html`, locked until earned in all four places collars are set, with a page test step that a locked one cannot be chosen, a new cat never gets one, and an unlocked one can be chosen. Send a rendered sheet to look at

### Page

- [x] Seat each neighbor at its place, open its card on a tap, and wire Give and the rest timer in `public/index.html`. Add a step to `test/page.test.js`: tap the neighbor, give a creel fish, see the creel shrink, the points rise and the rest time show; with nothing fitting, Give is disabled; the same tap works while relaxing; a tap on the pail still feeds a cat
- [x] Add the mark on the neighbor and on map pins, the Neighbors section in Goals, and the one-time hint, with page test steps for each
- [x] Add giving a fresh catch from the catch card in `public/index.html`, with a page test step that makes the next bite fit an ask, lands it, taps the neighbor, and checks the coins were taken back
- [x] Update `README.md`: what neighbors are, in two sentences

### Verify

- [x] Run the `app-verify` protocol against each acceptance criterion, then look at every place on a phone-sized screen: the neighbor, its mark, the card and the new hats

## Notes

**Decided by Phil:** asks take the fish away. They do not just count the next catch.

**Assumed, and worth a yes or no before building:**

1. The three new animals are a beaver, a gull and an arctic fox, and the table above is who lives where.
2. Neighbors are there as soon as a place opens and do not depend on luck. The three lucky visitors keep working exactly as today. I did not tie the two together, because a player who has not been lucky would have no heron to befriend.
3. Two asks per neighbor and a 3 hour rest. With six neighbors that is twelve asks on the go. At four to six asks a day per neighbor, level 15 takes about two to three weeks each. Every number here is one constant in `engine.js` and easy to change after she has played a few days.
4. Six hats is the largest piece of art in the plan. Three hats and three other prizes would be faster.

**Why "time of day" asks were dropped:** the creel stores only a fish's kind and size. An ask for "any night fish" could not be checked against it without changing the save. An ask for a fish that only bites at night does the same job.

**Why asks are seeded:** the tests can work out in Node what a neighbor will ask for, then put that fish in the creel and give it.

**Review:** a fresh reviewer checked this plan against the code on 2027-01-01. Twelve findings, all confirmed and folded in above. The main ones: the neighbor tap has to sit before the relax guard; kind and big asks must be limited to fish the creel can hold; collars had no lock to reuse; badges need a prize or the goals code throws; and selling or feeding could quietly use up a fish a neighbor wanted.

**Risks**

- Art is not covered by the check. The tests prove every neighbor and hat has art and draws without an error, not that it looks right. Each art task ends with a sheet for Phil to look at.
- The neighbor's seat overlaps the top of the cast area. The hit test has to run before the cast and must not swallow taps meant for the water beside it.
- Rare and golden asks depend on luck. That is the reason for the rule that one ask per neighbor can always be filled from the creel.

**Built on 2027-01-01.** How each acceptance criterion was checked:

1. Every neighbor answers a tap: the page test visits all six places and taps each one. A locked place cannot be travelled to, and the rules test shows a new player has only the heron.
2. Giving from the creel: page test (one fish leaves, coins and points move, the ask rests, a rested ask is back on load) and rules test (three hours and not a minute less).
3. Nothing to give: page test (Give is disabled). Fresh catch: page test (the card waits, a tap on the heron gives it, coins are not kept twice). Removing the coin take-back made that test fail.
4. Rewards once: rules test walks a neighbor from level 1 to 15. Locks: page test for hats and collars. Best friends: page test at Aurora Lake.
5. Old saves and backups: page test loads a save from the first version and moves a finished game between two phones, friendship included.
6. Clock set back: rules test. Relax and travel: still in the page test. Moving the neighbor tap below the relax guard made the test fail.

Not covered by a test: how it looks. Every place, the card, the marks, the hats and the catch card were looked at in Chrome at phone size, not on a real phone. The card's clock redrawing every 20 seconds was not tested.

**Changed from the plan while building:** the one-time hint is a page flag beside the existing tips, not a field in `fresh()`. The mark also shows over a neighbor while a fresh catch it asked for is on screen. Followers are now called followers in Goals and in the news line.

**Tooling:** this project has `test` and `check` only. It has no typecheck, lint, format or build scripts, by design: there is no build step and the code is written in long dense lines that a formatter would rewrite wholesale. `/app-setup` is left out of this plan for that reason.
