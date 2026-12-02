# ENG-LINE31-n REPORT (t-eng-line31-n): R-165.670 part 2 — the remedy ORDER (slide first; a trim only when its run-off stays caught)

EXACT NEXT STEP (Wed Dec 2 2:11 PM ET; AT THE BOX LINE; the successor, read this first):
0. ALL FOUR JOBS DONE. origin/t-eng-line31-n = 0063ebda9 (the toy, PLANT RED) + 19463d46d (the build, green) + this report, on 2580ffcd3
   (origin/t-eng-line31-l). LOCK 'lock (fix vs base): 102/102 stages unchanged' (control 60/102). The five seeds: no hurt-floor error
   anywhere; 48 Easy now BUILDS clean. 3-1 listed WHOLE (200 of 200 builds): 99 of 100 seeds build clean on both settings, 110 builds
   move (all clean, no verdict fails), 1 seed REFUSED by name (119, both settings; its cause named below, the lead's 'refuse by name').
1. THE LEAD DECIDES: merge this to the W3 line (it replaces l's nearer-bank order; l's rule and tests stay). Then the KIT LANE re-proves
   its 3-1 list (110 of 200 builds move; 119 leaves it).
2. FULL UNIT SUITE: started at the box line (law 5: a member branch touching game code runs the full unit tests); its counts line is
   did NOT finish in the box: at 2:15 PM ET it had reported 967 top-level 'ok' and 0 'not ok' (no counts line yet; NOT A PASS). RUN IT FIRST: `npx tsx --test src/audio/*.test.ts src/game/*.test.ts
   src/components/*.test.ts src/components/**/*.test.ts src/game/gen2/*.test.ts src/game/gen2/worlds/*.test.ts src/game/art/*.test.ts`.
3. OPEN, NAMED (not built, the lead's to rule): (a) going UP, mendBedEnds has NO guarantee to check a slide or trim against (towerFalls
   judges the up tower after the lay); (b) 'every roll refused' names the LAST roll's refusal, not the roll that was going to ship (seed
   119's message names a blind walk-off on roll 7; the real cause is roll 6's mend, below): a misleading name for any lane reading it;
   (c) seed 119: a 4 px slide refused for a lid over a dip's lip, and the trim too short: whether that bed end has another remedy is a
   design question (none is built; a remedy may never trade a fault).

## The ruling built (tower.ts mendBedEnds, towerCatches)
THE LEAD'S RULING (12-02, binding): "SLIDE first (carry the end on to the bank he is walking toward); TRIM only when the trimmed end's own
run-off is still caught (checked by the same guarantee before it is accepted); else refuse by name. A remedy may never trade one fault for
another."
- (i) ORDER BY THE WALK: a left end (side -1) tries the left bank (bed x - BED_MARGIN - 1) first, a right end the right bank; then the
  other. The first target always carries the end ON (a slide), the second pulls it back (a trim). It replaces the nearer-bank sort.
- (ii) THE GUARANTEE AS A CHECK: mendBedEnds takes `kept(lay) => string | undefined` (the flow's guarantee: the first miss's line, or
  none). ANY candidate, slide or trim, is taken only when the trial lay passes it. Going DOWN, towerCatches passes downInvariant's first
  miss (the `left` closure, the same one its guarantee and `ended`'s post-check use). Going UP: NO GUARANTEE YET (default: none); named in
  the code at the call (`flow !== 'down'`): the up tower's open ends are judged by towerFalls after the lay.
- A refusal now names why each remedy failed: 'catch end over a hurt bed: <the miss>: no slide or trim lands it on a bank (the slide to
  x a-b leaves <the guarantee's line>; ...)'. `ended`'s post-check stays as the net (it can no longer fire on a down lay).

## Counts (each file alone; logs/)
- PLANT (the toy first, committed 0063ebda9 on 2580ffcd3): towerBedEnds.test.ts '# tests 10 # pass 7 # fail 3'
  (logs/towerBedEnds-PLANT-2580ffcd3.txt): 'trimmed back to 731, not slid on' (the left end), 'trimmed back to 369, not slid on' (the
  mirror), 'Missing expected exception.' (the no-trade refusal: the trim was taken).
- THE TOY: storey end (catch 702-917 @2541) over a bed 620-684 @2832; its fall line 678 is 29 px from the bank BEHIND him (684, the trim)
  and 81 px from the bank he walks toward (620, the slide). Trimmed to 731, downInvariant names 'a blind running walk-off off the piece at
  x 731-917, y 2541' (319 px: the run flies past the bed's far lip under the bank, to the floor). Slid to 621, clean. Five new tests: the
  toy's premise; the ORDER (left end) GREEN; the ORDER mirrored (right end) GREEN; slide barred + trim's run blind = REFUSED BY NAME;
  slide barred + trim's run caught (a shelf under it) = the TRIM taken.
- FIX 19463d46d: towerBedEnds.test.ts '# tests 10 # pass 10 # fail 0' (logs/towerBedEnds-fix.txt); towerBeds '# tests 2 # pass 2 #
  fail 0'; w3Thorns (worlds/) '# tests 7 # pass 7 # fail 0'; tower '# tests 60 # pass 60 # fail 0'; towerMend '# tests 14 # pass 14 #
  fail 0' (logs/<name>-fix.txt); tsc exit 0 (logs/tsc-fix.txt, empty).

## The five seeds (kit lane d9109fb91 + 1e7c13fae..19463d46d's tower.ts/pipeline.ts; s31 probe, both settings; logs/five-kitfix-n.jsonl)
No 'hurt floor ... under the descent' anywhere (every `failed` list empty).
- 1 and 5: Normal builds with 1 error ('on Easy: ...'), Easy REFUSED: 1 'a blind drop off the piece at x 882-1242, y 2826: 347 px', 5 'a
  blind running walk-off off the piece at x 902-1082, y 2551: 307 px': the SAME lines as the kit as is (ENG-LINE31-l logs/
  five-kit-d9109fb91.jsonl): the kit lane's own, not this line's.
- 14: 0 / 0. 67: 0 / 0.
- 48: Normal 0 errors, Easy 0 errors: BUILDS CLEAN on both (on l's 0fd8ac12d, Easy was REFUSED: 'a blind running walk-off off the piece
  at x 890-1138, y 2756: 508 px'). The slide-first order cured it.

## 3-1's listed seeds (all 100 seeds, both settings)
'3-1 listed (kit d9109fb91 vs kit + this fix): compared 200 of 200 builds (100 of 100 seeds); moved 110 [...]; refused 2: 119 normal
[...] | 119 easy' and 'kit+fix builds with gen2 errors: 0; kit as is with errors (same builds): 0' (logs/listed-3-1-compare.txt; the
moved list is there in full). No build on either side has a failed verdict (every `failed` list empty).
- REFUSED: 1 of 100 listed seeds (119; Normal refused, so Easy, which rebuilds Normal's plan, is too). On l's 0fd8ac12d (cut at 82 of 200
  builds) it was 7 builds on 6 seeds (31E 32E 86E 107E 108E 119N 119E): 31, 32, 86, 107 and 108 now BUILD CLEAN on both settings.
- MOVED: 110 builds (55%): 76 Normal, 34 Easy; every one clean. The kit lane's list is re-proved after this lands.
- Kit side: ENG-LINE31-j's logs/listed-3-1-kit-d9109fb91.jsonl (96 builds, seeds through 164) + this box's run of the kit as is for the
  52 seeds past 164 (104 builds): logs/listed-3-1-kit-d9109fb91-all.jsonl (200). Fix side: logs/listed-3-1-kitfix-n.jsonl (200).
- Tree: `git worktree add <d>/kitfix origin/t-kit-w3a` (d9109fb91), `git diff 1e7c13fae 19463d46d -- src/game/gen2/tower.ts
  src/game/gen2/pipeline.ts | git apply --3way` (clean), probe at reference/qa-reports/ENG-LINE31-j/probe/ inside each tree (its imports
  are relative to that path). Run in 2 shards of 50 seeds + the kit side, one process per free core beside the single-threaded lock (4
  cores; the lock holds one): ~10 min wall.

## Seed 119 (step 3: which call raises it, and why; BEDLOG on the scratch kit tree, logs/s119-bedlog.txt)
- 7 towerCatches calls (7 rolls of the down tower). Rolls 1-5 and 7 are refused by towerCatches' own GUARANTEE on the lay AS LAID,
  before any bed mend runs (TCREFUSE: 'a blind running walk-off off the piece at x 684-838, y 5716: 466 px', and its neighbours 671-829,
  689-830, 677-823, 687-837, 685-836, each ~462-466 px): not this line's rule.
- ROLL 6 (the one that gets past the guarantee) is refused BY mendBedEnds: 'MENDREFUSE the catch 875-1055 @2593: its left end's fall
  line at x 851 off y 2593 lands in the hurt bed at x 870..969 @2846 (or within 22 px of it) the slide to x 871-1055 leaves tower: a lid
  over a dip's lip: wood at x 701-881, y 2500, lies 93 px over the lip at x 711 (y 2593), in his hop (180 px)'. The slide (4 px) trades
  the bed for a lid in his hop; the trim (onto the far bank, 992) leaves the catch under MEND.trim (60) wide, so it is never a candidate.
  No remedy, so the roll is refused, and the pipeline's message names roll 7's reason, not roll 6's (open item 3b).
- NOT VERIFIED: that roll 6 is the roll the kit as is ships for 119 (likely: rolls 1-5 refuse before any mend, which neither part
  touches). On l's 0fd8ac12d the same roll would have slid (the nearer bank) and `ended`'s post-check refused it ('its mend leaves').
- How: scratch-only log lines in the kit tree's tower.ts (TC per call, TCREFUSE at the guarantee, MENDREFUSE/BEDMEND in mendBedEnds);
  none is in this branch (a `process` read in game code breaks the browser build).

## The lock
LOCK (Wed Dec 2 2:11 PM ET): 'lock (fix vs base): 102/102 stages unchanged' (logs/lock-fix-vs-base-2580ffcd3.txt): 3264 builds (102 stages
x 16 layouts x both settings), each tree's `lockall.ts --layouts 16 --out`, base from a worktree at 2580ffcd3, fix from this checkout at
19463d46d, compared part by part (ENG-LINE31-j/probe/lockdiff.mjs). CONTROL: the fix lock against reference/qa-reports/FIX-SOIL/
lock-main-cdffdc627.json reads 'lock (fix vs base): 60/102 stages unchanged' (logs/lock-control.txt): the diff sees a move. NO SHIPPED
STAGE MOVES. No seed list on this line moved (no --check owed).

## Polish check
No screen, art or drawing changed: the ORDER in which a catch bough's end is moved off a hurt bed, and a check on each move. Nothing
reaches Matt's link from this branch. On the kit lane the slid ends move where boughs stop (seed 1: 606 -> 582; a 712-922 catch slid
109 px to 603 where it used to be trimmed 29 px back); no still was shot: the kit lane's list is re-proved before any of it is played.
Named plainly: no still owed or taken.

## Learned
- The remedy's ORDER mattered more than its reach: slide-first cured 5 of the 6 refused seeds with no new rule, because a slide keeps
  the end's run-off over the bank he walks toward and a trim throws it back over the bed.
- A refusal's NAME can belong to a different roll than its cause: 119's message named roll 7's blind walk-off; the cause was roll 6's
  mend. Log every call by number (TC n) and every refusal at its source before reading the pipeline's last line.
- A real-guarantee toy (downInvariant on six pieces) found its shape in three probe runs; walkOff's landing x printed first told me
  where the run lands (past the far lip, under the bank) before the search.
Lessons applied: D167 (checked where the finding lives: on the kit lane with the diff applied), D170 (the lock before any claim),
D173 (proof from real builds: the five seeds and all 200 listed builds, not the toy alone).

## Method update (law 4)
- Proposed for reference/methods/stage-fix.md: 'A remedy that moves wood is checked against the flow's guarantee on its trial lay
  before it is taken (pass the guarantee in; never re-check after the fact): the remedy then cannot trade one fault for another, and
  its refusal names which remedy failed and why.' Evidence: l's after-the-fact check refused 6 of 41 seeds; the in-candidate check with
  the walk order refuses 1 of 100.
- Proposed: 'A listed compare is sharded one process per FREE core beside a single-threaded lock' (this box: 304 builds + a full lock in
  ~11 min wall on 4 cores, nothing oversubscribed).
