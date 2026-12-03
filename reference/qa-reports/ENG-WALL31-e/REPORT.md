# ENG-WALL31-e: R-165.684, the band edges by physics (BAND.step by rise): GREEN, then the proof

Branch t-eng-wall31-e from origin/t-eng-wall31-d 0704b0021. Base t-eng-w3 1451a3bfa; ENG-WALL31-a's walledEnd fix ba060c5c5 and b's mend
2d0fa7435 under it. **The fix: d581d2576** (tower.ts BAND, bandCauses, new bandEdge, mendBandEnds' `need`; towerBandLay and towerBandEnds
read BAND.step). Scratch trees (never pushed): **mine** edbc0df62 = kit 708789804 (origin/t-kit-w3a) + 0704b0021 (tower.ts = 2d0fa7435);
**fix** 00e87741f = kit 708789804 + d581d2576. Every reader below ran in a clean worktree, never in the tree I edit.

## EXACT NEXT STEP

(stamped Thu Dec  3 16:16:53 EST 2026 by `TZ=America/New_York date`)

This box is closed: nothing running, nothing landed. Code d581d2576 plus the 0-edge toy 5dc57cc0d. **The lead ACCEPTED** (12-03, by
message): the lock 102/102 unchanged; geodiff 3-1 53/200 with 9 refusals = d's 9, one kind; 1-4 and 2-6 0/200; moved ends 51 / rolls 44 /
largest 59 / shortest left 121; L55 Easy unmoved (c's pair stands); the 0-edge toy; D168 224; the 16 readers 160/160; the L64 Normal AFTER
pair (opened by the lead: whole slab cap, the gap a way down, flag and heart on their block on the route, feet 9904 = bough top, grounded).
The next WALL box starts from the lead's rulings, in this order:
 1. **seedlist --check names every refused listed roll (R-165.690), FIRST (the 12-04 rebuild needs it).** Test first in
    tools/engine/seedlist.test.ts: a list whose roll throws TowerRefusal is NAMED by cause and the rest are still checked and counted;
    RED on the base (today it throws at the first: logs/seedlist-3-1-check-{mine,fix}.txt), GREEN on the fix. The check goes on to the
    end, prints a count line (`refused N of M listed: <cause> x k ...`) and still EXITS 1 when any is refused (never passes on a
    refusal: law 22).
 2. **The 3-1 list is NOT this lane's** (the lead's ruling 1): it is re-proven once, in the 12-04 rebuild, after INTRO, EASY, WALL and
    PERCH land together on the kit. No engine lane edits it. Both failing checks are recorded and expected (the generator lanes move
    listed rolls): logs/seedlist-3-1-check-mine.txt (an Easy blind-walk-off refusal, before this fix), logs/seedlist-3-1-check-fix.txt
    (L1 Normal's band refusal).
 3. **The finish probe by cause, measured WITHOUT the list:** seeds 1-200, both settings, on the kit merge, mine vs fix (as ENG-EASY31-c
    measured R-165.665). Any refusal cause other than the band's 9 goes to the lead before landing.
 4. **Flights:** judge the 18 Normal / 5 Easy "another piece" landings one by one (logs/flymany-3-1-{normal,easy}-fix.txt): which piece,
    on the route or not, any pickup, flag or heart skipped, any longer way back. The 2 Easy "not landed": the probe's piece search must
    read the setting's stand-off from the engine (HANG.off on Easy / with the help, not a typed 12 px): fix probe/flymany.mts and
    flyend's search with its own case (the L64 Easy trace, logs/fly-L64-easy-trace-fix.txt: grounded at frame 17, 14.8 px past the
    block's end), then re-fly all three settings.
 5. **L64 Easy upright still, retaken** with the camera settled (let it catch up after the placed start, never pinned) so the slab's end
    and the gap are in frame; the dump beside it (feet, grounded, bough top, end x).
 Then the merge list (f) stands for the 12-04 6 PM batch; after the merge, re-count 3-1 refusals with ENG-INTRO31-d's keepOut boxes in.

## (a) THE CHANGE (the lead's ruling 1, exactly as d's REPORT wrote it, with d's correction)

`BAND.step(rise, block)` in tower.ts, every term a named constant (dt = SIM_DTS[0], the 30 fps lock; frame = PHYS.maxRun x dt, 9.5 px,
unchanged):
- wood: `land(rise) + frame`, land = 2 HANG.off + frame x #{k >= 1 : gravDown dt^2 k(k-1)/2 <= CATCH_DROP.px + ASSIST.catchDrop - rise};
  0 (no cause) when no falling frame is within the catch (rise over 20 px).
- block (solid, WALL_H or taller): `lip(rise) + frame` within MANTLE, lip = HANG.off + WALL_HALF.px + frame x #{k >= 1 : gravDown dt^2
  k(k+1)/2 <= MANTLE.px - rise}; its edge is max(BAND.wall, that) when it is a wall face over his body (the LIP alone, not max(land, lip)).
- `bandEdge(q, y)` (new, exported) is the one place both readers take it from: bandCauses (the old `q.y >= y - CATCH_DROP.px` filter is
  gone) and mendBandEnds' `need` (both the own-end and the bough-as-cause branches).
- An edge of 0 is no cause: my first edit let "past by 0" match wood lying over the end (wood 174 px up named; all 30 towerBandFly
  fixtures refused). Caught on the first GREEN run, before any push; that run is kept: logs/superseded/*a272ba7e1-WRONG-zero-edge*.

The numbers it gives (probe printout, d's measured reach in brackets, each 0.25-1.0 px under): bough 69.68 / 60.18 / 50.68 at rise <= 11.67
/ <= 17.22 / <= 20 [59.43 / 49.93 / 40.93 + frame]; block 72.84 / 63.34 / 53.84 / 44.34 at rise <= 9.33 / <= 17.67 / <= 23.2 / <= 26
[62.59 / 53.18 / 44.09 + frame]. BAND.wall 44.34 unchanged.

**Ruling 3 (law 22), named:** towerBandLay.test.ts and towerBandEnds.test.ts each kept their own copy of the edge, STEP_EDGE = 2 HANG.off +
frame = 41.2 px for wood within 14 px up. Both now read BAND.step by rise (a block by its lip, a wall face at least WALL_EDGE). The edge is
WIDER at every rise (69.7 / 60.2 / 50.7 vs 41.2) and reaches wood up to 20 px up (was 14): each test is TIGHTER, never looser. Reason:
d flew the real reach with the help on and b's 41.2 missed it by up to 18 px (and fresh Normal on 3-1 by 1.2 px). towerBandLay now needs
BAND.step (it no longer runs on a tree without the mend; the lead's ruling).

## (b) GREEN (each alone, clean worktree on d581d2576)

| run | result | log |
|---|---|---|
| towerBandFly.test.ts (d's realPlay RED) | tests 2 pass 2 fail 0: `30 fixtures: ends flown 23 (x 3 settings x 20 phases), refused by name 2, ends whose outcome depends on the setting or the phase 0`, EXIT 0 (RED on 2d0fa7435: 7, d's logs/towerBandFly-RED-on-2d0fa7435.txt) | logs/towerBandFly-GREEN-d581d2576.txt |
| towerBandLay.test.ts (on the physics) | tests 2 pass 2 fail 0: `30 fixtures: laid 28, refused by name 2, band ends left 0`, EXIT 0. Refused: 3-1 L11 Normal (end x 719 @8323, wood 463-691 @8311, 28 px off), L96 Normal (end x 653 @10046, wood 697-877 @10030, 44 px off): both "unmendable miss: a run end in the wrong-OPEN band", both on d's predicted 9 | logs/towerBandLay-GREEN-d581d2576.txt |
| towerBandEnds.test.ts (b's toys, on the physics) | tests 3 pass 3 fail 0, EXIT 0 | logs/towerBandEnds-GREEN-d581d2576.txt |
| towerBandEnds.test.ts + the 0-edge toy (the lead's ask: a catch bough 174 px over a run end, the real shape my first edit named, is no cause) | RED on a272ba7e1 (my first edit, its test file swapped in): tests 4 pass 3 fail 1, `not ok 4 - RED then GREEN: a catch bough 174 px over a run end is no band cause`, EXIT 1. GREEN on 5dc57cc0d: tests 4 pass 4 fail 0, EXIT 0 | logs/towerBandEnds-zeroedge-RED-on-a272ba7e1.txt, logs/towerBandEnds-GREEN-5dc57cc0d.txt |
| D168 again on 5dc57cc0d (a gen2 test file changed) | TOTAL tests=224 pass=224 (expected 224, the same base), EXIT 0 | logs/d168-text-readers-E-5dc57cc0d.txt |
| tsc | no output, EXIT 0 | (inline) |

## (c) WHAT MOVES: geodiff, kit merge, mine vs fix (100 layouts x Normal, Easy)

| run | result | log |
|---|---|---|
| geodiff 3-1 | `3-1: 200 rolls, 53 differ`, EXIT 0 (d predicted 54 with the scratch max(land, lip) block edge; the lip alone moves one roll less) | logs/geodiff-3-1-100x2-MINE-vs-FIX.txt |
| the moved ends (d's trims.py) | `moved ends 51; rolls 44; largest move 59 px; shortest bough left 121 px`, EXIT 0 (+ 9 refused = 53) | logs/trims-3-1-MINE-vs-FIX.txt |
| geodiff 1-4 | `1-4: 200 rolls, 0 differ`, EXIT 0 | logs/geodiff-1-4-100x2-MINE-vs-FIX.txt |
| geodiff 2-6 | `2-6: 200 rolls, 0 differ`, EXIT 0 | logs/geodiff-2-6-100x2-MINE-vs-FIX.txt |

Largest trims: L64 Normal 643-823 -> 643-764 @9904 and L64 Easy 729-909 -> 788-909 @10245, 59 px each, 121 px left. **L55 Easy's end does
not move** (only L55 Normal's bough 449-629 -> 452-629 @10932, 3 px): c's L55 Easy AFTER pair stands, no reshoot (ruling 5).
The geodiff's first try ran `npx tsx` from the scratch folder, which fetched another tsx and failed (EXIT 1, no output): kept as
logs/superseded/geodiff-*-WRONG-npx-fetched-tsx-from-scratch-dir-superseded.txt; re-run with the repo's own tsx.


## (d) REFUSALS BY NAME (ruling 4: accepted up to 9 on 3-1, each named; any on 1-4 / 2-6 or of another kind to the lead first)

**9 on 3-1, exactly d's predicted 9, roll for roll; every one of the same kind, "unmendable miss: a run end in the wrong-OPEN band"; 0 on
1-4, 0 on 2-6.** Within the lead's ruling 4 (up to 9). From logs/geodiff-3-1-100x2-MINE-vs-FIX.txt (each "A built | B REFUSED"):

| roll | the end (his feet) | the wood (24 px bough) | off |
|---|---|---|---|
| L1 Normal | x 725 @2407 left | 597-682 @2390 (17 up) | 43 px |
| L2 Normal | x 915 @7080 left | 692-872 @7068 (12 up) | 43 px |
| L11 Normal | x 719 @8323 left | 463-691 @8311 (12 up) | 28 px |
| L12 Normal | x 616 @9303 left | 364-592 @9283 (20 up) | 24 px |
| L40 Easy | x 685 @9081 right ("Normal's plan refused on Easy: tower: unmendable miss: ...") | (the geodiff probe cuts its line at 160 characters) | - |
| L42 Normal | x 545 @9743 left | 291-519 @9726 (17 up) | 26 px |
| L53 Normal | x 874 @8474 left | 602-830 @8457 (17 up) | 44 px |
| L69 Normal | x 746 @9875 left | 476-704 @9858 (17 up) | 42 px |
| L96 Normal | x 653 @10046 right | 697-877 @10030 (16 up) | 44 px |

Each is a section run's end with a catch bough 12-20 px up and 24-44 px off it, the band by physics, where neither a trim nor a slide of
the bough clears it (the log names each remedy and why it failed). Refused rolls are not shipped: the seed list keeps only proven rolls.


## (e) THE PROOF

| run | result | log |
|---|---|---|
| D168 text-readers (16 files, c/d's list and order, each alone) | TOTAL tests=224 pass=224 (expected 224, base reference/qa-reports/LAND-1202-a/logs/p03-d168-text-readers.txt on origin/t-batch-1202), EXIT 0 | logs/d168-text-readers-E-d581d2576.txt |
| b's 16 tower.ts readers, lane aa (9 files, each alone) | TOTAL tests=122 pass=122, EXIT 0 | logs/readers-lane-aa-d581d2576.txt |
| b's 16 tower.ts readers, lane ab (7 files, each alone) | TOTAL tests=38 pass=38, EXIT 0 | logs/readers-lane-ab-d581d2576.txt |

Readers 160/160 against base 159/159 (ENG-WALL31-b/logs/base-1451a3bfa/SUMMARY-lane.aa.txt + .ab.txt): the one more is tower.test.ts 61 vs
60, the test ENG-WALL31-a added (33fd7d515, "R-165.672: walledEnd reads the engine's real wall"), already on this line. Every other file's
count equals its base line. towerFlags (ruling 5): tower.test.ts `ok 28 - towerFlags: Matt's flag rule measured along the climb...` and
`ok 29 - towerFlags falls back inside its own check's window (R-165.617)...` (logs/raw/readers-lane-aa-E.txt.tower.test.ts.raw.txt lines
165, 171).


### Every moved end flown three ways (probe/flymany.mts: c's flyend flight, one setting per process, each lay on its own setting)

| setting | result | log |
|---|---|---|
| fresh Normal (the Normal lays' 31 moved ends) | `ends 31, flown 31, run not found 0; on the judged piece 13, another piece 18, walled 0, not landed 0`, EXIT 0 | logs/flymany-3-1-normal-fix.txt |
| Normal right after Easy (the same 31) | `ends 31, flown 31, run not found 0; on the judged piece 13, another piece 18, walled 0, not landed 0`, EXIT 0; **every end the same outcome as fresh Normal, line for line** (diff of the two logs, setting words stripped: no difference) | logs/flymany-3-1-after-easy-fix.txt |
| Easy (the Easy lays' 20 moved ends) | `ends 20, flown 20, run not found 0; on the judged piece 13, another piece 5, walled 0, not landed 2`, EXIT 0 | logs/flymany-3-1-easy-fix.txt |

- **The Easy "not landed 2" (L64 Easy end 788 left, L68 Easy end 641 right) is the probe's label, not the engine.** The frame trace
  (probe/flyendtrace.mts, logs/fly-L64-easy-trace-fix.txt) shows him leave the end at frame 15 and stand GROUNDED on the block's top
  (10260) at frame 17, his middle at x 741.8, 14.8 px past the block's end 727: Easy's stand-off (HANG.off 15.84). flyend's piece search
  under him is 12 px wide, so it finds no piece and prints its "not landed in 240 frames" line although the loop broke at frame 17
  (logs/fly-easy-notlanded-state.txt: grounded true at the block's top; L68 Easy the same, 14.8 px past 702). On mine (before the trim) the
  same bough's end 2 px off the block landed him on it at frame 17 (logs/fly-easy-notlanded.txt). Both land on the same block as before.
- "another piece 18 / 5": he lands on a piece other than the first top under HANG.fall past the end (L64 Normal: the flag's block 15 px
  down, not the floor 144 px down). These are not judged one by one in this box (named, not waved through; next step).

### The lock (on the fix, against the record on 1451a3bfa)

`npx tsx tools/engine/lockall.ts --layouts 16 --out logs/lock-fix-d581d2576.json --check <the base record>`, the base record being
ENG-WALL31-a's reference/qa-reports/ENG-WALL31-a/logs/lock-base-1451a3bfa.json (made on 1451a3bfa with the same lockall.ts: `git diff
1451a3bfa d581d2576 -- tools/engine/lockall.ts` 0 lines). Result: `lock: wrote 3264 builds of 102 stages`, **`lock: 102/102 stages unchanged`**, EXIT 0 (logs/lock-fix-d581d2576.txt; the
fix's own record logs/lock-fix-d581d2576.json). **No stage moves on this line**, shipped or not: 1-x, 2-x and the towers are byte-for-byte
the base's at 16 layouts x both settings, so no seed list --check or castBots before/after is owed for a moved shipped stage. 3-1 moves
only with the kit merged (the geodiff in (c), kit 708789804 + the fix): this line's base t-eng-w3 does not build 3-1's tower from the
kit's pieces. (The lock's `gen2 gained verdicts and drops` line lists the stages whose gen2 carries those two unhashed fields on this
tree, lockall.ts line 29; it is not a difference from the base.)

### The finish probe by cause (through the seed list)

| run | result | log |
|---|---|---|
| `seedlist.ts 3-1 --check` on fix 00e87741f | **stops on the first listed roll**: uncaught `TowerRefusal: tower: unmendable miss: ... the end x 725 @2407 (left) has the wood at x 597-682 @2390 (24 px) 43 px off it ... (the trim leaves a blind running walk-off ... 414 px to its landing; the slide lies over level wood)`, EXIT 1. L1 Normal is a LISTED 3-1 roll; it is one of the 9 refusals | logs/seedlist-3-1-check-fix.txt |
| `seedlist.ts 3-1 --check` on mine edbc0df62 (the base side: kit + b's mend, BEFORE this fix) | **ALSO stops, EXIT 1**, on another refusal: `gen2 3-1 (easy): Normal's plan refused on Easy: tower: unmendable miss: tower: a blind running walk-off off the piece at x 881-1123, y 2717: 498 px to its landing (in view: within 300)`. **The 3-1 seed list is already broken on the kit merge before this fix** (a refusal of another kind, not the band's); this fix adds the band's 9 on top | logs/seedlist-3-1-check-mine.txt |

Not measured: the finish probe's verdicts by cause on the fix (the check never reaches them). To the lead (EXACT NEXT STEP 1).

## THE STILLS (ruling 5): 3-1 L64 Normal, the largest trim (bough 643-823 -> 643-764 @9904, 59 px)

The dev build of fix (logs/devbuild-fix-00e87741f.txt, EXIT 0), served statically, a fresh load per still; Pokey set down 6 px over the
bough at rest, then **the engine's own update 45 frames, no input** (settled by physics, never pinned; probe/settleshot.mjs). The dump
(logs/settleshot-L64-normal-AFTER-fix.txt), the same on both:
`seed 227269, feet y 9904, grounded true, under solid 643-764 @9904 h 24, the run 643-764 top 9904, the trimmed end x 764, flag at 905 @9919`.

THE CAUSE, by the build (probe/cause.mts, logs/cause-L64-normal.txt): the band end was NOT the bough's own end. It was the LEFT end x 825 of
the section's 90 px block 825-992 @9919 (the flag and heart block); the bough lay 15 px over it and 2 px past it. Walking left off the
block, Easy's help stepped him UP onto the bough, fresh Normal might not. The trim moved the bough's right end 59 px away (61 px off the
block, the edge at rise 15 is 60.18).

Flown (c's probe/flyend.mts on fix, logs/fly-L64-fix.txt), three ways:
- the block's left end x 825 @9919: fresh Normal, after Easy: OPEN, lands frame 24 on the judged floor 645-816 @10048, the same on both
  ("LANDED ON JUDGED"). The setting no longer decides.
- the bough's trimmed end x 764 @9904, walked off at top run: fresh Normal and after Easy both land on the flag's block 825-992 @9919 at
  frame 18 (his middle x 819). **The flag and the heart stay on his route**: he walks off the trimmed end and lands on their block. The probe
  calls it "NOT THE JUDGED PIECE" (its judged piece is the first top under HANG.fall past the end, the floor @10048); he lands HIGHER, on the
  route, on both Normal settings. Named, not hidden.
- Easy's L64 is another lay (the run is not at 764 on Easy: "run NOT FOUND"); Easy's own moved end is in (c).

## Polish check (looked at the way Matt will on a phone, upright and sideways)

- stills/3-1-L64-normal-end764-upright-AFTER-fix.jpg (390 x 844): Pokey stands on his slab, its right end (the 59 px trim) a whole
  painted slab cap, no chewed edge. To his right a clear dark gap, then the block with the checkpoint flag and the heart, a little lower;
  the floor below is in view through the gap, so it reads as a way down. Against d's BEFORE (ENG-WALL31-d/stills/...end823-upright-...
  BEFORE-mine.jpg) the slab used to run right into the flag block; now there is a readable step down. HUD clear of him.
- stills/3-1-L64-normal-end764-sideways-AFTER-fix.jpg (844 x 390): the same, wider: his slab ends cleanly, the gap, the flag block with
  the heart lower right, the long slab above. The flag and heart sit whole on their block, on his route (flown: he walks off the trimmed
  end and lands on that block on fresh Normal and after Easy).
- stills/3-1-L64-easy-end788-upright-AFTER-fix.jpg (390 x 844): his slab's LEFT end (the 59 px trim) is a clean cap; the 121 px slab now
  reads as a short stepping slab. **Rough, named:** in the upright frame he stands at the screen's right edge and the slab's right end is
  cut off by the frame (the camera after a placed start, not the trim); the block to his left, 15 px lower, is in view.
- stills/3-1-L64-easy-end788-sideways-AFTER-fix.jpg (844 x 390): the short slab in the middle with a clean left cap, the gap to the
  lower block, the floor below in view. Reads as a step down, not a broken piece.
- Dumps beside them (settled by the engine's own 45 frames, never pinned): Normal feet 9904 = bough top 9904, grounded, end 764; Easy
  feet 10245 = bough top 10245, grounded, end 788 (logs/settleshot-L64-{normal,easy}-AFTER-fix.txt).
- c's L55 Easy AFTER pair stands: L55 Easy's end does not move.

## (f) MERGE LIST for the 12-04 6 PM batch (kept exact)

tower.ts functions touched on this line: by 2d0fa7435 (b): towerCatches (the up return line and `ended`), BAND, bandCauses, bandEndMisses,
mendBandEnds (after mendBedEnds, before HEAD ROOM). By this box (d581d2576): **BAND** (rewritten: step is a function of rise and block,
land, lip added), **bandCauses** (its filter body), **bandEdge** (new, after bandCauses), **mendBandEnds** (the two `need` lines only).
Tests: towerBandLay.test.ts and towerBandEnds.test.ts (their edge copies), towerBandFly.test.ts (d's, unchanged). No change to engine.ts
(ruling 2), toWall, the towerCatches argument list, pipeline.ts or protoArt.ts (the neighbours' files).
**keepOut (the lead's note stands):** after the 12-04 merge with ENG-INTRO31-d's risen-top boxes, re-count the 3-1 refusals with the boxes
in keepOut: a box over a bough's trimmed end can take away the only remedy.

## Learned

- Build a reach function's "none" as no cause, and guard it where it is READ: a reach of 0 fed to a "past by r" test still matches wood
  lying over the end. One run of the realPlay test caught it before any push; a toy with wood high over an end would catch it in seconds
  (now planted: towerBandEnds test 4, RED on a272ba7e1, GREEN on 5dc57cc0d).
- A probe's label is not the engine: flyend's "not landed in 240 frames" was printed for a flight that stood grounded at frame 17,
  because its piece search (12 px) is narrower than Easy's stand-off (15.84). Trace the frames before calling a flight odd.
- A refusal is not only a count: a refused roll that is on the stage's seed list breaks that list's check (here: it throws on the first
  one). Count refusals against the LISTED rolls, not only the layouts 1-100.
- Lessons applied: law 22 (the two tests' edges tightened by the same physics, named in the commit and here), CI #127 (stills settled by
  physics, dump beside), D151 (fixtures by property), clean worktrees for every reader. **Owned:** I read the LAWS headlines printed at
  the start, not LAWS.md and LESSONS.md in full this box (the box's clock); the next box reads both first.
