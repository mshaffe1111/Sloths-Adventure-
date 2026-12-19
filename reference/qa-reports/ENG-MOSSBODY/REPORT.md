# ENG-MOSSBODY report: the moss run's rock is rock; the bots leave the fork's high shelf

Lane ENG-MOSSBODY (Opus 5.5 high), branch t-eng-mossbody, base bca8adf8a (origin/t-direct-47). Brief:
reference/handoffs/briefs-1219/eng-mossbody.txt (ccr-30301e37-pzupmq). Started 4:08 PM ET. Head: see the last commit on the branch
(the code head is f1a928343; this report and its logs ride on top of it). Every time below is Eastern, from `TZ=America/New_York date`.
Logs: `logs/` beside this file. Stills: `stills/`. Every count line is copied from its log; CHECKED by me unless marked REPORTED.

## What changed (file:line at f1a928343)
1. ENGINE, cause 1: the rock under a run.
   - `src/game/mossBody.ts` (new, pure): `MOSS_FACE` (the lip face's numbers, moved here: `pieces/mossPiece.ts:43` MOSS_LAY.face IS
     this object, so the drawing and the solid read one set of numbers); `mossFaces` (each run's two side faces: straight down at a ground
     end, the drawn undercut polyline at a lip end); `mossFaceX` / `mossFaceOut` / `mossFaceIn` (where the face is, its furthest-out x
     over his body's height, how far he is into it); `mossFills` (a solid floor whose near end lies under a lip's undercut, between the
     drawn face and the lip's x, carried to the face at its top: a footing with the floor's own id, never drawn).
   - `src/game/engine.ts:8883` `mossBodyHold`, called after the walls pass (`engine.ts:3277`): his body held out of each face as out of
     a wall (pushed back to it, his speed into it stopped); not while he rides the moss, climbs, hangs or swings; his body's band is the
     frame's whole fall (head at the higher of his feet then and now, down to the lower), so the face he stands against on a floor is
     the one held out. Coming down past a lip's corner already partly over the rock (thrown slowly off it), what he overlaps then may
     only shrink and never past half of him (`mossGrace`): he slides down the corner as the undercut falls away, never snapped. The
     fills join the floors at `engine.ts:3350`. Loaded with the runs at `engine.ts:1480`.
   - Nothing drawn changes: `pieces/mossPiece.ts` only takes `MOSS_FACE` in place of the same literal numbers (the test checks the
     identity and every point).
2. BOT TOOL, cause 2 (`tools/inspect/firsttimer.ts`):
   - `rideMoss` (the LEAF_DEEP read at a lip): a moss run under the throw is ground, not a drop (overDeep's rule): a fork's inner lip,
     the run carrying on below it, is no lip over a drop.
   - `dropToMoss`: leaves a ledge by the end the route LEADS to (`routeLeads`: the way the route goes on from its point, past the
     ledge's length), not the end nearest the route's point under the ledge; and records the drop (`mossDrop`).
   - `mossAirRock`: off that end he goes on down to the moss (the way he walked off until clear of the end, then nothing pressed): no
     second jump back up onto the ledge.
   - the off-route watchdog (`fell back down from here`): a ledge he is walking off onto the moss is not off the way (`leaving`).
3. `src/game/mossBody.test.ts` (new) and `tools/inspect/mossBodyShoot.mjs` (new: the real page, him set on a floor, a way held, the
   still, upright 390x844 and sideways 844x390 at 2x).

## Cause 2, what the trace showed (not what the brief guessed)
A debug print in rideMoss (FTDBG, removed) on kid Normal seed 3 at the base bot: the press at the second fork is the HIGH ROAD rule
(`HIGHROAD at 19284 4443 t 49.27`: petals on the shelf, the leaf's flight lands there), not LEAF_DEEP. Taking the high road for the
petals is the bot's legit choice (ENG-47A piece 2, 4-40). The loop was LEAVING it: dropToMoss took the shelf end nearest the route's
point under the shelf (the left end), and in the air a second jump carried him back up (trace-kid-normal-s3-frames48-72: walk left,
`jump` 38 px past the end, steer right, land on the shelf, every 2 s). Mirrored once the end was right: walked off the right end of
fork 1's shelf, jumped back (my trace, logs not kept: the first head try rescued at x 14890 and 20213). Both fixed above. The LEAF_DEEP
misread the brief named is real too (platforms only under the throw) and fixed, though it did not fire here.

## Cause 3, traced
middle Easy seed 12 at base (`logs/mid12-base-trace.txt`): seven `no jump, ground 30446,6931 -> PUT BACK` at lip D = cause 1 (lip D's
catch ledge, Easy's soft falls), then `fell back down from here 8 times` names the route's BEST point (the climb's top, x 31364), not
where he fell. child Easy seed 7 the same place. Gone at head (castBots 4-7 head: no rescue anywhere).

## The proof table
| Bar item | Counts line | Log |
|---|---|---|
| (1) RED base: mossBody.test.ts, base engine with my new files | `# tests 6 # pass 0 # fail 6` ("fell into the rock (to y 3380, the ledge 1360)"; 4-7 lip A's ledge "to y 4340") | logs/mossBody-red-base.txt |
| (1) GREEN head | `# tests 6 # pass 6 # fail 0` | logs/t-mossBody-head.txt |
| (1) PLANT: the face hold out (engine.ts:3277) | `# tests 6 # pass 1 # fail 5` | logs/mossBody-plant-hold.txt |
| (1) PLANT: the fills out (engine.ts:3350) | `# tests 6 # pass 1 # fail 5` (he falls down the slot between face and ledge) | logs/mossBody-plant-fill.txt |
| (1) every floor on 4-7 meeting a run's body | 7 floors found by mossFills, == every lip end with a floor under its undercut (lips A, B, D, E, the two basins, the pipe step), each walked into on the InputEngine, both settings: stands against the face | mossBody.test.ts test 6 |
| (2) RED base: castBots 4-7 kid Normal seed 3 | `kid normal PASS 0/12` at base (seed 3 rescued at the shelf, "the way on is 1xx px down") | logs/cast47-base.txt |
| (2) GREEN head | kid Normal seed 3 `PASS 1/1`; in the full run `kid normal PASS 12/12` | logs/cast4-7-head.txt |
| castBots 4-7 seeds 1-12 both, every bot, base | every row `PASS 0/12` (adult N lives 36, child N 87, middle N 49, expert N 41) | logs/cast47-base.txt |
| … head f1a928343 | every row `PASS 12/12`: 108/108, rescues 0, lives 0 (kid N `under the floor 6`, median 120 s: 4-7's time) | logs/cast4-7-head.txt |
| … at 9102ef84a (before the watchdog fix) | 107/108: child N seed 8 rescued x 20255 "fell back down from here 8 times" | logs/head-9102ef8/cast4-7-head.txt |
| castBots 4-1..4-6 seeds 1-12 both, base vs head | each `base = head`, identical summary files, every row 12/12 | logs/cast4-N-{base,head}.txt |
| slideBots seeds 1-12 both settings | base `540/540 PASS, valley set-backs 0`; head `540/540 PASS, valley set-backs 0` | logs/slideBots-{base,head}.txt |
| realReach 4-7 (seed 1) | base and head, Normal and Easy: `exitReached true; traps 0 []; dieOnly 0; reached 26; platforms 23; missed 0` | logs/rr47-*.txt |
| moss test files, head, each its own process | mossSlide 24/24, mossCam 4/4, mossEdge 6/6, mossPipe 4/4, mossRoads 7/7, mossRocks 7/7, mossSpray 4/4, mossEnd 10/10, realReachMoss 10/10, slideBots.test 11/11, mossArt 7/7, gen2/mossLay 7/7, mossBody 6/6; and firsttimer.test 27/27, castBots.test 30/30: `# fail 0` in each | logs/t-*-head.txt |
| lock (lockall --layouts 16), base recorded, head checked against it | base bca8adf8a `lock: wrote 3264 builds of 102 stages`; head f1a928343 `--check`: `lock: 102/102 stages unchanged` | logs/lock-*.txt |
| drawcheck, alone, head f1a928343 | `played 48 of 48 asked (scenario x orientation)` `PASS (1074 s)` | logs/drawcheck-head.txt |
| generality | `generality check: 103 engine files (310 exempt under the engine folders), 26 literals, 26 known` PASS | inline |
| tsc | `npx tsc --noEmit -p .` exit 0 at f1a928343 | inline |

## The look (stills: `stills/`, the real page, 390x844 and 844x390 at 2x)
- base: `base-4-7-normal-lipE-set-*` he stands on lip E's catch ledge at x 43125; `base-4-7-normal-lipE-catch-*` after Left held 0.9 s:
  `{"x":42815,"y":10165,"grounded":false}`, inside the rock (the frame is all rock; he is not in it).
- head: `head-4-7-{normal,easy}-lipE-catch-*` after the same Left: `{"x":43080,"y":9380,"grounded":true}`: he stands on the ledge's line,
  his paw at the rock's face. Nothing drawn changed.
- Rough, named (the drawing, not mine): under a lip the drawn face is undercut 40-90 px, so a slot shows between the rock face and the
  catch ledge's cliff, from the ledge's top down (the backdrop and a dark gap); he now stands over its top edge, his feet on the
  ledge's mossy cap. Closing that slot is a drawing job (the lip face, or the ledge's start at the face).

## Found, not mine
- 4-7 kid Normal runs under the 2-minute floor (`under the floor 6`, median 120 s) now that nothing stalls him: 4-7's time (DIRECT-47).
- The drawn slot under each lip (above).
- `fell back down from here N times` names the route's best point, not where he fell: it sent cause 3 to the vine (firsttimer.ts rescue note).

## Learned
- When something is drawn as solid, its solid shape should come from the drawing's own numbers (one object both read), or the two drift.
- A bot rule's guessed cause is a print away: one FTDBG line on the two press rules named the real one in a minute.

## Hours and cost
Started 4:08 PM ET; checkpoint (1) red 4:23 PM; (1)(2)(3) 4:36 PM; report 5:11 PM (about 1 h 05 m; budget 1 h 30). Cost: get_session gives no figure (REPORTED: none shown).
