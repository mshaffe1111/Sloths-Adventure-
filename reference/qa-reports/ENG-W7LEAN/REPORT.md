# 7-7's LEAN: does a breath a row feel like leaning, or like waiting? (toy 7-85, gray)

**STATE, 2:41 PM ET, 12-23.** The toy plays from the door to the way out, code at 5085f4bbb on t-eng-w6herd (World 7's t-eng-w7face b97e9e35d is merged in). Nobody has felt it yet.
**EXACT NEXT STEP:** the lead plays it at 2 s, then at 1.2, and rules on the breath.

## Worst first
1. **The question is not answered by a machine.** What the clock says: at 2 s he holds a still stone as long as he rolls one, or longer (below). My judgment, not proof: 2 s is a joy the first time and a wait by the third row, because the same look comes again. I would try 1.2, or 2 the first time he meets a stone and a yawn after that.
2. The level bots cannot use these stones. No level can be built on them until they learn.
3. Not there: the statue's arms, the solver, the face in the floor.

## Play it
`python3 tools/testlink/build.py --toy lean`, serve `tools/testlink/dist-toy-lean/`. The number top left is the breath (Normal 2, 1.2, 0.6; Easy 2.5, 1.5, 0.8 s); "Plays" behind it is the log. In a DEV build: `?fixture=lean`.

## What it does
He leans; it answers on the next frame. For one breath it gives under his shoulder, up to 9 px and further with each shove, and pushes him back; his feet slip; one eye opens, looks at him, looks away, shuts. It goes, and rolls as long as he leans. He lets go, it settles; the next push is a new row. A thumb that slips for under half a second loses nothing, and the breath never runs on without him. In a wrong place it wakes, laughs, and trundles home, over his head if he is in the way.

THE BREATH, ruled by the lead 12-23: 2 s (Easy 2.5) the first time he leans on a stone, 1.2 (1.5) after that, with a yawn. The first looks come in turn: at him, at the other stone, or a peep and shut all the harder. The rows are longer now (row 1 is 4.5 s of rolling, row 3 is 4.8).

| scripted plays, 3 to 4 rows | leaning through breaths | rolling | |
|---|---|---|---|
| before the ruling, 2 s every row | 7.1 to 7.5 s | 6.9 s | 1 to 0.9 |
| Normal now | 5.9 to 6.2 s | 10.9 s | 1 to 1.8; without the mistake 1 to 2 |
| Easy now | 7.3 to 7.7 s | 10.9 s | 1 to 1.4 to 1.5 |

One held thumb from the first step (touch, 2 s) gives row 1, the drop, the bump and the laugh by itself; that play, before the ruling, had 4 rows, 9.1 s still and 7.2 rolling.

## CHECKED by me
| what | result |
|---|---|
| scripted plays, three hands, all six breaths | 720 of 720 to the way out, 0 frames inside a stone (`logs/hand.txt`) |
| the built page by touch, both ways up | to the way out, no page error |
| its own tests, `roller.test.ts` | 19 of 19 |
| planted faults | 11 of 12 red; the twelfth (no wake in the wrong hole) stays green because the "stuck" rule wakes it too (`logs/planted.txt`) |
| tsc, generality | clean; PASS, 24 known, none new |
| the lock; neighbouring tests | @@LOCK@@ |
| stills looked at | `one-breath-upright.webp`, `the-room-upright.webp`, `the-room-sideways.webp` |

## Found and fixed on the way
- The breath ran out and the stone went with nobody leaning. Let go at the wrong moment, he was left inside it and walked through it. Both have a test.
- With the little one's bed 62 px off the ledge he ran out over its head and hardly got behind it. 135 px is right. For the 7-7 plan.

## Where
`src/game/roller.ts` (the rule), `pieces/rollerPiece.ts`, `rollerArt.ts`, `leanWatch.ts` (the log), `direct/leanHarness.ts` (the room), `src/toy/LeanToyApp.tsx`, `tools/difficulty/leanHand.ts`, `tools/engine/leanshoot.mjs`. Hook lines marked ENG-W6HERD in `engine.ts` (2), `types.ts`, `lay.ts`, `stageGenerator.ts`, `pieces/index.ts`, `threadFixtureStage.ts`.
