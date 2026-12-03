# ENG-WALL31-b: R-165.684, walledEnd's wrong-OPEN band (picks up R-165.672 from ENG-WALL31-a)

Branch t-eng-wall31-b from origin/t-eng-wall31 a853dd14b. Trees used (scratch, never pushed): base-built kit = t-kit-w3a 70878980;
fix = ba060c5c5 (a's walledEnd); merge = 70878980 + ba060c5c5 rebuilt here as 3c3e152b4 (a's 27e033551 is the same two parents).

## EXACT NEXT STEP (stamped Thu Dec  3 15:04:15 EST 2026 by `TZ=America/New_York date`, at the box line)

THE CODE IS IN (2d0fa7435, tower.ts; D168 224/224 before its push). The lead's GO on B (14:56 ET) set three conditions; status:
 (1) MARGIN: DONE in code. tower.ts BAND = { frame: PHYS.maxRun / 30 = 9.5 px, wall: WALL_HALF 19 + HANG.off 15.84 + 9.5 = 44.34 px,
     step: 2 x HANG.off + 9.5 = 41.18 px }. Expected trims on the 7 (to OPEN): L55 11 px, L61 12, L63 13, L84 13, L96 12 (the run
     bough's own end); L11 14, L49 19 (the bough past the block's end). NOT YET MEASURED on the built 7: next step (a).
 (2) FLIGHT on Normal fresh / Easy / Normal after Easy: NOT DONE. Next step (b).
 (3) REFUSALS by cause: 3-1 refused 1 of 200 (the SAME layout 26 seed 73 Easy plan a named on ba060c5c5, not a new one: mendBandEnds
     refused nothing); 1-4 0 of 200; 2-6 0 of 200. Under the lead's bar (B moved <= 7, refused 0 new).
Next, in order (the runs below already started finish in this container and land in logs/):
 a. The moved rolls, by geometry: diff every 3-1 roll's platforms on the merge (scratch 3c3e152b4) vs mine (3c3e152b4 + 2d0fa7435's
    tower.ts) over 100 x both; expect exactly the 7 rolls, one bough each, trimmed or slid by the sizes in (1). Any other roll that
    moves is a defect to trace. The band count WITH the margin (bandCauses on every run end, not only the lay's): 0 is the bar.
 b. Condition (2): extend walledFlown.test.ts (or a new realPlay test beside towerBandEnds.test.ts) to fly a toy band end before and
    after the mend on Normal fresh, Easy and Normal after Easy (probe/bandfly.mts 'after-easy': setDifficulty('easy') then
    switchDifficulty('normal')): he leaves the end and lands on the lay's judged landing in all three. Find the ends by PROPERTY.
 c. The 16 tower.ts readers on the fix, each alone: logs/band-worktree/SUMMARY.txt (running at the line) vs the base lines
    logs/base-1451a3bfa/SUMMARY-lane.aa.txt + .ab.txt (1451a3bfa: 16 files 159 pass 159, all EXIT 0). tower.test.ts is 60 on the base
    and 61 on a's fix (a added the R-165.672 test): read it so. Then a's 31 readers when they land on t-eng-wall31 (merge, never force).
 d. The lock: `npx tsx tools/engine/lockall.ts --layouts 16 --out <file>` on 1451a3bfa (a's logs/lock-base-1451a3bfa.json) and on
    2d0fa7435; name every stage that moves. 1-4 and 2-6: `npx tsx tools/engine/seedlist.ts <id> --check` and castBots on any moved roll
    (D170); the band scans say they did not move (same run ends and readings as a's fix).
 e. The finish probe on 3-1 by cause before/after (tools/engine/finishProbe.ts, on the merge and on mine).
 f. The AFTER still of L55 Easy on the built page (probe/bandshot.mjs, a dev build of mine: NODE_ENV=development npx vite build --mode
    development), upright and sideways: the trim must be invisible. Look at it the way Matt will.
 g. tower.ts functions touched (for the 12-04 batch's merge order): towerCatches (the up return line and `ended`), and new BAND,
    bandCauses, bandEndMisses, mendBandEnds (inserted after mendBedEnds, before HEAD ROOM). ENG-EASY31-b (layCatches rule 4d) and
    ENG-INTRO31-a (stopVines) touch neither.

## AT THE LINE (15:08 ET): B MOVES MORE THAN THE 7 ON 3-1. NUMBERS TO THE LEAD BEFORE LANDING (the lead's condition 3)

- Geometry diff merge vs merge + mend, 100 layouts x both (probe/geodiff.mts): **1-4: 200 rolls, 0 differ, EXIT 0**
  (logs/geodiff-1-4-100x2-MERGE-vs-MINE.txt); **2-6: 200 rolls, 0 differ, EXIT 0** (logs/geodiff-2-6-100x2-MERGE-vs-MINE.txt): the
  shipped towers do not move.
- **3-1 FINAL (15:10 ET): 200 rolls, 30 differ, EXIT 0** (logs/geodiff-3-1-100x2-MERGE-vs-MINE.txt): the 8 of the 7 layouts plus 22
  margin-only rolls. Earlier at the line: by layout 37, 8 rolls differed (L2 Easy, L5 Normal, L8 Normal, L11 Normal, L17 Normal,
  L28 Easy, L36 Easy, L37 Easy), only L11 one of the 7. The others are ends in the MARGIN (band edge to band edge + 9.5 px), trimmed
  1-7 px (e.g. L36 Easy 1003 -> 1007 and 277 -> 278, L37 Easy 1005 -> 1012). The final count is the log's last line
  (logs/geodiff-3-1-100x2-MERGE-vs-MINE.txt, '200 rolls, <m> differ', EXIT). Refusals: none new (the band scan's 1 is a's layout 26).
- The question for the lead (next box brings it with the final m): the margin (one 30 fps frame of maxRun) roughly triples the moved
  rolls, each by a trim of a few px with no refusal. Keep the full margin (every end a frame clear), or a smaller one? The lead's ruling
  (1) asked for the full frame; the count is what it costs.
- The 16 tower.ts importers on the fix (2d0fa7435), each alone: **16 files 160 pass 160 fail 0, all EXIT 0** (logs/band-worktree/SUMMARY.txt)
  vs base 1451a3bfa 159/159 (logs/base-1451a3bfa/SUMMARY-lane.*.txt). The one difference: tower.test.ts 61 vs 60, a's R-165.672 test.

## The 7 trims, measured by geometry (logs/geodiff-3-1-the7-MERGE-vs-MINE.txt, probe/geodiff.mts, EXIT 0; 15:05 ET)

Merge (scratch 3c3e152b4) vs merge + the mend, the 7 layouts x both settings = 14 rolls: **8 differ**, one catch bough each:
- L55 Easy 541-721 -> 552-721 (11 px; the block's face 45 px off), L61 Easy 475-703 -> 475-691 (12; 45), L63 Easy 500-680 -> 500-667
  (13; 45), L84 Easy 530-710 -> 543-710 (13; 45), L96 Normal 624-745 -> 636-745 (12; 45): the run bough's own end, to the wall edge.
- L11 Normal 463-691 -> 463-677 (14; the block's end 42 px off), L49 Normal 793-973 -> 812-973 (19; 42): the step-on bough past the end.
- **And an 8th: L55 NORMAL 1021-1201 @8747 -> 1023-1201 (2 px)**, an end in the MARGIN (outside the 7's band, inside band + 9.5 px).
  So the margin moves rolls the band count alone does not show. The full count of moved rolls is running at the line:
  logs/geodiff-{3-1,1-4,2-6}-100x2-MERGE-vs-MINE.txt (last line '<n> rolls, <m> differ', then EXIT). The lead's bar was "B moves the
  7": if m on 3-1 is above 8, or 1-4 / 2-6 move at all, the numbers go to the lead before landing (1-4 and 2-6 then get seed list
  --check and castBots on the moved rolls, D170).

## STEP 3 so far (counts, each run alone; expected counts name their base log)

| run | tree | result | log |
|---|---|---|---|
| towerBandEnds.test.ts (new toy: L55's and L49's shapes, by property) | base 1451a3bfa | tests 1 pass 0 fail 1: RED by a MISSING EXPORT only (bandEndMisses), a weak RED | logs/toy-RED-on-base.txt |
| same | a's fix ba060c5c5 | tests 1 pass 0 fail 1: the same weak RED | logs/toy-RED-on-fix.txt |
| same | 2d0fa7435 | tests 3 pass 3 fail 0 | logs/toy-GREEN-on-band-worktree.txt |
| the stage-level RED/GREEN (a's probe/bandscan.mts, the lead's bar 0) | 3-1 merge (a's) | band 7, refused 1 | ENG-WALL31-a/logs/bandscan-3-1-KITMERGE-27e033551-v1.txt |
| same | 3-1 merge + the mend | **band 0**, refused 1 (the same layout 26 Easy plan), run ends 28997 (same), readings moved base->fix the same (1135 / 20) | logs/bandscan-3-1-MINE-kitmerge+band.txt |
| same | 1-4 merge + the mend | band 0, refused 0, run ends 16034, moved 1363 / 0: identical to a's fix scan | logs/bandscan-1-4-MINE-kitmerge+band.txt |
| same | 2-6 merge + the mend | band 0, refused 0, run ends 10048, moved 3000 / 0: identical to a's fix scan | logs/bandscan-2-6-MINE-kitmerge+band.txt |
| D168 text-readers (16 files, a's list and order, each alone) | the working tree = 2d0fa7435 | TOTAL tests=224 pass=224 (expected 224, base reference/qa-reports/LAND-1202-a/logs/p03-d168-text-readers.txt on origin/t-batch-1202), EXIT 0 | logs/d168-text-readers-BAND-worktree.txt |
| tsc --noEmit | 2d0fa7435 | EXIT 0 (no output) | (run inline) |
| the 16 tower.ts importers, base | 1451a3bfa | 16 files: tests 159 pass 159 fail 0, all EXIT 0 | logs/base-1451a3bfa/SUMMARY-lane.*.txt |
| the same 16, fix | 2d0fa7435 | 16 files: tests 160 pass 160 fail 0, all EXIT 0 (tower.test 61 = base 60 + a's R-165.672 test; every other file equal to base) | logs/band-worktree/SUMMARY.txt |

The toy's RED is honestly weak (a missing export). The defect's RED by property is the stage scan: 7 band ends on the merge, 0 with
the mend. A stronger toy RED (the toy's shapes laid by towerCatches itself, the property asserted on its output) is next step (b)'s work.

## The flight that settles A vs B (logs/bandfly-L96-after-easy-MERGE-3c3e152.txt, EXIT 0)

3-1 layout 96, Normal, end x 624 y 7469 (a 90 px block 33 px off). Fresh Normal: **ENGINE OPEN, he falls off** (middle 14 px out).
Normal right after a switch from Easy (switchDifficulty, easeInShare 1, assistNow 1): **ENGINE WALLED, he stops, middle 14 px out**.
The same stage, the same setting, two outcomes: no Normal reading of this end is exact. B removes the end from the band instead.

## STEP 2 (a): the honest before (counted, each run alone)

| stage | tree | rolls | refused | run ends | BASE walledEnd wrong-OPEN band | the FIX's band on the same ends | log |
|---|---|---|---|---|---|---|---|
| 3-1 | kit 70878980 (base-built) | 100 layouts x Normal, Easy = 200 | 0 | 29153 | **27 ends in 26 rolls** (wall 25, step on 2) | **7 ends in 7 rolls** (wall 5, step on 2) | logs/baseband-3-1-KIT-70878980.txt |
| 1-4 | kit 70878980 | 200 | 0 | 16034 | 0 | 0 | logs/baseband-1-4-KIT-70878980.txt |
| 2-6 | kit 70878980 | 200 | 0 | 10048 | 0 | 0 | logs/baseband-2-6-KIT-70878980.txt |

(probe: probe/baseband.mts. BASE BAND = the base walledEnd reads OPEN where the fix's walledEnd with Easy's hang, HANG.off, reads
WALLED; the FIX's band = the fix's walledEnd (HANG.fall) OPEN where HANG.off reads WALLED. Each line names the wall's face distance.)

READING: **the 7 are a residual the fix narrowed, not new ends it made.** All 7 of a's merge band ends (layouts 11/49/96 Normal,
55/61/63/84 Easy) are already in the base's 27, at the same x, y and seed on the base-built tree (grep count 1 each, checked). The
fix took 20 of the base's 27 out (walls 22-30 px off, now read walled); the 7 left are walls 32-34 px off and step-on wood 23-28 px off.

## STEP 2 (a2): what the engine does at each of the 7 (flown, RealPlay on the merge, each on its own setting)

logs/bandfly-3-1-MERGE-3c3e152.txt (probe/bandfly.mts: stand him 120 px in, walk to the end, 150 frames):

| layout, setting | piece past the end | walledEnd fall / off | ENGINE |
|---|---|---|---|
| 11 Normal | 24 px bough 28 px off, top 12 px up | OPEN / WALLED | WALLED: steps up onto it |
| 49 Normal | 24 px bough 23 px off, top 9 px up | OPEN / WALLED | WALLED: steps up onto it |
| 96 Normal | 90 px block 33 px off | OPEN / WALLED | OPEN on a fresh Normal (falls; held only with Easy's help, below) |
| 55 Easy | 90 px block 34 px off | OPEN / WALLED | WALLED: stops, middle 15 px out |
| 61 Easy | 90 px block 33 px off | OPEN / WALLED | WALLED: stops, middle 14 px out |
| 63 Easy | 90 px block 32 px off | OPEN / WALLED | WALLED: stops, middle 13 px out |
| 84 Easy | 90 px block 32 px off, top 15 px up | OPEN / WALLED | WALLED: steps up onto it (last line of the log) |

So 6 of the 7 are a wrong OPEN **on the very setting they were built for**: the lay counts a way off that the engine does not give
(on Normal too: the two step-ons at 23 and 28 px catch him in his first falling frames, past walledEnd's 2 x 11.4 = 22.8 px reach).

## STEP 2 (b): SHOW FIRST, the plan, and the choice by counts

BEFORE (the merge 3c3e152b4, built page, dev build for the __engine hook, fresh load; 3-1 layout 55, Easy, end x 541 y 10594, Pokey
where the engine holds him, middle x 526): stills/3-1-L55-easy-end541-upright-BEFORE-merge3c3e152.jpg and
stills/3-1-L55-easy-end541-sideways-BEFORE-merge3c3e152.jpg. He stands at the run's left end with his arm on the rock slab's face,
34 px off: the lay thinks this end drops him to the floor below; on Easy he stands there pressed to the rock and cannot go down.

AFTER (mock, drawn only: the run's end trimmed 2 px so the rock's face is 36 px off, Pokey mid-drop 60 px down the gap):
stills/3-1-L55-easy-end541-upright-AFTER-MOCK-trim2.jpg and ...-sideways-AFTER-MOCK-trim2.jpg. On every setting he walks off and drops
down the gap between the run and the rock. (Rough spots in the mock, named: it is dim because the stage's light lags his 60 px drop in
the 40 frames shot, and the HUD's climb bar had not refilled after the forced move. The real AFTER is shot from the fixed build.)

THE PLAN: **B, the lay keeps every end out of the band**, trimming the run's end inward so the end is a way off on every setting
(the reading the lay already planned with), refusing by name when the trim cannot keep the end's judged landing.

Why B, by counts and engine facts (not opinion):
- **A cannot be exact on Normal.** engine.ts assistNow: on Normal, after a switch from Easy, difficulty.ts easeInShare gives a Normal
  player up to Easy's full help for the next stages, fading over five. The same 3-1 on Normal then holds one player at a 32-34.8 px wall
  (layout 96's 33 px block) and drops another: no single Normal reading is right. And the two Normal step-ons (layouts 11, 49) need a
  new speed-dependent model of the falling-frame catch, not a hang. A would leave 3 of the 7 (all on Normal) open or flip them to a wrong
  WALLED (a real way off whose landing is never judged).
- **B's cost, measured where it is a count:** rolls that hold a band end and would move: 3-1 **7 of 200** (3 Normal, 4 Easy: one end
  each); 1-4 **0 of 200**; 2-6 **0 of 200** (a's fix scans, logs/bandscan-1-4/2-6-FIX-ba060c5c5.txt, and this box's base-built scans):
  B moves no shipped tower roll. Trims needed to clear the band (to 36 px for a wall, 33 px for a step-on): layout 55 2 px, 61 3,
  63 4, 84 4, 96 3, 11 5, 49 10, each on a 121-228 px run.
- **Whose wood (logs/whose-3-1-MERGE-3c3e152.txt, probe/whose.mts): all 7 are ONE shape**: a section's 90 px moss_stone block (id < 70)
  and a lay's 24 px catch bough (branch, ids 140-164). In 5 the bough is the run whose end is in the band (L55/61/63/84 Easy, L96
  Normal); in 2 the bough is the step-on wood past a block's end (L11, L49 Normal). So B never touches a section piece: it is a mend of
  the lay's own catch boughs, the shape mendBedEnds already uses (trim or slide, re-judge, refuse by name), here `mendBandEnds`.
- **B's refusals: NOT YET COUNTED** (needs the step 3 code). A trim moves the end's drop point by 2-10 px, so each of the 7 re-judges
  its landing; a refusal is named by cause and the 12-04 kit rebuild picks another roll. I will report moved and refused by cause on
  3-1 x both and 1-4, 2-6 x 200 before landing; if refusals exceed the 7 moved rolls' share I bring it back to the lead.
- A's cost for comparison: on Easy the 4 Easy ends flip to WALLED (4 rolls re-laid) and Normal stays unsolved (above).

## Polish check

- BEFORE upright (390 x 844, 2x): Pokey at the run's left end, arm on the rock slab, the 34 px gap under him unreadable as a way down.
  That is the defect a child on Easy meets: he pushes at the rock and nothing happens. Looked at: HUD clear of him, no clipping.
- BEFORE sideways (844 x 390, 2x): same pose, the floor below and its petals in view, which is where the lay expects him to drop.
- AFTER mock upright and sideways: he is in the gap, falling, under the run's end. Rough (named above): dim light and the climb bar
  empty in the mock. Not a shipped screen.
- THE REAL AFTER (the lead's condition: L55 on the built page with the code in, upright and sideways, the trim invisible): NOT SHOT at
  the line. The code that trims is pushed (2d0fa7435); the still is EXACT NEXT STEP (f). Nothing on screen is claimed polished yet.

## Lessons applied (reference/LESSONS.md, read in part at the line: the lines on flying, D-numbers below; the whole file is next box's)

- D39: a change to the stage is flown over every seed and both settings: the 7 flown on their setting, L96 on fresh Normal and after Easy;
  the trimmed ends' flight is still owed (next step b).
- D145: a ruled number names the flight that confirms it: the 45 / 42 px margins are named with PHYS.maxRun; their flight is next step b.
- D151: by property, never by roll number: the toy's shapes are the 7's shapes; the scans read every run end.
- D168: D168 text-readers ran 224/224 before the first push of the tower.ts edit; the 16 importers each alone vs their base lines.
- D170: a moved shipped stage gets castBots: the 1-4 and 2-6 scans read the same ends and readings as a's fix (no move seen); the lock
  (next step d) proves it or names the move.

## Learned

- Fly the help levels the engine really has, not the setting's name: 'Normal' covers a fresh player and one fading off Easy
  (switchDifficulty, not setDifficulty, starts the fade: a headless probe that used setDifficulty twice flew a fresh Normal by mistake;
  caught because the outcome did not change, then fixed and re-flown).
- A mend can follow an existing one's shape exactly (mendBedEnds: trim, slide, the same trial checks, refuse by name): the band mend
  took 15 minutes because the pattern, its checks and its refusal shape were already in the file.

- Count the base before reading a fix's residual: a's 7 looked like new ends; on the base-built tree the base had 27 and the fix
  left 7 of them. The before count turns "the fix made a defect" into "the fix narrowed one".
- Fly each counted end on its own setting: 2 of the 7 are wrong on Normal itself (step-ons at 23/28 px), which the hang reading alone
  did not show.
- A judge that depends on the hang must name every source of hang: Easy, the early help by stage number, AND the fade after a switch
  from Easy (easeInShare). The last makes the hang a property of the player's history, not the stage.

## tower.ts functions touched: towerCatches (2 lines), new BAND, bandCauses, bandEndMisses, mendBandEnds (see EXACT NEXT STEP g).
