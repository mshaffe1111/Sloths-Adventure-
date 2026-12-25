# World 6, the 6 PM hash: what changes for a level (ENG-W6A, 12-23)

`PUSH-4.md` and `PUSH-5.md` still hold. Merge the hash you were sent, never the branch head.

## May turn your level red, on purpose
**"Black water" is the gray, wherever a player reads it** (`src/game/w6Gray.test.ts`). The test reads every string in the game. Blackwater in one word is a name and stays.

## When git stops
| Level | File | Take |
|---|---|---|
| 6-1 | `lay.ts` | either side, they say the same |
| 6-1, 6-8 | `openWaterPiece.ts` | the hash's side (`bedsSeen`) |
| 6-1 | `stagePlan.ts` | your own 6-1 row |
| 6-2 | `stagePlan.ts`, `pokeyJournal.ts` | your own 6-2 rows, the hash's 6-1 rows |
| 6-2 | `wayside.ts`, `dotLinesData.ts` | your own rows, but `say.6-2.black` now reads "The gray doesn't scare me. What lives in it has opinions." |
| 6-2 | `theV.ts`, `engine.ts`, `fallPrice.ts` | the hash's side |
| 6-3 | `wayside.ts`, `dotLinesData.ts` | the hash's 6-2 line, and your own cut of the 6-3 line |
| 6-5 | `basketPiece.ts` | the hash's side |
| 6-8 | `stageClue.ts` | your own 6-8 line, the hash's 6-9 line |
| 6-9 | `stageClue.ts` | the hash's side, the lead's words |

## New words
`troughs: [{ x0, x1, y }]` in a beat: A CHANNEL IN THE AIR (6-7). One row is its two walls (30 px, outside x0 and x1), its floor (200 px under the rim `y`) and clear water (16 px under the rim), all in old
planks on lashed posts down to the ground. Lay no floor and no water for it yourself; what hangs into it and stands in it is yours. Stills: `trough-6-7-*.webp`.

`shrineQuiet: true` on the level: the shrine says nothing at the door, so the level's own line is the last word (6-8).

**How wide a bank must be:** water's picture runs 70 px on under the ground at each of its ends. Give it 100 px of earth or more there, or lay a trough.

`theV: [{ …, known: true }]`: Pokey has met the V on a level before, so the first poke comes sooner. Its rings are as long as ever.

## What Pokey meets that is new
- **Standing still at any put-back place costs nothing, however long.** Had by the V's spear, Pokey comes back on the last ground it does not reach. After any put-back the V does nothing until Pokey has gone
  24 px or jumped, and what rings under him leaves that spot alone.
- **The gray costs a heart everywhere Pokey is in it** (the lead). On firm ground more than 12 px under it, Pokey has 0.4 s: bubbles at the feet, the step held; one leap out is enough.
  No higher than the ankles, it costs nothing. The level check counts no such ground as a road. `npx tsx tools/engine/graystand.ts 6-1` lists a level's places.
- **Dot's card keeps off the gray as it comes.**
- The basket of ENG-W6BASKET's newest: the raft that drifts, one asleep on his back, somebody's lunch, the light that shines one way. Its words are in `reference/qa-reports/ENG-W6BASKET/`.

## Drawn better, nothing to write
- The flat dark band over low gray is far water with lights on it (6-5). 6-8's clear water has the sunrise's colours.
- One gray clay for all mud, in every hour. Moss with its own light on roots in a dark that roof leaves set (6-9).
- 6-4's step at x 12,205.

## Joined after 4:00 PM

- A petal he passes hanging under a marked root counts as his (6-2's twelve petals: 8 of 8). Nothing to write.
- ENG-W5T's root pier: a thin pier in open water is one root all the way down, no twist under its top. Nothing to write.
- ENG-W6MUD's five: gray with a floor close under it bubbles before he steps in; the V's mud bank is one solid gray heap; three shared tests know a level that comes home; waiting counts as something to do while a thing on the clock shows itself in his picture, 4 s at the most.
- ENG-STEPFOOT: no ruled cut across the sand, and `npx tsx tools/engine/sandCuts.ts 6-4` lists any on your level; the great trunks at half the cost.
- ENG-LIGHT: every solid top in the dark wears one glowing moss; nothing of the backdrop is painted under solid water; plain smoothing where a picture is drawn at its own size.
- ENG-W6LEAF: the roof of leaves at less than half the cost.
- ENG-W6BASKET: an otter asleep with a petal on his nose, and the long run (its words are in its own folder).
- World 6's pieces lay their pictures across the view Pokey has, not one twice as wide. A tree standing in water has no cap of sand. Sand before dawn is wet stone, no longer white.
- `6-4-wet` in the draw check plays a level with its sea in: `DRAWCHECK_SCENARIOS=6-4,6-4-wet node tools/perf/drawcheck.mjs`.
