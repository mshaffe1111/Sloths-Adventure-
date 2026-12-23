# ENG-W6LEAF: World 6's roof leaf (piece 13)

Branch `t-eng-w6leaf`, base 9f774e55aa83a824fd5dfbc79bdf18728ec86ecf, with ENG-W6A's 1de68043181074cde79ce7aa6112244f9bf29b60 merged in. **Code head: @HEAD@.**
Everything below was CHECKED by me unless it says otherwise; the head it ran on is in the log. For the level builder: `LEVEL-BUILDER.md`, one page.
Play it: `#fixture=roofleaf` (6-81), `#fixture=pulltogether` (6-82).

## Worst first
@WORST@
- **No thumb on glass has played it.** The bots say it can be crossed; the shared hand says how often a guessed thumb misses. Whether it is fun is Matt's to say.
- **Every animal is my rough drawing.** ENG-W6HERD has its own manatee, calf, heron and turtle on t-eng-w6herd (32ecfacc5). When the base has them, they go in through `roofLeafArt.ts` `pic()`,
  so there is one manatee in the game. The poses below marked * are ones a standing neighbour does not have.
- **The chain is kind.** Over all four leaves a child's hand loses a heart about 0.03 times a crossing. The lead has ruled: the leaf stays kind, the level brings the danger.
- **"Four vines in view from the flag" holds only sideways.** Upright he sees the next one, always. Flicker's one flight along the line is not in this piece (ENG-W6LIGHTS flies him).
- **A leaf is judged from the vine before it only where nothing else takes him there.** Lay a root under a vine and the row lets any gap through.
- The fourth leaf's round root is a plain bank in my toy. ENG-STEPFOOT's marked root (153c5961e) is not merged here. Their test holds a still vine beside one; mine does not.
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
| Hook lines, marked ENG-W6LEAF | `engine.ts` 9, `direct/lay.ts` 9, `types.ts`, `stagePiece.types.ts`, `stageGenerator.ts`, `pieces/index.ts`, `threadFixtureStage.ts`, `firsttimer.ts`, `swimBots.ts` | |
| Copied in, unchanged | `tools/difficulty/hand.ts` and its test, from 3816c9b6903a12cfb55355d0b4009dafe3737b13 | |

The catch is today's (`canGrabSwing`), untouched. ENG-STEPFOOT agreed: vines are its, marked roots the claw's; both in reach, the vine wins.

## Found on the way, and cured
1. **An eager second flick dropped him into the gray before the leaf was open.** The bots found it. The vine keeps him while it opens, 0.9 s; a flick near the end is kept and lets go then.
2. **Upright the next vine hung at the picture's edge** at 300 px apart. The view eases wider for it.
3. **My flight for the rows fell faster than the game's.** The game brakes his fall before it moves him. A test now flies both side by side.
4. **My first reading of the hand counted a landing on the root as a catch.** Every gap read the same, which gave it away. Thrown out and read again.
5. **"So dark. Follow the fireflies." came up in the leaf's dark.** `StagePiece.ownDark` hushes it.
6. Commit 057be5ef4 was pushed with one test red (my own, a number in it). 74224c61e, minutes later, is green.

## The proof
| Check | Result | Log |
|---|---|---|
@PROOF@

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
@STILLS@

## Found, not mine
- A swimmer who comes down deep passes under a narrow root and out the far side into the dark. It is how open water works; the builder's page says what to lay.
@NOTMINE@

## Learned
- When a table does not change with the thing you change, the reader is broken, not the world.
- Fly the model beside the engine before any number leaves the lane.

## Hours
10:08 AM to @END@ ET. The session tool shows me no cost.
