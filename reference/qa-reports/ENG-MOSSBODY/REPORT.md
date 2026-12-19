# ENG-MOSSBODY report: the moss run's rock is rock; the bots leave the fork's high shelf

Lane ENG-MOSSBODY (Opus 5.5 high), branch t-eng-mossbody, base bca8adf8a (origin/t-direct-47). Brief:
reference/handoffs/briefs-1219/eng-mossbody.txt (ccr-30301e37-pzupmq), and job (4) from the lead's message of 4:35 PM (a flag on a
moss run; it reached this session at 5:12 PM). Started 4:08 PM ET. The code head is b8dcf2f3e; this report and its logs ride on top.
The proof table's first block ran at f1a928343 (jobs 1-3); THE BAR AGAIN block below ran at b8dcf2f3e (jobs 1-4), the final head. Every time below is Eastern, from `TZ=America/New_York date`.
Logs: `logs/` beside this file. Stills: `stills/`. Every count line is copied from its log; CHECKED by me unless marked REPORTED.

## What changed, jobs 1-3 (file:line at f1a928343)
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

## THE BAR AGAIN, on the final head b8dcf2f3e (jobs 1-4; logs/final/)
| Bar item | Counts line | Log |
|---|---|---|
| castBots 4-7 seeds 1-12 both, every bot | every row `PASS 12/12`: 108/108, rescues 0, lives 0 (base bca8adf8a: every row 0/12) | logs/final/cast4-7-head.txt, logs/cast47-base.txt |
| castBots 4-1..4-6 seeds 1-12 both | each base = head, identical summary files, every row 12/12 | logs/final/cast4-N-head.txt, logs/cast4-N-base.txt |
| slideBots seeds 1-12 | `slideBots seeds 1-12: 540/540 PASS, valley set-backs 0` (base the same) | logs/final/slideBots-head.txt |
| realReach 4-7 | Normal and Easy: `exitReached true; traps 0 []; dieOnly 0; reached 26; platforms 23; missed 0` | logs/final/rr47-*.txt |
| lockall --layouts 16 --check (the base's record) | `lock: 102/102 stages unchanged` | logs/final/lock-head.txt |
| tsc / generality | exit 0 / `103 engine files ..., 26 literals, 26 known` PASS | inline |
| test files, each its own process | mossFlag 2/2, mossBody 6/6, mossSlide 24/24, mossCam 4/4, mossEdge 6/6, mossPipe 4/4, mossRoads 7/7, mossRocks 7/7, mossSpray 4/4, mossEnd 10/10, realReachMoss 10/10, slideBots.test 11/11, mossArt 7/7, gen2/mossLay 7/7, firsttimer.test 27/27, castBots.test 30/30, directLevel47 10/10: `# fail 0` each | logs/final/t-*.txt |
| levels.test (it reads the level check) | `# tests 14 # pass 13 # fail 1`: the one red is 4-7's flag spacing (`flag gap 2500; flag gap 5050; ... 6200`), the flags DIRECT-47 is laying on the runs now: not mine | logs/final/t-levels.txt |
| drawcheck, alone | `played 48 of 48 asked (scenario x orientation)` `PASS (1051 s)` | logs/final/drawcheck-head.txt |

## Job (4): a flag on a moss run (the lead's ruling, 4:35 PM)
- `src/game/mossSlide.ts` `mossFlagRide`: the speed a ride from the run's top has at a point (walked onto the higher ground end at
  walking pace, nothing pressed on the slopes, walking on after a stop on level moss), by mossStep itself; null where that ride never
  reaches the point on the moss (past a throw, off a ground end, stopped in a valley before it). `mossFlagFault`: the level check's
  refusals (a flag in a valley; one whose ride on stops in a valley: the set-back would loop; one only reached through a throw).
- `src/game/engine.ts` `mossPutBack`, called by every put-back (respawnAtCheckpoint: a lost life, a flag resumed; softFall: a valley's
  set-back, Easy's soft falls): every put-back ends the slide he was on; put back where a run's surface is (a flag on a run, no floor
  there) he comes back RIDING at that speed. `mossFrame` holds him at the flag, his speed kept, while the respawn's iris opens
  (0.45 s): without the hold he was 270 px down the slope before the screen opened (still `flag-...-0` taken before the hold: he was
  already off the flag at 0.06 s).
- `src/game/levelCheck.ts` (the checkpoints): a flag with no floor under it on a run he comes onto stands unless mossFlagFault refuses it.
- The flag is drawn as any flag (stageArt.ts drawCheckpointArt, its post's foot at the flag's y): on the slope it stands upright, its
  foot on the moss surface (stills).
- BASE, named: put back at a flag on a run (the toy's, near the slope's foot), he is put in the air at rest, caught by the moss at
  v 30, never reaches the lip, rocks in the dip and is set back to the same flag: 2 valley set-backs in 15 s, for ever. (A flag is never
  taken on 4-7's runs today: the level check refuses any flag off a floor.)

| Bar item (job 4) | Counts line | Log |
|---|---|---|
| RED base (base engine and level check, my mossSlide.ts for the import) | `# tests 2 # pass 0 # fail 2` ("back at the flag he is not on the moss (no ride)"; "the plain flag refused") | logs/mossFlag-red-base.txt |
| GREEN head | `# tests 2 # pass 2 # fail 0` (see THE BAR AGAIN) | logs/final/t-mossFlag.txt |
| PLANT: mossPutBack's call out (engine.ts respawn) | `# tests 2 # pass 1 # fail 1` ("back at the flag he is not on the moss (no ride)") | logs/mossFlag-plant.txt |
| PLANT: the level check's moss-flag rule out | `# tests 2 # pass 1 # fail 1` ("the plain flag refused") | logs/mossFlag-plant-check.txt |
| Stills, 4-7's long run, a flag laid at x 35600 on it, put back as after a lost life (the engine's respawnAtCheckpoint), the world held still for each capture (the engine's pause) | 0.12 s: `{"x":35600,"y":6933,"riding":true,"v":580}` the iris opening on him at his flag (Normal; Easy v 490); 0.6 s: just off it, riding at the ride's speed; 1.5 s riding on | stills/flag-4-7-{normal,easy}-flag-{0,a,b}-{upright,sideways}.jpg, logs/shoot-flag-*.txt |

The look: the iris opens on him at his flag, the post upright on the slope, its foot on the moss; the camera and the lines ("9 lives
left") as on any respawn; then the speed camera frames ahead of him as on any slide (upright, the flag leaves the frame on the left as he
goes). Not checked: a flag laid in 4-7's own data (DIRECT-47 lays them; the stills lay one at run time on the real page).

## Job (5): World 4's flag test learns the moss flag (the lead, 6:02 PM; code head 2c3cff7a4)
On DIRECT-47's head 7e9a68e0e (4-7's flags laid on the runs), w4Runtime "the flags (World 4) ... each puts him back on his feet"
failed: job 4 puts him back RIDING at a flag on a run, by design. `src/game/w4Runtime.test.ts` `backAtFlag`: a floor flag keeps every
assertion it had (on his feet there, and stays, no life lost); a flag on a moss run (no floor there, a run the ride reaches:
`mossFlagOf`, the engine's own rule) puts him back riding at mossFlagRide's speed (run, s and v exact), held at the flag while the iris
opens (at least 10 frames), then on as the ride goes: down the run, or to a stop on a rest pool's level moss (never a valley), no life
lost. A toy moss flag (MOSS_TOY: the run of mossFlag.test, the flag near the slope's foot) in the same test, so it bites whatever the
stages lay.

| Bar item (job 5) | Counts line | Log |
|---|---|---|
| RED: the old test on a scratch merge of 7e9a68e0e into b8dcf2f3e (not committed; 4-7 there has 30 flags, 10 on moss runs) | `# tests 1 # pass 0 # fail 1`: "4-7: the flag at (4450, 1558) does not hold him (at 4880, 1608)" | logs/job5/w4flags-merge-old.txt |
| GREEN: the new test on the same scratch merge | `# tests 1 # pass 1 # fail 0` | logs/job5/w4flags-merge-new.txt |
| GREEN: the new test at head (the stages' flags all on floors there, the toy's on moss) | `# tests 1 # pass 1 # fail 0` | logs/job5/w4flags-head1.txt |
| PLANT: every flag judged as a floor flag | `# pass 0 # fail 1`: "4-95: the flag at (1600, 1061.5) does not hold him (at 2000, 1040)" | logs/job5/w4flags-plant.txt |
| w4Runtime.test.ts whole, its own process, head 2c3cff7a4 | `# tests 15 # pass 13 # fail 2`: "warm air (4-7)" ("a fall into the mist") and "Dot explains each World 4 piece" ("4-7: nothing Tips shows says \"warm air\" ... (26490, 6330)") | logs/job5/w4Runtime-head.txt |
| ... the two reds, INHERITED: the same two tests on the base bca8adf8a | `# tests 2 # pass 0 # fail 2`, the same two errors word for word (4-7's data, DIRECT-47's) | logs/job5/w4Runtime-base-2.txt |
| tsc | exit 0 at 2c3cff7a4 | inline |
Found on the way: the first try asserted "rides on 40 px" after the iris; 4-7's flag at x 2050 stands on the first rest pool, reached
slowly, and he comes to a stop there (right): the test now takes a stop on walkable level moss. Report written 6:07 PM.

## The look (stills: `stills/`, the real page, 390x844 and 844x390 at 2x)
- base: `base-4-7-normal-lipE-set-*` he stands on lip E's catch ledge at x 43125; `base-4-7-normal-lipE-catch-*` after Left held 0.9 s:
  `{"x":42815,"y":10165,"grounded":false}`, inside the rock (the frame is all rock; he is not in it).
- head: `head-4-7-{normal,easy}-lipE-catch-*` after the same Left: `{"x":43080,"y":9380,"grounded":true}`: he stands on the ledge's line,
  his paw at the rock's face. Nothing drawn changed.
- Rough, named (the drawing, not mine): under a lip the drawn face is undercut 40-90 px, so a slot shows between the rock face and the
  catch ledge's cliff, from the ledge's top down (the backdrop and a dark gap); he now stands over its top edge, his feet on the
  ledge's mossy cap. Closing that slot is a drawing job (the lip face, or the ledge's start at the face).

## Found, not mine
- levels.test: 4-7's flags more than 2,300 px apart (DIRECT-47's data, being laid on the runs now).
- 4-7 kid Normal runs under the 2-minute floor (`under the floor 6`, median 120 s) now that nothing stalls him: 4-7's time (DIRECT-47).
- The drawn slot under each lip (above).
- `fell back down from here N times` names the route's best point, not where he fell: it sent cause 3 to the vine (firsttimer.ts rescue note).

## Learned
- When something is drawn as solid, its solid shape should come from the drawing's own numbers (one object both read), or the two drift.
- A bot rule's guessed cause is a print away: one FTDBG line on the two press rules named the real one in a minute.
- A still of something fast must hold the world for the capture (the engine's pause): at 600 px/s he moved 270 px while it was taken.

## Hours and cost
Started 4:08 PM ET; checkpoint (1) red 4:23 PM; (1)(2)(3) 4:36 PM; jobs 1-3 reported 5:11 PM (about 1 h 05 m; budget 1 h 30); job (4) reached me 5:12 PM, sized to the lead 5:14, bar green at b8dcf2f3e 5:46 PM (about 35 m; budget 45 m); report 6:03 PM (hard stop 7:00 PM). Cost: get_session gives no figure (REPORTED: none shown).
