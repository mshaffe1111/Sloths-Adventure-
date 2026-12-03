# ENG-WALL31-d: R-165.684, the step-on reach with Easy's help, measured and matched to the engine; RED planted; no BAND change yet

Branch t-eng-wall31-d from origin/t-eng-wall31-c 6d8e9a169. Code under test: 2d0fa7435 (b's mend; this tree's tower.ts is identical:
`git diff 2d0fa7435 HEAD -- src/game/gen2/tower.ts` 0 lines). Scratch trees (never pushed): **mine** = kit 70878980 (origin/t-kit-w3a) +
ba060c5c5 merged, then 2d0fa7435's tower.ts (a25439a7e; c's "mine" rebuilt); **cand** = mine + a candidate BAND, for the prediction only.

## EXACT NEXT STEP (stamped Thu Dec  3 15:46:18 EST 2026 by `TZ=America/New_York date`)

The lead has the numbers (sent to '@parent' with 6afd0edab pushed). **No BAND change is made until the lead's go** (ruling 1).
On the lead's go, in order:
 a. Put the proposal in tower.ts BAND (the candidate in this REPORT, "The proposal", with ONE change from the scratch candidate: a block's
    step reach is the LIP alone, `max(BAND.wall, lip(rise) + frame)`, not `max(land, lip)`, which over-reaches a block by up to 7 px at
    rise 9.3-11.7; the measured block reach is the lip). bandCauses and mendBandEnds `need` read `BAND.step(rise, block)`; the old
    `q.y >= y - CATCH_DROP.px` filter goes (the help reaches 20 px up: CATCH_DROP + ASSIST.catchDrop).
 b. GREEN: towerBandFly.test.ts (expect 7 -> 0 ends, or the roll refused by name), towerBandLay.test.ts (its own copy of the property uses
    STEP_EDGE 41.2: it must be updated to the same physics, by the lead's ruling, NEVER loosened; law 22), towerBandEnds.test.ts (b's toy:
    reads BAND.step as a number, so it changes shape with the function).
 c. tcdump (c's probe) on 3-1, 1-4, 2-6; geodiff mine vs fix (the prediction: 3-1 54 of 200, 1-4 and 2-6 0 of 200); every moved end flown
    three ways (c's 42 plus the new ones; ENG-WALL31-c/probe/flyend.mts, or towerBandFly's flight on the dumped lays).
 d. The 9 predicted NEW REFUSALS on 3-1 go back to the lead BEFORE landing (ruling 5); if the lead rules the engine change instead (MY VIEW
    below), this lane's plan changes and the BAND proposal may shrink.
 e. D168 (expected 224), the lock on 1451a3bfa and on the fix, the finish probe by cause, b's 16 tower.ts readers each alone (base 159/159
    in ENG-WALL31-b/logs/base-1451a3bfa/SUMMARY-lane.*.txt); the AFTER stills of the largest trim (L64 Normal end 823 -> 764) and, if L55
    Easy's end moves, c's L55 AFTER pair again (fresh loads, built page, the dump beside it).
 f. Merge list for the 12-04 6 PM batch (c's step e, kept exact, plus this box): tower.ts functions touched by 2d0fa7435: towerCatches (the
    up return line and `ended`), BAND, bandCauses, bandEndMisses, mendBandEnds (after mendBedEnds, before HEAD ROOM). This box adds NO tower.ts
    change: only src/game/gen2/towerBandFly.test.ts (new). The fix will touch BAND, bandCauses and mendBandEnds' `need`.
    **keepOut (the lead's neighbour note, ENG-INTRO31-c):** mendBandEnds already refuses a trim or slide that enters a keepOut box (the
    `keepOut.some(...)` line), so a slide cannot land an end inside one; but every box INTRO adds can take away the only remedy and turn a
    mend into a refusal by name. After the merge, re-count the 3-1 refusals with INTRO's risen-top boxes in keepOut; a box over a bough's
    trimmed end is where the two can disagree (the band asks for the trim, the box forbids the slide).

## (1) THE REACH, flown (the lead's ruling 1)

probe/stepreach.mts: RealPlay, a bare world: a run (top Y) ending at x END; past it a 24 px bough or a 90 px block, its top `rise` px over
his feet, its near end `gap` px off; four inputs (HELD toward the catch from 240 px back, RELEASED the frame his middle passes the end, SLOW
walk-off from rest 0.5-11.5 px in, TAPS one frame in six), 20 start phases half a px apart (12 for slow/taps), both stage orders (the run
first, the cause first: lift.ts pickFloor keeps the first floor); the gap scanned down in 0.25 px steps. STEPPED UP = grounded with feet on
the cause's top. Each log ends EXIT 0.

| setting (engine assistNow) | bough rise 8.5-11 | 12-14 | 15-17 | 18-20 | 21+ | block 8.5-9 | 10-17 | 18-23 | 25-26 | log |
|---|---|---|---|---|---|---|---|---|---|---|
| Easy (1) | 59.43 | 49.93 | 49.93 | 40.93 | never | 62.59 | 53.18 / 53.09 | 44.09 | never | logs/stepreach-easy.txt |
| Normal right after Easy (1) | 59.43 | 49.93 | 49.93 | 40.93 | never | 62.59 | 53.18 / 53.09 | 44.09 | never | logs/stepreach-after-easy.txt |
| fade point 0.6 (easeIn forced 0.6) | 55.66 | 46.16 | 37.41 | never | never | 60.58 | 51.08 | (log) | (log) | logs/stepreach-fade-0.6.txt |
| fresh Normal on 3-1 (1/6: easeAssist(21)) | 42.35 | 42.35 / 33.35 | 33.35 | never | never | 58.67 | 49.17 | 40.17 | never | logs/stepreach-normal.txt |

- **Worst input: held toward the catch at top run** (the slow walk-off ties it at low rises, having reached top speed by the end; released
  at the edge reaches 31-38 px; taps 37-43 px). Stage order changes only the released case.
- **Full easeInShare is the fade's worst point**, by the code (engine.ts assistNow = max(stage help, easeIn); both catch terms,
  `STAND_SIDE + ASSIST.landSide * a` and `14 + ASSIST.catchDrop * a`, grow with a) and by the 0.6 flight (3.5-4 px shorter at every rise).
- **Fresh Normal is not help-free on 3-1**: the stage's own early help (physics.ts easeAssist, 1/6 at stage 21) is on. b's STEP_EDGE 41.2
  misses fresh Normal by 1.2 px too (42.35 at rise 8.5-11). My first Normal run assumed a = 0; it is kept, named, as
  logs/stepreach-normal-WRONG-HELP-a0-superseded.txt (killed by PID; its predictions were wrong, not its flights).

## (2) THE PHYSICS (ruling 2): the number comes from the constants

Every measured farthest gap lies 0.25-1.0 px UNDER the bound below (the 0.5 px phase and 0.25 px gap grid), at every rise, on every setting.
The exceptions are named after the list.
- **Landing catch** (engine.ts onFloor: `catchDrop = 14 + ASSIST.catchDrop * assist`, side `STAND_SIDE + ASSIST.landSide * assist`, the test
  `playerPrevFeet <= plat.y + catchDrop`): reach = 2 HANG.off(a) + (PHYS.maxRun / 30) K, where K = the number of falling frames k >= 1
  (k = 1 the frame his middle leaves his run) whose START drop `PHYS.gravDown dt^2 k(k-1)/2` is <= `CATCH_DROP + ASSIST.catchDrop a - rise`.
  With a = 1: 60.18 (rise <= 11.7) / 50.68 (<= 17.2) / 41.18 (<= 20) / never.
- **Lip hoist, a face WALL_H or taller** (engine.ts solid ground blocks: `half = 19`, `p.y <= plat.y + forgive.mantle` after the move,
  mantle 26 on Normal and Easy). **This is new, and it is L84's cause**: his front meets the face while his feet AFTER the frame's move,
  `gravDown dt^2 k(k+1)/2`, are within MANTLE of its top. reach = HANG.off(a) + WALL_HALF + (maxRun / 30) K'. With a = 1: 63.34 (rise <= 9.3) /
  53.84 (<= 17.7) / 44.34 (<= 23.2).
- **A block's reach is the lip alone**: its face stops him before his landing reach. Block rise 10-11 flies 53.18, the lip's 53.84, not the
  landing's 60.18 (my probe's combined bound printed "WITHIN ONE FRAME 7.00"; the lip alone matches).
- **Unexplained, named:** the lip formula's K' = 0 case (a standing touch, 34.84 at rise 25-26) never happens in the engine ("NO MATCH" in
  the logs). The formula is wider than the engine there, never narrower. Those rises are walls already, so BAND.wall 44.3 covers them.

## The proposal (not in tower.ts: the lead's go first)

```
BAND.step(rise, block) = block ? lip(rise) + frame : land(rise) + frame     (a block's edge = max(BAND.wall when it is a wall face, BAND.step))
land(rise) = 2 HANG.off + frame * #{k >= 1 : gravDown dt^2 k(k-1)/2 <= CATCH_DROP.px + ASSIST.catchDrop - rise}     (dt = 1/30, the lock)
lip(rise)  = rise <= MANTLE.px ? HANG.off + WALL_HALF.px + frame * #{k >= 1 : gravDown dt^2 k(k+1)/2 <= MANTLE.px - rise} : none
```
Constants only: PHYS.maxRun, PHYS.gravDown, CATCH_DROP, ASSIST.catchDrop, ASSIST.landSide (in HANG.off), WALL_HALF, MANTLE, plus BAND.frame.
Widest edges: a bough 69.68 px (rise 8-11.7), a block 72.84 px (rise 8-9.3). The help's numbers it READS (never changes; ENG-EASY31-c's
neighbour note): ASSIST.landSide, ASSIST.catchDrop, easeInShare's full share.

## (3) PREDICTED COST (scratch candidate `max(land, lip)` for a block, slightly wider than the proposal)

| run | result | log |
|---|---|---|
| geodiff 3-1, mine vs cand, 100 layouts x 2 | `3-1: 200 rolls, 54 differ`, EXIT 0 | logs/geodiff-3-1-100x2-MINE-vs-CAND-scratch.txt |
| the moved ends | `moved ends 52; rolls 45; largest move 59 px; shortest bough left 121 px` | logs/trims-3-1-CAND-scratch.txt |
| new refusals by name, 3-1 | **9**: L1 N, L2 N, L11 N, L12 N, L40 E, L42 N, L53 N, L69 N, L96 N ("unmendable miss: a run end in the wrong-OPEN band ... 24-44 px off") | same geodiff log |
| geodiff 1-4 | `1-4: 200 rolls, 0 differ`, EXIT 0 | logs/geodiff-1-4-100x2-MINE-vs-CAND-scratch.txt |
| geodiff 2-6 | `2-6: 200 rolls, 0 differ`, EXIT 0 | logs/geodiff-2-6-100x2-MINE-vs-CAND-scratch.txt |

Largest trim: 3-1 L64 Normal, bough 643-823 -> 643-764 @9904 (and L64 Easy 729-909 -> 788-909 @10245), 59 px, 121 px left.

## (4) THE RED (ruling 4): src/game/gen2/towerBandFly.test.ts, towerBandLay's realPlay companion

Every OPEN end (walledEnd false at HANG.fall) that the lay's wood makes, with step-on wood (rise 8-26) within 75 px, is flown on the real
engine on fresh Normal, Easy, and Normal right after Easy (each engine asked for its help as it is made: test 1 proves 1/6, 1, 1). He is
held at top run from 20 phases. It FAILS when what he does depends on the setting or the phase. An end that steps him up on every setting
at every phase is a step, not the band. The ends are found by the property (D151).

| run | tree | result | log |
|---|---|---|---|
| towerBandFly.test.ts | this tree (tower.ts = 2d0fa7435) | tests 2 pass 1 fail 1: `30 fixtures: ends flown 26 (x 3 settings x 20 phases), refused by name 0, ends whose outcome depends on the setting or the phase 7`, EXIT 1: **RED by behaviour** | logs/towerBandFly-RED-on-2d0fa7435.txt |
| first draft (superseded, named) | same | its settings were not separate (all three engines read the help after the last switch: fresh Normal flew at help 1). Fixed by asking each engine as it is made, before any push | logs/towerBandFly-FIRST-DRAFT-settings-not-separate-superseded.txt |

The 7 ends (5 rolls): c's four (L8 13 px up 42 off; L11 12 up 42 off; L49 9 up 42 off: fresh Normal drops at 18-20 of 20 phases, Easy and
after Easy step up at 17-20; **L84 Easy, the 90 px block 15 up 45 off: Easy 17 of 20 up, fresh Normal 10 of 20 up**, the lip hoist), plus
L49's second end (20 up 39 off: Easy 3 of 20 up), and L96 twice (16 up 44 off: Easy 12 of 20 up; 19 up 8 off: fresh Normal drops, Easy
always up. Its rise is over CATCH_DROP 14, so b's bandCauses never saw it).

## Gates on this tree (each alone)

| run | result | log |
|---|---|---|
| D168 text-readers (c's 16 files, same order, clean worktree) | TOTAL tests=224 pass=224 (expected 224, base reference/qa-reports/LAND-1202-a/logs/p03-d168-text-readers.txt on origin/t-batch-1202), EXIT 0 | logs/d168-text-readers-D-worktree.txt |
| tsc on the scratch candidate | no output, EXIT 0 (scratch only) | (inline) |
| npm install (CI's flags) | EXIT 0; package-lock.json restored | logs/npm-install.txt |
| ciTests.test.ts (a new test file must be run by a workflow; towerBandFly is in gen2/*.test.ts) | tests 4 pass 4 fail 0, EXIT 0 | logs/ciTests-D.txt |

Not reached this box: the lock, the finish probe, b's 16 readers (no tower.ts change was made).

## Polish check (BEFORE stills, the built dev page of the scratch merge, fresh loads)

- stills/3-1-L64-normal-end823-upright-L64-normal-end823-BEFORE-mine.jpg (390 x 844): Pokey stands at the right end of his slab; to his
  right, the slab with the heart and the checkpoint flag sits close beside it, the lower ledges below in view. I looked at it at phone size.
  The 59 px trim would open a clear gap between the two slabs. **No AFTER still exists yet** (no BAND change). Whether a 121 px slab and a
  59 px gap read as a way down, not a chewed end, is judged on the AFTER pair in step e.
- stills/3-1-L64-normal-end823-sideways-L64-normal-end823-BEFORE-mine.jpg (844 x 390): the same spot, wider: his slab nearly runs into the
  heart slab; the floor below is in view. HUD clear of him.
- stills/3-1-L27-normal-end521-{upright,sideways}-...-BEFORE-mine.jpg: taken while the prediction was half done, when L27's 42 px trim was
  the largest. It is no longer the largest: kept, named, not the gate's still.
- Rough, named: I did not prove from the dump which piece in the L64 still is the cause (the geodiff names the trim, not the cause). The
  next box prints the cause beside the AFTER pair.

## MY VIEW (to the lead, as the partner)

The edge is right by physics, but on 3-1 it costs 54 of 200 rolls and 9 new refusals. The landing catch snaps him UP onto wood as much as
20 px over his feet during his first 2-3 falling frames. `catchDrop` exists for landing from ABOVE, so the cheaper root may be the engine:
catch a top that is over his starting feet only while he still stands. That changes every stage, so it is the lead's call. If ruled, the
BAND shrinks back toward b's edges.

## Learned

- Read the help as the engine reads it: "fresh Normal" on a World 3 stage still has the stage's early help (easeAssist 1/6). A prediction
  at a = 0 was wrong by 1.5 px and looked like an engine mystery.
- A block catches him two ways: the landing catch and the lip hoist (forgive.mantle 26, the same on both settings). Its face also STOPS the
  landing reach. Class a cause by every way the engine can take him, then check which one wins against the flights.
- A one-start flight hides the reach: the farthest gap depends on where his step falls on the frame he leaves (the phase). 20 starts half a
  px apart found 59.4 px where one start found 51.
- Ask each engine for its help as it is made: assistNow caches the easing the first time it is asked, so three players made in one process
  were all "after Easy" until each was asked straight away.

## Lessons applied

Law 3 (the stage help on Normal checked in the code before trusting my prediction); law 22 (no test loosened: towerBandLay's STEP_EDGE is
named for the lead's ruling, not changed); D151 (the RED's ends found by property); D168 before the first push; ruling 1 (numbers to the lead
before any BAND change; the candidate is scratch only); CI #93/#124 (every count with its log and base).
