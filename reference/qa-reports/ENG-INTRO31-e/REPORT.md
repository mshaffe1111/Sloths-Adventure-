# ENG-INTRO31-e: R-165.663, the rise decided before the lay: step 0 (the split by data)

## EXACT NEXT STEP (stamped 4:34 PM ET, Thu 12/3)
BRANCHES: engine side t-eng-intro31-e (from t-eng-intro31-d f13ebac7). CODE UNCHANGED: still f023b92cd. This box adds only the split
reader, its scratch patch and its log. Kit side t-kit-w3a-rise a1cace2f8 unchanged.
DONE: step 0's split, by data (§1). NOT DONE (cut by the box, named): rulings (a) and (c)-(f) not built (they wait on the lead's word on
§1's finding, which changes WHERE (a) can live); (f)'s toy not planted; (g) the rim not found (no stills page built, no draw call read);
(i) corrected by the lead (y is feet), one fact open (below); steps 1-4 not started. No push of src/ in this box, so no D168 run was owed.
THE FINDING (sent to the lead): on the 3-1 draft the before-lay riseRoomed (layCatches' first line) runs on every roll and rises NOTHING:
riseTrunks finds no floor at any trunk's top before the lay ('would 0' on all 48 rolls). Every trunk's floor is made BY THE LAY: Normal
102 laid by the lay + 19 section floors the lay grew under the trunk (c.into) + 2 unread; Easy 125 + 60. Section floor already there:
0. So every rise (full, capped, flush) is decided at the after-lay call, and the cap is mostly the lay's own wood (Normal 50 of 62
capped+flush, Easy 91 of 120); section wood caps Normal 12, Easy 29.
So ruling (a) as written ('a keepOut over each trunk that WILL rise, decided before the lay, in lines above towerCatches') has no
trunk to keep out: which trunks rise is decided inside towerCatches (where it lays the catch under a trunk's top). The ways I see,
for the lead to rule (do not start before the word):
  A. towerCatches (tower.ts) lays each catch under a way-down trunk's top with the risen top's ROOF room already kept, i.e. the rise
     is part of the catch it lays. That edits towerCatches (ENG-WALL31-e and ENG-EASY31-d neighbours): needs the lead's lane call.
  B. Two passes in pipeline.ts above the call: lay once on copies to learn which trunks get a floor, then keepOut their full ROOF boxes
     and lay for real. Stays above the towerCatches call, but doubles the lay's cost and the second lay may floor a different set.
  C. Keep f023b92cd's after-lay rise capped by room (accepted counts: clean 24/24 both settings) and pick the lesson trunk (c)
     from the after-lay full rises only, with (d)'s named refusal for Easy seed 21's shape.
My lean: A (the rise is the catch's shape; one rule in one place), else C now and A in the batch after 12-04.
THEN, in order (h): the chosen way with (f)'s toy RED first; (g) the rim found by its real draw call on the NODE_ENV=development page
(ruling (j)), messaged with the BEFORE pair and the planned AFTER, nothing built; (i) CORRECTED by the lead 12-03: player.y IS his feet
(landings set p.y = plat.y, engine.ts:2858/2917/2976); no retake owed. Open fact: in d's dump his box is x 1118-1162 (width 44, side
flipped left by shotsCapped.mjs:60), 14 px LEFT of the trunk's floor piece 1176-1280 (y 2671): name the wood he stands on; then d's steps 1-4.

## 1. Counts (each file alone; every log ends EXIT n)
| run | tree | count line | log |
|---|---|---|---|
| riseSplit31, 3-1 draft raw seeds 1-24 x both | SCRATCH: f023b92cd + d's lidFacts31-scratch-lay-ids.diff + riseSplit31-scratch.diff (logs only, no geometry change) | Normal: full 61 via after; capped 41 via after (by the lay's own 33, by a section piece 8); flush 21 via after (lay's own 17, section 4); before-lay call 'would 0' on 24/24; trunk floors: laid by the lay 102, section floor grown by the lay 19, unread 2, section floor unchanged 0; 396 layStage runs read, the matched run picked per roll, 0 mismatches. Easy: full 65; capped 95 (lay's own 73, section 22); flush 25 (lay's own 18, section 7); 'would 0' on 24/24; floors laid by the lay 125, grown by the lay 60, unchanged 0; 420 runs. EXIT 0 | logs/riseSplit31-f023b92cd-scratch.txt |
Against d (logs/riseCounts31-f023b92cd.txt on t-eng-intro31-d): full 61/65 and capped 41/95 match exactly; flush Normal 21 here vs d's
19 (d counted riseTrunks on the FINISHED stage; this counts the after call's own flush decisions; Easy 25 = 25).

## Polish check
No stills this box: nothing Matt sees was built or changed. The rim (g) and d's pair (i) are not shot (EXACT NEXT STEP).

## Learned
- Read what a call DECIDES before moving it: the before-lay rise looked like the fix's centre, and by data it decides nothing on 3-1,
  because the floor it needs is the lay's own. A one-line log in a scratch copy found that in one run.
- A build lays many candidates (15-17 layStage runs a roll): a per-call log must be split by run and matched to the finished stage,
  or decisions from discarded candidates mix in (my first read showed 235 false mismatches).
- Proposed level.md rule (the lead decides): "a shape that changes a piece's top is decided where the piece under it is laid."

## Lessons applied
D163 (the record, not the summary: d's 'before-lay rise' read against what the call decides), CI #93/#124 (counts with logs, against
d's base file), D115/c's Learned (every run in a clean scratch worktree, never in the branch), D151 (no roll pinned).
