# ENG-W6LEAF: World 6's roof leaf (piece 13)

Branch `t-eng-w6leaf`, base 9f774e55aa83a824fd5dfbc79bdf18728ec86ecf, with ENG-W6A's 1de68043181074cde79ce7aa6112244f9bf29b60 merged in. **Code head: 8a6381ee015ee5edaee8f9f73585ae6fa1684986.**
Everything below was CHECKED by me unless it says otherwise; the head it ran on is in the log. For the level builder: `LEVEL-BUILDER.md`, one page.
Play it: `#fixture=roofleaf` (6-81), `#fixture=pulltogether` (6-82).

## Worst first
- **393 of the 420 test files that import a file I touched were NOT RUN by me.** 27 ran, all green. Stopped on the lead's word: ENG-W6A's join runs the whole suite once with this code in it.
  Every file by name: `logs/tests-8a6381ee0.txt`.
- **No thumb on glass has played it.** The bots say it can be crossed; the shared hand says how often a guessed thumb misses. Whether it is fun is Matt's to say.
- **Every animal is my rough drawing.** ENG-W6HERD has its own manatee, calf, heron and turtle on t-eng-w6herd (32ecfacc5). When the base has them, they go in through `roofLeafArt.ts` `pic()`,
  so there is one manatee in the game. The poses below marked * are ones a standing neighbour does not have.
- **The chain is kind.** Over all four leaves a child's hand loses a heart about 0.05 times a crossing. The lead has ruled: the leaf stays kind, the level brings the danger.
- **"Four vines in view from the flag" holds only sideways.** Upright he sees the next one, always. Flicker's one flight along the line is not in this piece (ENG-W6LIGHTS flies him).
- The fourth leaf's round root is a plain bank in my toy. ENG-STEPFOOT's marked root (frozen at 86f9e3bbf0e5f2358e6f47012dc3052e316134b8) is not merged here. Their test holds a still vine beside one; mine does not.
- After noon, if he closes the game and comes back at a flag, the leaves he had opened are shut again. A put-back in play keeps them.

## What it is
| Part | What | Where |
|---|---|---|
| Rules, rows, faults | light, heavy, stuck; the light goes out from behind him; the flight the rows are judged by | `src/game/roofLeaf.ts` |
| Running | the vine sinks, the leaf opens, drives ENG-W6A's light by id, the eyes, the crowd, the dark | `src/game/pieces/roofLeafPiece.ts` |
| Drawing | one lookup, `pic(name, state)` | `src/game/roofLeafArt.ts` |
| The dark's depth | one number a place, shared with ENG-W6LIGHTS | `src/game/mangroveDark.ts` |
| Toys | 6-81, 6-82 | `src/game/direct/roofLeafHarness.ts` |
| Bots' skill | hangs, looks, flicks, keeps the thumb up; climbs back up | `tools/inspect/roofLeafSkill.ts` |
| The hand on a vine | the shared hand 1.1 cannot cross by liana; this reads its habits and does | `tools/difficulty/leafHand.ts` |
| Hook lines, marked ENG-W6LEAF | `engine.ts`, `direct/lay.ts`, `types.ts`, `stagePiece.types.ts`, `stageGenerator.ts`, `pieces/index.ts`, `threadFixtureStage.ts`, `firsttimer.ts`, `swimBots.ts` | |
| Copied in, unchanged | `tools/difficulty/hand.ts` and its test, from 3816c9b6903a12cfb55355d0b4009dafe3737b13 | |

The catch is today's (`canGrabSwing`), untouched. ENG-STEPFOOT agreed: vines are its, marked roots the claw's; both in reach, the vine wins.

## Found on the way, and cured
1. **An eager second flick dropped him into the gray before the leaf was open.** The bots found it. The vine keeps him while it opens, 0.9 s; a flick near the end is kept and lets go then.
2. **Upright the next vine hung at the picture's edge** at 300 px apart. The view eases wider for it.
3. **My flight for the rows fell faster than the game's.** The game brakes his fall before it moves him. A test now flies both side by side.
4. **My first reading of the hand counted a landing on the root as a catch.** Every gap read the same, which gave it away. Thrown out and read again.
5. **The same reader left 8 in 100 of a child's chains standing on the root for ever.** It never looked back at a vine it had passed. Read again: nobody is lost.
6. **"So dark. Follow the fireflies." came up in the leaf's dark.** `StagePiece.ownDark` hushes it.
7. Commit 057be5ef4 was pushed with one test red (my own, a number in it). 74224c61e, minutes later, is green.

## The proof
| Check | Result | Log |
|---|---|---|
| tsc; generality | clean; PASS | |
| Lock against the base, 102 stages, 16 layouts, both settings | **102 of 102 stages unchanged** (34063300b) | `lock-34063300b.txt` |
| My tests | 11 of 11 on the code head | `own-tests.txt` |
| Test files that import a file I touched | **27 run, all green; 393 not run**, left to ENG-W6A's join | `tests-8a6381ee0.txt` |
| Planted faults, one at a time | 28 of 28 red (427e88158) | `planted-427e88158.txt` |
| Bots, touch, seeds 1-12, both settings | **216 of 216 reach the door** (711be9d51). 6-81 clean 108 of 108; 6-82 clean 97 of 108, its 13 put-backs all the plain hop to the first root | `bots-711be9d51.txt` |
| The same with the skill off | 0 of 36 reach the door | `bots-711be9d51.txt` holds the runs with it on; counts from the same run |
| Drawcheck, both toys, both shapes | as laid: worst 6.07 of 7.5 screens, 131 of 400 pictures. At noon: 6.07 and 149. Every leaf held open at once, which no play does: 6.92 and 305. No gradient, filter or clip a frame | `drawcheck-34063300b.txt` |
| The hand, 300 a cell, Normal, 300 px apart and 63 lower: has the next vine | sure 99, ordinary 98, child 88 or 89 in 100. A miss is a swim out; the gray gets a child 1 to 5 in 100 a leap | `hand-6-82.txt` |
| The hand over the whole chain | across at the first go: sure 100, ordinary 97, child 90. The rest are back on the near bank. Easy 99, 98, 88: level with Normal inside what 300 can tell | `hand-6-82.txt` |
| The hand by gap and drop | the table in `LEVEL-BUILDER.md` | `hand-two-leaves.txt` |
| Cards in real play | each up 3 to 4.6 s, down within 0.4 s of the deed | `cards-in-real-play-711be9d51.txt` |

**Which head.** Since 711be9d51 the play has not changed: a reset at the start, the roof's drawing, one more refusal for a bad row. Since 34063300b only `roofLeaf.ts` (that refusal), the
roof's one baked picture, the hand's reader and a test: no shared file, so the lock and the drawcheck stand.

## Stand-ins, for ART-W6 (Pokey stands 89 px; the size is the picture's box)
| Name | Size, px | States |
|---|---|---|
| `canopy` | 640 by 420, repeats across | the shut roof, ragged underneath |
| `bigLeaf` | 460 by 176 | one, turned and folded by the game; its stalk at the left |
| `bigHole`, `shutRoof` | 560 by 300, 520 by 120 | the gap with noon in it; the same place shut |
| `vine` | 30 by 640 | pale worn bark, claw marks low, a curled foot; used from its foot up |
| `beam`, `bit` | 150 by 256, 16 by 10 | a beam of noon; a scrap of leaf |
| `eyes` | 34 by 16 | open, half, shut |
| `turtle`, `turtlePull`* | 96 by 60, 104 by 66 | sitting: eyes open, shut; hauling on a tail |
| `heron`, `heronPull`* | 92 by 150, 150 by 104 | standing; hauling, neck out low |
| `calf` | 136 by 104 | looking up; hauling, eyes tight* |
| `manatee` | 250 by 160 | chewing; the vine's end in her mouth* |
| `firefly` | 44 by 44 | Flicker, small |

All words in the toys are stand-ins too: `LEAF_WORDS`.

## Stills (I looked at each)
`leaf-upright`, `heavy-and-chain-upright`, `pull-together-upright`, `leaf-and-chain-sideways`, `pull-together-sideways`. The first, second and fourth were shot on 34063300b, before the last sky was closed
between the roof's leaves; the pull together after it. More: `node tools/engine/leafshoot.mjs <folder>`.

## Found, not mine
- A swimmer who comes down deep passes under a narrow root and out the far side into the dark. It is how open water works; the builder's page says what to lay.

## Learned
- When a table does not change with the thing you change, the reader is broken, not the world.
- Fly the model beside the engine before any number leaves the lane.

## Hours
10:08 AM to 11:30 AM ET. The session tool shows me no cost.
