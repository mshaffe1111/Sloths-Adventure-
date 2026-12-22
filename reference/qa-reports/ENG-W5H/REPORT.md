# ENG-W5H: the breathing valley (5-8) and the one-screen rooms (5-9)

**State:** built. Game code: `0a85191f12671539b89cf548184f012713c28b09`. On top of it the bot tool only: `384cf5b1a9f27c3cd200f20b0947bb8abe71f650`. Branch `t-eng-w5h`, base `8b4c8a2d0` (t-eng-w5base). Both hashes are with ENG-W5JOIN.
**Next step (whoever picks this up):** 1. THE BAR's last line, if it still says running. 2. If the lead wants it: teach the bots 5-9's long leap (274 px across, 125 up, second jump 0.20 to 0.53 s after the first); today 23 of 27 runs are rescued there, and a person can fly it. 3. The difficulty meter's timed steps (dropped for today by the lead).

## For the level builder

**Flowers and steps** (`moons`; w5Moon.ts, checked by moonFaults). `y` is the bark's top; a petal stands 30 px higher.
`moons: [{ x: 1440, floor: 900, phase: 0, pool: { x0: 1380, x1: 2400 }, steps: [{ x: 1590, y: 895, only: 'shade' }, { x: 1760, y: 895 }, { x: 1930, y: 895, only: 'light' }] }]`
- One breath: Normal shade 2.6 s, over 1.4, light 3.0, over 1.4 (8.4 s); Easy 3.2, 2.0, 3.8, 2.0 (11 s). Starts in the shade. `phase: 0.5` breathes against it.
- A step with no `only` is always there (petal soft, bark hard). `only: 'light'` is a petal, `only: 'shade'` is bark.
- Steps 96 px wide, up to 110 px edge to edge. From one to the next: up to 40 px up is comfortable, 62 is the most (logs/rise.txt).
- `size` 0.8 to 1.5: how large the flower is painted. Light and steps do not change.
- He only ever waits on bark: the first shade-only step comes off hard floor 80 px long (a bank, an islet). Refused otherwise.
- A run of timed steps ends at hard floor 80 px long, a step with both, or a room's door. It must be crossable from 15% of a breath, both ways, by a quick hopper (0.6 s a hop) and a slow one (0.78).

| run | sets off in, Normal / Easy | longest wait, Normal / Easy |
|---|---|---|
| l | 61% / 65% | 3.3 / 3.9 s |
| s | 56% / 59% | 3.7 / 4.5 s |
| l l | 52% / 58% | 4.0 / 4.6 s |
| s s | 47% / 52% | 4.4 / 5.2 s |
| l l l | 42% / 50% | 4.8 / 5.4 s |
| l l, then s s half a breath on | 31% / 41% | 5.8 / 6.5 s |
| l l, then l half a breath on | 16% / 19% | not measured |
| l s | 15% / 22% | 6.9 / 4.5 s |
| l l s, l s l, s l s, l s s l | refused | |

The waits are worked out at the slow hop only.

**The dark flower** `{ x, floor, dark: true, steps: [three] }`: the firefly comes once, within 330 px of the first step, and lights exactly three. One a level. A line can wait for it to go: `says: [{ ..., on: 'moon:light-gone' }]` (10.6 s after it comes).
**He walks on** `{ x, floor, follow: true, steps }`: one a level. Steps touch, rise at most 14 px each, the first at least 240 px from the flower, the last meets a floor. From the lip to the last step no card, tip or score pop, and a card sent there is let go, never said after. The card he came with closes 260 px before the flower, and so does any that starts in the next 0.3 s. `waited: { worn: x, strand: x }` dresses it: the patch within 300 px of the flower, the strand 160 px or more from the patch.
**The stare** needs no row: standing in an open flower's light opens the view and swells the music.

**Rooms** (`rooms`; w5Rooms.ts, checked by roomFaults):
`rooms: [{ id: 'one', x0: 600, x1: 1040, top: 520, bottom: 940, door: { x: 660, floor: 900 }, out: { x: 1000, floor: 860 } }]`
- At most 440 x 460 px. A miss (a fall 34 px under the foot, a sit, a `touch` box, a piece's own) puts him at the door: no heart, life, card or fade.
- A room holds still at its first moment until he is in it. He sees from the door what he gets.
- Doors out: right, left, and by the top are tested with every bot. By the top: `out: { x, floor, up: true }`, both sides stay shut, a thin floor over it at most 110 px over the last floor. A way out through the floor is NOT handled.
- 70 px of hard floor at the door in; nothing within 90 px of it; no flag, no walking animal inside; water and the world's foot 110 px under it. Doors out about 40 px inside the far side. After soft floor, a hard lip before a gap.
- A pickup taken in a room stays taken.

**Every try at once** `crowd: { x, floor, say }`, after the last room, one a level: about 6 s, a tap ends it, in the room that took the most tries. Never faster than 2.2 times as it was. No miss at all: he runs alone and Dot says nothing.

**Never set:** a bark step right over a door; a flower whose steps lie in two rooms; `size` on a dark or a great flower; a story line due from 260 to 170 px before the great flower (it is closed there).
**The bots time these steps almost perfectly. A clean bot run says a row is fair, never that it is easy.**

## What a piece must offer to stand in a room
`w5.roomPieces.push(piece)`, one line in W5Play's constructor. The piece has `restartRoom(box, t)`: put its own things inside `box`, and only those, at their first moment. It is called as he comes in, after every miss, and EVERY FRAME for a room near him that he is not in, so it must be cheap and silent. Platforms are already put back when it is called. `roomOn(box, secs)` is optional. A piece about to cost him something asks `h.miss('why')` first: true means the room took it and the piece does nothing more.

## What changed
- New: `src/game/` w5Moon.ts, w5MoonLook.ts, w5Rooms.ts, w5RoomsLook.ts, comesAndGoes.ts, direct/moonHarness.ts, direct/roomsHarness.ts; tests w5Moon, w5Rooms, moonRow, comesAndGoes; `tools/engine/` w5htoybar.ts, w5hshoot.mjs, w5hcost.mjs, w5hmix.ts, w5hrise.ts.
- Hooks marked ENG-W5H: lay.ts, w5Play.ts, engine.ts, w5Kit.ts, w5Lines.ts, dotTips.ts, dotGuide.ts (hushAll), dotGuideView.ts, components/dot/DotGuide.tsx (one line), stageManifest.ts, threadFixtureStage.ts, levelCheck.ts (validateStage, one line), tools/inspect/firsttimer.ts.
- For the join: `moment` stands in W5Host and in engine.ts's stepW5 here AND in ENG-W5E's branch: keep one. MOMENT_NAMERS in lay.ts is ENG-W5E's own block with my line in it.
- Tests of mine rewritten when a rule changed: three for "a room holds still" (one clock for all flowers became one each; a restart only on entry became every frame outside).

## THE BAR
| check | hash | result |
|---|---|---|
| tsc, generalitycheck | 384cf5b1a | 0 errors; PASS |
| toy bar, 5 toys, every bot, both settings, seeds 1-12 | 0a85191f1 | 540 runs, bad 0 (logs/bar-0a85191f1.txt) |
| toys 5-58 and 5-59 again, seeds 1-6 | 384cf5b1a | 108 runs, bad 0 |
| lock against the base | 68c87905e | 3264 builds, 102/102 stages unchanged (logs/bar-68c87905e.txt) |
| drawcheck, the five toys, upright and sideways | 68c87905e | PASS (logs/drawcheck-68c87905e.txt) |
| own tests: w5Moon 17, w5Rooms 21, comesAndGoes 5 | 0a85191f1 | pass |
| own test: moonRow 8 | 384cf5b1a | pass |
| DIRECT-59's stairwell (3b3ba1b28), every bot, seeds 1-3 | 384cf5b1a | 26 of 27 home, no rescue; the one left is four falls in its last room, the same with the bot skill off |
| touched tests, 380 files, one process each | 0a85191f1 | RUNNING when this was pushed: 136 done, 1 red (sfxGame, not mine: below) |

The lock and drawcheck were not run again after 68c87905e: what came after touches no shipped stage's layout and nothing the toys draw. The way out by the top was seen in stills only.
Not run here, for the join: the gen2 bot files (columnDressLay, darkBots, lureBots, moonBots, mossLay, pacerLay, rootBots, sporeBots, teachSpoken, worlds/w3Teach32).

Older, on earlier heads, not re-run: crowd cost at CPU x6, just before fa628f0f8: ratio 1.006 upright, 1.108 sideways (limit 1.2); from a miss to moving again 0.10 s; tries at most 17,405 bytes a room.

## Owed
- ART, all stand-ins through one lookup (MOON_ART, ROOM_ART): moonflower bud, half and open; the great flower; the dark flower; petal step; bark step; walk-on step; light pool; room doors. The open flower's painted rim is ragged, plainest at the great size and on a larger flower.
- A true phone: cost was measured on a slowed desktop browser only. The petal wait and the 0.6 s hop have not been played by a child.
- Badge toasts are not held by the quiet.

## Found, not mine
- `src/audio/sfxGame.test.ts` is red on the base too ("the puzzle event 'roll' has no sound of its own") and green on live main: it came with ENG-W5B's trolley; ENG-W5T has the cure (the lead, 12-22).

## Learned
- Test the thing the player sees, not the call that should cause it. The quiet's first test saw that a "clear" was sent; Dot's queue ignored it for a story card. (To the lead as fixed, then found by me and corrected the same hour.)
- Seed 1 is not a bar: 5-59 was clean on seed 1 and had 4 bad runs in seeds 1-12.
- A bot's route that says "failed" looks like a hard level. Check the trace before the layout.

## Hours
Start 9:26 AM ET. This page written 11:29 AM ET, the touched tests still running.
