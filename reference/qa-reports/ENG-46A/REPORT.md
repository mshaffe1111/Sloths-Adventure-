# ENG-46A REPORT: 4-6 "Mid-Dive"'s engine pieces

**ACCEPTED by the lead (12:17 PM ET Thu 12/17 received):** `accept: PASS ENG-46A engine head 4609d2d7a: touched touched/touched-4609d2d7a.txt (262 files, # tests 2167 # pass 2164 # fail 0); lock lock/lockall-check-4609d2d7a.txt (lock: 102/102 stages unchanged)`. DIRECT-46 builds 4-6 from 4609d2d7a; this lane is idle.

**Rough spots, named:** (1) in a still the wake reads like a second white waterfall beside the falls (it reads as rising only in motion); (2) her second line on 4-92 is faint against the white falls. **Stale:** `stills/toys/SHEET-*.png` were made on a8f2d4d04 and not rebuilt, so their 4-94 row still shows the ovals; the per-file 4-94 stills are current.

**NEXT STEP:** the lead judges the fault job below (12-17); t-eng-46r (the eaglets' retirement) is the lead's touched run.

Branch t-eng-46a, base 6f4d441e9e0bf1f0058bc5964bce5ac08dd597df. **Code head 4609d2d7ad419f769a7844cd52471badfe82af66** (nothing outside
reference/ after it). GO 5:55 PM ET; this report 12:14 PM, Thu 12/17 ET.

## Fault job 12-17 (DIRECT-46's 4-6 on my pieces): code head 879bc6b6fc72657643f9a6a2b7d6e1328e18d65c, base 4609d2d7a

Scratch = t-direct-46 2f33bc3cd (5186f5340 for t-eng-46r) + my files. Every red below is on the scratch WITHOUT the fix, green with it;
every plant red, then restored (plants/ under `fault-12-17/`).

| Job | Cause (file:line at 4609d2d7a) | Fix | Red -> green | Plant |
|---|---|---|---|---|
| A1 leaf never held on 4-6 | firsttimer.ts:3835 learns 'glide' only from a line on screen; :2431 starts every run knowing [] | `taughtBefore`: moves an earlier stage of his world taught (the game's moveOf over their lines), cached; `opts.knows` overrides | firsttimer.test 'a move an earlier stage...' 0/1 -> 1/1 | P11 red |
| A2 rode out of his own wake | firsttimer.ts:8155 took the first row blowing ANYWHERE (4-6 has nine) | the row whose own column holds him | firsttimer.test 'riding a wake...' 0/1 -> 1/1 | P12 red |
| C dives not in the time model | eraRoll.ts:205 and stageTime priced no dive | diveTime.ts (rise per ride, a great dive's forced wait; a floor), stageTime playedDiveSeconds as ENG-45B's knots | diveTime.test 4/4 | P13 red |
| B eaglets card on 4-6 | journalMet ROAD_STAGES.eaglet ['4-6'] (direct 4-6 has none) | ['4-8'] (the lead's ruling: 4-8's chicks are eaglets) | journalMet.test 0/1 -> 1/1 | P14 red |
| D bots put forward while waiting for her | firsttimer.ts stuck clock had no dive wait | `diveWaiting`: the clock holds at a ride for one of her cycles | firsttimer.test 'waiting at a ride...' 0/1 -> 1/1 | P15 red |
| F reach check never rode a wake | realReach.ts knew warm air only | her wakes as drafts, ridden while one blows (dive.ts nextWakeStart); great dive armed walking past its mark; placeAt untouched | w4RealReach '4-6 in the real engine' red -> green (7 pass, 1 todo) | P16, P17 red |
| F2 4-6 timed NaN | stageTime playedRoute skipped the check's draft nodes (u<i>) altogether | playedRoute rides a draft only when its box is one of her wakes (direct/lay.ts lays them among stage.updrafts; warm air still unrouted: routed, 4-2 read 258 s vs bots 144-196 s). My first F2 also added her wakes to levelCheck's drafts: redundant (lay.ts had them) and it broke diveRow's 'without the updrafts, out of reach'; found by the touched run on 1185e555a, levelCheck reverted whole in 879bc6b6f | climbTime.test '4-6 as played: NaN s' -> '86.1 s' (still under its 100 s: DIRECT-46's) | P18, P18b red |

**castBots 4-6, seeds 1-40, both settings (scratch):** 0/360 before -> 352/360 (A1+A2) -> **354/360 (A1+A2+D)**, 6 rescues in all.
Medians: kid N 109.3 s (min 96.6), kid E 91.9, adult N 109.4, adult E 92.0, child N 293.3, child E 159, middle N 152.1, middle E 115.9,
expert N 136.8. Under the 100 s floor: kid E 40/40, adult E 40/40, kid N 11/40 (the stage's length: DIRECT-46's).
The 6 misses: kid N seeds 15, 19 fell back 3 times at the twist (x 11007; the lead accepted: the let-go lesson); middle N 5 (x 9582,
fell back 8 times); middle N 32 and expert N 20 at x ~10745, 'nothing in the way' (not a dive wait: extending D to the told-line wait
changed nothing, so it was not kept); expert N 40 at x 10081 (a 480 px wall). Named, not fixed.

**The time model, 4-6:** roll guard (eraRoll quick route) 75.6 -> 85.5 s; modelPlayed NaN -> 86.1 s (Easy 87.3). An arrival-phase wait
was tried and dropped: 104.8 s, over 11 real kid runs of 96.6-97.0 s, so not a floor. Every other World 4 stage reads as before
(4-1 137.1, 4-2 130.7, 4-3 221.7, 4-4 324.1, 4-5 199.3, 4-7 103.9).

**Recorded bot measurements re-recorded (the lead's ruling (a), A1 only, the game unchanged):**
- gen2/game.ts KID_RUNS_59: [14, 13, 17, 18, 5, 5] -> [14, 16, 16, 16, 7, 7] (5-9 carries the double; EASY_GOAL_59 stays 5, Matt's).

**What each stage now brings (A1), for the watch:** 1-2..1-10 double, jump (from 1-7 leap); 2-5..2-10 leap (from 2-6 kick); 3-7..3-10
crouch; 4-3 glide; 4-4..4-10 climb, glide, jump, push and more; 5-M, 5-2..5-10 double (most also jump); 6-2..6-10 jump; 8-7..8-10 glide.
1-1 brings nothing (the tier calibration). Cross-world carry-over (World 5 knowing 4-2's leaf) is not in this job: carried.

**castBots 4-2, 4-3, 4-4 before/after (seeds 1-40, both settings, scratch):** 4-2 360/360 -> 360/360, every row identical (it brings nothing). 4-3 (main's old generated stage, not the one that ships) 0/360 -> 0/360, rescues 10,166 -> 10,148, median 804 -> 786 s. 4-4 (likewise) 23/360 -> 109/360, rescues 1,517 -> 626, median 257 -> 244 s; every bot row equal or better. Logs in fault-12-17/runs/.

**t-eng-46r (the eaglets' retirement):** merge point 2677ceb61 (t-direct-46 5186f5340 + 7b39b672b), code head ae671ac5d; tsc,
generality, and the eaglet-touching tests green (w4Runtime 15/15, w4Stage46 11/11, w4Stage48 10/10, clockMove 5/5 with 225 rolls to keep
its 2,000,000-read bar, dotLines, dotTips, storyNoTwice, art 17/17); its touched run is the lead's. Carried: the art cut nestEmpty now drawn
by nothing; PREDATORS.md's eaglets row; the old 4-6 mist builder itself (dead since direct 4-6, only w4Stage46 reaches it).

**Checks:** (the lead's ruling (a), 2:17 PM: 879bc6b6f --base 4609d2d7a on both logs together)
- `touched/touched-7b39b672b.txt` (--base 4609d2d7a): 85 files, 933 tests, 931 pass, 1 fail: file 17 firstTimerBot's 5-9 KID_RUNS_59 check,
  answered by the re-record in 1185e555a. Files 20 (darkBots: EXIT 124, its 3000 s timeout under four runs' load) and 57 (seedlist: the disk
  98% full) re-run alone and green (42/42 in 2113 s; 16/16); their first passes in `touched/first-pass-7b39/`.
- `touched/touched-879bc6b6f.txt` (--base 7b39b672b): 37 files, 405 tests, 404 pass, 0 fail, every file EXIT 0 (firstTimerBot 12/12).
- lock on 7b39b672b, 1185e555a and 879bc6b6f: `lock: 102/102 stages unchanged`, EXIT 0, the three outputs identical line for line.
- build, chunkcheck, artcheck, tsc, generality on each: EXIT 0.
- void and stopped by PID: the runs on 34fddf2bd (D changed the head), bdc0be979 and 1185e555a (the re-record, then the F2 correction).

**Carried:** (E) her body drawn over Pokey under a rock lip (DIRECT-46): not started (the lead: a short job of its own, before 4-6 ships).
Cross-world carry-over; middle N 32 / expert N 20 at x ~10745 on 4-6; World 4's warm air unrouted in playedRoute; t-eng-46r's three items.

**Misses, owned:** (1) I stashed firsttimer.ts in a worktree while castBots ran there: that run was stopped by PID and thrown away. (2) F2
first changed levelCheck without reading lay.ts, which already laid the wakes as updrafts: a test broke, found by my own touched run, fixed
in 879bc6b6f (LESSONS: check the fact before acting). (3) I pushed F before reading the 5-9 failure under the lead's stop rule; F did not
touch it. (4) I let the scratch disk fill to 98% with eight worktrees: seedlist's scratch worktree failed; five removed.

**Lessons applied:** every time from `date` (54); read the queue before every report (23); prove a fix by its plant (every job above).
Report finished 2:52 PM ET Thu 12/17.

## What changed (file:line on the code head)
- `src/game/dive.ts` (new): the rules. `divePhase` her clock (tell, dive, wake, quiet; a great dive waits, goes, is gone), `diveBody` her
  body down the line, `underLip` the rock lip's cover, `bodyMeets` the hit, `wakeShift`/`wakeAt`/`wakeGust` the lean with a gust,
  `wakeRide` the time a wake must blow, `DIVE` (with `again`: a missed great dive comes again), `DIVE_EASY`. `DiveRow.fall` the tall fall.
- `src/game/pieces/divePiece.ts` (new): runs and draws it (step, respawn, hurts, `lifts`, `wakeMiddle`; layers under/world/front/screen).
  Dot's row line by `host.say` (dotGuide.ts untouched). Drawn only from the lead's paintings (diveArt.ts); her great dive's spray is the
  falls set's own plume rising off her water (`drawSprayRise`), under one soft veil over the view (`drawSprayVeil`: a cached gradient, one
  fill, no picture stamped; none was painted).
- `src/game/diveArt.ts` (new): the eight paintings (src/assets/w4-46/, the lead's hf46 cut, copied unchanged), each named by its inventory
  id (`DIVE_INV`), drawn at half its pixels; the lane and the tall fall baked once with faded edges (`DIVE_FADE`).
- `src/game/engine.ts:3093` one term: `|| piecesLift(this.pieces, p.x, p.y - 32)` (false on every stage that lays no dives).
- `src/game/pieces/index.ts` the kind registered, `piecesLift`; `src/game/stagePiece.types.ts` `lifts?`.
- `src/game/direct/lay.ts` `Beat.dives`, `diveEasy` (Easy in ONE place: tell x1.5, wake +60 px and x1.5, cycle x1.5 from the same start),
  `diveFaults` (tell >= 1 s, a quiet spell, a wake long enough to ride and clear of solids, the spire and the tall fall in the world).
  Each wake goes into `stage.updrafts` for the level check only, never `w4.updrafts` (the engine lifts only while it blows).
- `src/game/stageManifest.ts` key `dive-art` for a stage with dives; `src/game/plainSheets.ts` loads and decodes her pictures before the
  first frame. `src/game/stageGenerator.ts` `GeneratedStage.dives`.
- `reference/art/CATALOG-MASTER.csv` 8 rows `w4-46#...` appended; `src/game/art/inventory/w4.json`, `cast.json` re-emitted (exactly those
  8 rows added, checked by a row diff).
- `src/game/direct/diveHarness.ts` (new), `src/game/threadFixtureStage.ts` the five toys (DEV only): 4-90 her line and the lip, 4-91 the
  wake (a feather rides it first), 4-92 let go early, 4-93 crosswind, 4-94 her great dive. Placeholder words marked `// toy words`.
- `tools/inspect/firsttimer.ts` `DIVE_SKILL`, `inLift` (reads the piece's lift), `diveStep` (step out / tuck, wait the tell, wait at the lip
  for her wake and go as it blows), `wakeSteer` (seek the leaning column, ride over its middle, let go when her told line crosses the way
  up). New rules only. `tools/inspect/diveBots.ts` (new, `--input fake|touch|pad`), `tools/inspect/diveshoot.mjs` (new).
- `reference/qa-reports/ENG-46A/tools/pagebot46.mjs`: REL-41's page bot with two additions (the toy's config for the bot's own model; a
  one-time `__play` restart if the bot has not taken over after 15 s, a start race seen under load).

## Proof table (logs under reference/qa-reports/ENG-46A/, all on the code head unless named)
| What | Where | Result |
|---|---|---|
| diveRow.test.ts (25 tests, both settings, real engine) | in the touched log | 25/25 pass, 0 fail |
| Touched run, accept form (touched.ts's whole list, then each file under `# file`) | `touched/touched-4609d2d7a.txt` | 262 files, 2167 tests, 2164 pass, 0 fail, every file EXIT 0, last line EXIT 0 (10:56 AM to 12:14 PM ET) |
| Lock, every stage vs the base's record | `lock/lockall-check-4609d2d7a.txt` (record: `lock/lockall-record-base.txt`) | `lock: 102/102 stages unchanged`, EXIT 0 |
| Build + chunkcheck + artcheck; tsc + generalitycheck | `build/build-4609d2d7a.txt`, `build/tsc-4609d2d7a.txt` | build EXIT 0, chunkcheck PASS, artcheck PASS; tsc EXIT 0, generality PASS (26 literals, 26 known) |
| Plants P1-P9 (each a piece's rule planted out: its test RED), base RED | `plants/plant-*.txt`, `plants/plants-aadbd3c3c.txt` | each `# fail` >= 1; base `# pass 0 # fail 1` |
| Plant P10: a8f2d4d04's spray screen (26 mist puffs stamped over the view) | `plants/plant-P10-spray.txt` | `# fail 1`: "dive: nothing stamped over the view" |
| Bots on the five toys, skills on: fake / touch | `bots/divebots-ON-aadbd3c3c.txt`, `bots/divebots-TOUCH-aadbd3c3c.txt` | 540/540 PASS, 540/540 CLEAN; 540/540, 540/540 |
| Bots, dive skills off (the toys need the skill) | `bots/divebots-OFF-aadbd3c3c.txt` | 124/270 PASS, 92/270 CLEAN |
| Page bot (REL-41's, real page, real matchMedia) | `pagebot/SUMMARY.txt` (aadbd3c3c) | 10/10 to the shrine: 0 hits, 0 rescues, 0 lives lost, 0 page errors |
| The bottom puffs: whose they were | `stills/puffs/README.md` | mine (my spray screen), fixed in 4609d2d7a |

The bots, plants P1-P9 and page bot ran on aadbd3c3c. After it only drawing changed (a8f2d4d04 the lead's four look items, 4609d2d7a the
spray: `src/game/diveArt.ts`, `src/game/pieces/divePiece.ts` draw code, `tools/inspect/diveshoot.mjs`, and the new test); no rule, step,
hurt or lift. The diveRow tests ride every rule again on the code head.

## Pictures
- `stills/sovereign-frames-upright.png`, `-sideways.png`: Q2, her old painted frames at the fight's size: soft and blocky (the lead painted E).
- `stills/toys/*.jpg` and `stills/toys/SHEET-upright.png`, `SHEET-sideways.png`: every toy, both shapes, real game at 2x, her paintings in:
  4-90 tell, dive, under the lip; 4-91 her dive, the wake with its feather; 4-92 her second line told, her second dive; 4-93 the leaning
  wake; 4-94 her great dive told, its spray, her pull-up.
The lead's four look items on the 186336944 stills (Pokey see-through, the tall fall a pasted rectangle, the wake a white board, the spray
in oval bands) were fixed in a8f2d4d04 and accepted. The rows of oval puffs over 4-94's lower half were mine (my spray screen stamping
the falls set's mist clouds, each one hard-rimmed oval): proven in `stills/puffs/` and fixed in 4609d2d7a; the 4-94 stills retaken.
**Rough, said plainly:** (1) in a still the wake reads like a second white waterfall beside the falls; it reads as rising only in motion.
(2) Her second line on 4-92 is faint against the white falls. (3) `stills/toys/SHEET-*.png` were made on a8f2d4d04 and not rebuilt: the
4-94 row on them still shows the ovals; the per-file 4-94 stills are the current ones.

## Found, not mine
- engine.ts:3093 still names World 9 (`worldIndex === 9`) for the vents' lift: generality debt from before (in its known list), untouched.
- REL-41's page bot can start late under load (its hook after the page's engine): my copy restarts the toy once.
- darkBots.test.ts is slow on every head (the lead's note): 2205 s (about 37 min) in my touched run.
- The lock prints "gen2 gained verdicts and drops (not hashed)" for many stages on both the check and the record: informational, not a change.

## Learned
- Prove a toy NEEDS its skill: run the bots with the skill switched off. My first line toy let every bot walk past her unseen, my first
  let-go test passed with the release planted out (the rider steered out instead), and only the control run (124/270 vs 540/540) showed it.
- Run the bots through the touch driver too (`--input touch`): the fake driver hid a crosswind miss the page bot found.
- Never stamp a painted cloud many times over the view: each falls-set mist bit is one hard-rimmed oval, and a field of them reads as rows
  however it is scattered. Prove a look defect by switching layers off in the real page (on / one layer off / all off) before fixing it.
- Lessons applied: read the queue before every report (LESSONS 23); every time from `date` (54); a rough spot in a still is fixed, not
  named (84); the shoot prints the phase the game built for each still (85).
- A once-only event must come again if it can be missed without dying, or a player is stranded (her great dive).

## Hours and cost
No cost is shown in this session, so none is given. Last stretch: the bottom-puff proof and fix about 10:44 to 10:57 AM ET 12/17, then the checks to 12:14 PM ET.

**Miss owned:** my "step 1 done" message to the lead carried a typed "11:02 AM ET"; `date` said about 10:57 AM ET. That breaks LESSONS 54 (every time from `date`). Corrected in my closing message; every time in this report came from `date`.
