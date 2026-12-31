# ENG-W5H: the breathing valley (5-8) and the one-screen rooms (5-9)

**State:** built, code head `0d04ee2524e60765a12611fd5071048b0265729b` (on ENG-W5T's bf47a6e1a and 05a89b775, merged here); before it 05a89b775 and 676cbf9f6 on `t-eng-w5h` (base `8b4c8a2d0`, t-eng-w5base). ENG-W5JOIN has it for J5; J3 holds 384cf5b1a.
**Next step (whoever picks this up):** 1. After J5, the one-room and whole-level bars of 5-9 again: at 8f69a9746 most bots turn back for good at room 5's table (Found, not mine). 2. After J5, look at a step's post over a stack of rooms (5-9's stairwell): it must end on the first floor under it. 3. 5-97 kid Normal seed 9: the bot, ENG-BOTS2's to commit (Found, not mine). 4. The difficulty meter's timed steps (dropped for 12-22 by the lead).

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
**The full leap** (for a level, not a row: any gap no jump, second jump or stairs lead over). A running jump, a second jump at the top of it, the leaf held. The widest gap by how far the far side is up: 580 px level, 460 at 60 up, 360 at 100, 320 at 125, 640 at 100 to 146 down. The hardest in use (274 across, 125 up) gives about 0.3 s for the second jump. The bots fly it on hand-laid levels from World 5 on; a tool that calls findRoute needs `{ leaps: true }`. On that hardest one the child, middle and expert are over at the first go in 6 to 8 of 12 runs, at their testers' own timing; the kid's and the adult's error is a guess.

**The bots time these steps almost perfectly. A clean bot run says a row is fair, never that it is easy.**

## What a piece must offer to stand in a room
`w5.roomPieces.push(piece)`, one line in W5Play's constructor. The piece has `restartRoom(box, t)`: put its own things inside `box`, and only those, at their first moment. It is called as he comes in, after every miss, and EVERY FRAME for a room near him that he is not in, so it must be cheap and silent. Platforms are already put back when it is called. `roomOn(box, secs)` is optional. A piece about to cost him something asks `h.miss('why')` first: true means the room took it and the piece does nothing more.

## What changed
- New: `src/game/` w5Moon.ts, w5MoonLook.ts, w5Rooms.ts, w5RoomsLook.ts, comesAndGoes.ts, direct/moonHarness.ts, direct/roomsHarness.ts; tests w5Moon, w5Rooms, moonRow, comesAndGoes; `tools/engine/` w5htoybar.ts, w5hshoot.mjs, w5hcost.mjs, w5hmix.ts, w5hrise.ts, w5hleap.ts; `tools/inspect/leap.ts`; direct/leapHarness.ts and leap.test.ts.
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
| the full leap: 5 shapes, every bot, both settings, seeds 1-12 | 240988ed9 | 540 runs, none rescued; the skill off: rescued (logs/leaps.txt) |
| DIRECT-59's level at 8ffc061e9, seeds 1-3 | 240988ed9 | 27 of 27, no rescue |
| shipped stages: 8 of 102 (1-2, 2-5, 3-4, 4-2, 4-7, 5-5, 6-3, 8-2), every bot, seed 1 | just before 240988ed9 was committed, against the base | 72 runs, byte for byte the same |
| drawcheck again after the posts: 5-55, 5-56, 5-58 | 85fb4c2d7 | PASS (logs/drawcheck-posts.txt) |
| own tests after the posts: w5Moon, w5Rooms | 85fb4c2d7 | 38 of 38 |
| touched tests, 380 files, one process each | 0a85191f1 | all 380 done: 3388 pass, 3 fail (sfxGame, zones 7, padRide 27: all red on the base, below) |
| the leap against ENG-W5E's webs, on the join 262b76e18: w5ebar 5-70 to 5-74, seed 1 (5-73: 1-2) | 222501501 | 54 runs, output the same byte for byte as the join without the leap; 1 bad in both (5-73 child Normal seed 1) (logs/leap-and-web.txt) |
| the join's own bar, seed 1 | 222501501 on 262b76e18 | 9 runs, bad 0 (was 9 bad with 240988ed9) |
| the leap toys again, seeds 1-12; leap.test, moonRow, w5Moon, w5Rooms; generalitycheck | 222501501 | 540 runs, none rescued; 8 of 8, 8 of 8, 38 of 38; PASS |
| 5-9 as at 8ffc061e9, seeds 1-3 | 222501501 merged on it | 27 of 27, line for line as before |
| 5-5 at deed61a4e, every bot, seeds 1-2 | 222501501 merged on it | 18 runs, 1 bad (kid Normal 1: a rescue), the same with 85fb4c2d7. Child and adult with the leap off: 2 of 8 bad; on: 0 of 8 |
| EVERY World 5 toy bar, seed 1, every bot, both settings | f83e307ea on 173290e33 | 19 parts, bad 0 in every one; 5-52's ribbons were 9 bad of 9 (logs/leap-all-bars.txt) |
| 5-5 (a6534219a's level file), seeds 1-2; 5-9 (8ffc061e9's), seeds 1-3 | f83e307ea on 173290e33 | 18 of 18 and 27 of 27, no rescue |
| leap.test, rudeRow, moonRow, w5Rooms; the leap toys seeds 1-3; tsc, generalitycheck | f83e307ea on 173290e33 | all pass; 135 runs, none rescued; PASS |
| every World 5 toy bar, seeds 1-2; the ribbons, seeds 1-12 | 676cbf9f6 on f80e45f5d | bad 0 in every one (logs/leap-all-bars-2.txt) |
| the posts in their place's light: stills of the real 5-8, both ways up (pics-posts/) | 05a89b775 on t-direct-58 32f0215b3 | looked at: the posts sit with the moonlit trunks, their tops the lighter; the walk-on steps too, more softly |
| w5Moon, w5Rooms, lightRow; tsc, generalitycheck; 5-55 and 5-57 seed 1 | 05a89b775 | 98 of 98; PASS; 18 runs bad 0 |
| drawcheck, the real 5-8 | 05a89b775 on t-direct-58 32f0215b3 | PASS (logs/drawcheck-5-8-posts-in-light.txt) |
| ENG-W5T's petal sweep on 5-8 (t-direct-58 f7c547520 with it on): he sits, wiggles free, thumb still | 0d04ee252 | 524 sits, none dropped (8 before) |
| 5-8, every bot, seeds 1-2, the same tree | 0d04ee252 | 18 runs home, 1 rescue (kid Easy 1, the same without it: DIRECT-58's x 13220) |
| w5Moon, w5Rooms, lightRow, softPop, moonRow; w5h toys seeds 1-2 | 0d04ee252 | all pass; 90 runs bad 0 |
| every other World 5 toy bar, seeds 3-12 | 676cbf9f6 | bad 0 in every one (logs/leap-bars-seeds-3-12.txt) |
| 5-97, seeds 1-12 | 676cbf9f6 | 108 runs, 1 bad: kid Normal seed 9, the same with the leap off |
| fallPrice, rudeRow; leap.test; 5-5 seed 1; 5-9 (8ffc061e9's) seeds 1-2 | 676cbf9f6 | 62 of 62; 8 of 8; 9 of 9; 18 of 18 |

The touched tests were not run again after 0a85191f1: what came after in the shared tools works only on hand-laid World 5 levels. The lock and drawcheck were not run again after 68c87905e: what came after touches no shipped stage's layout (the lock) and only the steps' posts (drawcheck, run again on the three toys that show them). The way out by the top was seen in stills only.
Not run here, for the join: the gen2 bot files (columnDressLay, darkBots, lureBots, moonBots, mossLay, pacerLay, rootBots, sporeBots, teachSpoken, worlds/w3Teach32).

Older, on earlier heads, not re-run: crowd cost at CPU x6, just before fa628f0f8: ratio 1.006 upright, 1.108 sideways (limit 1.2); from a miss to moving again 0.10 s; tries at most 17,405 bytes a room.

## Owed
- ART, all stand-ins through one lookup (MOON_ART, ROOM_ART): moonflower bud, half and open; the great flower; the dark flower; petal step; bark step; walk-on step; light pool; room doors. The open flower's painted rim is ragged, plainest at the great size and on a larger flower.
- A true phone: cost was measured on a slowed desktop browser only. The petal wait and the 0.6 s hop have not been played by a child.
- Badge toasts are not held by the quiet.

## Found, not mine
- `src/audio/sfxGame.test.ts` is red on the base too ("the puzzle event 'roll' has no sound of its own") and green on live main: it came with ENG-W5B's trolley; ENG-W5T has the cure (the lead, 12-22).

- `src/game/zones.test.ts` test 7 ("4-7: its layout declares no zone") is red on the base and green on live main: it came with the World 5 base. Told to the lead and ENG-W5JOIN 12:03 PM ET.
- `tools/inspect/padRide.test.ts` test 27 (the breath toy, FIX-284) is red on the base too.
- 5-9 at 8f69a9746 (DIRECT-59): seeds 1-3, 22 of 27 runs never get out of room 5, 3 more get home only after a rescue, 2 are clean. Room 5 is stuck the same at 0dc5f7365, before my leap went in (adult, seed 2). The cloth skill (rudeBot.ts) goes by the shrine's side, not the room's way, so he turns back at the table: DIRECT-59 knew it and ran with a stand-in. ENG-BOTS2's 1-way-on.patch, laid on it by hand, did not cure it.
- 5-9 room 5: "there is no over", but a plain hop to the left goes over the table, through the 44 px between it and the cupboard (he is 48 tall). `thin: 220` or more closes it (tried 200, 204, 210: open; 220, 240: shut).
- 5-97, kid Normal seed 9: one rescue, with the leap on or off. THE BOT, not the toy or the engine: ENG-BOTS2's learnWidth (firsttimer.ts) takes one weak tap at a 60 px gap as "60 px needs a double", and the double then flies over the next 120 px shelf. Learning only from gaps of half a single's reach or more cures it (5-97 seeds 1-12 bad 0, botsWideGaps 5 of 5); sent to ENG-BOTS2, not committed here.

## Learned
- A skill the bots learn for one level is tried with the other lanes' pieces before it is pushed: my leap flew over ENG-W5E's shut leaf webs, and only the join saw it. Then I cured only the webs and it failed on the ribbons an hour later: cure the whole kind (what may he NOT fly past?), and run every lane's bar.
- And on more than one seed: seed 1 was clean everywhere, seed 2 was not (5-97: a full leap off a low table over a 60 px gap).
- Test the thing the player sees, not the call that should cause it. The quiet's first test saw that a "clear" was sent; Dot's queue ignored it for a story card. (To the lead as fixed, then found by me and corrected the same hour.)
- Look at the bottom of a still, not only at the hero: my posts faded out in mid-air through three sets of stills, and ENG-W5JOIN saw it.
- Seed 1 is not a bar: 5-59 was clean on seed 1 and had 4 bad runs in seeds 1-12.
- A bot's route that says "failed" looks like a hard level. Check the trace before the layout.

## Hours
Start 9:26 AM ET. This page brought up to date 2:39 PM ET.
