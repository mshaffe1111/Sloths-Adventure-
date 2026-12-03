# ENG-EASY31-d: rule 4d scoped to Easy (R-165.668), then the Normal movers by cause

## EXACT NEXT STEP (stamped Thu Dec  3 16:16:45 EST 2026 by `TZ=America/New_York date`; branch t-eng-easy31-d; THE BOX LINE)
0. THE LEAD'S RULING (12-03, on 959a3fcf5): a Normal mover whose ONLY changed input is the Easy gate's verdict is (ii'), whatever line in
   Easy's lay changed it; one whose base refusal lies past 4d's reach is tagged '(ii') indirect' (tools/traceclass.py does it) in
   logs/normal-movers-by-cause.txt. A mover through the clock (5478) or anything else is NOT (ii'): named by seed to the lead.
   At the line the trace had 139 of 200 seeds on both trees (no EXIT, not a result): moved on Normal 89; (ii') GATE 83, (ii') indirect 6,
   CLOCK 0, OTHER 0. This box finishes its started runs in its container and commits their logs (copy each, run traceclass.py into
   logs/normal-movers-by-cause.txt, moverdiff.py into logs/movers-diff-3-1-kit-vs-kitmine.txt, lockdiff into logs/lockdiff-...).
1. THE FIX IS BUILT AND GREEN ON ITS TOY: ffa58eda4 (on c's 50d58790c). Its D168 text-readers 224/224 (expected 224). The toy is RED on
   e00d65c23 and GREEN on the fix (below). NOT YET DONE (running in this container, scratch
   `SP=/tmp/claude-0/-home-user-Sloths-Adventure-/1dc895d3-796b-503c-a562-66fde031c8d1/scratchpad`, logs under $SP/logs, each ends
   'EXIT n' when done; no EXIT line = still running or cut: NOT a result):
   - DONE: tower.ts's readers, 21/21 files, 190/190 (Counts below).
   - DONE: the lock, 0 of 3264 builds' stages moved (Counts below).
   - `movers-3-1-kit-708789804.txt` (kit base) and `movers-3-1-kitmine-050a645ff.txt` (kit + this fix, scratch merge 050a645ff, never
     pushed): c's movers.mts, 3-1 seeds 1-200, Normal + Easy replay. Diff: `python3 -I reference/qa-reports/ENG-EASY31-c/tools/moverdiff.py
     <kit> <kitmine>`. Every NORMAL REROLLED / NORMAL RELAID seed is a Normal mover to class (step 3 below).
   - DONE: 3-1 Easy by cause on kit + fix: OK 197, refused 1 (seed 35), cause 0 (Counts below).
2. Copy each finished log into reference/qa-reports/ENG-EASY31-d/logs/, send the lead every counts line with its base file.
3. CLASS THE NORMAL MOVERS. By construction there is NO class (i) left: the only code difference kit -> kit + fix is tower.ts (toWall's
   gate + the setting threaded to it) and pipeline.ts's one argument, and with setting 'normal' toWall returns false before anything, so
   Normal's own lay IS the kit's lay (the toy proves the behaviour on a real Normal input). So every Normal mover reaches Normal through
   Easy's lay. TWO places in pipeline.ts read Easy's lay inside Normal's search (both on this tree): (ii') the clean-lay gate at
   pipeline.ts:5390-5400 ('a plan is taken only when Easy lays it cleanly too', RT-ENGINE #4), and (ii'') the clock at pipeline.ts:5478-5480
   (`easyFast < easyBudget.seconds.fastFloor` makes a roll 'short'). A mover through (ii'') is NOT the lead's (ii'): it goes to the lead
   with its cause before anything lands. THE PROBE IS BUILT AND RUNNING: tools/trace.mts + tools/trace-hooks.diff (3 trace lines in
   pipeline.ts: each attempt's Normal check, its Easy GATE verdict, its CLOCK line with 'BY-EASY' when only Easy's fast model made it
   short), on scratch trees $SP/kitT (708789804) and $SP/kitmineT (050a645ff), seeds 1-200 Normal:
   `trace-3-1-normal-kit-708789804.txt` and `trace-3-1-normal-kitmine-050a645ff.txt`. Class: `python3 -I
   reference/qa-reports/ENG-EASY31-d/tools/traceclass.py <kit trace> <kitmine trace>` (the first differing line per seed: GATE = (ii'),
   CLOCK = (ii''), anything else = (i?) to the lead). Cross-check its moved set against moverdiff's NORMAL REROLLED + NORMAL RELAID.
   Tried on seed 2 (kit): roll 0, 4 and 5 each 'GATE easy REFUSED ... blind running walk-off / blind drop' off the 3-1 thorn-storey bank
   (x 891-1134 y 2661, 897-1145 y 2697, 882-1243 y 2860: R-165.668's), END rerolls 0 (the search fell back to roll 0's refused roll).
   PARTIAL traceclass at 8 seeds (no EXIT, NOT a result, only the shape): moved on Normal 5, all (ii') GATE: seeds 1, 2, 6 (the base's
   Easy refusal off a piece whose nearer end lies within 4d's reach: 38, 146, 42 px) and seeds 3, 5 (the base's Easy refusal off a piece
   whose ends are BOTH past 4d's reach: x 911-1091 y 2560 and x 902-1082 y 2551, 189 and 198 px; the fix's Easy lays those plans clean
   because 4d's wood elsewhere in the tower changed the lay below it). QUESTION FOR THE LEAD when the full count lands: is a gate mover
   whose base refusal was past 4d's reach (seeds like 3, 5) (ii') as ruled, or a class of its own? It reaches Normal only through the
   gate, but the refusal it clears is not R-165.668's shape. 4, 7, 8 unmoved on Normal (Easy relaid only), as moverdiff says.
   PARTIAL moverdiff at 26 seeds (no EXIT, NOT a result, only the shape): moved 24; NORMAL REROLLED 10, NORMAL RELAID 9 (every RELAID
   one 'Easy refused -> built'), EASY RELAID 5. Normal moves on most seeds: the 12-04 list rebuild judges many.

## The fix (ffa58eda4; the lead's ruling (a))
- `src/game/gen2/tower.ts`: towerCatches takes the setting its lay is for, a LAST parameter `setting: 'normal' | 'easy' = 'normal'`
  (string literals: no new import line, so nothing touches tower.ts's import block, where ENG-WALL31-d edits line 11); layCatches takes
  it (required) and both its calls pass it; toWall's first line is `if (setting !== 'easy') return false;`.
- `src/game/gen2/pipeline.ts`: the ONE towerCatches call (layStage's layCatches closure) passes `budget.difficulty` as its last argument.
  Nothing else in pipeline.ts moves.
- Why an explicit argument, not the dials: settingDials' dialsSetting() is NOT the lay's setting. The probe counted 176 towerCatches
  calls in 3-1 seeds 3-40 where the dials and the budget disagree (logs/probe4d-normal-3-1-seeds3-40-kitprobe.txt, last lines): the clock
  line pipeline.ts:5478 assembles Easy's stage OUTSIDE withSetting('easy'), so a gate reading the dials would lay Easy's clock stage by
  Normal's rules. The budget's difficulty is the lay's own.
- Why the default is 'normal': a caller that names no setting gets the lay it had before rule 4d (1451a3bfa), which is what every test
  caller of towerCatches was written against (43 calls in tower.test, towerBeds, towerCatchWater, towerMend, w1Arc14; ENG-WALL31-d adds 2
  more, towerBandFly and towerBandLay, built on 1451a3bfa without 4d). Only the pipeline's Easy lay asks for 4d.
- `src/game/gen2/towerWallOn.test.ts` (c's): its `lay` now says `'easy'` (its fixture IS the kit's 3-1 Easy roll 2's input). No assertion
  changed; 3/3 on the fix.

## The toy (test first; D151: found by shape, never by an x, a y or a roll)
- `src/game/gen2/towerWallNormal.test.ts` + `towerWallNormal.fixture.json`: the REAL input of a towerCatches call whose BUDGET is Normal,
  in a kit build (origin/t-kit-w3a 708789804 + e00d65c23), whose lay returns clean, dumped by the probe (tools/probe4d.mts +
  tools/kitprobe-hooks.diff, scratch, never pushed; it is 3-1 Normal 15's). The run-on is found by SHAPE: a catch from the wall to an end of
  wood at its own height, no longer than TOWER.catchW, whose end's fall line (openEnds of that wood alone) lies past rule 1's reach
  (TOWER.wall + 40). (A first cut by length alone caught rule 1's own 112-131 px run-ons: rule 1 reaches by the fall line, not by
  length. c's movers.mts 'wideRunOns' (width > wall + 40) counts those too: its column is NOT a 4d count.)
- Mirrored too. 3 tests: left, right (mirrored): Easy lays the 4d run-on, Normal lays none; and a lay naming no setting lays none.
- **RED on e00d65c23** (logs/toy-red-base-e00d65c23.txt, EXIT 1): `tests 3, pass 0, fail 3`; Normal laid `{"x":0,"y":9811,"w":173}`
  (mirrored `{"x":1107,"y":9811,"w":173}`). The Easy half passed on the base (the shape is there on both settings).
- **GREEN on ffa58eda4** (logs/toy-green-fix-ffa58eda4.txt, EXIT 0): `tests 3, pass 3, fail 0`.
- Class (i) was real on the base (the probe, kit + e00d65c23, Normal budget only): Normal's own lay ran rule 4d on 3-1 seeds 15 (0-173 @
  9811), 25, 27, 31, 32, 35, 38 of 3-40 (logs/probe4d-normal-3-1-seeds3-40-kitprobe.txt), and seed 1 (1134-1280 @ 1054, 0-167 @ 2398,
  a call the tower then refused for a miss at y 5800; this box's stdout, as c's probe found it).

## Counts (each with its base)
- D168 text-readers on ffa58eda4 (logs/d168-text-readers-fix-ffa58eda4.txt, EXIT 0): 16 files each alone, `TOTAL tests=224 pass=224`
  (expected 224, base reference/qa-reports/LAND-1202-a/logs/p03-d168-text-readers.txt on origin/t-batch-1202; the same 16 files).
- tsc --noEmit on the fix: clean.
- tower.ts's readers each alone on ffa58eda4 (logs/readers-fix-ffa58eda4.txt, EXIT 0): 21 of 21 files rc=0, 190 tests, 190 pass, 0 fail.
  Every one of c's 20 at c's counts (base reference/qa-reports/ENG-EASY31-c/logs/readers-fix-e00d65c23.txt on t-eng-easy31-c: 20/20,
  187/187; diff of the per-file lines: only towerWallNormal.test.ts added, 3/3).
- **The lock, base 1451a3bfa vs fix ffa58eda4** (logs/lockdiff-1451a3bfa-vs-ffa58eda4.txt, EXIT 0): `builds compared 3264; stages moved 0:
  none`. Base file: reference/qa-reports/ENG-EASY31-c/logs/lock-base-1451a3bfa.json (c's); fix: logs/lock-fix-ffa58eda4.{txt,json}
  ('lock: wrote 3264 builds of 102 stages', EXIT 0). No shipped stage moves: no seedlist --check or castBots owed (D170). Named: as c's,
  this is the engine line's lock; 3-1's moves live on the kit (the movers run).
- **3-1 Normal movers by cause, seeds 1-200** (logs/normal-movers-by-cause.txt, EXIT 0; tools/traceclass.py over
  logs/trace-3-1-normal-kit-708789804.txt (base, the kit) and logs/trace-3-1-normal-kitmine-050a645ff.txt (kit + ffa58eda4), both EXIT 0):
  `seeds compared 200; moved on Normal 126: (ii') GATE 119, (ii') GATE indirect 7, (ii'') CLOCK 0, (i?) OTHER 0; unmoved 74`.
  **ZERO class (i)** (as built: Normal's lay is the kit's) and **zero through the clock or any other input**: every Normal mover's first
  changed line is the Easy gate's verdict (the base refused the plan on Easy, the fix's Easy lays it clean). '(ii') indirect' (the lead's
  ruling 12-03: still (ii'), tagged): seeds 3, 5, 25, 54, 110, 131, 161 (the base refusal's piece lies past 4d's reach). Every mover is
  named by seed with its base refusal line in the log, for the 12-04 3-1 list rebuild. Normal refused on BOTH trees, unchanged: seeds 72
  and 119 ('every roll refused ... blind running walk-off', as c found). Trace 'moved' = a decision line differs; cross-checked against
  the movers fingerprints when that run lands (EXACT NEXT STEP 1).
- **3-1 Easy by cause, seeds 1-200, kit + ffa58eda4** (logs/bycause-3-1-easy-kitmine-050a645ff.txt, EXIT 0; c's bycause.mts): `easy OK
  197, easy refused 1, normal refused 2, R-165.668 cause 0`, the one refusal seed 35 (R-165.683, 'a blind drop off the piece at x
  771-1011, y 2381: 326 px', the same line as the base). **Cause 0 holds and refused does not rise past c's 1**: identical counts to
  kit + e00d65c23 (base file reference/qa-reports/ENG-EASY31-c/logs/bycause-3-1-easy-kitfix-ce9cb7d33.txt on t-eng-easy31-c); the kit
  base 708789804: OK 143, refused 55, cause 46 (bycause-3-1-easy-kit-708789804.txt, c's).
- the 3-1 movers (fingerprints): RUNNING (EXACT NEXT STEP 1).
- NOT RUN, named: pipeline.ts's readers each alone (156 test files import it directly: the whole suite; this box changed one argument
  there). The lock (every stage, 16 layouts) is this box's proof that the argument moves no stage it does not mean to; the CI shards run
  the suite at the batch. No realPlay proof: the defect is which lay rules each setting runs, not what the engine lets him do (no move,
  input or physics changes).

## Merge table (the 12-04 6 PM batch; line numbers on ffa58eda4)
| file | lines (ffa58eda4) | what | neighbour lines |
|---|---|---|---|
| src/game/gen2/tower.ts | 491-493 | towerCatches: `turns ... = [],` + the `setting` parameter and its doc line | ENG-WALL31-d (1451a3bfa numbering): 501 (`if (flow !== 'down') return mendBandEnds(...)`), 511-514 (`ended`) |
| src/game/gen2/tower.ts | 499, 522 | `first` / `again = layCatches(..., turns, setting)` | as above; 3 untouched lines between |
| src/game/gen2/tower.ts | 674 | layCatches' signature, 2nd line: `..., setting: 'normal' \| 'easy'): Catch[] {` | none |
| src/game/gen2/tower.ts | 954-957 | 4d's comment (2 lines) + `if (setting !== 'easy') return false;` in toWall | none |
| src/game/gen2/pipeline.ts | 2757 | the towerCatches call: `, keepOut, T, budget.difficulty)) {` | ENG-INTRO31-d: keepOut lines inserted ABOVE it (its 2738, 2751) |
| src/game/gen2/towerWallOn.test.ts | 29 | c's `lay`: `, d.turns, 'easy');` | none |
| src/game/gen2/towerWallNormal.test.ts, .fixture.json | new | the toy | none |
Trial merges (git merge-tree, no tree touched): ffa58eda4 with origin/t-eng-wall31-d 0704b0021, origin/t-eng-intro31-d 1ad8081cb,
origin/t-eng-perch-b b9b573089: each clean; the chain fix + wall + intro + perch clean, and in it the pipeline call (2763) still passes
`budget.difficulty` and toWall's gate stands. Order: any; ENG-WALL31-d's new tests call towerCatches without a setting = Normal = the
rules they were written on.

## Named, not this lane's (to the lead)
- pipeline.ts:5478 (the clock): `assemble(easyReq, easyBudget, ...)` runs on NORMAL's dials (buildRolledOn is inside
  withSetting(req.difficulty), and this line has no withSetting('easy') of its own, unlike the gate at 5393, R-165.258's pattern): Easy's
  clock stage is laid on Normal's swing. Rule 4d is not affected (it now reads the budget), but any lay rule that reads the swing lays the
  clock's Easy stage by Normal's. And a TowerRefusal there is not caught (the gate at 5393 catches it). Pre-existing; needs an R-id.

## Polish check
Nothing Matt sees is drawn differently by this box: it takes rule 4d's wood away from Normal's lay only (Normal goes back to the lay it had
before 4d; the movers run names every Normal roll that changes). No stills owed for the fix itself. Rule 4d's run-on on EASY still draws
as the floating stump c named (R-165.687, its own lane in the same batch): named, not this box's.

## Learned
- Before gating a rule by setting, find who knows the setting: the dials (settingDials) look like the setting but are not the lay's (176
  disagreements in 38 seeds: the clock line assembles Easy outside withSetting). The budget's difficulty is.
- A probe that dumps a call's inputs must deep-copy them at entry: the pipeline merges catches INTO the platforms after the call, so a kept
  reference replays a different tower (this box's first two dumps did not replay).
- Find a fixture call by its OUTCOME too: the first Normal 4d call of seed 1 was a lay the tower refused for an unrelated miss, useless for
  a behaviour test; the probe now keeps only calls whose lay returns clean.
- A shape test for 'rule 4d's run-on' reads the end's fall line (openEnds), not the run-on's length: rule 1 lays 112-131 px run-ons too.
- Proposed (the lead decides): a gate rule 'a rule that is one setting's lays only on that setting, and its test proves the other setting
  lays none on a real input of that setting'.

## Lessons applied
D151 (found by shape, not roll), D168 (text-readers before the first push), CI #93/#124 (every count with its base file), D59 (no result
from a log without EXIT), law 22 (no test loosened: c's test only names its setting).
