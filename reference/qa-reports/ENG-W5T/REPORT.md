# ENG-W5T: World 5's small engine asks, 12-22

**12-23, latest: World 6: narrow piers `REPORT-w6-piers.md`; a read story card leaves the screen, and an aside tied to a place, `REPORT-card-life.md`; 6-7's goal and whose voice helps, `REPORT-w6-7-voice.md`.**

**12-23: Dot and her card are never over him: `REPORT-card.md`. The moonflower and the net: `REPORT-moon-net.md`. 2-8 on the page and the rooms nobody has played: `REPORT-2-8.md`.** Below is 12-22.

**STATE:** STOPPED at 3:51 PM ET on the lead's word (usage). All code is pushed on `t-eng-w5t`, on top of J6 edf699622: e3fd4808b, a781f331b and 6b391a862, for J6.1.
**NEXT STEP:** ENG-W5JOIN takes the three; then the open points under "5-9's cards".

## For the level builder
- **A parked trolley** rolls out the first time he sees it, on its own level, so its lesson is always said. Write nothing.
- **What a fall costs:** write nothing in World 5: a heart and back on the ledge he left (Easy: nothing lost), water too. `fall: 'life' | 'rest' | 'heart'` on the layout,
  or on a beat for its stretch. 'rest' is back at his last golden post, flag or the start. He is put back on ground, never on a laid piece or a crumbling
  shelf: a run of pieces over about 15 s needs real ground in the middle. In code: `fallPrice.ts`.
- **An orchid that opens where he can see it:** `shyOrchids: [{ x, floor, opens: 60 }]` (40 to 220). At a run, upright: 60 shows it, 100 hardly.
- **The Butler speaks:** `says: [{ x, text, story: 'Butler' }]` with a butler within an upright screen of it. Tray butler: `trayButlers: [{ x, floor }]`.
- **A hint after a while:** `says: [{ x, beforeX, text, story: 'Dot', after: 8, unless: 'rude:flower' }]`.
- **A line that goes once he is past a place:** `says: [{ x, text, passX }]`: down once he stands on the ground (a table too) east of `passX`. Past `x`, never short of `beforeX`.
- **Soft ground** may stand against a bank, a log or a drop: he is set down on a floor, or stands up where he sat. Write nothing.
- **First-time lines** come on his own road: his level, or one drop below, the way he faces. A road may fold back over itself. Write nothing.
- **A figure in the scene:** `figures: [{ name: 'seamstress' | 'butler', x, floor, facing: 1, size: 124 }]`. The Seamstress never under 124.
- **A cup that rocks:** `props: [{ kind: 'cup', x, floor, rocks: true }]`.

## What changed
| ask | commit | where |
|---|---|---|
| the trolley sets out | 8e8812e18, 938d2b557 + 2a2f2b8d3 | w5Kit.ts `TROLLEY.meet`, `.level`, `stepTrolley`; w5Play.ts |
| an orchid's own distance | e9d618b04 | w5Kit.ts `stepShy`, `SHY.pop` |
| what a fall costs | 71d5dc0db, cdbc8da8f, 7bbabe649 | fallPrice.ts; engine.ts `pricedFall`, `ledgeBack`, `restBack`; lay.ts `fall` |
| the trolley's sound | fce58fe58 | sfxGame.ts `roll: 'shift'`; engine.ts's own line gone |
| the Butler speaks | 9b2399787 | speaker.ts; dotGuidePerch.ts `placeSpeaker`; DotGuide.tsx; w5Kit.ts `butlerFaces` |
| the timed line | b0c100d16 | waitLine.ts; engine.ts beside the other lines |
| figures | 64c1d552a, bf8401e24 | figures.ts, figuresLook.ts |
| the rocking cup | 51eb7fbf9 | w5Kit.ts `cupRock`; w5Play.ts `stepCups` |
| the Seamstress knits | 5b428a3a2 | w5Creatures.ts `drawSeamstress` |
| nothing tall before the trolley | eb72d2278 | w5Play.ts `TROLLEY_GRASS` (it was a hedge of two 80 px ferns) |
| the fall toy says its own double jump | cedb3a7b9 | direct/fallHarness.ts |
| a line goes past a place | 40f45f49e | lay.ts `Say.passX`; sayPass.test.ts |
| the pop off soft ground | e60ca70f0, bf47a6e1a | w5Play.ts `clearAt`, `clearOf`, `spared`; w5Kit.ts `SOFT.fling`, `.spare`; softPop.test.ts |
| tips on his own road | 7b3b4b43e | w5Sight.ts |
| the fall toy's last shelf | f9efd3224 | direct/fallHarness.ts |

Toys: 5-97 what a fall costs, 5-98 the Butler and the figures. Stills: `node tools/engine/w5bshoot.mjs <dir> own|meet|voice|figure|cup|seam|acts`; it now uses a server
already on the port, and `ORIENT=` takes one shape, so the shapes can be shot at once.

## The proof
Counts are copied from the logs in `logs/`.
- **Every live stage:** the lock of 40f45f49e (and of cedb3a7b9) against J3 (d5867ccb2): 102 of 102 stages unchanged, 3264 builds. My first merge (64c1d552a against 0980f5c13): 101 unchanged;
  5-1 moved in 32 builds, only in the new part `fallPrice`. (`lock.txt`)
- **Wide sweep, on the merge 0fac7ed22:** 153 test files, 152 green, 1 red: w5Pads.test 10. **OPEN FAULT, not mine:** it is red on J3 alone too, and J3's report names it (a test
  room with no doors meets the real rooms). (`sweep-0fac7ed22.txt`) The three code commits after it were not swept whole;
- **the 17 files they and my asks touch, on cedb3a7b9:** 17 green, 0 red; after `passX`, its own test and 12 files on lines and laid levels, 0 red
  (`touched-cedb3a7b9.txt`). tsc 0, generalitycheck PASS.
- **drawcheck on cedb3a7b9:** toys 5-97, 5-98, 5-83, 5-85, both ways: PASS (`drawcheck-cedb3a7b9.txt`).
- **Bots:** the trolley toy 5-83 54 runs and the orchid toy 5-86 108 runs, bad 0; the fall toy, every bot, seeds 1 to 3, all at the shrine, with and without the old 5-2.
- **Stills opened by me, both ways:** `pics-trolley`, `pics-orchid`, `pics-butler`, `pics-figure` (320 wide too), `pics-cup`, `pics-seamstress`, `pics-dress` (5-1's four trolleys
  before and after, and parked).

## The pop off soft ground (it held release A)
5-4's soft floors are pits; the pop set him 34 px past the end, inside the bank, and he fell out of the world (ENG-W5C's find). **Why it got through:** the check "never inside
something" was written for the trolley and knew only trolleys, and no test sat him on a real level's soft ground. Now one check covers every seat, and softPop.test.ts sits him on every
soft floor and bed of every hand-made World 5 level as it joins.
- Sits on 5-1 to 5-4 (line A), both settings: before, 127 bad of 592; after, 0 of 592. Chairs, dining seats and trolley seats there: 2520 sits, 0 bad.
- 5-5 to 5-9, after: 0 bad, but for 8 of 5-8's 524 petal sits, where a still thumb drops as the petal folds (the same before; told ENG-W5H). 5-5's bed had it too: 6 of 12 before.
- Counts and scripts: `pop/`. Stills of three pops: `pics-pop`. Six bots on each of 5-1 to 5-4: 24 of 24 to the shrine; two rescues, the same without the cure (ENG-WATCH3: the bot).
- **A slip of mine:** the first cure also kept petals from taking him again; fixed in bf47a6e1a before 5-8 joined.

## Tips on his own road
5-7's leaves were spoken of at 0.4 s, nine storeys early. After: every tip on its own storey, in four plays. On 5-1 to 5-4 and 16 toys, one seed: no lesson lost. 66 test files: 65 green,
the one red a slip of mine, fixed and re-run (`logs/world5-tips.txt`). `lines.mts` prints where each line is said. Not run on this head: the lock (no layout code), drawcheck, the wide sweep.

## 5-9's cards go with their room (J6.1)
Dot's cards came a room late. **Two causes:** a card knew no room, so one still up or waiting went on into the next; and the engine read his feet 48 px low against a line's height band,
so the leap's words were said a floor up, in the empty room, and its joke at a hop in room 10. Now each line knows its room, goes at its door, and never starts in another room, nor when
he would outrun it; on a level of rooms his feet are his feet. Levels with no rooms are untouched. Test: roomLines.test.ts.
- **The list the lead asked for** (room, card, frame up, frame down), on the real page with DIRECT-59's tape and played save, both ways up: `rooms/cards-after-played-save.md`. No card goes
  up in a room it is not for; each is gone 6 to 10 frames after its door (the page's fade). Before: DIRECT-59's own trace, and `rooms/cards-adult-before-and-first-build.md`.
- a781f331b: 5-6's flower line could not be taken down once it had a row of its own (waitLine.test red on J6).

**OPEN**
- **The joke "That's it? It's just a chair?" is not said on that save at a run:** the chair's own lesson ("The wooden back is safe") takes the empty room's one turn. A player who knows the
  chair lesson hears it (adult tape, my own played save, first build). Cure is DIRECT-59's: take the chair lesson as known in that room, or give the room more time.
- "That's the hardest one." stands 45 px before the door: never said at a run. "No post, no door." shows about a second and is cut by room 11's door. Both want to stand earlier (DIRECT-59).
- The 48 px reading is still there for every level with no rooms. By my count their bands are deep enough either way; the cure everywhere is one line in engine.ts, not made.
- Red on J6 alone, not looked into: moonRow 6, botsRoomSkills 6, w5Order 11 and 12.
- NOT RUN: the lock, drawcheck, and the wide sweep on this head (94 files on an earlier build of the first commit; the closest again since). Easy, and a new save on the last build: not played.

## A test whose words I changed
`rowsRow.test.ts` "a fall into the pond is a life" held the old price. It now says the lead's new one, and that `fall: 'life'` still costs a life. The lead read it.

## Found, not mine
- The live drawing of the Seamstress "knitting" played her hurt clip. Fixed on the lead's word.
- On a very tall level, a fall with nothing under it lasts until the world's bottom: on 5-7 or 5-9 that can be seconds of falling.

- The bots know only the moves said by earlier levels of the same world. The old 5-2 was World 5's one double-jump line; the lead ruled: one such line in 5-1 or 5-2. Their reader
  knows "Flick up again in the air to jump twice"; it reads "Flick up again midair" as a plain jump.

## Not done
- The dressing rule at butlers, chairs, cups, teapots, cookies, doors and the carving: the engine puts no plant of its own there (a test holds it); I took no stills of them.
- 5-7's trolley: it has the same grass by the same code; I did not open 5-7 itself.
- Once, upright at 5-1 x 30075, Dot's card lay over him just after my tool moved him with a card open. A card opening there is placed clear of him. A real run: not tried.
- The pouring butler's card on his bough: tested in the engine, no still taken (asked DIRECT-56 to look).
- A drop inside one of ENG-W5H's one-screen rooms: not tested by me.
- I chose the trolley's sound by its meaning; nobody has listened to it.

## Learned
- Look at two stills of anything that should move, and compare them: the frozen Seamstress passed every test.
- Run the new test once more after the last edit, before the push: one commit went out with its own test red for a minute.
- A toy must say every move it asks for: mine leaned on another level's line and went red when that level was rebuilt.

- Doubt a clean count: my first toy comparison said "same" on 32 toys because it had never laid them. Plant a fault and see it caught.
- Before and after on the real levels finds what the rule's own test cannot: the first tips rule lost 5-3's stump lesson and made the cookie line late.

**Hours:** 10:30 AM to 12:38 PM 12:56 to 2:40 PM and 3:07 PM to 3:51 PM ET, 12-22. No Hugging Face spend.
