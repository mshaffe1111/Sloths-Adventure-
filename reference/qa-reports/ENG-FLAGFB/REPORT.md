# ENG-FLAGFB: lane B box 5, R-165.617 (the tower flag placer falls back inside its own check's window). Opus 5.5 xhigh. Branch t-eng-flagfb.

## EXACT NEXT STEP (written Sat 11/28 06:58 PM ET by `TZ=America/New_York date`; t-eng-w3 68bd86b2 by ls-remote)
NOT YET FROZEN, only for want of the runs below; no red seen. Code head 803ddd42 = t-eng-w3 68bd86b2 (the glow marker, LANDED) merged by
hash into the fix 7bb24d09; vs 68bd86b2 it changes ONLY src/game/gen2/tower.ts + tower.test.ts (one doc conflict, engine-core.md, both
sections kept). On 803ddd42: tsc 0; the toy green (pass 1 fail 0). The proofs on 4c7712a9 (below, "Counts") are done and hold.
RUNNING on 803ddd42 (started inside the box; counts go to t-eng-flagfb-late, never here):
(a) 3-1's real row on the REAL merged code (no scratch marker): t-kit-w3a c21d2c28 + 68bd86b2 = c6cbf584 (before) and + 803ddd42 =
59240897 (after), r1count FAMILIES=1, 16 rolls; bar: 'none before the hard node n11' 0 after, every other family equal before/after.
(b) the lock: lockall --layouts 16 --out on 68bd86b2 and on 803ddd42; bar 102/102 unchanged (lockdiff.py); any tower that moves (1-4)
-> castBots 1-40 vs main (D170) before FREEZE.
(c) the D168 set (d168.txt, 614 files reaching tower.ts) in 3 shards; any red run ALONE on a worktree of 68bd86b2: inherited or mine,
with its file:line. (d) the CI tool line (gates.yml:157, CI=1 FORCE_COLOR=1 pipefail).
On all green: FREEZE = 803ddd42 -> '@parent'; then land: merge the then-tip by hash, re-check (tsc, the toy, lock if the tip moved
src), ff t-eng-w3, ls-remote equal.

## Done-items
1. RED TOY FIRST (tower.test.ts `towerFlags falls back inside its own check's window`, cases a-d; TOY.md). RED on the base 4c7712a9
   (toy-red-4c7712a9.txt: "a flag inside the check's window before the hard node at 10300: 3500,4500,7400,11300,12600,14580"), GREEN
   with the fix (pass 1 fail 0), PLANT (the `?? bestIn` removed) RED with the same message (toy-plant.txt).
2. THE FIX (tower.ts): `export const HARD_REACH = 150` (:1462), read by the placer (:1484 `bestIn(h - rule.before, h - rule.clear) ??
   bestIn(h - rule.before, h + HARD_REACH)`) and the verdict (:1515, was the literal 150). Keep-clear: blocked spots never enter
   `cands` (:1470). The rule's numbers unchanged. No stage id, seed or x.

## Counts
- 3-1's REAL ROW (KIT-W3a's r1count.mts, ENG-FLAG's probe, FAMILIES=1, seeds 1-8 x both settings = 16 rolls). Scratch trees ONLY (never
  committed): t-kit-w3a c21d2c28 + t-eng-flag-b c076b8d2 (the glow marker) + the tip 4c7712a9 = f3900242 (BEFORE); the same + this fix
  032c75c2 = 33e20153 (AFTER). r1/r1count-*.txt.
  BEFORE: FAMILIES pool short 99/16; flags 22/16; ask 48/16; FLAGS 16 of 16 rolls carry a flag error, all 22 'flags: none before the
  hard node n11'. AFTER: FAMILIES pool short 99/16; ask 48/16; FLAGS 0 of 16. 'none before n11' 22 -> 0; every other family unchanged.
  The rolls still refuse 16/16 on the kit's own families (n13 signature 'pool short' g: 6 in the pool, 6 laid; 'ask': n9 Pb1<->Pb<,
  n12 Sf1_<->Sg1_<): KIT-W3a's data, not this box's (counted apart).
- THE LOCK vs 4c7712a9: lockall --layouts 16 --out on the base and on 032c75c2: 3264 builds of 102 stages each; 102/102 unchanged, the
  two JSONs byte-identical (md5 5ded36cf...; lock-vs-4c7712a9.txt, lockdiff.py). 1-4 (a tower) did not move: no castBots owed (D170).
- tsc 0. generalitycheck PASS (26 literals, 26 known). knowncheck 0. roadmapcheck PASS, timecheck PASS (full history fetched).
- THE D168 SET (d168.txt: the 614 test files reaching tower.ts) + THE CI TOOL LINE: on 803ddd42, running (EXACT NEXT STEP c, d); their
  032c75c2 runs were stopped 7 min in when the tip moved (no not ok seen by the watch).

## Polish check: engine placer only; no screen changed; 3-1 is not on Matt's link: no stills owed.

## Pushback
None. (The toy's red needed one shim line, `export const HARD_REACH = 150`, on the base so the test imports; the base placer's code path otherwise.)

## Suggestions (ready packet, the lead to rule: law 10's spread)
- The RUN placer's twin: pipeline.ts:3611-3612 places a hard node's flag only in [x0 - before, x0 - clear]; its check :2071 accepts up to
  x0 + 150 (a literal). Same fallback, one shared constant; moves shipped run stages: red toy, plant, lock, castBots 1-40 each (D170). xhigh, 1 box.

## Unresolved
- The merged-head runs (a)-(d) above: running at the line, counts to t-eng-flagfb-late.
- R-165.617's run-placer twin (Suggestions): not done, outside the ruling.
- 3-1 still refuses 16/16 on KIT-W3a's own families (pool short n13 'g', ask n9/n12): the kit's, not the placer's.

## Method update
- dispatch-packet.md's toy line: "a placer toy reproduces the real case's neighbours (the passes before and after it)": my first toy (a lone
  hard node) was green on the base, the span pass's 2,000 px `last` steps landing in the window by luck; 3-1 needs `max` spans round it.

## Turnover note: engine-core.md §0zr-FLAGFB (kept beside §0zr-FLAG at the merge).
Learned: the tower flag rule has three passes (hard, min, span); a fix to one is only proven when the toy shows the other two cannot
rescue or undo it. Lessons applied: D15 (probe before blaming), D19 (the verdict and placer read one constant), D168, D170, rule 22.
