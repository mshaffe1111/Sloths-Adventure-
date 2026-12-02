# ENG-LINE31-l REPORT (t-eng-line31-l): R-165.670 part 2 — no catch end's fall line lands in a hurt bed

EXACT NEXT STEP (Wed Dec 2 1:44 PM ET; AT THE BOX LINE; the successor, read this first):
0. origin/t-eng-line31-l = 0fd8ac12d (the rule, green) + this report, on 183657c55 (origin/t-eng-line31-j). LOCK: 'lock (fix vs base):
   102/102 stages unchanged' (control 60/102). The five seeds: the hurt-floor error GONE on all. 3-1 listed (cut at 82 of 200 builds):
   39 moved clean, 7 REFUSED on 6 seeds (15% of the seeds read would leave the list).
   THE LEAD RULED (message received at the box line, 'NOT A STOP'): "YES to your remedy order. SLIDE first (carry the end on to the bank he
   is walking toward); TRIM only when the trimmed end's own run-off is still caught (checked by the same guarantee before it is accepted);
   else refuse by name. A remedy may never trade one fault for another. Test first (a trim that opens a blind running walk-off RED; the
   slide GREEN), then re-run the five seeds and the 3-1 listed compare and report how many listed seeds move and how many are refused,
   with the lock line." NOT STARTED (no time left in the box). THE BUILD, in mendBedEnds (tower.ts): (i) order the two targets by the
   walk: a left end (side -1) tries the left bank (h.x - BED_MARGIN - 1) first, a right end the right bank, then the other; (ii) pass
   towerCatches' guarantee in as a check (down: `(lay) => left(lay).length === 0`, the downInvariant closure; up: none yet, name it) and
   accept ANY candidate (slide or trim) only when the trial lay passes it, so no remedy trades a fault; (iii) the toy first in
   towerBedEnds.test.ts: a storey end whose nearer bank is behind him (a trim) and whose trimmed edge's running walk-off is blind: RED on
   0fd8ac12d (the trim is taken), GREEN when the slide is taken. Then the five seeds, the listed compare (steps 2-3) and the lock.
   CAUTION from step 1: seed 48's and seed 31's refusals come from a LATER towerCatches call than the one that trimmed, so an in-call
   check may not catch them: if the listed refusals stay after (i)+(ii), log which call raises them (BEDLOG) before changing more.
1. SEED 48 EASY IS NEWLY REFUSED (by name, the guarantee's): 'tower: unmendable miss: a blind running walk-off off the piece at x
   890-1138, y 2756: 508 px'. Before this fix it BUILT, with the heart ('the hurt floor at x 592..684 lies under the descent at x 678').
   The mends on seed 48 (BEDLOG, logs/seed48-mends.txt), the same two in the Normal build and in the Easy rebuild of Normal's plan:
   catch 702-917 @2541 TRIMMED to 731-917 (fall line 678 -> 707, the right bank 684 + 22) and catch 599-702 @2562 SLID to 584-702 (fall
   line 575 -> 560, the left bank 583 - 22). Both mends succeed; the refusal is the guarantee's check (towerCatches' `misses`), which runs
   BEFORE mendBedEnds in its call, so it is a LATER towerCatches call that sees a blind run off 890-1138 @2756 (a piece neither mend
   touched) on the stage the earlier mends left. Suspect: the trim 702 -> 731 opened 29 px of storey edge whose own run-off a later lay
   must now catch. NOT READ: which call, and why only on Easy's layout. Read it with BEDLOG on a scratch kit tree (step 3's
   setup; the log line is in mendBedEnds' mend, `if (process.env.BEDLOG) console.error('BEDMEND', line, '->', x0, x1)`), then ask the lead
   whether a refusal here is the ruling's 'refuse by name' (it is named and never ships) or a mend to fix.
2. 3-1's 100 listed seeds: CUT AT THE LINE (see "3-1's listed seeds"). FINISH: on a scratch kit tree with this diff applied (step 3),
   `npx tsx reference/qa-reports/ENG-LINE31-j/probe/s31.mts "$(cat seeds.txt)" normal,easy > listed-kitfix.jsonl` (seeds.txt: the list's
   seeds, `grep -o '"seeds":\[[0-9,]*\]' src/game/gen2/proven/seeds-3-1.ts | head -1 | sed 's/"seeds":\[//; s/\]//'`), then
   `node reference/qa-reports/ENG-LINE31-l/probe/listedcmp.mjs reference/qa-reports/ENG-LINE31-j/logs/listed-3-1-kit-d9109fb91.jsonl
   listed-kitfix.jsonl` (the kit-as-is side holds 96 builds, seeds through 164; run s31 on the kit tree as is for the other 52 seeds to
   compare all 200). ~25 min alone on 4 cores; it shares them badly with a lock.
3. Scratch kit tree: `git worktree add <d>/kitfix origin/t-kit-w3a; cd <d>/kitfix; git diff 1e7c13fae 0fd8ac12d -- src/game/gen2/tower.ts
   src/game/gen2/pipeline.ts | git apply --3way` (clean on d9109fb91), symlink node_modules, copy reference/qa-reports/ENG-LINE31-j/probe.

## The rule (tower.ts, after bedColumns)
- bedEndMisses(platforms, catches, gaps, width): for each catch as built (withoutMerged + the catches as boughs) and each end, the step's
  fall line (offEnd, HANG.fall); an end with a neighbour at its height is no fall. The end is a MISS when the line lies in a hurt bed's x
  or within BED_MARGIN (BODY_W / 2 = 22 px) of its edges, the bed lies under the catch, and nothing catches him above the gap's lip
  height first (catchUnder >= the lip y - 1).
- mendBedEnds(platforms, catches, gaps, width, keepOut): each miss's end is moved so its fall line lands BED_MARGIN + 1 onto a bank: the
  bank nearer the line first (a slide when that carries the end on, a trim when it pulls it back), then the other. A candidate must keep
  the catch MEND.trim (60) wide, keep every piece merged into it (`into`) wholly inside, lie on no other wood at its height, out of every
  keep-out box (part 1's bed columns and the wheel boxes), and leave that catch with no miss. None: TowerRefusal 'catch end over a hurt
  bed: <the catch, the end, the line, the bed>: no slide or trim lands it on a bank'. A lay with no miss is returned as it is.
- towerCatches runs it on every lay it returns, both flows. Going down, a mended lay must also keep downInvariant clean (the guarantee):
  else TowerRefusal 'catch end over a hurt bed: its mend leaves <the miss>'.
- NOT GUARDED (named): the moved end's RUNNING walk-off (openEnds' run) is not re-read against beds, and the hop rooms (towerLids'
  ROOF over a lip) are not re-read for a slide; the verdicts on the built stage still judge both (the five seeds and the listed builds
  below show no new verdict failure).

## Counts (each file alone; logs/)
- towerBedEnds.test.ts (new) PLANTED on 183657c55: '# tests 1 # pass 0 # fail 1' (logs/towerBedEnds-PLANT-183657c55.txt: 'The requested
  module './tower.ts' does not provide an export named 'BED_MARGIN'': the rule did not exist).
- towerBedEnds.test.ts with the fix: '# tests 5 # pass 5 # fail 0' (logs/towerBedEnds-fix.txt). The toy is seed 1's hollow as built
  (storey 60 709-931 @2544, bank 17 359-581 @2668, bank 18 677-881 @2668, bed 581-677 @2832): RED an end 1 px past the bank (catch
  606-709, line 582) is named; RED a line on the bank inside the margin (576) is named; GREEN the mend slides it onto bank 17 (line <= 559,
  no further than needed), its far end kept at 709, another catch untouched; GREEN a clean lay comes back as the same objects; REFUSED by
  name when a keep-out box bars the slide and a trim would leave less than nothing.
- towerBeds.test.ts: '# tests 2 # pass 2 # fail 0' (logs/towerBeds-fix.txt).
- w3Thorns.test.ts (src/game/gen2/worlds/): '# tests 7 # pass 7 # fail 0' (logs/w3Thorns-fix.txt).
- tower.test.ts: '# tests 60 # pass 60 # fail 0' (logs/tower-fix.txt).
- towerMend.test.ts: '# tests 14 # pass 14 # fail 0' (logs/towerMend-fix.txt).
- tsc: exit 0 (logs/tsc-fix.txt, empty).

## The five seeds (kit lane d9109fb91 as is vs + 1e7c13fae..0fd8ac12d's tower.ts/pipeline.ts; s31 probe, both settings)
logs/five-kit-d9109fb91.jsonl and logs/five-kitfix.jsonl. The 'hurt floor ... under the descent' error is GONE everywhere it was:
- 1 Normal: was 2 errors (the Easy refusal below + 'hurt floor 581..677 under the descent at x 582 off y 2544'); now 1 (the Easy refusal).
- 5 Normal: was 2 (Easy refusal + 'hurt floor 568..658 under x 572 off y 2551'); now 1 (the Easy refusal).
- 14 Normal / Easy: was 1 / 1 ('hurt floor 905..1008 under x 912 off y 2630'); now 0 / 0.
- 48 Normal: was 1 ('hurt floor 592..684 under x 678 off y 2541'); now 1: 'on Easy: unmendable miss: a blind running walk-off off the
  piece at x 890-1138, y 2756: 508 px'. 48 Easy: BUILT with the heart; now REFUSED by that name (step 1).
- 67: 0 / 0 both trees (hash moved).
- 1 and 5's Easy refusal is the same line on both trees ('a blind drop off the piece at x 882-1242, y 2826: 347 px' / 'a blind running
  walk-off off the piece at x 902-1082, y 2551: 307 px'): the kit lane's, not this.

## The lock
LOCK (Wed Dec 2 1:44 PM ET): 'lock (fix vs base): 102/102 stages unchanged' (logs/lock-fix-vs-base-183657c55.txt): 3264 builds (102
stages x 16 layouts x both settings), each tree's `lockall.ts --layouts 16 --out`, base from a worktree at 183657c55 (= 415faf631's src),
fix from a worktree at 0fd8ac12d, compared part by part (ENG-LINE31-j/probe/lockdiff.mjs). CONTROL: the same diff of the fix lock against
an older main lock (reference/qa-reports/FIX-SOIL/lock-main-cdffdc627.json) reads 'lock (fix vs base): 60/102 stages unchanged'
(logs/lock-control.txt), so the diff sees a move. NO SHIPPED STAGE MOVES: no shipped tower lays a catch end within 22 px of a hurt bed.
No seed list on this line moved (no --check owed).

## 3-1's listed seeds
The list is the kit lane's (origin/t-kit-w3a d9109fb91, src/game/gen2/proven/seeds-3-1.ts, 100 seeds; logs/seeds-3-1.txt). Kit as is
(ENG-LINE31-j's logs/listed-3-1-kit-d9109fb91.jsonl, 96 builds, seeds through 164) vs kit + 1e7c13fae..0fd8ac12d (this line's part 1 AND
part 2), each build hashed by stageParts (what the lock hashes); probe/listedcmp.mjs, logs/listed-3-1-compare.txt, raw
logs/listed-3-1-kitfix.jsonl. CUT AT THE LINE:
'3-1 listed: compared 82 of 200 builds (41 of 100 seeds); moved 39 builds (all clean); refused 7 builds on 6 seeds: 31 easy, 32 easy,
86 easy, 107 easy, 108 easy, 119 normal, 119 easy' (kit as is: 0 errors, 0 refusals on the same 82 builds).
So far 6 of 41 listed seeds (15%) would LEAVE the list (refused by name, never shipped; the Normal builds of 31/32/86/107/108 carry
the 'on Easy' error, so the seed is not clean on both settings). Every refusal is a BLIND RUNNING WALK-OFF the guarantee names (31 922-1102
@2558 481 px; 86 895-1137 @2690 516 px; 107 895-1137 @2672 514 px; 108 894-1134 @2781 517 px; 119 Normal 684-838 @5716 466 px), one
through mendBedEnds' own check (32: 'catch end over a hurt bed: its mend leaves a blind running walk-off off 596-754 @6169: 325 px').
THE SHAPE (seed 48's log, step 1): the remedy picks the NEARER bank, which is a TRIM as often as a slide; a trim pulls the end back and
leaves an edge whose RUNNING walk-off (openEnds' run, 90-200 px past the end) nobody catches. Raised to the lead mid-box (the remedy
order is the ruling's): prefer the slide, trim only when the trimmed end's run-off is still caught, or re-lay after a trim. The
moved-and-clean builds and the refusals both mean the kit lane's list is re-proved after this lands (the lead said the kit lane does it).

## Polish check
No screen, art or drawing changed: a lay rule on where a catch bough's end stops, and tests. Nothing reaches Matt's link from this
branch. On the kit lane the slid/trimmed ends change where boughs stop by 15-30 px (seed 48: 702 -> 731, 599 -> 584); no still was shot
(the kit lane's list must be re-proved before any of it is played). Named plainly: no still owed or taken.

## Learned
- A margin rule fires far more often than the defect it was written for: 39 of 82 listed builds moved and 7 were refused (none named
  before; the five named seeds were the visible tip). Run the listed seeds BEFORE the lock when the change is a lay rule on a lane's own
  world: the count is the cost the lead weighs, and it came in time to raise mid-box.
- Mends in one towerCatches call change the platforms a later call sees: a remedy proven on its own lay can open a miss in another
  (seed 48 Easy). Log every mend by name (BEDLOG) from the first run, not after.
- The predecessor's 'start the base lock in the first minute' paid again: the base was done before the fix was green.
Lessons applied: D167 (checked where the finding lives: the kit lane, reproduced there with the diff applied), D170 (the lock before any
claim), D173 (proof from real builds: the five seeds and the listed builds, not the toy alone).

## Method update (law 4)
- Proposed for reference/methods/stage-fix.md: 'A lay rule with a margin is measured on the lane's listed seeds (moved / refused / new
  errors) before it is called done; the moved count goes in the first message to the lead.' (Evidence: probe/listedcmp.mjs.)
