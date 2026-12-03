# ENG-EASY31-a: R-165.665 + R-165.668, Easy keeps a down tower's ways open (box 1)

## EXACT NEXT STEP (stamped Thu Dec 3 14:28 EST 2026 by `TZ=America/New_York date`; branch t-eng-easy31, head after this commit)
The runs below were STARTED in this container and finish there (none was cut). All are under the scratchpad
`/tmp/claude-0/-home-user-Sloths-Adventure-/5a2ecb55-8d16-5d37-9d59-c6f5092a432b/scratchpad` ($S):
1. When `$S/logs/after-done.txt` reads `EXIT 0`: copy `$S/logs/{lock-base,lock-fix}.{txt,json}`, `r1e-base-*.txt`, `r1e-fix-*.txt`,
   `readers-base.txt`, `readers-fix.txt` and the `r-*` per-file logs into `reference/qa-reports/ENG-EASY31-a/logs/`, then:
   - the 3-1 Easy count by cause, before and after: `python3 $S/count.py base` and `python3 $S/count.py fix` (seeds 1-200 on the kit
     scratch merge; base = origin/t-kit-w3a 708789804, which already holds 1451a3bfa; fix = 4c347e77d = 708789804 + 80733d182, never
     pushed). DONE WHEN the 'R-165.668 cause' line is 0 on fix.
   - the lock: `npx tsx tools/engine/lockall.ts --layouts 16 --check $S/logs/lock-base.json` against lock-fix (or diff the two json):
     name every stage that moves and why. Rule 4d acts only where an end was left OPEN after rules 1-4c, which the tower's invariant
     refuses, so a shipped roll that moves is expected only where mend() used to close that end another way: judge each (seedlist
     <id> --check + castBots on its moved rolls, base vs fix, D170).
   - each tower.ts reader alone, base vs fix: `readers-base.txt` vs `readers-fix.txt` (19 files; counts per file).
2. R-165.665 is NOT REPRODUCED yet (below): run the finish probe on 3-1 Easy over the kit's rolls with the widening logged
   (`$S/dump/wt` holds the kit with a DUMP_W log line in easyMode.ts easyHoldSoften's wider-landing branch; scratch, never pushed),
   find the 4 refusals and which widening (easyHoldSoften's or easyPadsWider's) closed which drop; then its toy RED on 1451a3bfa.
3. Before any change to what Matt sees beyond this rule: BEFORE/AFTER stills to the lead (show first; see below).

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

## Counts so far (3-1 Easy on the kit scratch merge, by cause; FINAL numbers come from step 1)
Base (708789804), first 141 of 200 rolls (`python3 $S/count.py base`, interim): 94 clean, **40 'R-165.668 cause: blind end within 180 px
of a side'**, 7 'blind end, mid-tower (not this cause)'. The count reads the refusal's own piece span (an end within 180 px of either
side); it is a classifier, not a trace, so the fix's count is the proof.

## R-165.665: NOT reproduced this box
No trace of it exists on the kit (git grep of reference/qa-reports/KIT-W3a for easyMode / wider landing: none). The roadmap's
easyMode.ts:162-170 is easyHoldSoften's outer loop on today's file (identical on 1451a3bfa and the kit). A log on its wider-landing
branch over 3-1 Easy rolls 1-10 on the kit logged **0 widenings** (rolls 2, 3, 5 refused before it; the rest clean): the cause may be
on rolls the finish probe refuses further down the list, or in easyPadsWider (the pads widened 20 px a side, the same widening R-165.668
names). Not guessed at: no code changed for it.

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
