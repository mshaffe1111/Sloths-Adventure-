# 7-7: LEAN, or SHOVE AND CATCH? One gray room, two ways to play it (toys 7-85, 7-86)

**STATE, 3:10 PM ET, 12-23.** Both play from the door to the way out, on t-eng-w6herd (World 7's t-eng-w7face b97e9e35d is merged in). Nobody has felt either yet.
**EXACT NEXT STEP:** the lead plays both on the page and picks. Then only the shapes SCOUT-W7's ruled plan asks for.

## Worst first
1. **THE CATCH IS MOSTLY WAITING, as it stands.** Behind the hollow he stands still for 2.3 s before the stone reaches him (Easy 2.8), and SCOUT-W7's own limit is about 1. At SCOUT-W7's speed (110) it was 3.5. Speed alone can't cure it: at 260 px/s it is still 1.7, because the 2 s breath hands him his whole head start. Cures, in my order: something for him to do on the way (the big one still to be shoved into the gap while the little one rolls); or a breath of about 1.2 s here too.
2. The lean's question, leaning or waiting, no machine answers. The clock is below.
3. The level bots cannot use these stones. No level can be built on them until they learn.
4. Not there: the statue's arms, the solver, the face in the floor, a slope, two stones rolling at once (not tried).

## Play it
`python3 tools/testlink/build.py --toy lean`, serve `tools/testlink/dist-toy-lean/`. Top left: Lean or Catch, Normal or Easy, sound, and the log of every play. In a DEV build: `?fixture=lean`, `?fixture=catch`.

## The lean
He leans; it answers on the next frame. For one breath it gives under his shoulder, up to 9 px and further with each shove, and pushes him back; his feet slip; one eye opens, looks at him, looks away, shuts. It goes, and rolls as long as he leans. He lets go, it settles; the next push is a new row. A thumb that slips for under half a second loses nothing, and the breath never runs on without him. In a wrong place it wakes, laughs, and trundles home, over his head if he is in the way.

THE BREATH, ruled by the lead 12-23: 2 s (Easy 2.5) the first time he leans on a stone, 1.2 (1.5) after that, with a yawn. The first looks come in turn: at him, at the other stone, or a peep and shut all the harder. The rows are longer now (row 1 is 4.5 s of rolling, row 3 is 4.8).

| scripted plays, 3 to 4 rows | leaning through breaths | rolling | |
|---|---|---|---|
| before the ruling, 2 s every row | 7.1 to 7.5 s | 6.9 s | 1 to 0.9 |
| Normal now | 5.9 to 6.2 s | 10.9 s | 1 to 1.8; without the mistake 1 to 2 |
| Easy now | 7.3 to 7.7 s | 10.9 s | 1 to 1.4 to 1.5 |

One held thumb from the first step (touch, 2 s) gives row 1, the drop, the bump and the laugh by itself; that play, before the ruling, had 4 rows, 9.1 s still and 7.2 rolling.

## The catch
One shove (a quarter second), a whole breath every time, and it rolls by itself at 170 px/s (Easy 140) till a wall, a stone, a hole or he stops it. Standing on the floor in its way is enough: it stops at his feet and never moves him. He hops, it rolls on under him; he stands on it, it takes him along. In a hollow he sleeps only if he is stopped there; a breath later the wall sinks and the lid slides over the hole (never over his head). Too late: into the hole, it laughs, and is back in under 5 s where it lay before that shove.
**Changed from the brief:** a shove AWAY from home takes 0.8 s, not a quarter. Caught, it lies against him, and to hop back over it his thumb presses into it first: at a quarter second the played page sent it off the wrong way.

## CHECKED by me
| what | result |
|---|---|
| scripted plays, three hands, both settings, 40 each | lean 240 of 240, catch 240 of 240 to the way out, 0 frames inside a stone (`logs/hand.txt`) |
| the built page by touch, both ways up, both ways to play | to the way out, no page error |
| its own tests, `roller.test.ts` | 25 of 25 |
| planted faults | lean 11 of 12 red; the twelfth (no wake in the wrong hole) stays green because the "stuck" rule wakes it too. Catch 8 of 8 in the end; one was green at first, its test was mended (`logs/planted.txt`) |
| tsc, generality | clean; PASS, 24 known, none new |
| the lock, 16 layouts | 100 of 100 stages unchanged, on 5085f4bbb. Since then only the rollers' own files, `lay.ts` (their own block) and the toy list changed |
| 64 neighbouring test files | 63 green on 5085f4bbb; `artUse` red, not mine: eight World 5 pictures nobody draws, red on the base too |
| stills looked at | `one-breath-upright.webp`, `the-room-upright.webp`, `the-room-sideways.webp`, `the-catch-upright.webp`, `the-catch-sideways.webp` |

## Found and fixed on the way
- The breath ran out and the stone went with nobody leaning. Let go at the wrong moment, he was left inside it and walked through it. Both have a test.
- With the little one's bed 62 px off the ledge he ran out over its head and hardly got behind it. 135 px is right. For the 7-7 plan.

## Where
`src/game/roller.ts` (the rule), `pieces/rollerPiece.ts`, `rollerArt.ts`, `leanWatch.ts` (the log), `direct/leanHarness.ts` (the room), `src/toy/LeanToyApp.tsx`, `tools/difficulty/leanHand.ts`, `tools/engine/leanshoot.mjs`. Hook lines marked ENG-W6HERD in `engine.ts` (2), `types.ts`, `lay.ts`, `stageGenerator.ts`, `pieces/index.ts`, `threadFixtureStage.ts`.
