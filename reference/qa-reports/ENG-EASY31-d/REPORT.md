# ENG-EASY31-d: rule 4d scoped to Easy (R-165.668), then the Normal movers by cause

## EXACT NEXT STEP (stamped Thu Dec  3 16:28:17 EST 2026 by `TZ=America/New_York date`; branch t-eng-easy31-d)
**THE LANE IS DONE. No next box is needed.** Every run this box started has finished and its log is committed (each ends EXIT n; nothing
is running in this container). What is left is the 12-04 6 PM batch:
1. MERGE ffa58eda4 (the fix: tower.ts + pipeline.ts's one argument + the two tests and the fixture) by the merge table below. Trial
   merges with ENG-WALL31-d, ENG-INTRO31-d and ENG-PERCH-b are clean in any order.
2. THE 12-04 3-1 LIST REBUILD judges the Normal movers named by seed in logs/normal-movers-by-cause.txt by the same bars as every listed
   roll (the lead's ruling (b)): 123 Normal rolls whose kept stage changes, all (ii'): 117 through the Easy gate at the refused piece, 6
   '(ii') indirect' (3, 5, 54, 110, 131, 161: the base's Easy refusal lies past 4d's reach, the lead's ruling 12-03). ZERO class (i), ZERO
   through the clock, ZERO other.
3. NOT RUN, named (the lead decides; the batch's CI shards run them): pipeline.ts's readers each alone (156 test files import it). This
   box changed one argument there; the lock (0 of 3264 moved) is the behaviour proof.
4. To the lead, not this lane's: pipeline.ts:5478 (the clock) assembles Easy's stage on Normal's dials and does not catch a TowerRefusal
   (section 'Named, not this lane's'). It needs an R-id.

## The counts that close the lane (every log EXIT 0, each with its base)
- **3-1 Easy by cause, kit + ffa58eda4**: `easy OK 197, easy refused 1 (seed 35, R-165.683), normal refused 2, R-165.668 cause 0`, the
  same as kit + e00d65c23 (c). DONE WHEN met: cause 0 holds, refused stays at c's 1.
- **3-1 movers, fingerprints, seeds 1-200** (logs/movers-diff-3-1-kit-vs-kitmine.txt): kit 708789804 vs kit + ffa58eda4 (scratch merge
  050a645ff, never pushed): `moved 163: NORMAL REROLLED 76, NORMAL RELAID 47, EASY RELAID 40, EASY RESCUED 0, EASY NOW REFUSED 0`. The
  kit base run (logs/movers-3-1-kit-708789804.txt) is IDENTICAL to c's, all 398 lines (cmp), so c's base and this box's are one run.
- **Normal movers by cause** (logs/normal-movers-by-cause.txt; the trace's first changed decision line, gated by the fingerprint):
  `moved on Normal by FINGERPRINT 123: (ii') GATE 117, (ii') GATE indirect 6, (ii'') CLOCK 0, (i?) OTHER 0`; 3 seeds (25, 90, 177) where
  the Easy gate's verdict changes in the search but the kept Normal stage does not (not movers); 74 unmoved.
- **The reconciliation with ENG-EASY31-c, BY SEED** (logs/normal-movers-reconcile-c-vs-d.txt, tools/reconcile.py; the lead's ask):
  - The trees: c compared kit 708789804 with kit + ce9cb7d33 (origin/t-eng-easy31: rule 4d on BOTH settings). This box compares the SAME
    kit 708789804 with kit + ffa58eda4 (050a645ff: rule 4d on Easy only). The only code difference between c's fix tree and this box's is
    toWall's Easy gate and the setting threaded to it (tower.ts) and pipeline.ts's one argument.
  - **c's 124 -> this box's 123, by seed: the same 124 seeds less one, seed 146.** Nothing is in c's set that is not here except 146;
    nothing is here that is not in c's set. c's (ii') 106 all still move, all through the gate.
  - **c's 18 class (i) seeds** (1 15 27 31 32 38 54 86 96 97 104 125 131 146 170 174 180 194), each now:
    - **146 STOPS MOVING**: its Normal stage is the kit's again (fingerprint 97f41ec71c95 on both). c's move there was rule 4d in Normal's
      own lay alone; the scope fix takes it back.
    - **12 move to the SAME Normal stage as in c's tree, through the gate: 1, 31, 32, 38, 54 (indirect), 86, 96, 97, 104, 170, 174, 180.**
      Their kept Normal fingerprint with 4d on Normal (c) equals the one without (here): 4d ran in Normal's lay only in attempts the
      search did not keep, while the move itself was the Easy gate's. So these were (ii') all along; c's classifier called a seed (i)
      when the probe saw 4d in ANY Normal-budget lay of the seed (its own 'Normal's lay runs 4d' set) and Normal moved. The cause of the
      count change is c's classifier, not code or the base.
    - **5 still move, through the gate, but to a DIFFERENT Normal stage than c's: 15, 27, 125, 131 (indirect), 194.** In c's tree 4d
      was in the kept Normal stage (a true (i) part, e.g. 15's 0+173 @ 9811, the toy's input); with it taken back, the gate's move
      remains and Normal keeps a stage with no 4d wood. These were (i) AND (ii') in c's tree; they are (ii') only here.
  - **The 126 vs 124 the lead asked about**: 126 was this box's TRACE count (a decision line differs), not a fingerprint count. Gated by
    the fingerprint it is 123: the trace's 3 extra (25, 90, 177) change the Easy gate's verdict inside the search but end on the same
    Normal stage, so they are not movers. 123 = c's 124 - 146. No count was replaced: both are in the logs, reconciled by seed.
- Earlier counts (each still stands): toy RED on e00d65c23 3/3 fail, GREEN on ffa58eda4 3/3; D168 text-readers 224/224; tower.ts readers
  21/21 files 190/190; the lock 0 of 3264 builds moved (Counts below).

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
  and 119 ('every roll refused ... blind running walk-off', as c found). SUPERSEDED BY ITS FINGERPRINT-GATED FORM (the counts at the
  top): this first count (126, indirect 7) was the trace's 'a decision line differs'; 3 of those seeds (25 indirect, 90, 177) end on the
  same Normal stage, so the movers are 123 (gate 117, indirect 6). The file logs/normal-movers-by-cause.txt now holds the gated form.
- **3-1 Easy by cause, seeds 1-200, kit + ffa58eda4** (logs/bycause-3-1-easy-kitmine-050a645ff.txt, EXIT 0; c's bycause.mts): `easy OK
  197, easy refused 1, normal refused 2, R-165.668 cause 0`, the one refusal seed 35 (R-165.683, 'a blind drop off the piece at x
  771-1011, y 2381: 326 px', the same line as the base). **Cause 0 holds and refused does not rise past c's 1**: identical counts to
  kit + e00d65c23 (base file reference/qa-reports/ENG-EASY31-c/logs/bycause-3-1-easy-kitfix-ce9cb7d33.txt on t-eng-easy31-c); the kit
  base 708789804: OK 143, refused 55, cause 46 (bycause-3-1-easy-kit-708789804.txt, c's).
- the 3-1 movers and the Normal movers by cause: in 'The counts that close the lane' above.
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
