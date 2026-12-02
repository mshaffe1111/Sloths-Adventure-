# ENG-HEAD31-a: R-165.677, wood laid under wood with less than his body of head room

EXACT NEXT STEP (Wed 12/2 5:26 PM ET): the lead reviews t-eng-head31 (fix 9fd4a515c + doc
comment) for the daily batch; once it lands on the World 3 line, the KIT lane rebuilds 3-1's list ONCE on it (3 listed rolls drop: Normal 226,
Easy 181 and 209, refused by name; 6 move and need the list's finish probe: Normal 4, 14, 112, 142, 151, 220) and re-runs w3.test.ts:193
'head room on the way down' (expected 0 of the rebuilt list). Not done here: the built-page stills of seed 4 Normal (Polish check), the full
unit suite. R-165.673 (the UP flow's guarantee) stays open.

Base: t-eng-w3 c8a6ee28d. Branch: t-eng-head31. Trial merge (scratch only, never pushed): t-kit-w3a a7ebe1e76 onto c8a6ee28d is a FAST-FORWARD
(t-kit-w3a holds c8a6ee28d; tower.ts is identical on both), so the trial tree is a7ebe1e76 plus this branch's tower.ts.

## (1) TRACE: the rule that widened id 73, and the other 8 (trace-mends-base.txt)
One instrumented line in mendBedEnds (records each slide or trim it takes), the head-room bar of w3.test.ts headRoomHits:
- **seed 4 Normal, id 73: mendBedEnds' SLIDE (R-165.670 part 2, tower.ts), its LEFT end, 717 -> 589 (128 px), under a section's branch
  597-682 @2390, 17 px over it.** The slide's candidate checks (MEND.trim width, merged pieces inside, no wood AT its height, keep-out,
  no end over a bed, the flow's guarantee) had no head-room term; the lay's own HEAD rule (fair/cramped) lives in layCatches, before the mend.
- All 9 pairs are the same rule, the bed mend's SLIDE (one line each in trace-mends-base.txt): Normal 4 and 226 a LEFT end slid under a
  section's branch (17 and 78 px); Normal 14, 112, 142, 151, 220 a RIGHT end slid 109-119 px under the next storey's piece (44 px); Easy 181
  and 209 the UPPER catch's right end slid 124-127 px over wood 70 px under it (209's lower catch also slid 12 px).
- Counts: the trace over all 100 listed seeds both settings: 9 pairs, all 9 the slide; none from a run-on (RUN_ON lays through fair(),
  which keeps HEAD), a bridge, a bough or mergeSeams.

## (2) RED FIRST (towerBedEnds.test.ts, 3 new tests)
- PLANTED (head room): a wide hollow whose catch's left end slides 189 px on toward the left bank, a branch 17 px over the slide's reach
  (clear of the catch as laid): the slide is never taken, the trim leaves the catch under MEND.trim, so the roll is refused BY NAME,
  both flows (down with a guarantee, up without). GREEN (head room): his body of room (84 px) over or under, the same slide is taken;
  wood 17 px UNDER the reach refuses it too. headRoomClashes: the bar by shape (over/under, 84 clears, 30 px across is no roof, a seam,
  a cap on its own shelf, crumbling wood).
- RED on c8a6ee28d by behaviour (the helper added, the rule absent): `red-base-planted.txt`: # tests 13, pass 11, fail 2 (the PLANTED and
  the wood-under case), EXIT 1. GREEN on the fix: 13/13.
- An ENGINE-tree roll by property: NONE. SCAN counts: 0 of 120 built rolls breach (0 refused), seeds 1-30, 3-1's draft row and
  the thorn toy kit (towerBeds.test.ts (2)'s), both settings (scan-engine-tree.txt, EXIT 0). So, as the brief allows: the planted case is the
  committed test, and the trial-merged seed 4 Normal is a logged PROOF RUN, not a committed test of the kit: on a7ebe1e76 its catch slid
  717 -> 589 under the branch 17 px over it (trace-mends-base.txt); with the fix the slide is refused and the trim 717 -> 725 is taken
  (rolls-fix-trialmerge.txt: no HIT line for seed 4; trace-mends-fix.txt: the trim).

## (3) THE FIX (tower.ts mendBedEnds + headRoomClashes)
A slide or trim is refused when it ADDS wood across wood (more than HEAD_ACROSS = 30 px) with less than HEAD (24 + his 48 + 12 = 84) between
them, over or under, the same bar as w3.test.ts headRoomHits (crumbling wood and blocks not counted; World 3's cap on its own shelf exempt).
The next remedy is tried (the trim, still checked against the down flow's guarantee); if none is left the roll is refused by name and the
seed search rolls again. A clash the catch already had as laid is not the mend's and is left alone (it is the lay's HEAD rule).
**Both flows:** the check is inside mendBedEnds' candidate loop, which the up flow also calls, so the head-room bar covers BOTH flows.
R-165.673 (the UP flow has no guarantee like downInvariant) is NOT closed by this: it stays open, named in the doc comment.
No stage data touched (D70): every tower stage in every world goes through the same mend.

## (4) PROOF
- Trial merge, all 100 listed 3-1 seeds both settings (tools/rolls.mts; rolls-kit.txt vs rolls-fix.txt): HEADROOM counts on the fix: 0 of 200 listed rolls breach; 0 pairs (rolls-fix-trialmerge.txt, EXIT 0); on the kit as pushed:
  9 of 200, 9 pairs, 0 refused (rolls-kit-a7ebe1e76.txt, EXIT 0, the same 9 as KIT-W3a-an's headroomAll). MOVED counts: 9 of 200 rolls moved
  (normal 7, easy 2), exactly the 9 head-room seeds (moved-rolls.txt): 6 rebuild with the TRIM instead of the slide (seed 4 Normal: 717-897
  trimmed to 725-897, checked against the down guarantee; seed 14 Normal: 752-888 to 752-858), 3 are REFUSED BY NAME (Normal 226; Easy 181
  and 209, 'Normal's plan refused on Easy'): no slide or trim keeps his head room there, so the seed search rolls again. **The kit's list
  rebuild (ONCE, after this lands) drops those 3 and re-runs its finish probe on the 6 moved rolls: this box did not fly them.**
- D168 text-readers (hurtFloor.test.ts first, 15 files by gates.md's grep): # tests 221, pass 221, fail 0, EXIT 0 (textreaders.txt);
  hurtFloor alone again after the last doc-comment edit: 16/16.
- Named tests alone (named-tests.txt): each alone on the fix, EXIT 0: towerBedEnds 13/13 (13 test() in the file), towerBeds 2/2 (2),
  towerMend 14/14 (12 test() + a 3-case loop at :148), w3Thorns 7/7 (7), tower 60/60 (60), graph 14/14 (14). The full unit suite was NOT run in
  this box (the member rule: tsc + these + the text-readers + the lock); tsc --noEmit clean.
- THE LOCK (`lockall.ts --layouts 16 --out`, c8a6ee28d vs the fix, cmp): **cmp IDENTICAL**: LOCK counts: 3264 builds of 102 stages; 0 builds
  moved in 0 stages (lock-cmp.txt, EXIT 0; both JSONs pushed: lock-base-c8a6ee28d.json, lock-fix-9fd4a515c.json). No shipped stage moves
  (none lays a hurt bed in a tower, so none reaches the bed mend); 3-1 on the engine line is the draft row, whose built rolls do not move either.

## Polish check
NOT DONE in this box, named plainly: a still of seed 4 Normal's spot from a BUILT page of the trial merge needs two vite builds and a
harness that loads 3-1's listed roll 1 on Normal and frames x 589-897, y 2390-2407 (shoot.mjs and clip.mjs use the dev page's hooks, which
the built page lacks), with all 4 CPUs busy on the locks, the 200 rolls and the scan. What the fix does to the look, from the geometry
(rolls-fix-trialmerge.txt, trace on the fix): on seed 4 Normal the catch under the section's branch is no longer 589-897 (a slab 17 px under
the branch, 85 px of it overlapped) but 725-897, TRIMMED 8 px and clear of the branch by 43 px across, so the branch at 597-682 @2390 stands
alone with open air under it; on seeds 14/112/142/151/220 Normal the right end is trimmed back (14: 752-858) instead of slid 44 px under the
next storey. Three rolls are refused and leave the list. This is the lead's check before Matt plays 3-1: the kit's rebuilt list, stills of
seed 4 Normal upright and sideways from its built page.

## Learned
- A remedy run AFTER a lay must carry every bar the lay keeps, not only the one it was written for: mendBedEnds checked the bed and the
  guarantee but not HEAD, which layCatches keeps. Proposed rule (level.md / engine traps): "any rule that moves or widens wood after the lay
  re-checks the lay's own bars (HEAD, keep-out, at-height, guarantee) on its trial lay before it is taken" (check: this branch's PLANTED test
  is the pattern; a test per remedy).
- Instrument the suspect with one recording line in a scratch tree and map every hit to it: 9 of 9 classified in one 17-second run.
- t-kit-w3a is a fast-forward of t-eng-w3 here: the "trial merge" is just the kit head; say so instead of implying a merge.

## Lessons applied
D151 (tests pin shape, never a roll's x), D168 text-readers before the first push, gates.md "An expected count names its base file"
(both lock JSONs pushed), "A pushed log is a .txt, checked with ls-files", law 22 (no test loosened; no rule changed to clear a miss).
