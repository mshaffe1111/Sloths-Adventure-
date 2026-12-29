# ENG-W6BASKET: the basket and the otters (pieces 9, 10); the floor that breaks; the hung board

Branch `t-eng-w6basket`, base 9f774e55aa83a824fd5dfbc79bdf18728ec86ecf, merged with the lead's c820d7ff4c73c1318aaf536b41879977bdeebec2 and, at 8ac8a266c, with `t-eng-w6a`. **Code head: 674f6f97608642684336713fc8bb27611b47e636, and after it one commit: the otters leap over the roll, the basket stands whole on the raft.** CHECKED by me unless it says REPORTED. For the level builder:
`LEVEL-BUILDER.md`. For the painter: `PAINTER.md`. To play: `#fixture=lunch` (6-77), `#fixture=queue` (6-78), `#fixture=planks` (6-84), `#fixture=crux` (6-85), `#fixture=tricks` (6-86).

## Worst first
- **I pushed twice today with something red**: 6b19cc197 with a red test, and 740d8c611 with a type error in a test file, both because I chained the commit to the check instead of stopping on it. Each cured in the next commit.
- **Several hashes.** 121b0fe6247b5ecdeb317e6c271aebeed1a073da is what ENG-W6A took. 9c1a5c0f853ec38e755ee57739dd4c55cd566d87 adds 6-5's line eaten ahead of him; 8240c1e83 adds "no new ears past a stretch's end"; e204c0c81 is the falls counter, given to ENG-W6A for the top of the fourth push; everything after it is 6-1's two otters and 6-5's six tricks. Take World 6 by hash: the branch's head also carries another job's reports.
- **No thumb on glass has played it.** The bots and the shared hand say it is fair. Whether it is funny is Matt's to say.
- **Off the ringing raft, a child on Normal misses about 24 in 100** when he stands in its very middle as the look ends. Over the whole queue that comes to a spear in one
  crossing of six. Easy: none.
- **The queue is not the plan's words.** The spear eats the end he boards; the way on is down the line, away from it. The lead accepted it at 10:20 AM.
- **The warning's sound is a stand-in** (a tap). It must read with the sound off, and does, but it deserves a sound of its own.
- **The Otter's card stands well away from him** in both shapes and its tail is hard to see (`otter-card.webp`). That is the shared card's placing: told to ENG-W6LIGHTS, not changed. An otter may speak once their 2d0c89400 and this are joined.
- **The breaking floor's two sounds have not been listened to.** 0 s plays `knock` (also World 1's rolling log, The V's dry landing, 5-2's chairs); 0.4 s plays `gate` (also the secret thorn gate and the puzzle gates). The lead: fine for 6-1, which has neither The V nor a secret gate.
- **Everything but the otters and Dot's face is drawn by code** and waits for paint. The sitter is the weakest picture.
- **6-78's stumps are wide (260 px) on purpose**: at 150 px one kid run in 108 needed a rescue on plain hops. 6-1's own stumps must be judged on 6-1.

## What it is
| Part | What | Where |
|---|---|---|
| The rules, times, checks in words | one clock a row, so "freeze" and "move" cannot meet | `src/game/basketRow.ts` |
| The running piece | in, shuffle, lip, out; looks by turns; caught and put back; the queue; the sitter | `src/game/pieces/basketPiece.ts` |
| The pictures | 17 named stand-ins, one lookup, baked once | `src/game/basketArt.ts`, `src/assets/w6/basket-otters.webp` |
| The toys | 6-77, 6-78, 6-85 (a line eaten ahead of him) | `src/game/direct/basketHarness.ts` |
| Bots, the control, a trace, the hand | | `tools/inspect/basketSkill.ts`, `basketBots.ts`, `basketTrace.ts`, `tools/difficulty/basketHand.ts` |
| The floor that breaks, the hung board | looks and sound only; the hold and the solid are the engine's | `src/game/plankWalk.ts`, `src/game/pieces/plankPiece.ts`, `src/game/direct/plankHarness.ts`, `src/assets/w6/planks.webp`, `plank-looks.webp` (cut by `tools/art/w6planks/cut.py` from our own painted bridge and story sheet; no Hugging Face) |
| Hook lines, marked with my name | row and checks; his input before he moves; no second Dot | `direct/lay.ts`, `engine.ts`, `stageGenerator.ts`, `pieces/index.ts`, `threadFixtureStage.ts`, `firsttimer.ts`; for the planks `types.ts`, `protoArt.ts`, `terrain.ts` (one condition each) |

`tools/difficulty/hand.ts` is the lead's shared hand, copied whole from 3816c9b6903a12cfb55355d0b4009dafe3737b13, not changed.

## The proof
| Check | Result | Log |
|---|---|---|
| My tests | basketRow 34 of 34, plankWalk 10, fallsCount 6, basketTime 3 | |
| Every test file, on 121b0fe62 | 441 of 441 files | |
| Every test file on the last code | NOT run: only the ones it touches (basketRow, basketTime, fallsCount, plankWalk), and 25 files for the falls counter | |
| The lock: every build on every stage the same as before mine | 121b0fe62, 9c1a5c0f8: 3,264 of 3,264, 102 of 102 stages. e204c0c81 and 42a482204: the same again | `lock-*.txt` |
| Draw check, both shapes | 6-77, 6-78, 6-84, 6-85 PASS on e204c0c81; with 6-86, on 42a482204: PASS; and again, with the lock and the bots, on 674f6f976 | `draw-*.txt` |
| Planted faults | the basket 31 of 31; planks 23 of 23; put-back 5 of 5; the caught line 3 of 3; the clocks 4 of 4; the crux 7 of 7; no ears past the end 1 of 1; the falls counter 18 of 18; the six tricks and the two otters 37 of 37 | `planted*.txt` |
| Bots, clean plays | 6-77, 6-78, 6-84 and the rest 216 of 216 on b4668aab2; 6-77, 6-78 54 of 54 and 6-85 54 of 54 on 9c1a5c0f8. On 42a482204 all five toys: 216 of 216 home, 211 clean; the five put back on 6-78's stumps are the same five as on e204c0c81 | |
| Types, generality | clean | |
| Three files red on b4668aab2 | realPlay, stageQuality, gen2/verdicts: red the same way on the base 9f774e55a, so not mine; the lead found realPlay green on the release base | |

## The shared hand (version 1.1; misses in 100, 300 tries; the habits are guesses)
| Move | Normal: sure, ordinary, child | Easy |
|---|---|---|
| Stop in time | 1, 6, 7 | 0, 5, 5 |
| Out, over the gap, into the next basket | 0, 0, 0 | 0, 0, 0 |
| Off the ringing raft from its middle | 2, 5, 24 | 0, 0, 2 |
| The whole queue, 60 crossings: caught, speared, seconds each | 0.13, 0.00, 27 / 0.23, 0.02, 27 / 0.57, 0.17, 29 | 0.00, 0.00, 23 / 0.07, 0.00, 23 / 0.25, 0.00, 24 |

A jump left out of the script made all 40 of 40 tries at the gap miss, so its zeros are real.

## Found on the way, in my own work, cured
- Caught, his basket stayed where he was caught, so a bot with no skill crept to the door. Cured, with a plant.
- He could be put back on an earlier stretch, 1,250 px behind. Now only on the one he is on.
- A jump pressed a moment before he landed in a basket made him jump with it on. Cured, with a plant.
- Upright, the ringing raft was off the left edge. The view now holds it with him.
- Two planted faults were green at first. One test read its width from the constant I had changed; the other plant changed nothing a player would see.

- **Put back inside a stretch he could not win (DIRECT-65 found it, not I).** After the lid broke, gray set him back inside the stretch, the otters looked again, and he had no basket. Now he always has one on there, no look starts until he has moved, and a broken lid stays broken past the row's start. Root cause: I tested being caught, and never a set-back that was not mine. The new test puts him back every 97 px along every stretch.
- **The crux's floor ended 234 px short of the front**, and every bot came down where the spear does. The row now refuses it, in words.
- As the floor broke he jumped 14 px up in the picture, out of the sag. Seen in my own stills; cured.

- **The raft stopped a third of a pixel short of the bank, and the basket was held there (DIRECT-65 found it, not I).** My bots pass the bank in one shuffle and never stood at it. Now it stops to the hair, and a crack is no drop.
- **The level check did not know the raft carries him (DIRECT-65 again).** My own test of the check left the new toy out. It is in.
- The engine set him back onto each step's edge for one frame as he rolled off it. Seen by the test, not by eye.

## Learned
- A new toy goes into every test that walks all my toys, the same minute it is made.
- Two floors that meet in the data may not meet in the numbers. Try every lip with a crack in it.
- For any piece with a "he must have X here", test a put-back at every place in it, not only the piece's own.
- A limit in a test is written as a number, never read from the constant it checks. That mistake hid a fault twice today.
- Plant the fault the bots found first. "With the skill off nobody passes" caught what my own cases did not.
- Put the danger and the "you may go" on one clock, and there is nothing left to tune between them.

## Hours
10:06 AM to 2:52 PM ET, with World 9's five steps and two shares of the release's bots in between. The session tool shows me no cost.

## One mistake, one heart (8da7b8fea, DIRECT-65's two faults on 6-5)
- **Mine, and Pokey paid for it.** Among the lights a fall in the gray put him back on a lit pillar, and he was caught 2 to 4 s later. Caught over a gap he dropped in the gray and paid again 0.4 s later. The long run had the second one too.
- Now: one heart and the bank. CHECKED with no thumb on the glass for ten seconds; with either cure taken out the test is red. Hopping off the drifting raft during a look is now a catch, not a fall.
- The long run's picture holds the far basket whole, or 75 px past the end. CHECKED on 6-5 itself (49c3e092f), both ways up. Upright the view may open to 1.98 (was 1.94).
- CHECKED: 38 of 38 tests; bots 54 of 54 home on 6-86 and 6-87; 102 of 102 other stages laid the same (3264 of 3264); draw check passes on 6-77, 6-78 and 6-84 to 6-87, both ways up. On 6-5 itself (49c3e092f with this in it), five bots, both settings, seeds 1 and 2, touch: 18 of 18 home, no hit, no life.
- The lesson: ask what a set-back costs with nobody's thumb on the glass. My bots move at once, so they never stood where the light came.

## A card slid over Pokey (6-1 sideways, DIRECT-61's find)
- **It was Dot's line, not the otter's** ("He's embarrassed. Don't look at him."), and her "Flick up to hop" as well. Her cards did keep off him, but only once one lay on him, and then it glided straight across him.
- Now: it goes 0.3 s before he is under it; it takes a place on its own side of him if one is free; and where it must pass over him it is faint till it is off him. This holds for every card in the game.
- CHECKED in the page, sideways 844 by 390, eight plays past the otter at different starts: a readable card over him for 13 frames in all, before 121. Upright: none in the two plays, before and after.
- CHECKED: 482 of 483 tests of Dot, her cards, the components and the basket. The red one is not mine: `level67.test.ts` is run by no workflow, red on ecee4be36 too. 4 planted faults red.
- NOT run: the clip check of menus and pop-ups, the draw check, other levels by eye.
