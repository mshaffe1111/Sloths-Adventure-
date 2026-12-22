# ENG-W5T: World 5's small engine asks, 12-22

**STATE:** every ask built, tested and pushed on `t-eng-w5t` (code head 40f45f49e), with World 5's join J3 merged in. **NEXT STEP:** ENG-W5JOIN takes it in J5.

## For the level builder
- **A parked trolley** rolls out the first time he sees it, on its own level, so its lesson is always said. Write nothing.
- **What a fall costs:** write nothing in World 5: a heart and back on the ledge he left (Easy: nothing lost), water too. `fall: 'life' | 'rest' | 'heart'` on the layout,
  or on a beat for its stretch. 'rest' is back at his last golden post, flag or the start. He is put back on ground, never on a laid piece or a crumbling
  shelf: a run of pieces over about 15 s needs real ground in the middle. In code: `fallPrice.ts`.
- **An orchid that opens where he can see it:** `shyOrchids: [{ x, floor, opens: 60 }]` (40 to 220). At a run, upright: 60 shows it, 100 hardly.
- **The Butler speaks:** `says: [{ x, text, story: 'Butler' }]` with a butler within an upright screen of it. Tray butler: `trayButlers: [{ x, floor }]`.
- **A hint after a while:** `says: [{ x, beforeX, text, story: 'Dot', after: 8, unless: 'rude:flower' }]`.
- **A line that goes once he is past a place:** `says: [{ x, text, passX }]`: down once he stands on the ground (a table too) east of `passX`. Past `x`, never short of `beforeX`.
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

**Hours:** 10:30 AM to 12:37 PM ET, 12-22. No Hugging Face spend.
