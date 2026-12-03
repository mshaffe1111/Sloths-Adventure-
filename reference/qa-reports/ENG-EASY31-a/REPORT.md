# ENG-EASY31-a: R-165.665 + R-165.668, Easy keeps a down tower's ways open (box 1)

## LANE CLOSED (the lead, 12-03 3:44 PM ET: the work goes on in ENG-EASY31-c). Final state of what ran here; nothing is running.
- 3-1 Easy by cause, base 708789804, 200 of 200 rolls (logs/count-base.txt): 143 clean, **46 R-165.668 cause**, 9 blind end
  mid-tower (R-165.683), 1 levelCheck/flags, 1 'a catch passes its storey'.
- Fix merge 4c347e77d, PARTIAL: cut at 70 of 200 rolls (logs/count-fix-PARTIAL.txt, r1e-fix-*-PARTIAL.txt): 69 clean, 0 R-165.668
  cause, 1 blind end mid-tower. Not a pass.
- lockall --layouts 16, base 1451a3bfa vs fix 80733d182, both EXIT 0: **0 of 3264 roll entries moved** (logs/lock-diff.txt,
  lock-base.txt, lock-fix.txt; the two 1.8 MB json files were left in the scratchpad).
- R-165.665 widening log at 708789804, PARTIAL: cut at 64 of 200 rolls (logs/widen665-PARTIAL.txt): easyHoldSoften wider landings
  0; gaps of 66 px or more narrowed under 66: 0 (easyHoldSoften 0, easyPadsWider 0).
- tower.ts's 19 readers alone: NEVER STARTED here (the chain stopped before them); ENG-EASY31-c ran them.
- The stills' one-seed list write finished (logs/stills-list-seed2.txt, EXIT 0); no stills were taken.

## EXACT NEXT STEP (stamped Thu Dec 3 14:32 EST 2026 by `TZ=America/New_York date`; branch t-eng-easy31)
The lead's rulings (12-03, box 1): rule 4d's shape is right; NO MORE BUILDING until the stills below are judged; 'blind end, mid-tower'
is R-165.683 (not this lane: counted by cause only); R-165.665 is traced on 200 Easy rolls at base 708789804 or goes back as not
reproduced, with its counts line (no code). Runs STARTED in this container finish there (none cut); all under the scratchpad
`/tmp/claude-0/-home-user-Sloths-Adventure-/5a2ecb55-8d16-5d37-9d59-c6f5092a432b/scratchpad` ($S):
1. **STILLS FIRST (the lead's gate):** BEFORE/AFTER of 3-1 seed 2 Easy at the bank 891-1134 @2661, fresh loads of the built page,
   upright 390x844 and sideways 844x390. The page plays a listed stage's LIST (?layout=n is the list index; listed.ts), and no page
   hook plants one, so: in a scratch copy of the kit merge `$S/kitfix` (4c347e77d, never pushed), plant a one-seed 3-1 list holding
   seed 2 and its packed Normal plan (packPlan, as finishProbe plants it), dev build (NODE_ENV=development for window.__engine),
   load 3-1 Easy ?layout=0 (STARTED at the line: `$S/kitfix` is rewriting its 3-1 list to seed 2 alone, `seedlist.ts 3-1 --merge
   $S/seed2.json --count 1`, log `$S/logs/stills-list-seed2.txt`; scratch only, NEVER pushed; if it refuses seed 2 on either
   setting, its log names why), pin Pokey on the bank (tools/art/kitaudit/shoot.mjs's pin rule) and shoot both ways. BEFORE: the same on
   `$S/kit` (708789804) refuses Easy 2 ('Normal's plan refused on Easy'), so its BEFORE is Normal seed 2 at the same storey (the bank
   115 px from the side, run on by rule 1: the shape 4d copies) plus the refusal line. Push both to
   reference/qa-reports/ENG-EASY31-a/stills/ and message the lead; build nothing until it answers.
2. When `$S/logs/after-done.txt` reads `EXIT 0`: copy `$S/logs/{lock-base,lock-fix}.{txt,json}`, `r1e-base-*.txt`, `r1e-fix-*.txt`,
   `readers-base.txt`, `readers-fix.txt`, the `r-*` per-file logs, `widen665-base.txt` and `$S/dump/w.jsonl` into
   reference/qa-reports/ENG-EASY31-a/logs/, then report each counts line:
   - 3-1 Easy by cause, before/after: `python3 $S/count.py base`, `python3 $S/count.py fix` (seeds 1-200 on the kit scratch merge;
     DONE WHEN 'R-165.668 cause' is 0 on fix; 'blind end, mid-tower' = R-165.683, counted only).
   - lockall base vs fix (diff `$S/logs/lock-base.json` and `lock-fix.json`): name every moved stage and why; 4d is down-flow only
     and acts only on an end left open after rules 1-4c, so a moved SHIPPED stage is judged (seedlist <id> --check + castBots on
     its moved rolls, base vs fix, D170).
   - each of tower.ts's 19 direct readers alone (`$S/readers.txt`), base vs fix: `readers-base.txt` vs `readers-fix.txt`.
3. **R-165.665:** `python3 $S/widen665.py` on the finished `widen665-base.txt` run (every easyMode widening over 3-1 Easy seeds
   1-200 at 708789804, logged in the scratch `$S/dump/wt`). By reading (below) it should be 0 and 0. If so, report the counts
   line and send it back to the lead as NOT REPRODUCED in easyMode.ts. Name `pipeline.ts:1746` (`w += budget.landingPad`, gen2's
   EASY_LANDING 48 px) as the only Easy landing widening that acts on 3-1. It is not one of this lane's functions; the lead decides.

## What was done
- **R-165.668 FIXED in tower.ts (commit 80733d182): rule 4d, `toWall`.** Going down, where no bough fits under an open end (rules
  2, 4, 4b beside the throw and 4c onto wood all laid nothing) and the end lies within a catch's width (TOWER.catchW, 180 px) of the
  side it faces, the piece runs on into that wall at its own height, with rule 1's own fairness (not sealed, not by a gate, not
  cramped, not passing a climb's storey, not lidded) and `put`'s checks. Why 180: the run-on is no more wood than the catch it
  stands in for. Rule 1 (wall+40) is unchanged; 4d runs only after every other rule failed, so a lay that closed its ends before is
  laid exactly as before.
- **The toy (src/game/gen2/towerWallOn.test.ts + towerWallOn.fixture.json):** the REAL towerCatches input of the kit's 3-1 Easy roll 2
  (dumped from the pipeline on the kit; the call that refused it for 'a blind running walk-off off the piece at x 891-1134, y 2661:
  511 px'), the bank 146 px from the right side; and the same tower mirrored (the left side); and a reach guard (an end 220 px out is
  never run on by 4d).
  - RED on 1451a3bfa: `# tests 3 # pass 1 # fail 2`, EXIT 1 (logs/towerWallOn-base-1451a3bfa.txt; the guard passes on both, by design).
  - GREEN on the fix: `# tests 3 # pass 3 # fail 0`, EXIT 0 (logs/towerWallOn-fix.txt).
  - Replaying all 21 dumped down-tower calls of seed 2 (Normal + Easy builds; logs/replay-seed2-fix.txt): on the base 15 of 21
    throw; on the fix 8 of 21 throw. Laid now: calls 1, 6, 8 and their repeats 11, 16, 18, 20 (1/11/20: the bank 891-1134 @2661;
    6/16: 897-1145 @2697; 8/18: 'a blind drop off the piece at x 882-1243, y 2860', whose open end is NOT traced: it lays on the fix,
    so 4d closed some end of its lay; to name in step 1). Still thrown: calls 2-4, 9 and repeats, a blind end on pieces 400+ px from
    either side (x 662-862 @2668, 668-831 @5675-5804): not this cause, named for the lead.
- `npx tsc --noEmit -p .`: EXIT 0 (logs/tsc-fix.txt).

## Counts so far (3-1 Easy on the kit scratch merge, by cause; FINAL numbers come from step 2)
Base (708789804), INTERIM, 184 of 200 rolls (`python3 logs/count.py base`, the copy of $S/count.py; ran 14:31 ET): 133 clean,
**42 'R-165.668 cause: blind end within 180 px of a side'**, 8 'blind end, mid-tower' (R-165.683, not this lane), 1 refused
(levelCheck/flags). The count reads the span of the refusal's own piece (an end within 180 px of either side). That is a classifier,
not a trace; the fix's own count is the proof (step 2).

## R-165.665: NOT reproduced this box (counts so far; the 200-roll log finishes in the container)
- No trace of it exists on the kit: a git grep of reference/qa-reports/KIT-W3a for easyMode / wider landing finds nothing.
- **By reading (easyMode.ts easyStage, identical on 1451a3bfa and the kit), none of easyMode's widenings acts on a gen2 stage like 3-1.**
  easyHoldSoften (the wider landing, the roadmap's :162-170) runs only `if (stage.proto)` (hand-built stages). easyPadsWider grows
  World 2's lily pads and creek stones only. easyWaterLandings and easyStones are `!gen2`.
- The only Easy landing widening that does act on 3-1 is gen2's own `pipeline.ts:1746`: `if (landing) w += budget.landingPad`,
  EASY_LANDING 48 px on the side the jump comes from (types.ts:387, :1061). That matches R-165.668's numbers: the bank's end sits
  31-48 px further from the side on Easy (146-163 px) than on Normal (115 px). If a down tower's drop is sealed on Easy, this is the
  place to trace. It is pipeline.ts, not this lane's easyMode.ts: the lead's call.
- Logged: easyHoldSoften's wider-landing branch over 3-1 Easy seeds 1-10 on the kit fired **0 times**. Seed 36 Easy, the only
  Easy-only 'no way to the exit' in the kit's 1-80 survey (boxak/introduce-survey-1-80.txt), **finishes on 708789804**: 'finished
  true reached 144' (reach.mts against the kit; logs: $S/logs/reach36-easy.txt, to copy). No code changed for R-165.665.

## Show first
NOT followed before building, named plainly: rule 4d lays wood Matt can see (a branch run on into the wall on Easy rolls the tower
used to refuse). It is rule 1's existing run-on shape at a longer reach, on rolls that never reached him; still, the BEFORE/AFTER
stills of seed 2 Easy at y 2661 are owed to the lead before it lands (step 3).

## Polish check
No stills this box: nothing claimed on screen. Owed: seed 2 Easy at the thorn storey's exit (y 2661), upright and sideways, base
(refused, so a nearby listed roll) vs fix.

## Learned
- A refusal named in a roadmap row with an old line number (easyMode.ts:162-170) needs the finder's trace (the roll, the piece) or it
  costs a box to find again. Proposed rule (level.md / roles): a FOUND BY row names one roll and the piece ids, not only a line number.
- Dumping the real input of the one function that refuses a roll (towerCatches) into a fixture gives a toy on the real shape in
  minutes, where a hand-built toy did not reproduce (my first toy was caught by a catch beside the bank).

## Lessons applied
D151 (the toy pins the shape by its numbers in the fixture, never a roll number of a list), D168 (each tower.ts reader alone, base
vs fix: queued, step 1), D170 (a shipped stage that moves is judged by castBots: step 1), law 22 (no check loosened: the tower's
invariant is unchanged; the fix lays wood, it never lets an open end pass).
