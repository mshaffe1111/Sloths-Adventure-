# ENG-FALL: no walk-under slot is laid (1-1's finale, 4-1, 4-6), fixed where each is made

## EXACT NEXT STEP (12-13, ENG-FALL2 stopped at the 8:09 PM ET hard stop, the lead's plan approved 7:29 PM)
Code head **87b913b618d346151aaaf3e984ec9aabed533134** (one test file on 5292ced97). Steps 1-4 and 6 of the 12-12 list below are DONE (section
"12-13 (ENG-FALL2)"). LEFT, the 12-12 step 5 unchanged: **castBots base db2b3351a and head 87b913b61, 1-1, 4-1, 4-6, seeds 1-12, both settings,
every bot** (`npx tsx tools/inspect/castBots.ts --stage <s> --seeds 1-12 --setting both --par 4 --rows <file>` in a clean worktree of each,
one run at a time), then `python3 logs/1212/castcmp.py <base rows> <head rows>`: any stage worse on the head -> STOP and send the lead the stage
and seed first. Worktrees used tonight: /home/user/wt-base (db2b3351a), /home/user/wt-head (87b913b61), node_modules symlinked; a new
container re-makes them. Then the head is accepted by hand against the inherited base logs (accept.ts FAILs on their `# fail` lines by design).

## 12-13 (ENG-FALL2, brief briefs-1213/eng-fall2.txt): steps 1-4 and 6
Start 4:09 PM ET (date). Opus 5.5, high. Logs: `logs/1213/`.
- **Step 1, what changed:** src/game/gen2/darkBots.test.ts `seamRun` (:240-254): roll 6 -> **roll 29**, its comment and the GREEN test's name
  (roll 29's 25 px seam, an 11 px step); ASSERTIONS UNCHANGED. seamscan.mts could not run (readyDraft throws: 3-1 has no draft row since
  READY-31-a), so its twin on the dark toy as the test plays it: `probes/seamscanToy.mts` (onDarkToy, adult Normal, the plant, then the unplanted
  run against the GREEN bar, and the planted worst rim's piece and the piece past it). Rolls 1-120 (`EXIT 0`, seamscanToy-cfbacc3c-1-120.txt):
  only two bite. **29**: `planted worst 33 | rim 593,5857 dir 1 on 413-593@5857 x33; past: 618-834@5868 gap 25 rise -11 | unplanted crossed
  29 unlit 0 loop 1 end shrine GREEN-OK` (the way on, 386-948 @6016, under the seam). **81**: rise -14 across 1 px, planted 27, unplanted
  loop 10: fails the GREEN bar. The lead ruled (4:42 PM): a clean one, else 29 with its rescue named.
- **CARRIED (the lead's list; named in the test comment, no assertion reads it):** roll 29 UNPLANTED, the adult on Normal stands turning at
  x 527-550 on 413-593 (y 5857) from t 71.5 for 20 s and is RESCUED: stuck `in a dip 173 px deep, the way on is 96 px down` (FT_FRAMES 71-74:
  meant right/left flips every ~0.3 s on piece 165). The GREEN bar (crossed, unlit, loop) passes; the run is not clean.

| bar item | counts line | log |
|---|---|---|
| tsc | `EXIT 0` | tsc-head.txt |
| generalitycheck | `generality check: 97 engine files (310 exempt under the engine folders), 26 literals, 26 known` `PASS` EXIT 0 | generality-head.txt |
| the seam pair on the head | `ok 1 ... roll 29's 25 px seam` `ok 2 ... (noSeamWalk, the plant)` `# pass 2 # fail 0` EXIT 0 | darkBots-seampair-head.txt |
| PLANTED: the GREEN test with noSeamWalk on | `not ok 1 ...` `'no rim gone over again and again (the most over one rim: 33)'` `# fail 1` EXIT 1 | darkBots-seampair-planted.txt |
| step 2: the ONE new code head | 87b913b618d346151aaaf3e984ec9aabed533134, pushed [skip ci] 4:48 PM | — |
| step 3: touched vs 0a859a10, 557 files (the same list as 12-12), one file a process, 4 at a time, 3600 s a file, clean worktree, 4:48:57-7:12:19 PM | `touched: 554 passed, 3 failed, 0 not run (of 557 files)` `# all files: tests 4241 pass 4230 fail 7` EXIT 1. darkBots.test.ts `# pass 42 # fail 0` | touched-87b913b618d346151aaaf3e984ec9aabed533134.txt (order: touched-order-87b913b61.txt) |
| the 3 FAILED, INHERITED, each against its base log | stumps `not ok 1 - a log on a stump is thin...` `# pass 2 # fail 1` + support `not ok 2 - a stone step seated on a deep bank...` `# pass 1 # fail 1` = base's `not ok 1`, `not ok 5`, `# pass 3 # fail 2` (logs/1212/mixer-base-db2b3351a.txt); validate `# pass 38 # fail 5`, not ok 16, 40, 41, 42, 43 = logs/1212/validate-base-db2b3351a.txt line for line | (in the touched log) |
| step 4: lock vs db2b3351a (base record re-made tonight, `lock: wrote 3264 builds of 102 stages` EXIT 0) | `lock: 98/102 stages unchanged` EXIT 1 (by design: it lists what moved): 1-1 (platforms, collectibles, proto.dress), 3-1 (platforms, zones, gen2, proto.gen2, vines), 4-1 (platforms, proto.catches, proto.kitDecor, proto.dress), 4-6 (platforms, proto.catches) ONLY = as expected and = 5292ced97's | lock16-87b913b61.txt, lock16-base-db2b3351a.txt |
| step 5: castBots | **NOT RUN** (the hard stop; the lead's plan, 7:29 PM): the EXACT NEXT STEP | — |
| step 6: accept.ts (t-eng-accept b70dfd33d) | `accept: FAIL ENG-FALL engine head 87b913b61: RED touched logs/1213/touched-87b913b618d346151aaaf3e984ec9aabed533134.txt does not end green: `# fail 1`; lock logs/1213/lock16-87b913b61.txt (lock: 98/102 stages unchanged)` EXIT 1 (7:42 PM). As expected, by design: it found the touched log covering all 557 files and the lock line, and stops at the first inherited `# fail 1` (stumps); it reads no inherited line yet (STATUS Next, tools). The lead accepts the three by hand against the base logs above | accept-87b913b61.txt | — |

Learned: a planted test pinned to a roll loses its case whenever a lay rule moves that roll; find the roll by property with a probe on the toy
the test plays (seamscanToy.mts), and read the unplanted run's stuck list, not only the test's own bar (roll 29's rescue passes the bar).
Hours: 4:09 PM to 7:44 PM ET (date), against 3 h; the touched set took 2 h 23 min of it, the lock 2 x ~13 min. Cost: get_session gives none.

## 12-12 EXACT NEXT STEP (ENG-TOOLS stopped on the lead's ruling (B), 10:09 PM ET; steps 1-4 and 6 DONE 12-13 above, step 5 is the next step)
Code head **5292ced978231581ab7490f471be4749937c6ba1** is NOT accepted: one red of its own is left, and castBots has not run on it.
1. **Re-point darkBots' seam plant** (src/game/gen2/darkBots.test.ts, `seamRun` and the two tests on it: "a seam he walks over is no way down"
   GREEN and "a seam read as a way down (noSeamWalk, the plant)" RED, assertions UNCHANGED). Its toy, draft 3-1 roll 6's seam, was a
   walk-under joint (e2151c7aa: rise 16 across a 20 px gap at y 8027/8011; rise 20 across 9 px at y 10114/10094), which the band rule now
   refuses (RealPlay on 3-1 Normal: rises 16 and 20 FELL at gaps 0, 9, 20; logs/1212/riseprobe-gap-3-1.txt), so on 5292ced97 the plant has
   nothing to bite: `not ok 10 ... one rim gone over again and again (the most over one rim: 1; unlit [])` (passes on e2151c7aa). Find a
   draft 3-1 roll whose seam is a WALKABLE step (rise <= 14, the way on under it) with reference/qa-reports/ENG-DARK/probes/seamscan.mts
   (the file's own header names it), on the current head; point `seamRun` at that roll; fix the comment's coordinates; both tests green,
   and the RED one red with `noSeamWalk` (it is the plant). The lead accepted this in kind (10:09 PM).
2. Commit it as the ONE new head; push.
3. On that head, in a clean worktree, one long run at a time: the touched set vs 0a859a10 (tools/team/touched.ts; 557 files tonight), ONE
   FILE A PROCESS, 3600 s a file (darkBots takes ~31 min under load), the log written the accept.ts way (first line `# touched <hash> base
   0a859a1022f99e84c76820bcabb83c10df841cf8`, `# file` lines, each file's TAP, `EXIT n`; the assembler used tonight:
   reference/qa-reports/ENG-FALL/logs/1212/assemble.py). Expected reds, INHERITED (the lead accepts them by hand against their base logs,
   logs/1212/mixer-base-db2b3351a.txt and validate-base-db2b3351a.txt): src/game/mixer/stumps.test.ts, src/game/mixer/support.test.ts,
   tools/validate/validate.test.ts. Any other red: trace it the same way (base, e2151c7aa, head).
4. The lock on that head vs db2b3351a (`lockall --layouts 16 --check` against a base record): expect `98/102`, moved 1-1, 3-1, 4-1, 4-6 only.
5. castBots base db2b3351a and head, 1-1, 4-1, 4-6, seeds 1-12, both settings, every bot (`--par 4 --rows`), then the compare
   (logs/1212/castcmp.py): any stage worse on the head -> STOP and send the lead the stage and seed first (the lead's rule).
6. `npx tsx tools/team/accept.ts t-eng-fall <head>` (from t-eng-accept, or once it is merged): its line in the report; the inherited
   reds make it FAIL on `# fail` lines by design until accept.ts reads an inherited line (STATUS Next, tools): say so, with the base logs.

Base 0a859a1022f99e84c76820bcabb83c10df841cf8. Branch t-eng-fall. Opus 5.5, high. Start 6:30 PM ET (date); plan sent 6:41 PM; the lead's
rulings 6:42 PM (A: engine.ts untouched; B: the physical band, proven first in RealPlay) and 7:06 PM (ruling A on the stop: fallJoints on
the finished stage, with fallValidate as the condition). Budget 2 h from 6:28, hard stop 9:28 PM.
FINAL CODE HEAD: 8ee4c43f5c00c39b46d65af39935d931e09d9119 (later commits add only the calibration recommit, tools and logs). Every push
[skip ci], the final included (the lead's rule tonight).

## 12-12 (ENG-TOOLS, brief briefs-1212/eng-tools.txt job 2): made mergeable
Start 3:27 PM ET (job 1's push). CODE HEAD **5292ced978231581ab7490f471be4749937c6ba1** (2858ab855's fix, the rebuilt 3-1 list db26fe4ae, the towerWallNormal fixture a3873cd05, 3-1's seeds 5 and 7 appended 5292ced97; later commits: logs and this report only). Logs: `logs/1212/`.

### What changed (on top of ENG-FALL's 80045379f)
- **a. main db2b3351a merged** (5f27161e0): clean, no conflict. The one code file both sides changed, src/game/levelCheck.ts: main's bead-room
  light (ENG-38C) and ENG-FALL's STEP_WALK/walkUnder are disjoint hunks, auto-merged; tsc 0.
- **c. tools/inspect/firsttimer.ts `placeAt`: a put-somewhere clears a pending puzzle-room wait.** The 4-1 expert Normal seed 10 strand
  (trace below) was this bot fault, not the halfway step. New test `tools/inspect/rescueWait.test.ts` (rolled unit in rolled.units.json).
- **d. tools/inspect/eraRoll.ts guardRoll: `checkRoll(st)`** (ENG-QUICK's `{ slots: false }` hold removed). With the slot rule on, rollGuard
  went red on the 3-1 tower slot ENG-FALL had listed for tomorrow (roll 217225 x397), live on main too. Fixed where the tower lays it:
  - `src/game/walkBand.ts` (new): SLOT, STEP_WALK, walkUnder moved out of levelCheck.ts (which re-exports them), so the tower reads the one
    definition with no tower <-> levelCheck import loop; tools/perf/chunkplan.mjs puts it in the stagekit layer beside levelCheck.
  - `src/game/gen2/tower.ts` `slotted` (the down tower's own no-slot rule, applied by fair, merges and the mend): also refuses a catch whose
    end meets other wood's end, or lies within SLOT.walk (60, ENG-SLOT's RealPlay measure: <= 60 walked straight across, >= 70 fell) of it,
    in the walk-under band, either way round. The tower then lays a legal catch with its own checks and down invariant.
  - New test `src/game/gen2/towerBand.test.ts` (in the suite glob).
  - FIRST TRY, TAKEN OUT (the lead was told, 5:17 PM; ruled A): marking the tower's catches for ENG-FALL's post-lay fallJoints (105060ce1).
    seedlist 3-1 --check refused **seed 87 Easy** ('no way to the exit ... the lowest the floor at y 6964'): base PASS, e2151c7aa PASS,
    105060ce1 FAIL. fallJoints lowered catch 520-700 @6943 to 6964 beside a stone, then CASCADED along the storey (56-520, 0-56) and closed the
    way down; moving only the first bough left a new slot. A post-lay pass cannot see the tower's vines and invariant (logs/1212/finishprobe-3-1-s87.txt).
- **walkUnderSlot.known.json**: 32 (main) -> 0 (ENG-FALL's emptying kept through the merge); it never grew.

### The touched run on db26fe4ae (557 files, 30 min per file): what it found, and what was done
`touched: 551 of 557 PASS` (tout logs per file; the final run on 5292ced97 is the one accept.ts reads). The six not green:
- **src/game/gen2/towerWallNormal.test.ts** `not ok 2 ... Easy runs an end on into the right (mirrored) wall by rule 4d: []` — MINE (passes on
  e2151c7aa). Entry 3's mirrored Easy lay held a catch 526-697 @10590 16 px over its neighbour 312-492 @10606 across a 34 px crack: a
  walk-under joint the band rule now refuses; the re-lay no longer needs rule 4d there, so the test's CONTROL lost its shape. Fixed the test's
  own way (the lead's (a)): reference/qa-reports/ENG-31FIX/probes/find4dNormal.mts on db26fe4ae with the TEMP __towerDump hook (never committed):
  `entry 30 seed 164: as dumped: easy 4d 1, normal 4d 0; mirrored: easy 4d 1, normal 4d 0  <== FITS`; fixture
  towerWallNormal.entry30.fixture.json, ASSERTIONS UNCHANGED, `# pass 5 # fail 0` (a3873cd05; logs/1212/find4d-db26fe4ae.txt).
- **tools/engine/libstage.test.ts** `not ok 4 ... 3-1 seed 5: clean on both = listed / true !== false` — MINE (green on base): the in-order rebuild
  did not re-search, and on the new tower seed 5 (and 7) are clean but were unlisted. Swept 1-292 on db26fe4ae with the list's own keep rule
  (4 workers): **kept 234 of 292** (the finish probe refused 57); every one of the 100 listed seeds kept. Seeds 5 and 7 (the only ones in
  libstage's range 1-12) ADDED after the 100, index 100 and 101, no index moved (the lead's (i)): `combined 102 of 102 ordered seeds`
  (5292ced97). Lock 3-1 vs db26fe4ae, layouts 16: `lock: 1/1 stages unchanged`. **Named plainly: 132 more kept seeds in 1-292 are unlisted** —
  some stale from before ENG-FALL (the list was written when its search kept 100 by seed 292), some new on this tower; which is which is
  unknown without a base sweep. On the lead's STATUS Next ('3-1's list against its keep rule: list size, CI minutes, who owns it').
- **src/game/mixer/stumps.test.ts, src/game/mixer/support.test.ts** — INHERITED: red on main db2b3351a alone, `# pass 3 # fail 2`
  (logs/1212/mixer-base-db2b3351a.txt); on ciTests.known.json (not in CI); fixed on ENG-CI's 9649a7bfd, which rides 3-9 with this (the lead).
- **tools/validate/validate.test.ts** `# pass 38 # fail 5` — INHERITED: the same 5 on main alone (logs/1212/validate-base-db2b3351a.txt); on
  ciTests.known.json.
- **src/game/gen2/darkBots.test.ts** — my per-file timeout (1800 s) under load; the final run gives it 3600 s.

### The touched run on 5292ced97 (INFORMATION, the lead's (B): not an accept run)
`touched: 553 passed, 4 failed, 0 not run (of 557 files)`, all files `tests 4241 pass 4229 fail 8` EXIT 1 (logs/1212/touched-5292ced97...txt, the
accept.ts format; one file a process, 4 at a time, 3600 s a file; started 9:17 PM, ended 10:49 PM ET). The 4 red, each with its base result:
- src/game/gen2/darkBots.test.ts `# tests 42 # pass 41 # fail 1` (not ok 10, the noSeamWalk plant) — MINE, passes on e2151c7aa: the EXACT NEXT STEP 1.
- src/game/mixer/stumps.test.ts, src/game/mixer/support.test.ts — INHERITED: base db2b3351a `# pass 3 # fail 2` (mixer-base-db2b3351a.txt).
- tools/validate/validate.test.ts `# pass 38 # fail 5` — INHERITED: base the same 5 (validate-base-db2b3351a.txt).
Lock on 5292ced97 vs db2b3351a: `lock: 98/102 stages unchanged` (1-1, 3-1, 4-1, 4-6; lock16-5292ced97.txt). castBots: NOT run (ruled).
accept.ts on it (t-eng-accept b70dfd33d, no flag), as expected while darkBots is red: `accept: FAIL ENG-FALL engine head 5292ced97: RED touched
logs/1212/touched-5292ced978231581ab7490f471be4749937c6ba1.txt does not end green: `# fail 1`; lock logs/1212/lock16-5292ced97.txt (lock: 98/102
stages unchanged)` EXIT 1 (it found the log covering all 557 files and the lock line; it stops at the first `# fail 1`).

Hours: job 2 from 3:27 PM to 10:52 PM ET (date), against a 2 h budget; the lead moved the stop three times (7:45, 10:00, 11:30, 1:30) and
ruled (B) at 10:09 PM. Where the time went: the 3-1 tower fix and its two tries (~1 h), seedlist 3-1 checks and the list rebuild (~2 h, the
check is 70 min in one process: run it in 4 parts), the touched set three times (~3 h: the first on 105060ce1 stopped, then 557 files twice).
Cost: get_session gives no cost field; the lead reads it from its view.

### Step c: the trace (logs/1212/trace/)
4-1 expert Normal seed 10, head 5f27161e0 vs base db2b3351a, FT_TRACE + FT_FRAMES, and the stuck list with y:
- He crosses the halfway step (2208-2276 @4712) and the plank (2005-2208 @4699) cleanly on EVERY pass (frames: 33.13, 230.33, 311.97, 362.73 s).
- The "fell back down from here 8 times" spots are x2068 and x2138 at **y 400** (the cliff top beside the shrine at 2298,400), not at the
  step 4,300 px below: ENG-FALL's report read them by x only. Base has the same y 400 fall-back (x2044).
- The strand: 277.67 s he drops into the knot-pulley room's box (a 3 s puzzle wait starts); 277.87 a rescue sets him on the shrine ledge
  2138,400; 280.70 the STALE wait puts him back past the room at 2658,4111 (3,700 px down: `STAND 2658 4111 at placeAt <- intend:3814`).
  He climbs again, the same spot's fall-back finds no rescue point further on, and he is stranded at 448.2 s. Base never met it only
  because its walk-under slot dropped him 1,931 px at 33 s, so its timing differed.
- Fixed: `stranded 448.2, rescues 1` -> `shrine 278.4, rescues 1` (base: shrine 425.8, rescues 2).
- Found, not mine (the lead has it, 4-3's pieces): **the bots have no frond / patience skill**; 4-1's cliff-top fern bridge appears only
  for a sloth who stands still, so every tier crosses it only by rescue: why 4-1 is 0 passes for every bot on main.

### Proof so far (logs/1212/; code head 2858ab855 unless named)
| bar item | counts line | log |
|---|---|---|
| tsc | `npx tsc --noEmit -p .` exit 0 | inline |
| tower tests (tower, towerBand, walkUnder, walkUnderSlot, legs, legsHome, legsLay) | `# tests 99 # pass 99 # fail 0` EXIT 0 | tower-tests-2858ab855.txt |
| PLANTED: the band rule out of `slotted` | towerBand.test FAIL, listing base's joints (normal L9 floor 688-892@9541 -> shelf 505-685@9523; L11; L13; L14 x3; easy L11, L13, L14; roll 217225 x397 and x518) | towerBand-planted.txt |
| rescueWait.test (step c) | head `# pass 1 # fail 0`; planted (firsttimer.ts of 5f27161e0) `# fail 1`: `put back past the room at [{"x":2658,"y":4111,"t":3.03}]` | rescueWait-head.txt, rescueWait-planted.txt |
| rollGuard, slots ON | `# tests 36 # pass 36 # fail 0` EXIT 0 (e2151c7aa, before the tower fix: 35/36, 3-1 roll 217225) | rollGuard-2858ab855.txt, rollGuard-e2151c7aa.txt |
| fallScan 3-1 L1-40 both settings | `fallScan: 80 builds (1 stages, layouts 1-40, both settings) in 39 s; 0 rule slots, 0 band joints, 0 errors` EXIT 0 (ENG-FALL's base: 10 / 25) | fallscan31-2858ab855.txt |
| 3-1 seed 87 finish probe | normal refuse [], easy refuse [] | probe87-2858ab855.txt |
| lock16 vs db2b3351a | `lock: 98/102 stages unchanged`: 1-1, 3-1 (platforms, zones, gen2, proto.gen2, vines), 4-1, 4-6 | lock16-2858ab855.txt |
| 3-1's moved builds = its band joints | 19 of 32 moved (Normal 1,2,4,6,8,9,11,12,13,14,15; Easy 1,2,4,7,10,11,13,14); EXACTLY the 19 builds with a band joint within SLOT.walk on e2151c7aa; none other moved. 7 are at the 6 px joint ENG-SLOT walked in RealPlay (Normal 9, 11, 13, 14; Easy 11, 13, 14); **12 are at a crack of 7-58 px** (Normal 1 gap 58, 2 gap 44, 4 gap 55, 6 gaps 20/46, 8 gap 33, 12 gap 24, 15 gap 8; Easy 1 gap 58, 2 gap 9, 4 gap 22, 7 gap 57, 10 gap 7), refused on ENG-SLOT's flat-crack measure (<= 60 walked across), not walked under a shelf in RealPlay by me; the lead kept the 60 px rule (5:33 PM) | lock16-31-moved-2858ab855.txt, band31-crack-e2151c7aa.txt |
| seedlist 1-1 --check (105060ce1; 1-1 unchanged since) | `seedlist 1-1: PASS (161 seeds, each clean on both settings)` EXIT 0 | seedlist-1-1-105060ce1.txt |
| seedlist 3-1 --check (4 parts) | finish probe 0 of 100 refused; verdicts refuse 0 of 100; FAIL: 7 stale plans (seeds 10, 32, 91, 177, 219, 221, 276: `replay differs from its search ... rebuild the list`) and seed 221 4.1 s quiet (line 4 s): the list is REBUILT, below | seedlist-3-1-p*-2858ab855.txt |
| 3-1 list REBUILT with the tool, order kept (seed-list.md steps 3-4: `--merge cI.json --in-order --part` x4, then `--combine` in the old order) | 99 of 100 re-laid and kept (25/25/25/24; seed 221 now quiet 3 s); **seed 91 (index 19) dropped: the finish probe refuses its re-lay** on the fixed tower. Filled IN PLACE with 293 (the first new seed above the list's max 292 the keep rule passes: sweep `2 kept of 2 fresh seeds tried`, re-laid by --merge): `seedlist 3-1: combined 100 of 100 ordered seeds (16261 bytes); left out: 0`. The list is the old order but index 19 (91 -> 293); provenIndex version 43a96120 -> d68c1624. Code head db26fe4ae58a7bbd15ab175af3cb9b652cbcb745 (only the two list files after 2858ab855) | seedlist31-rebuild/ |

## What changed
- `src/game/levelCheck.ts` (beside SLOT): `STEP_WALK = 14` (engine.ts onFloor's landing catch at no assist, `14 + ASSIST.catchDrop * assist`;
  engine.ts untouched, pinned by a test that reads that line) and `walkUnder(shelf, floorTop)`: a thin solid (< WALL_H) beside a floor whose
  top is more than STEP_WALK under the floor's top and no higher than its bottom + SLOT.level. He neither walks up onto it nor meets a wall:
  he passes into or under it and falls. RealPlay (tools/engine/riseProbe.ts, logs/rise-probe*.txt): World 4 Normal, a 24 px plank at
  rise 14 stepped up; 15, 18, 20, 21, 24, 26 FELL, both ways. Easy and 1-1 (the assist adds 6) step up to 20 and fall from 21.
- **World 4 (4-1, 4-6)**, `src/game/protoStage.ts` closeGap (the catch pass's fallback when no catch fits): it ran the HIGHER plank on to
  meet the lower one; with a rise in the band (hops lay 20-60) the run-on plank's bottom lay level with the lower plank's top. Now, in the
  band, the gap is closed by **its own step halfway up** (the same 24 px branch at its drawn size, the gap's width): two steps of 13 px at
  most, which he walks up. Neither plank moves. Any other rise: as before.
- **1-1 (gen2)**, `src/game/gen2/pipeline.ts` `fallJoints`, run ONCE on the FINISHED stage (`src/game/stageGenerator.ts`, right after the
  gen2 path's finish: playFinish / w1Finish / buildGen2ForGame): layStage marks its soft pit floors and catch boughs (`FALL_MARKS`, weak:
  nothing written onto the stage). (1) A pit floor beside a thin piece in the band (the seam's floor, too narrow for a stair, a hop under
  the far lip, level with the near lip's 24 px log: 1-1 Normal L3, Easy L4) is LIFTED to STEP_WALK - 2 under that piece's top, only where it
  stays under every lip beside it. Lowering it would only move it out of the flag: he would still walk off its end into the hole under the
  log. (2) A catch bough part that meets a piece in the band, either way round, is laid level with that piece if that is still a catch for
  its gap (under its lip, within catchUnder's reach). Both skip a joint the check counts as held (a walk-up or a wall at the same end).
- `src/game/walkUnderSlot.known.json`: **emptied** (all 32 fixed). `src/game/walkUnderSlot.test.ts`: its "known slot is not refused" case
  used 4-1 layout 1's live slots, now gone: it plants one on that build instead (found, refused unlisted by validateStage, passed listed).
- New tests `src/game/walkUnder.test.ts`; tools `tools/engine/fallScan.ts`, `fallValidate.ts`, `fallWalk.ts`, `riseProbe.ts`, `fallshoot.mjs`.
- `reference/qa-reports/R-165.59/calibration-main.jsonl` recommitted (BOTS.md line).

### Why fallJoints moved twice (the lead was told each time)
1. In pitUnder/catchUnder (first try) it missed two base faults the 1-16 list never had, found by my 1-200 scan: **1-1 Normal L126** (a catch
   part run out past its gap, x1 + 50, against a low log 24 px under it) and **1-1 Easy L133** (a catch part against a log laid by a LATER
   section). So it became one pass after the stage is laid.
2. In layStage the lock read **97/102: 8-2 and 8-5 moved**. I stopped and told the lead. Cause: World 8's floors beside a 24 px fungus step,
   whose column w8Finish lays later and whose top is 8 px over the floor (he walks up it). Ruling A: run on the finished stage, with the
   check's held cases. Lock 99/102, World 8 identical (also platform dumps, 8-2/8-5 L1-16 both settings).

## Proof (logs in `reference/qa-reports/ENG-FALL/logs/`)
| bar item | counts line | log |
|---|---|---|
| 1. slotcheck 1-16, code 8ee4c43f5 | `slotcheck: 3264 builds (layouts 1-16, both settings) in 843 s; 0 slots found, 0 listed; 0 new, 0 fixed-still-listed` EXIT 0 | slotcheck-8ee4c43f5.txt |
| 2. HEADLINE: fallScan 1-200, 1-1/4-1/4-6, both settings, BASE | `fallScan: 1200 builds (3 stages, layouts 1-200, both settings) in 176 s; 892 rule slots, 1184 band joints, 0 errors` EXIT 1 (1-1 54/118, 4-1 582/766, 4-6 256/300) | fallscan-200-3stages-base.txt |
| 2. the same, HEAD 8ee4c43f5 | `fallScan: 1200 builds (3 stages, layouts 1-200, both settings) in 255 s; 0 rule slots, 0 band joints, 0 errors` EXIT 0 | fallscan200-8ee4c43f5.txt |
| 2b. the other live stages that lay the changed code (gen2 fallJoints) | the lock: every other stage byte-identical on layouts 1-16 (below); not scanned at 1-200 (time) | — |
| 2c. fallScan, EVERY live W1-4 stage (41), layouts 1-40, both settings (the lead, 8:15 PM) | BASE `fallScan: 3280 builds (41 stages, layouts 1-40, both settings) in 1025 s; 179 rule slots, 246 band joints, 0 errors` (1-1 15/29, 3-1 10/25, 4-1 120/156, 4-6 34/36). HEAD 8ee4c43f5 `fallScan: 3280 builds (41 stages, layouts 1-40, both settings) in 1039 s; 10 rule slots, 25 band joints, 0 errors`: ALL 3-1, identical to base (not this fix's shapes; tomorrow's list below) | fallscan-w14-40-base.txt, fallscan-w14-40-8ee4c43f5.txt |
| 2d. 3-1 layout 217225 by name | base and head the same: `2 rule slots, 2 band joints` (Normal x504 shelf 324-504 y8070; Easy x600 shelf 420-600 y8079) | fallscan-31-217225-*.txt |
| 2e. rollGuard.test.ts on code head 8ee4c43f5, slot rule ON (10 rolls a W1-4 stage) | `# tests 36 # pass 35 # fail 1`: 4-1 and 4-6 PASS (ENG-QUICK's f059af149 run: 4-1 x8, 4-6 x3); not ok 19 '3-1: every sampled roll ...': `?layout=217225: 3-1: walk-under slot at x=397: walking right on the floor x224-393 y7605, he passes under the shelf x397-577 y7582` (rollGuard builds its rolls its own way, buildRoll, so its x differs from fallScan's at the same layout number). Not this fix's shapes: tomorrow's list | rollGuard-8ee4c43f5.txt |
| 2f. the live rolls the release's rollGuard named (the lead, 7:13 PM): 4-1 L72140, 4-6 L217225, L654936, L978723, both settings | BASE: 4-1 L72140 2 rule/2 band; 4-6 L217225 2/2, L654936 0/2, L978723 4/4. HEAD 8ee4c43f5: every one `0 rule slots, 0 band joints` (fallScan builds the game's way, so x differs from rollGuard's buildRoll; the slots are gone either way) | named-rolls-base.txt, named-rolls-h4.txt |
| 2g. NOT DONE: fallScan over EVERY live stage at layouts 1-200 (the lead, 7:13/7:25 PM, received only after 9:17 PM). Done instead: W1-4 at 1-40 (2c) and the three stages at 1-200 (2); W5-10 rest on the lock (identical at 1-16) | — | — |
| 3. lock --layouts 16 vs base | `lock: 99/102 stages unchanged`: 1-1 (platforms, collectibles, proto.dress), 4-1 (platforms, proto.catches, proto.kitDecor, proto.dress), 4-6 (platforms, proto.catches) | lock16-head-8ee4c43f5.txt, lock16-base.txt |
| 3. lock 40, the three stages: the seeds that moved | 1-1 Normal 14, Easy 18 of 40; 4-1 34/34; 4-6 16/16 | lock40-moved.txt |
| 3. castBots s1-40, every bot, both settings, BOTH trees | see the table below | cast-*.txt |
| 3. validateStage (as judged, every rule on) over the FINISHED post-fix builds, 1-1/4-1/4-6 L1-16 both settings (the lead's condition) | `fallValidate: 96 builds (layouts 1-16, both settings) in 26 s; 0 with errors` EXIT 0 (my first call was plain validateStage, which reads 1-1's flown double gaps as past reach on EVERY 1-1 Normal build, moved or not: fallvalidate-plain-1-1-wrong-call.txt) | fallvalidate-judged-f8e09024b.txt |
| RealPlay at each fixed joint (no jump; 1-1 N3, E4 x2, N126, E133; 4-1 N1 x2, E1, N3; 4-6 N1, E1) | HEAD `fallWalk: 11 walks, 0 fell` EXIT 0; BASE `fallWalk: 11 walks, 11 fell` EXIT 1 | fallwalk-head.txt, fallwalk-base.txt |
| 4. Planted: the fix reverted (base) | walkUnder.test.ts on base (the helper inlined): `# tests 4 # pass 2 # fail 2` (World 4 joints, 1-1 joints); head `# pass 4 # fail 0`. slotcheck on base: ENG-SLOT's 32 | walkUnder-test-base.txt, walkUnder-test-head.txt |
| 1-1: tierBots calibration | re-run on 8ee4c43f5 and RECOMMITTED: 55 of 200 runs moved (finish, pieces, second presses; put-backs 8), all on lock-40-moved variants, none outside; no life, end or rescue moved; every verdict kept | calibration-8ee4c43f5.jsonl, BOTS.md |
| 1-1: seedlist --check | `seedlist 1-1: the verdicts refuse 0 of 161 listed seeds`; `seedlist 1-1: PASS (161 seeds, each clean on both settings)` EXIT 0 | seedlist11-f8e09024b.txt |
| tierBots.test.ts on the recommit (f8e09024b) | `# tests 9 # pass 9 # fail 0` EXIT 0 | tierBots-test-f8e09024b.txt |
| 5. tsc | exit 0 | inline |
| generalitycheck (no stage id, world or seed in engine code) | `generality check: 97 engine files (309 exempt under the engine folders), 26 literals, 26 known` PASS EXIT 0 | generality-f8e09024b.txt |
| knowncheck (no known list gains an entry; walkUnderSlot.known.json 32 -> 0) | PASS EXIT 0 | knowncheck-f8e09024b.txt |
| 5. the touched set (tools/team/touched.ts vs base: 336 files), one file per process on f8e09024b (src = code head 8ee4c43f5) | **NOT FINISHED** at the 9:28 stop: `touched: 203 passed, 0 failed, 133 not run (of 336 files)` at 9:17 PM. The first run (all 336 in one runner) was killed by the 8:10 PM container restart at 1,010+ results, 0 not ok (not counted: not nameable by file). The 133 not run are named in the log: tomorrow's first job, or the release's full set | touched-perfile.txt, touched-list-f8e09024b.txt |
| 6. stills before/after, upright and sideways | 1-1 Normal L3 x28670, 1-1 Easy L4 x28602 and its bough x28065, 4-1 L1 (joint and the halfway step), 4-6 L1 | stills/ |

### castBots (base -> head), s1-40
Each row: runs, runs that reached the shrine, passed (shrine, goal full, no rescue), stranded, out of time, passes under the floor (2:00; a climb 1:40), rescues, lives; base -> head. From the run rows (logs/castcmp.txt).

```
1-1 (base -> head): bot setting | runs | to the shrine | passed | stranded | out of time | under 2:00 (passes) | rescues | lives
  kid    normal | 40 -> 40 | 40 -> 40 | 28 -> 28 | 0 -> 0 | 0 -> 0 | 0 -> 0 | 13 -> 13 | 0 -> 0
  kid    easy   | 40 -> 40 | 40 -> 40 | 33 -> 33 | 0 -> 0 | 0 -> 0 | 0 -> 0 | 7 -> 7 | 0 -> 0
  adult  normal | 40 -> 40 | 40 -> 40 | 33 -> 33 | 0 -> 0 | 0 -> 0 | 0 -> 0 | 7 -> 7 | 0 -> 0
  adult  easy   | 40 -> 40 | 40 -> 40 | 33 -> 33 | 0 -> 0 | 0 -> 0 | 0 -> 0 | 7 -> 7 | 0 -> 0
  child  normal | 40 -> 40 | 40 -> 40 | 38 -> 38 | 0 -> 0 | 0 -> 0 | 0 -> 0 | 2 -> 2 | 0 -> 0
  child  easy   | 40 -> 40 | 40 -> 40 | 40 -> 40 | 0 -> 0 | 0 -> 0 | 0 -> 0 | 0 -> 0 | 0 -> 0
  middle normal | 40 -> 40 | 40 -> 40 | 40 -> 40 | 0 -> 0 | 0 -> 0 | 0 -> 0 | 0 -> 0 | 0 -> 0
  middle easy   | 40 -> 40 | 40 -> 40 | 40 -> 40 | 0 -> 0 | 0 -> 0 | 0 -> 0 | 0 -> 0 | 0 -> 0
  expert normal | 40 -> 40 | 40 -> 40 | 40 -> 40 | 0 -> 0 | 0 -> 0 | 0 -> 0 | 0 -> 0 | 0 -> 0
4-1 (base -> head): bot setting | runs | to the shrine | passed | stranded | out of time | under 2:00 (passes) | rescues | lives
  kid    normal | 40 -> 40 | 39 -> 39 | 0 -> 0 | 0 -> 0 | 1 -> 1 | 0 -> 0 | 314 -> 313 | 90 -> 77
  kid    easy   | 40 -> 40 | 36 -> 37 | 0 -> 0 | 2 -> 1 | 2 -> 2 | 0 -> 0 | 307 -> 309 | 28 -> 27
  adult  normal | 40 -> 40 | 38 -> 38 | 0 -> 0 | 0 -> 0 | 2 -> 2 | 0 -> 0 | 589 -> 559 | 98 -> 91
  adult  easy   | 40 -> 40 | 40 -> 40 | 0 -> 0 | 0 -> 0 | 0 -> 0 | 0 -> 0 | 333 -> 336 | 41 -> 38
  child  normal | 40 -> 40 | 37 -> 37 | 0 -> 0 | 2 -> 1 | 1 -> 2 | 0 -> 0 | 434 -> 384 | 161 -> 139
  child  easy   | 40 -> 40 | 35 -> 38 | 0 -> 0 | 5 -> 2 | 0 -> 0 | 0 -> 0 | 206 -> 186 | 49 -> 44
  middle normal | 40 -> 40 | 37 -> 36 | 0 -> 0 | 3 -> 4 | 0 -> 0 | 0 -> 0 | 199 -> 187 | 104 -> 106
  middle easy   | 40 -> 40 | 35 -> 34 | 0 -> 0 | 5 -> 6 | 0 -> 0 | 0 -> 0 | 126 -> 107 | 37 -> 39
  expert normal | 40 -> 40 | 39 -> 34 | 0 -> 0 | 1 -> 6 | 0 -> 0 | 0 -> 0 | 193 -> 197 | 106 -> 109
4-6 (base -> head): bot setting | runs | to the shrine | passed | stranded | out of time | under 2:00 (passes) | rescues | lives
  kid    normal | 40 -> 40 | 9 -> 9 | 0 -> 0 | 1 -> 1 | 30 -> 30 | 0 -> 0 | 265 -> 254 | 15 -> 15
  kid    easy   | 40 -> 40 | 28 -> 27 | 0 -> 0 | 0 -> 0 | 12 -> 13 | 0 -> 0 | 295 -> 292 | 2 -> 3
  adult  normal | 40 -> 40 | 11 -> 12 | 0 -> 0 | 0 -> 0 | 29 -> 28 | 0 -> 0 | 277 -> 276 | 11 -> 13
  adult  easy   | 40 -> 40 | 32 -> 32 | 0 -> 0 | 1 -> 1 | 7 -> 7 | 0 -> 0 | 337 -> 314 | 1 -> 2
  child  normal | 40 -> 40 | 9 -> 9 | 0 -> 0 | 0 -> 0 | 31 -> 31 | 0 -> 0 | 118 -> 125 | 7 -> 10
  child  easy   | 40 -> 40 | 31 -> 34 | 2 -> 4 | 1 -> 1 | 8 -> 5 | 0 -> 0 | 102 -> 98 | 2 -> 3
  middle normal | 40 -> 40 | 19 -> 17 | 4 -> 5 | 0 -> 0 | 21 -> 23 | 0 -> 0 | 53 -> 53 | 8 -> 3
  middle easy   | 40 -> 40 | 37 -> 38 | 8 -> 12 | 0 -> 0 | 3 -> 2 | 0 -> 0 | 54 -> 45 | 0 -> 0
  expert normal | 40 -> 40 | 18 -> 18 | 4 -> 5 | 0 -> 0 | 22 -> 22 | 0 -> 0 | 66 -> 65 | 10 -> 14
```

- **1-1: head = base** in every count and in the very seeds rescued (kid and adult rescues are main's own). Every run reaches the shrine; none under 2:00.
- **4-1: no bot passes on base either** (0/40, every tier: rocks and snakes cost rescues on main). Head beside base: lives and rescues mostly DOWN (kid N lives 90 -> 77, child N 161 -> 139, child E stranded 5 -> 2). BUT **expert Normal is stranded more: 1 -> 6 on seeds 1-40**; I ran seeds 41-80 to tell noise from a real cost: expert N 2 -> 4, middle N 4 -> 3 (cast-4-1-x4180-*.txt). Over 80 seeds expert N 3 -> 10, middle N 7 -> 7. **This is a real cost for the expert bot, NOT explained tonight.** Where: several of the new strandings (seeds 10, 16, 38, 48, 71) are 'fell back down from here 8 times' on a plank right beside a halfway step (seed 10: on 2005-2208 @4699, the step 2208-2276 @4712); others (25, 28, 62) are not. The same spot was hard on base too (seed 10 base: 'fell back down' at x2044, through with a rescue). RealPlay walks the steps up fine (fallWalk). Next step: trace expert N 4-1 seed 10 head vs base (firsttimer's move choice at the shortened plank: the higher plank no longer runs on, and 4-1's rocks are placed by plank width).
- **4-6: hard on base too** (most runs out of time on both trees); head about even, passes slightly up (child E 2 -> 4, middle E 8 -> 12, middle N 4 -> 5, expert N 4 -> 5), expert N lives 10 -> 14.

## Pictures (stills/, phone size at 2x, upright 390x844 and sideways 844x390)
Before (base) and after (head f8e09024b, the shipping code), each upright and sideways: `before-*.jpg`, `after-*.jpg`.
- 1-1 Normal L3 x28670: the seam stone was 22 px under the log's top (level with its bottom: he walked under and fell ~1165 px); now it is
  12 px under (a walk-up), Pokey stood on it, the log beside him. Reads as a low step up, no gap under the log at his feet.
- 1-1 Easy L4 x28602: the same, under a bough. And the catch at x28065 (`bough`): the catch part now lies level with the low log, one
  walkway of a branch and a log; before, the log sat 23 px over the catch's end.
- 4-1 L1: `step` shows Pokey on the halfway step, the higher plank to his left and the lower to his right: a three-plank stair of the same
  painted plank at its drawn size. `joint` shows the lower plank and the step beside it.
- 4-6 L1: the halfway step between the two planks, the same plank art, reads as a stair.
Rough spot, named: Dot's teaching card is up in the 1-1 stills (the shot's first frame keeps her line), covering some of the lower screen;
the joints are clear of it.

## For the merge
- **Remove guardRoll's `{ slots: false }` (ENG-QUICK, tools/inspect/eraRoll.ts); rollGuard passes slots ON.** (On this branch's base, guardRoll's
  checkRoll calls plain validateStage, so the slot rule is already on here; ENG-QUICK's `slots: false` is on its own branch and comes off
  when the two meet.) rollGuard on this head, slots on: see the proof table.
- tierBots' calibration-main.jsonl is recommitted here: any other branch that moves 1-1 recommits it again after this one.

## Found, not mine
- (12-12, ENG-TOOLS) **walkBand.ts's STEP_WALK is one number for every stage and setting, but the step-up is not**: RealPlay on 3-1 (logs/1212/
  riseprobe-gap-3-1.txt): Normal steps up 15 and falls from 16; Easy steps up 20 (ENG-FALL: World 4 Normal falls from 15; 1-1 and Easy step
  up to 20). So the band rule is 1 px strict on 3-1 Normal and refuses joints Easy walks. Safe (it only refuses), but it moves more layouts
  than needed: a follow-up for walkBand.ts (the lead puts it on Next).
- (12-12) **3-1's list against its keep rule**: the sweep 1-292 on db26fe4ae keeps 234; the list holds 102 (the 100, then 5 and 7). 132 kept
  seeds are unlisted: some stale from before ENG-FALL, some new on its tower; which is which needs a base sweep (STATUS Next: list size, CI
  minutes, who owns it).
- (12-12) **seedlist's count line labels every finish-probe refusal 'no way to the exit'** (seed 91's was 'the first climb-down is not an
  introduce'): split it by reason (STATUS Next, after this merges).
- (12-12) **the bots have no frond / patience skill** (4-1's cliff-top fern bridge: every tier crosses it only by rescue; on the lead's list, 4-3's pieces).
- A soft pit floor ending at a thin lip's side at ANY depth still lets him walk off its end into the hole under the lip (pitHoleFill fills
  only to earth within PIT_JOIN; 1-1 is softFalls, so it sets him back). On the lead's next list.
- The level check's slot rule sees only the flush band (bottom within 2 px); RealPlay falls from rise 15 on Normal (21 on Easy and 1-1). The
  generator now never lays the wider band on these three stages (fallScan BAND 0 at 1-200); widening the RULE was ruling B's second step
  and is NOT done tonight (time): a follow-up.
- 4-1's expert bot strands more with the halfway steps (above): the lead's call whether it blocks.

## Finding: 4-1's bots fail on MAIN too
castBots on base 0a859a10, seeds 1-40, both settings: **0/40 passes for EVERY bot tier on 4-1** (kid, adult, child, middle, expert): runs reach the
shrine only with rescues (rocks and snakes), some stranded at the knot-pulley or out of time. This is main's state, not a pass and not caused
here; head is beside it in the castBots table above.

## RESOLVED 12-12 (was OPEN): 4-1 expert Normal strandings with the halfway steps: a bot fault (placeAt's stale puzzle wait), not the step; see the 12-12 section
80 seeds (1-80): **expert Normal stranded 3 -> 10, middle Normal 7 -> 7** (base -> head). Five new expert strandings are 'fell back down from
here 8 times' on a plank beside a halfway step (seeds 10, 16, 38, 48, 71; seed 10 on 2005-2208 @4699 beside the step 2208-2276 @4712). Three
are NOT at a step: seed 25 (fell back at x898, x1021, x372, x1025), seed 28 (x2748, x1167, x1692, x1346, x1585), seed 62 (x2223, x1338, x441,
x2042, x1971). The bot's "fell back" counts a fall far off the way (firsttimer.ts OFF_WAY), not a 13 px step down. Before the merge: trace
expert N 4-1 seed 10, head vs base (what it picks on the 2005-2208 plank and why it falls back 8 times): a bot fault becomes a bots item; a
step wrong for a player is fixed in closeGap/fallJoints. Not started tonight (ruled).

## For tomorrow's list (found, not reached by this fix)
- **FIXED 12-12 (tower.ts slotted, see the 12-12 section).** **3-1 (gen2 tower): walk-under slots at a 180 px shelf, 24 deep, in layouts 17-40 only** (so slotcheck's 1-16 never saw them), identical on
  base and head: Normal L25 x504 (shelf 324-504 y8070), L26 x397 (397-577 y7582), L31 x906 (726-906 y9504), L32 x842 (662-842 y9072), L34
  x698 (518-698 y8020); Easy L23 x854 (674-854 y2229), L25 x600 (420-600 y8079), L26 x541 (541-721 y7591), L32 x890 (710-890 y9060), L38
  x1003 (823-1003 y9414). And rollGuard's roll ?layout=217225 x397. The shelf is neither a pit floor nor a catch bough (the tower's own
  storey/ledge lay); its fix belongs where the tower lays it, as these three were fixed.
- **4-1 expert bot strandings** with the halfway steps (above): trace expert N 4-1 seed 10, head vs base.
- **The touched set's rest**: 133 of 336 files not run (named in logs/touched-perfile.txt), if the release's full set does not cover it first.

## Learned
- A fix in the generator that reads neighbours must run where every neighbour exists: a later section's piece and a world's own finish
  (World 8's columns) came after my first two places. The lock named it; the platform dump named the cause.
- A scan over 1-200 found two faults the 1-16 known list never had: scan wide before calling a shape fixed.

Hours and cost: start 6:30 PM ET (date), report final at the time in the last commit's message; about 2 h 35 against the 2 h budget (the lead's hard stop 9:28 PM). The overrun: the two moves of fallJoints (the 1-200 finds and the World 8 stop) and the cast runs on both trees. Cost: get_session gives no cost field for this session; the lead reads it from its own view.
