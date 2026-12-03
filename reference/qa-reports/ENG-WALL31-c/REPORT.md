# ENG-WALL31-c: R-165.684 mendBandEnds, proven (and one hole found), R-165.672's proof carried

Branch t-eng-wall31-c from origin/t-eng-wall31-b 39cd44f44. Trees (scratch, never pushed): base = ba060c5c5 (a's walledEnd fix);
merge = kit 70878980 + ba060c5c5, rebuilt here as efb79193d (tower.ts identical to ba060c5c5's: `git diff ba060c5c5 efb79193d -- tower.ts` empty);
mine = efb79193d + 2d0fa7435's tower.ts (b's mend). Code under test: 2d0fa7435 (tower.ts BAND, bandCauses, bandEndMisses, mendBandEnds).

## EXACT NEXT STEP (stamped Thu Dec  3 15:23:33 EST 2026 by `TZ=America/New_York date`, at the box line)

CONDITION (2) FAILS ON 4 ROLLS. The mend is NOT ready to land. Seven flights (four rolls) do not leave the end and land where the lay judged:
- **The three step-on ends, on Normal right after Easy** (3-1 L8, L11, L49 Normal; probe/flyend.mts 'after-easy' = setDifficulty('easy') then
  switchDifficulty('normal')): after the mend the bough is 42 px off (STEP_EDGE 41.2 = 2 x HANG.off + one frame), yet he **steps up onto the
  bough** instead of dropping. On a fresh Normal the same ends drop him (OPEN) onto the floor at the judged height (below).
- **3-1 L84 Easy**: the bough's left end trimmed 13 px so the 90 px block is 45 px off (WALL_EDGE 44.3), but the block's top is 15 px over his
  feet and **he steps up onto the block** on Easy. The block is a wall by height (90 px) but its top is a step-on by height over his feet:
  bandCauses reads it as a wall only (WALL_EDGE), not as a step-on with Easy's reach.
So: with Easy's help (Easy, or Normal at full easeInShare) the step-on catch reaches past 2 x HANG.off + one frame. Next, in order:
 a. Measure the step-on reach with the help on (realPlay: a 24 px bough 9-15 px up at 36-60 px past an end, fresh Normal / Easy / after-easy;
    and a 90 px block whose top is 9-15 px up): the farthest gap at which he is still stepped up, per setting. That number, plus one frame,
    is the step edge the band needs (expected above 41.2 px; a block whose top is within CATCH_DROP + sink of his feet is ALSO a step-on cause).
 b. Bring it to the lead BEFORE changing BAND (it moves more rolls; the lead's ruling is to keep a margin set by physics, never by count).
 c. On the lead's go: plant the four as failing cases in towerBandLay.test.ts's realPlay companion (fly the toy's mended ends on all three
    settings, RED on 2d0fa7435), fix bandCauses (the step reach with the help, and a block's top as a step-on), GREEN; re-run tcdump on 3-1,
    1-4, 2-6 (expect 1-4, 2-6 still 0 of 200), geodiff, the 42 flights again, D168, the lock (step d below).
 d. Not reached this box: the lock (`npx tsx tools/engine/lockall.ts --layouts 16 --out <file>` on 1451a3bfa and on the fix), the finish probe
    by cause, b's 16 tower.ts readers on the fix each alone (b's logs/band-worktree/SUMMARY.txt was mid-run; base 159/159 in
    ENG-WALL31-b/logs/base-1451a3bfa/SUMMARY-lane.*.txt), seedlist --check (needed only if 1-4 or 2-6 move: they do not, 0 of 200 each).
 e. Step g (merge order for the 12-04 batch): tower.ts functions touched by 2d0fa7435: towerCatches (the up return line and `ended`), new BAND,
    bandCauses, bandEndMisses, mendBandEnds (after mendBedEnds, before HEAD ROOM). This box added no tower.ts change: only
    src/game/gen2/towerBandLay.test.ts and its fixture towerBandLay.json.

## THE LEAD'S CONDITIONS, status by count

(1) MARGIN, measured on the built rolls (logs/geodiff-3-1-100x2-MERGE-vs-MINE.txt: `3-1: 200 rolls, 30 differ`, EXIT 0; the ends parsed in
logs/moved-ends-3-1-from-geodiff.txt). **31 ends in 30 rolls, every one a lay's catch bough, nothing else moves.** The lead ruled 30 accepted
on 3-1 (World 3 line, not shipped) with the full one-frame margin kept.

| class | rolls (layout, setting: px moved) | px |
|---|---|---|
| BAND (b's 7: fall OPEN, off WALLED) | L11 N 14, L49 N 19, L55 E 11, L61 E 12, L63 E 13, L84 E 13, L96 N 12 | 11-19 |
| MARGIN zone (band edge to band + 9.5 px) | L2 E 1, L5 N 6, L8 N 9, L17 N 1, L28 E 2, L36 E 4 and 1 (two ends), L37 E 7, L46 E 9, L47 E 4, L48 E 6, L55 N 2, L58 N 9, L64 E 1, L70 N 2, L75 E 2, L83 E 4, L85 E 4, L88 E 2, L92 N 8, L95 N 4, L95 E 4, L97 E 8, L100 E 3 | 1-9 |

1-4: `200 rolls, 0 differ`; 2-6: `200 rolls, 0 differ` (logs/geodiff-{1-4,2-6}-100x2-MERGE-vs-MINE.txt, EXIT 0): the shipped towers do not
move, so D170 (seed list --check, castBots) has no moved roll to judge.

(2) FLIGHT (logs/flights-3-1-moved-ends-MINE.txt, probe/flyend.mts on mine; every moved end flown on every setting that builds it: a Normal
roll on fresh Normal AND Normal right after Easy, an Easy roll on Easy; 42 flights): **35 LANDED ON JUDGED, 7 not.**
- All 8 Normal wall-side rolls (L5, L17, L55, L58, L70, L92, L95, L96), both Normal readings: 16 of 16 leave the end and land on the judged
  piece, incl. L96 (the A-vs-B roll: falls on fresh Normal AND after Easy now) and margin-zone trims of 1-9 px (the lead's ask).
- 19 of 20 Easy rolls land on the judged piece, incl. L55 E (end 552: lands frame 25 on x 521-820 top 10763). **L84 E steps up onto the block.**
- The 3 step-on rolls (L8, L11, L49 Normal): fresh Normal OPEN, lands on the floor at the judged height (top 9479, 8447, 8011) on the piece
  abutting the one the probe's fall line names (256-420 | 420-715; 531-706 | 706-1009; 501-832 | 832-1112: one floor, two pieces; the
  probe's "NOT THE JUDGED PIECE" is the abutment, by the numbers, not a different storey). **After Easy: WALLED, steps up onto the bough.**

(3) REFUSALS by cause: none new. towerBandLay's GREEN run: `30 fixtures: laid 30, refused by name 0, band ends left 0`; geodiff found no
roll refused on one tree and built on the other on 3-1, 1-4 or 2-6 (L26 Easy is refused on both, the plan a named).

## THE BEHAVIOURAL RED (the lead's ask): src/game/gen2/towerBandLay.test.ts

towerCatches, the public lay path, on the 30 real inputs whose UNMENDED lay leaves a run end in band + margin, captured AT THE CALL (inputs
snapshotted before the stage changes the same arrays; level() and sealed() read per platform) by probe/tcdump.mts on the merge, chosen by the
property (D151), never by roll number. The property is written in the test (not imported), so it runs on a tree without the mend.

| run | tree | result | log |
|---|---|---|---|
| tcdump (the capture) | merge efb79193d | 3-1: 199 towerCatches calls, 30 leave a run end in the band (31 ends: 28 a bough's own end, 3 a section end with a bough as step-on wood) | logs/tcdump-3-1-MERGE-efb79193d.txt |
| same | merge | 1-4: 200 calls, 0; 2-6: 200 calls, 0 | logs/tcdump-{1-4,2-6}-MERGE-efb79193d.txt |
| towerBandLay.test.ts | **base ba060c5c5** | tests 2 pass 1 fail 1: "30 of 30 lays leave a band end (laid 30, refused by name 0)", EXIT 1: **RED by behaviour** | logs/toyLay-RED-on-ba060c5c5.txt |
| same | merge efb79193d | tests 2 pass 1 fail 1, the same 30 of 30, EXIT 1 | logs/toyLay-RED-on-kitmerge-efb79193d.txt |
| same | **fix (this tree, tower.ts = 2d0fa7435)** | tests 2 pass 2 fail 0, "laid 30, refused by name 0, band ends left 0", EXIT 0: **GREEN** | logs/toyLay-GREEN-on-2d0fa7435.txt |
| towerBandEnds.test.ts (b's toy, kept) | base / fix | b's logs: RED by a MISSING EXPORT only (the weak RED, named); GREEN 3/3 | ENG-WALL31-b/logs/toy-*.txt |

WHICH RED IS WHICH: towerBandLay's RED is the behaviour (the band ends are in towerCatches' output). towerBandEnds' RED is the missing export.
The toy proves the LAY; it does not prove the ENGINE agrees with the band's edges. The flights (condition 2) are what found the hole above.

## Gates on this tree (each alone)

| run | result | log |
|---|---|---|
| D168 text-readers (16 files, b's list and order) | TOTAL tests=224 pass=224 (expected 224, base reference/qa-reports/LAND-1202-a/logs/p03-d168-text-readers.txt on origin/t-batch-1202), EXIT 0 | logs/d168-text-readers-C-worktree.txt |
| tsc --noEmit -p . | no output, EXIT 0 | logs/tsc-C-worktree.txt |
| generalitycheck | 74 engine files, 26 literals, 26 known, PASS | (inline) |
| ciTests.test.ts (a new test file must be run by a workflow) | pass 4 fail 0 (gen2/*.test.ts glob) | (inline) |
| dev build of mine (for the stills) | EXIT 0 | logs/devbuild-mine.txt |

## Polish check (the L55 Easy AFTER, the built page of mine, fresh loads; logs/bandshot-L55-easy-AFTER-mine.txt)

The dump: `run [552, 721, 10594, 24]` on the built page (the trim is live: 541 -> 552); standing, **his feet y 10594 = the bough's top 10594**;
dropping, his middle x 526 y 10654 (60 px down the gap).
- stills/3-1-L55-easy-end552-upright-AFTER-standing-mine.jpg (390 x 844): the slab's left end is a whole painted cap: the 11 px trim reads as
  an ordinary slab end, not chewed. The gap between the rock's lip and the slab reads as a dark gap with the lower ledge under it. Narrow at
  phone size (about 32 css px), but a gap, not a seam. Compare b's BEFORE (same spot, 34 px off, his arm on the rock):
  ENG-WALL31-b/stills/3-1-L55-easy-end541-upright-BEFORE-merge3c3e152.jpg (the same merge parents).
- stills/3-1-L55-easy-end552-sideways-AFTER-standing-mine.jpg (844 x 390): the same: clean slab end, the gap dark between the rock and the
  slab, the floor below in view. HUD clear of him.
- stills/3-1-L55-easy-end552-{upright,sideways}-AFTER-dropping-mine.jpg: ROUGH, named: very dim (the light lags a forced 60 px drop in the
  40 shot frames) and the climb bar is empty after the forced move: a probe artefact, not a shipped screen. The standing pair is the gate's still.
Verdict on the look: the trim passes the polish bar at L55. The ENGINE check (condition 2) does not pass on 4 rolls: see the top.

## Learned

- A band count and a margin count are different numbers: b's "7" was the narrow band; the margin the lead set adds 23 rolls of 1-9 px. Count
  the moved rolls by geometry over every roll before quoting a cost.
- Capture a function's inputs AT THE CALL: the stage keeps changing the same arrays, and my first capture replayed to a false GREEN on the base.
- A toy that proves the lay is not a flight: only the realPlay flight on every setting and help level found that Easy's help reaches past the
  step edge. The next mend's planted test flies its ends.
- A block can be a wall and a step-on at once (90 px tall, top 15 px up): a cause is classed by every way it can catch him, not by its height.

## Lessons applied

Law 2 (the real screen: stills on the built page, read before claiming); law 3 (checked b's 7 against the geodiff before quoting); law 22 (no
margin narrowed to pass: the lead ruled the margin stays, and the flight failure goes to the lead, not into a looser test); D151 (fixtures
found by property, not roll numbers); D168 before the push; D170 (1-4, 2-6 moved 0 of 200: nothing to judge, said so by count).
