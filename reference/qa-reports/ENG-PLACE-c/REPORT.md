# ENG-PLACE-c: growPlan's cadence (R-165.616, the lead's ruling), the 1-1 list, 3-2's R1, every gate once

## EXACT NEXT STEP (stamped 12:58 PM ET Mon 11-30 by `TZ=America/New_York date`; STOPPED by the lead's order: usage limit at 90%)
Head on t-eng-place: the hand-over commit on top of ce6df12d5 (the cadence code). Nothing is running. The successor, in this order:
1. graph.test :184 (cadence) and :90 (teach node opens) on this head, by name first:
   `npx tsx --test --test-name-pattern="the cadence|a teach node holds" src/game/gen2/graph.test.ts` (both stopped unfinished here:
   NO result yet). If :184 is still red, trace a hard node's ds per seed; if the ruling cannot hold on a stage, send '@parent' the stage
   and numbers before changing anything else. Then the whole graph.test and pipeline.test (growPlan at :407), as background tasks.
2. Only with :184 and :90 green: REBUILD the 1-1 list (`npx tsx tools/engine/seedlist.ts 1-1`, budget 14 min cold; stopped here before
   it wrote: src/game/gen2/proven untouched). The old list for the diff: `git show ce6df12d5:src/game/gen2/proven/seeds-1-1.ts`. Then
   the before/after diff (kept, dropped, added, why), `seedlist.ts 1-1 --check`, seedList.test:49, release.md step 6's widened pin grep
   (about 200 files), tierBots (re-run the calibration and recommit calibration-main.jsonl if any 1-1 run moved).
3. 3-2 R1: DONE below on ce6df12d5 + t-kit-w3b f3ab61d16; re-run only if step 1 changes growPlan again.
4. Every gate once on the final head (packet step 5), FREEZE, land.

## Done-items
| # | Item | State |
|---|---|---|
| 1 | The cadence per the ruling (growPlan) | CODE + PLANT DONE; graph.test :184/:90 NOT RUN TO END (stopped) |
| 2 | 1-1 list rebuild, tierBots | NOT DONE (started, stopped before it wrote) |
| 3 | 3-2's real row R1 (scratch, never pushed) | DONE: counts below |
| 4 | Every gate once; FREEZE; land | NOT RUN |

## The fix (pipeline.ts, ce6df12d5)
- `climbs(n)` (exported): dials rating 5+, the build's ramp test (`hard` now reads `climbs(n) && inNode.of >= 2`, the same value).
- growPlan's order: nodes WITHOUT the cadence first (by share, as before), the hard ones last, so a hard node grows only when no plain
  working node can take the slot (the inWindow test as before). A hard node of 2+ slots takes the new slot before its cool-down and
  returns `cool` = the cool-down's index; the length loop opens both (`open = {g.open, g.cool}`), so the cool-down is chosen again
  after the new peak (the ramp gives the peak +0.1, the last -0.25).
- Plant (growSpread.test cases 4-5, toys, no stage id): base '# pass 3 / # fail 2' (plant-cadence-base.txt: 'the new slot went to h');
  head '# pass 5 / # fail 0' (seen at the console, not filed: the next run files it). tsc 0 on the head.

## 3-2 R1 (r1n32-scratch.txt; KIT-W3b's probe, SEEDS 1-8 both)
`R1n COUNTS: 16 rolls on the real row: 0 clean, 0 refused on FLAGS ONLY, 16 refused on something else, 0 threw; 16/16 lay every asked beat`
S laid once 16/16. The one family: the quiet line, 14/16 at x 1322-1354 (8.6-9 s, w3-root-teach's run-in: KIT-W3b's, the lead's ruling),
2/16 at x 22560 (6.5 s, seed 8 Normal and Easy; untraced). Laid strings identical to box b's 16.

## GATES on this head
tsc 0. Nothing else run (the stop). Inherited reds still open: graph.test.ts:184 (box b's, 3.45 vs 3.42, not yet re-read on this head),
seedList.test.ts:49 (stale 1-1 list, fault 1's).

## Polish check
No drawing, screen or art changed; placement judged by counts only (plant, R1). Nothing on screen to judge.

## Learned
- A whole graph.test is many minutes on 4 cores: run the one test by name first (--test-name-pattern) and the file in the background.
- Run the list rebuild only after the test that decides the code is green, or it is built twice.

## Lessons applied
D92 (plant red on base first), D151, D153 (hashes named), D168 (named what did not run), CI #93 (every claim with its counts line).

## Turnover note
reference/handoffs/planner.md: 'Added by ENG-PLACE-c' (growPlan's share and cadence order, `cool`, inNode.of; topUpFoes' teach window and
banks; sectionSeconds' cast gate).
