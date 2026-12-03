# ENG-INTRO31-d: R-165.663, the risen trunk meets the lid rule (rise before the lay, capped by room)

## EXACT NEXT STEP (stamped STAMP_HERE)
BRANCHES: engine side t-eng-intro31-d. Code at f023b92cd = c's 526e440c9 + rulings (2)(3) in pipeline.ts only; later commits add only
logs and this REPORT. Kit side t-kit-w3a-rise a1cace2f8 is unchanged (never onto t-kit-w3a).
DONE this box: step 1 (the facts), step 2 (test first + the fix), D168 on the fix. Step 3's counts are below (§2).
SENT TO THE LEAD, NO ANSWER YET: the facts and the fix shape, with two points for its ruling. (a) The cap counts ALL wood already there
when the trunk rises, catch wood an earlier lay call laid included, because keepOut steers only wood laid after it. That caps more trunks
than the pre-fix estimate and gives the smallest capped rise 48. (b) The keepOut box is hopRooms' BODY_HALF 21 px each side, exactly what
towerLids reads, not the ROOF_SIDE 30 px the ruling's text names. Read ReadNotifications first; the lead's answer may change (a) or (b).
The next box, in order:
1. Finish step 3, SHOW FIRST. The still pair of the smallest capped rise, upright + sideways, settled by physics, dump numbers beside each
   (feet y, grounded, the trunk's top y, the floor y; CI #127). The 3-1 draft lives on the KIT MERGE: scratch-merge t-kit-w3a-rise
   a1cace2f8 + f023b92cd (never pushed) and build the dev page (BASE_PATH=/Sloths-Adventure-/ npx vite build --mode development, as
   ENG-INTRO31-a). Find the smallest capped rise ON THE LISTED LAYOUTS the page plays: riseCounts31.ts reads raw seeds 1-24, which are not
   the listed rolls. Shoot it with ENG-INTRO31-a/shots31.mjs, adding a 'capped' spot that stands Pokey on the capped trunk's floor and
   lets him settle. Push the stills; message the lead with them and the counts; wait for its answer.
2. Bars (ruling 5), each in a CLEAN worktree at f023b92cd, two heavy runs at most:
   - w3.test.ts alone: 10/10. Base ENG-INTRO31-a/base-1451a3bfa/w3.test.txt. The run started this box is in §2: read its log line.
   - 3-1 refusals by cause per setting against the base. Only layout 26 seed 73 Easy is known; anything new goes to the lead.
   - Every reader of pipeline.ts, each alone, against the base's 187: c's readers.sh list plus towerRiseRoom, towerIntroduce, towerRise,
     climbDownRisen and vineTop.
   - The lock: this box's lockall run on f023b92cd is in §2. Diff it against ENG-INTRO31-a/base-1451a3bfa/lock-base-1451a3bfa.json with
     ENG-INTRO31-c/lockdiff.mjs. Shipped must be 0 moved: the cap and the before-lay rise only touch stages with a way-down trunk, which
     no engine-only stage has.
3. Shipped stages (ruling 6 + the lead's note of 12-03). For every place on c's logs/downReach-bfda46e69.txt (1-4 291, 1-5 4, 1-6 176,
   1-7 32, 1-9 32, 6-8 18), record by data what down did there on 1451a3bfa. Anything other than "nothing" goes to the lead before
   landing. D170: seedlist --check plus castBots on the reached layouts, base 1451a3bfa vs fix, for 1-4, 1-5, 1-6, 1-7 and 1-9 (6-8 is
   judged the same way). Still pairs: one 1-4 spot and one 1-6 spot, where down on the branch takes the trunk.
4. THE AFTER STILLS on the kit merge (c's step 3 / the brief's step 6), 3-1 index 1 and 4: one tree going down past the floor's end, to
   scale with Pokey, a cut top with no square clip, its hole lit sideways; Pokey mid-climb DOWN; Pokey at the top after climbing UP.
   These are fresh loads of the BUILT dev page, with dump numbers.

## 1. What was built, test first
| file | function | change |
|---|---|---|
| src/game/gen2/pipeline.ts | `riseRoomed` (new, above introOf, ~5031) | R-165.663 ruling (3). It runs riseTrunks on COPIES of the vines to learn which trunks it would rise, so tower.ts keeps the one rule of which trunk rises. Each such trunk rises min(TOWER.rise, floor - the lowest solid wood over the floor - ROOF), read in the box hopRooms keeps over the top at climbX (cleared=false: where clearClimbs will stand it). A rise under reach.ts BODY_H.px (48) leaves the trunk FLUSH. A full rise goes through riseTrunks([v]) itself; a capped one sets v.risen and v.topY here. Returns the risen. |
| src/game/gen2/pipeline.ts | `layCatches` (the lay site, 2736) | Ruling (2). First line: going down, riseRoomed on the vines (`vines.slice(mark.v)` when routed) and platforms, BEFORE the P/V copies and towerCatches. |
| src/game/gen2/pipeline.ts | `layCatches` keepOut (2753) | Ruling (2). Each risen top's hopRooms box (what 'vine') is pushed into the lay's existing keepOut as {x0, x1, y0: top - ROOF, y1: top}. |
| src/game/gen2/pipeline.ts | the stopVines site (3396-3397) | `riseTrunks(...)` becomes `riseRoomed(...)` in both the plain and the legs branch. This covers a trunk whose floor the lay itself laid. It is never a blanket rise, so a trunk left flush stays flush: the cap only shrinks as wood is added. |
| src/game/gen2/pipeline.ts | `introOf` (5053) | Ruling (3). introTrunk is handed only full-rise trunks (plus unrisen ones, which it ignores). |
| src/game/gen2/pipeline.ts | imports | `hopRooms, ROOF` from tower.ts; `BODY_H` from reach.ts (already imported; no new module edge). |
| src/game/gen2/towerRiseRoom.test.ts | new, L1 | Property, on the public build path (D151, no roll pinned). On the readied 3-1 draft, raw rolls seeds 1-6 x both settings: no solid wood in a RISEN top's climb-off room (tower.ts hopRooms / inRoom, the room towerLids reads), and no towerLids line names a risen top. It also asserts risen tops > 0. |
NOT touched: tower.ts entirely (towerCatches, the lay, riseTrunks, introTrunk, towerLids: law 22; the lid rule is unchanged). Neighbours:
ENG-EASY31-c (layCatches rule 4d toWall), ENG-WALL31-d (walledEnd, BAND, bandCauses, bandEndMisses, mendBandEnds, towerCatches;
the keepOut boxes are added to the keepOut array it reads), ENG-PERCH-a (protoArt.ts drawPerchArt).
Note: in legs mode (routed), flow at the lay site is not 'down', so there the rise stays after the lay (now capped by room). No 3-1
draft roll is routed.

The batch function table (b's and c's rows stand, plus mine):
- tower.ts: TOWER (rise), vineCuts, riseTrunks, introTrunk [b]; runOf (export only) [c].
- pipeline.ts: the stopVines site, introOf, the stage return's gen2.tower [b]; introduceMisses, towerIntroduce, applyVerdictsOn's
  tower verdict block, the cameraFollow/tower.ts imports [c]; riseRoomed (new), layCatches' first line + keepOut push, the stopVines
  site's riseRoomed, introOf's full-rise filter, the hopRooms/ROOF/BODY_H imports [d].
- engine.ts: downAtTop [b]. vineTop.ts: ledgeOut [b]. types.ts: Vine.risen, gen2 tower.intro [b].

## 2. Counts (each file alone, clean worktrees; every log ends EXIT n)
| run | tree | count line | log |
|---|---|---|---|
| lidFacts31 (step 1), 3-1 draft raw seeds 1-24 x both | 526e440c9 + a scratch patch that emits tower.lay ids (lidFacts31-scratch-lay-ids.diff; no geometry change) | Normal: clean 2/24; 22 rolls with a hit; hits lay's own 53, section piece/storey 18; all 71 over a RISEN top, 0 over an unrisen one. Easy: clean 0/24; 24 with a hit; lay's own 103, section 36; all 139 over a risen top. Pre-fix cap estimate (non-lay wood only): Normal 122 risen = full 109 / capped 8 / flush 5 (smallest 97); Easy 184 = 155 / 22 / 7 (smallest 101). EXIT 0 | logs/lidFacts31-526e440c9.txt |
| L1 towerRiseRoom.test.ts | 526e440c9 | pass 0, fail 1 ("113 roofs over a risen top"), EXIT 1: RED by behaviour | red/L1-towerRiseRoom-526e440c9.txt |
| L1 towerRiseRoom.test.ts | f023b92cd | pass 1, fail 0, EXIT 0: GREEN | green/L1-towerRiseRoom-f023b92cd.txt |
| D168 text-readers (c's d168.sh) | f023b92cd | tests 224, pass 224, fail 0, EXIT 0 (expected 224: LAND-1202-a/logs/p03-d168-text-readers.txt on origin/t-batch-1202) | logs/d168-f023b92cd.txt |
COUNTS_ROWS

## 3. Stages that move
LOCK_LINE

## Polish check
- No stills this box: the SHOW FIRST pair of the smallest capped rise and the AFTER stills are steps 1 and 4 of the EXACT NEXT STEP.
  Nothing Matt sees is claimed done. On the draft, the fix changes how high a trunk rises (full 110, capped 48-107, or flush) and where
  the lay's catch boughs go (out of each risen top's room). Whether a 48 px rise still reads as "one tree going down past the floor" is
  the open polish question, and the still pair answers it.

## Learned
- Class a verdict's hits by owner before choosing a fix. The ruling expected mostly section wood; by data, 74% of the 3-1 hits were the
  lay's own (156 of 210), so the before-lay rise plus keepOut carries most of the fix, and the cap is the smaller part.
- A gen2 stage keeps tower.lay ids only when it has a sealed gate. A scratch patch that always emits them is the cheap way to class
  hits without changing the shipped output.
- The cap read on the FINISHED stage (after the lay) underestimates how many trunks get capped. At rise time, catch wood from earlier
  lay calls is already fixed, and keepOut cannot move it. Count on the fix, not by a post-hoc estimate.
- Proposed level.md rule (the lead decides): "a shape that changes a piece's top (a rise, a lift) happens before the lay, never after:
  the lay's keepOut is the only thing that keeps its own wood off it."

## Lessons applied
D151 (no roll pinned: L1 is a property over seeds 1-6 x both), D168 (text-readers before the first push of the pipeline.ts edit),
D170 (shipped stages that down reaches are queued for seedlist + castBots, not waved through), CI #93/#124 (every count names its log
and base), c's Learned (every check in a clean worktree, never in the tree being edited; no timeout on a run that will be read), law 22
(towerLids untouched; the shape meets it).
