# ENG-PLACE-b: topUpFoes' teach window and banks (R-165.638), sectionSeconds (R-165.640), growPlan's cadence (R-165.616)

## EXACT NEXT STEP (stamped 12:49 PM ET Mon 11-30 by `TZ=America/New_York date`; head d0de271c1, pushed, ls-remote equal)
Head on t-eng-place: see GATES (code f8244b8ad, merged line b3c361eee = f918ce6cf; the yield re-pin commit on top). The successor:
1. The lead put the 1-1 REBUILD first (step 2); the cadence red (graph.test.ts:184, below) must be green BEFORE it, or the list is rebuilt twice. Then read the late counts on t-eng-place-late: lockall
   line b3c361eee --out vs f918ce6cf --check (each moved stage named; castBots head vs base, D170); the lock on the LAST head is not run.
2. REBUILD the 1-1 proven list (the lead's ruling): `npx tsx tools/engine/seedlist.ts 1-1` on the final growPlan, then the before/after
   list diff (kept, dropped, added; why each dropped seed no longer replays), `seedlist.ts 1-1 --check` green, release.md step 6's widened
   pin grep (D151), tierBots (if any 1-1 PLAY change: re-run the calibration, recommit calibration-main.jsonl). seedList.test.ts:49
   (1-1 seeds 769 / 47629 replay differs) stays red until then: it is fault 1's (13/13 green alone on base 0060fbd26).
3. 3-2's quiet line: RULED by the lead (12:42 PM ET): KIT-W3b's (root-teach's empty run-in, 3-2's next kit box); not the engine's.
4. Every gate once on the final head (not run in this box): 3 suite shards (D168 set + text-reading tests: pipeline.ts imports all),
   the CI tool line, tipwalk, registrycheck, tierBots, the 16 ciTests.known files on both trees, drawcheck. Then FREEZE.

## Done-items
| # | Item | State |
|---|---|---|
| 0 | growPlan: the grown slot BEFORE the node's last slot (the lead's message; graph.test.ts:184 cadence) | **RED (mine): cadence NOT cleared.** See 'Cadence' |
| 1 | R-165.638 topUpFoes teach window + entry/exit banks | DONE: plant topUpTeach.test.ts red on base (both), green on head 2/2 |
| 2 | R-165.640 sectionSeconds counts only fights a socket could fill | DONE: plant fightCount.test.ts base 1/4 (the 'as before' case only), head 4/4 |
| 3 | 3-2 proof (scratch head + f3ab61d16, never pushed) | DONE: S once 16/16; w3Teach32 2/2 (box 8: 1/2); R1 below |
| 4 | seedList / yield reds: whose? | fault 1's: base 0060fbd26 13 pass / 0 fail; head 11 / 2 (seedList.test.ts:49, yield.test.ts:67) |
| 5 | yield.test plant re-pinned by property | DONE: test 9 scans past the 30 to the first refused roll (<= 1000); head '# pass 1 / # fail 0' (yield9-repin-head.txt) |
| 6 | 1-1 list rebuild, tierBots | NOT STARTED (scope cut: does not fit the box) |
| 7 | Every gate once; FREEZE; land | NOT RUN (scope cut, named above) |

## The fixes (pipeline.ts)
- topUpFoes (R-165.638): new arg `teach: { lines, socketed }` (teachGuard(): hints with `teach`, socket-laid animals). A candidate x in
  [line, min(line + 2400, max(line + 800, first socketed animal at or past the line))] is refused. A section's banks (the main piece under
  its entry or exit anchor: top span contains the anchor x +-2, top y within 4) are skipped while it has a main piece that is neither.
- sectionSeconds (R-165.640): exported; takes castRows(M, budget.id) and dialled (`n.asked.dials.threat`). A socket's fight counts only if
  some cast creature passes its allow and maxThreat AND (dialled or chance > 0); a dialled chance-0 socket counts 1 (a dial fills a socket
  whatever its chance, pipeline.ts fillSockets), every other its chance as before. 3-3's shelves (chance 0, not dialled) still count 0
  (plant case 4).
- growPlan: `at` = the node's last slot's index (was one past it), so the cool-down stays last.

## Cadence (graph.test.ts:184): NOT cleared; the successor's first job
- The ruling alone (f918ce6cf): graph.test 15 pass / 2 fail: :184 'last section 3.45, the one before it 3.23' AND a new red :90 'seed 5:
  the teach node opens on toy-stumps' (a ONE-slot teach node: 'before its last' = first).
- Head (last commit): (a) a node of one slot appends as before (:90 green again); (b) pipeline.ts inNode.of = the node's slots in the
  PLAN followed (was n.count: the fresh slot at index count-1 ramped as the COOL-DOWN, -0.25). :184 now 3.45 vs 3.42 (needs a 0.5 gap):
  still red. Next: trace a grown hard node's ds per seed (is the kept last a cool pick? does the no-repeat starve the fresh peak?).
  (b) is a root-cause fix of the ramp's slot count, NOT a rule change; it is not yet locked or suite-run (its only run: graph :90/:184,
  growSpread, the plants: graph-2-7-final.txt, plants-final.txt 9/9).

## 3-2 (scratch = f918ce6cf + f3ab61d16)
- grow32 (SEEDS 1-8, both): nodes with 2+ sections: n12x2 on 14, n11x2 n12x2 on 2; n14 (S) never doubled (box 7: n14x2 4/4).
- R1n COUNTS: 16 rolls on the real row: 0 clean, 0 refused on FLAGS ONLY, 16 refused on something else, 0 threw; 16/16 lay every asked
  beat. The OLD family (S's empty copy, 11-16 s at x ~27000) is gone; the longest quiet line is now 8.5-9 s at x 1322-1354 (12/16; s2
  w3-root-teach, its line at ~680, first socketed ocelot ~9400), 4953 (2), 18879 (2). Identical on box a's code alone (r1n32-boxa-code.txt):
  faults 2/4 did not make it; the old line hid it. Content's (KIT-W3b), the lead to rule.

## GATES (f918ce6cf unless named)
- tsc 0; generalitycheck PASS (69 engine files, 26 literals, 26 known).
- Plants: topUpTeach.test base 0/2 (plant-638-base.txt), head 2/2; fightCount.test base 1/4, head 4/4.
- seedList+yield: base 0060fbd26 '# pass 13 / # fail 0'; head '# pass 11 / # fail 2' (:49, :67).
- w3Teach32 (scratch): '# pass 2 / # fail 0'.
- 1-9 (box a's fault 3): the lead judged it OK from box a's castBots 1-9 head vs base (40/40 every tier both settings; Easy hits adult
  222 vs 213, middle 47 vs 56, child 99 vs 104). t-eng-place-late was NOT on origin at 12:25 PM ET (ls-remote): box a's counts not read here.

## Polish check
No drawing, screen or art changed. Placements judged by counts (plants, w3Teach32, grow32, R1).

## Learned
- A plant must be red on base before it counts: the first toy passed on base twice (wrong brick filtered; widest-first chose the middle).
- R1 prints one quiet line a roll: removing the longest shows the next. Before calling a family 'gone', run R1 on the code without the fix.

## Lessons applied
D92 (plants first), D151 (yield re-pinned by property), D153 (lock base by hash, counts lines), D159, D168/D170 (named, late), CI #93.

## Turnover note
NOT rewritten (box line): planner.md needs growPlan (one-slot appends, 2+ before the last; inNode.of from the plan), the teach window
(TEACH_CLEAR 800 / TEACH_CAP 2400) and banks in topUpFoes, sectionSeconds cast gate. The successor writes it.

## LATE (pushed to t-eng-place-late)
- Lock: base b3c361eee --out (3264 builds of 102 stages); f918ce6cf --check: "lock: 94/102 stages unchanged"; moved: 1-9 (enemies: box a fault 3,
  judged OK by the lead) AND 5-9, 6-5, 6-9, 7-5, 7-9, 8-8, 8-9 (whole layouts: size, platforms...). Box a had 1-9 only, so these 7 are THIS
  box (fault 4 sectionSeconds, or growPlan before-last): NOT judged (no castBots run). The successor bisects them and runs castBots head
  vs base on each (D170). The last head (3437bf67f, with inNode.of) is NOT locked.
