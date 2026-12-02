# ENG-LINE31-j REPORT (t-eng-line31-j): R-165.670 ruling (ii) built test-first; w3Thorns green; the 1-7 px kit-lane case is NOT this

EXACT NEXT STEP (Wed Dec 2 1:26 PM ET; AT THE BOX LINE; the successor, read this first):
0. origin/t-eng-line31-j = 415faf631 (the fix, green) + this report commit, on 1e7c13fae (origin/t-eng-line31-h). Ruling (ii) is BUILT:
   (1) tower.ts bedColumns: every hurt bed's column (the bed's x, from the higher lip of the gap over it down to the bed's top) joins
   towerCatches' keepOut, so no catch rule roofs it; (2) pipeline.ts (the hurt-place lay): in a DOWN tower the bed's floor is
   min(the row's depth under the lower lip, the higher lip + TOWER.see). Counts, each file alone, in "Counts" below. LOCK: below.
1. WHAT IS LEFT OF R-165.670 (the 1-7 px finding) IS A DIFFERENT SHAPE, NOT TOUCHED BY (1)+(2); it needs the lead's word, then a box:
   it lives only on the KIT LANE (origin/t-kit-w3a holds f03a0acdf and src/game/gen2/proven/seeds-3-1.ts; this engine line's 3-1 draft
   lays no thorn bed at all: bed.mts on seeds 1/5/14/48/67 'real' prints none). There, with my two src changes applied on a scratch
   worktree of origin/t-kit-w3a (d9109fb91), seeds 1/5/14/48/67 Normal build HASH-IDENTICAL to the kit lane as it is, with the same
   errors (logs/five-kit.jsonl, logs/five-kitfix.jsonl). The shape, seed 1 Normal (probe/near.mts 1 300 900 2450 2900):
   storey 60 (709-931 @2544) run on left by the lay's own catch 91 (606-709 @2544); its left end 606, fall line 582; the walled hollow
   below: bank 17 (359-581 @2668, h254), bank 18 (677-881 @2668), bed 20 (581-677 @2832, pit hurt). The fall line misses bank 17 by
   1 px and lands in the thorns: 'tower: the hurt floor at x 581..677 lies under the descent at x 582 off y 2544: coming down costs a
   heart'. This wood is ABOVE the lips (2544 < 2668): not in the bed's column, and the bed is only 164 under its lips, so neither rule
   applies. THE ROOT: towerCatches has no hurt-bed term for the fall line of the wood IT lays (a catch's own end over a hollow).
   THE BUILD (test first): a toy of exactly this (a storey end whose catch's far end leaves its fall line 1 px inside a bed): RED; GREEN
   when the lay ends the catch so its fall line lands on a bank (or carries the end on past the bed). THE QUESTION FOR THE LEAD (a lay
   rule, the lead's call): slide the catch's far end back so the fall line lands on the near bank (606 -> <= 605 here), or forbid a
   catch end over a hollow outright (the end must sit past the bank's end by the fall line + margin)? Ask '@parent'; do not pick it.
2. 3-1's 100 listed seeds: CUT AT THE LINE at 96 of 200 builds (48 seeds, through seed 164): 7 builds move on 7 seeds, all still clean
   (below). FINISH IT: `git worktree add <d>/kit origin/t-kit-w3a; git worktree add <d>/kitfix origin/t-kit-w3a; (cd <d>/kitfix && git
   diff 1e7c13fae 415faf631 -- src/game/gen2/tower.ts src/game/gen2/pipeline.ts | git apply --3way)`, symlink node_modules, copy
   probe/s31.mts into each, run it on the list's seeds (`grep -o '"seeds":\[[0-9,]*\]' src/game/gen2/proven/seeds-3-1.ts`) with
   'normal,easy', compare hashes (logs/listed-3-1-compare.txt's script is in this report's history). ~15 min on a quiet box.
3. Untouched, not this line's: R-165.672 (walledEnd, tower.ts:1311).

## Counts (each file alone; logs/)
- towerBeds.test.ts (new) PLANTED on 1e7c13fae: '# tests 2 # pass 0 # fail 2' (logs/towerBeds-PLANT-1e7c13fae.txt): (1) 'Missing expected
  exception: a bed 348 px down was roofed' (base lays 760-912 @1121 across the column); (2) 'normal 1: the bed at x 760..846 @1275 lies 348
  px under its higher lip @927 (in view: within 300)'.
- towerBeds.test.ts with the fix: '# tests 2 # pass 2 # fail 0' (logs/towerBeds-fix.txt).
- w3Thorns.test.ts: '# tests 7 # pass 7 # fail 0' (logs/w3Thorns-fix.txt; :57 and :123 were the reds).
- tower.test.ts: '# tests 60 # pass 60 # fail 0' (logs/tower-fix.txt).
- towerMend.test.ts: '# tests 14 # pass 14 # fail 0' (logs/towerMend-fix.txt).
- tsc: exit 0 (logs/tsc-fix.txt, empty).

## The fix, and what each toy proves
- (1) towerBeds.test.ts:18, the toy of 3-1 seed 1's hollow as built (lips 846-1099 @927, 537-760 @1121, bed 760-846, its bare shelves).
  Bed @1275 (348 px down): base roofs it (rule 2's bridge 760-912 @1121); the fix lays nothing in the column and the guarantee refuses
  the roll BY NAME ('a blind drop off the piece at x 846-1099, y 927: 348 px'): the seed search rolls again; a lay that hides the hazard
  is never returned. Bed @1227 (in view): the lay holds and nothing roofs it.
- (2) towerBeds.test.ts:37, the thorn toy rolls (seeds 1-3, both settings): every bed within TOWER.see of its higher lip, under its
  lower lip, and no wood roofs it on the built stage. Seed 1 Normal's bed moves 1275 -> 1227 (300 under 927, 106 under the lower lip
  @1121); seeds 2/3 were 272/278 and do not move.
- bedColumns finds a bed's gap by x (the gap spans the bed, +-2 px) and takes the nearest gap over it; a hurt piece with no gap over it
  (a hurt SHELF off the route, R-165.604 (b)) gets no column. Applied to both flows (the ruling: 'every catch rule').
- NOT GUARDED (named, not invented): a down tower whose lip-to-lip drop is near or past TOWER.see would cap the bed at or above its lower
  lip. The toy rolls' drops are 113-194 px; test (2) asserts the bed stays under its lower lip, so such a roll would go red, not ship.

## The lock
LOCK (Wed Dec 2 1:21 PM ET): 'lock (fix vs base): 102/102 stages unchanged' (logs/lock-fix-vs-base-1e7c13fae.txt): 3264 builds (102
stages x 16 layouts x both settings), each tree's `lockall.ts --layouts 16 --out` (base from a worktree at 1e7c13fae), compared part by
part (probe/lockdiff.mjs). CONTROL: the same diff of this tree against an older main lock (reference/qa-reports/FIX-SOIL/
lock-main-cdffdc627.json) reads '60/102 stages unchanged' (logs/lock-control.txt), so the diff can see a move. Against main this branch
reads exactly what its base reads (89/102 per ENG-LINE31-h: only the ruled 1-4, 2-6, 1-8, 2-7, 2-9, 3-x). NO SHIPPED STAGE MOVES; the
thorn toy is test-side and this line's 3-1 draft lays no bed, so nothing moves here. No seed list on this line moved (no --check owed).

## 3-1's listed seeds
This engine line has no seeds-3-1.ts (checked t-eng-w3, t-eng-line31, the lead's branch); the list is the kit lane's
(origin/t-kit-w3a d9109fb91, src/game/gen2/proven/seeds-3-1.ts, 100 seeds). Measured there, the kit lane as it is vs the kit lane with
415faf631's two src changes applied (git apply --3way, clean), each build hashed by stageParts (what the lock hashes):
'3-1 listed: compared 96 of 200 builds (48 of 100 seeds, through seed 164); moved 7 builds on 7 seeds: 27 normal, 30 normal, 45 normal,
47 normal, 98 normal, 107 easy, 113 easy'; 'unclean (gen2 errors or throws): kit 0, kit+fix 0' (logs/listed-3-1-compare.txt; the raw
lines logs/listed-3-1-kit-d9109fb91.jsonl, logs/listed-3-1-kitfix.jsonl). CUT AT THE LINE: the other 104 builds were not run to the end.
WHAT MOVED IS RULE (1) REMOVING REAL LIDS (bed.mts 'real' on both trees): seed 27 Normal, the bed 402-490 @6513 under lips @6360 was lidded
by catch 168 at 402-490 @6361, flush across the hollow at lip height (the thorns sealed off); with the fix that catch lies 372-552 @6272,
above the lips. Seed 30 Normal: lid 171 402-497 @6340 (lips @6339) gone. Seed 45 Normal: lid 182 397-490 @6307 (lips @6306) now 376-556
@6218. Seeds 47, 98, 107, 113: moved, not read at the line. So the kit lane's list WILL need its re-prove (the lead said the kit lane does
it); every moved build so far is still clean.

## Polish check
No screen, art or drawing changed: a catch keep-out, a bed depth cap in a down tower, and tests. Nothing reaches Matt's link from this
branch. The thorn toy's seed-1 bed now sits 106 px under its lower lip (was 154): still a hollow deeper than a 24 px branch lip, read as
a pit; no still was shot (the toy is test-side only; 3-1's real draft on this line lays no bed). Named plainly: no still owed or taken.

## Learned
- Check WHERE a finding lives before building against it (D167): the 1-7 px finding names 'the merged line f03a0acdf', which is the
  kit lane (t-kit-w3a), not this engine line; this line's 3-1 lays no bed. Applying the diff to a scratch worktree of the kit lane took
  one minute and showed the case is a different shape (wood above the lips), so (1)+(2) cannot remove it.
- A keep-out that bars the only remedy turns a silent roof into a named refusal. That is the right outcome (the guarantee), and the toy
  must assert the refusal, not 'no roof' alone (the first toy went red on the refusal it should have expected).
- Start the base lock in the first minute, from a worktree, before reading code: it ran beside the work and was done when needed.
Lessons applied: D15 (checked in the engine), D167 (cat-file before 'same': f03a0acdf absent here, found on t-kit-w3a), D170 (the lock
before any claim), D173 (proof from real builds, not a model).

## Method update (law 4)
- Proposed for reference/methods/stage-fix.md: 'A finding found on another lane is reproduced on THAT lane's tree with your diff applied
  (a scratch worktree + git apply --3way) before it is claimed fixed or left: hash the builds both ways.' (Evidence: probe/s31.mts,
  logs/five-kit*.jsonl.)
