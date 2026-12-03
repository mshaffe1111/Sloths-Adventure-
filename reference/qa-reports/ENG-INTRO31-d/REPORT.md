# ENG-INTRO31-d: R-165.663, the risen trunk meets the lid rule (rise before the lay, capped by room)

## EXACT NEXT STEP (stamped 4:01 PM ET, Thu 12/3)
BRANCHES: engine side t-eng-intro31-d. Code at f023b92cd = c's 526e440c9 + rulings (2)(3) in pipeline.ts only; later commits add only
logs and this REPORT. Kit side t-kit-w3a-rise a1cace2f8 is unchanged (never onto t-kit-w3a).
DONE this box: step 1 (the facts, accepted by the lead), step 2 (L1 RED on 526e440c9 / GREEN on f023b92cd, accepted), D168 224/224,
w3.test.ts 10/10 alone (accepted), step 3's counts (§2: clean 24/24 on BOTH settings, wood over a risen top 0).
THE LEAD'S RULINGS (12-03, received this box; do not re-ask):
 (b) The keepOut box is 21 px each side (hopRooms' own BODY_HALF, the box towerLids reads). That is what f023b92cd does: keep it.
 (a) YES, dependency order. Which trunks rise is part of the shape, so decide it before ANY lay call: a keepOut over every trunk that
     WILL rise goes in before the first lay call, in pipeline.ts only, in lines ABOVE the towerCatches call. Do NOT touch the call itself:
     ENG-EASY31-d may change its argument list (rule 4d scoped to Easy).
     Accepted only if 3-1 stays clean 24/24 on BOTH settings, w3.test.ts stays 10/10 alone, and the FULL-rise count rises (now Normal
     61 full / 41 capped / 19 flush; Easy 65 / 95 / 25). If clean rolls drop, or any new refusal appears, the numbers go to the lead
     before the change is kept.
THE LEAD'S RULINGS on Easy seed 21 (12-03, set before the split; they stand whatever it shows):
 (c) THE LESSON TRUNK IS PART OF THE SHAPE, so it is chosen BEFORE the lay with the rest of the rise. The climb-down is taught on a FULL
     rise (TOWER.rise), never on a capped one. Pick the lesson trunk first (introOf's own order: introTrunk / firstMet by route), and
     put its full ROOF box into keepOut before the first lay call, so the lay cannot cap it. pipeline.ts, above the towerCatches call.
 (d) If SECTION wood present before the lay (cause i) already caps every candidate, the roll REFUSES BY NAME ('no full-rise lesson
     trunk'), counted per setting. It never teaches on a capped trunk and never lowers the full rise to fit.
 (e) Acceptance adds: an introduce on 24/24 rolls on both settings, or every miss is a named (d) refusal. Any (d) refusal on 3-1 goes to
     the lead with its seed, setting and the wood that capped it, before it is kept. The bars above stand.
 (f) PLANT IT FIRST: a toy where the lay would cap the only full-rise candidate, RED on f023b92cd (no introduce, or one on a capped
     trunk), GREEN on the fix (the lesson trunk keeps its full rise), found by property (D151).
The lead ACCEPTED the finding below and the plan (step 0 first).
FOUND AT THE LINE (accepted by the lead): the 3-1 draft is a PLAIN down tower (tower.flow 'down', no legs; seed 2 Normal read at the
line), so its lay runs ONCE, at the final layCatches(floorY) (pipeline.ts ~3367). The one at ~2863 is endLeg's, for legs only. The rise
at layCatches' first line therefore ALREADY runs before any lay wood on 3-1. So the 41/95 capped trunks are NOT capped by an earlier lay
call's wood. They come from either (i) section wood present before the lay, possibly pieces the lay later merges away (towerCatches'
c.into: "any other is taken out of the stage"), or (ii) the AFTER-lay riseRoomed (~3396) rising a trunk whose floor only spans it once
the lay has grown a piece (c.into grows the first piece to the catch) or laid one, capped then by the lay's own wood.
The next box, in order:
0. Read ReadNotifications. Send the lead the finding above and SPLIT the capped and flush trunks BY DATA before any code change: which
   call rose each one (before-lay vs after-lay), and what capped it (section piece / a piece the lay later removed / the lay's own wood).
   Add a per-call counter to a SCRATCH copy of riseRoomed, as lidFacts31 did, never in the branch. Then build ruling (a) to fit the cause:
   for (ii), a keepOut over each trunk that WILL rise once the lay grows its floor, decided before the lay. Every line goes above the
   towerCatches call, which stays untouched. With it, rulings (c)-(f): (f)'s toy RED first, then the lesson trunk and (d)'s refusal.
   Then re-run the acceptance set (introduce on 24/24 both settings, or named (d) refusals, added): riseCounts31 both settings (clean 24/24 each, full count
   up), w3.test.ts alone 10/10, L1 GREEN, D168 224 before the push.
1. SHOW FIRST, the still pair of the smallest capped rise that REMAINS after (a), upright + sideways, settled by physics, dump numbers
   beside each (feet y, grounded, the trunk's top y, the floor y; CI #127). The lead: "A 48 px rise must read as a tree going on down at
   a phone's size, or I raise the floor." The 3-1 draft lives on the KIT MERGE: scratch-merge t-kit-w3a-rise a1cace2f8 + the fix (never
   pushed), then `BASE_PATH=/Sloths-Adventure-/ npx vite build --mode development --outDir <scratch>`. That build passed this box (EXIT 0)
   on a1cace2f8 + f023b92cd. Shooter: reference/qa-reports/ENG-INTRO31-d/shotsCapped.mjs <dist> <listIndex> <normal|easy> <up|side>
   <capped|full> <out.jpg>. It sets Pokey ONCE beside the trunk a hair over its floor, lets physics run 3 s with no pin, and dumps the
   numbers. THIS BOX: both loads failed to start ('NOT STARTED []'). The CAUSE, found at the line: window.__engine was undefined.
   App.tsx:723 sets it only under import.meta.env.DEV, and `vite build --mode development` alone still builds with NODE_ENV production.
   BUILD THE STILLS PAGE WITH: NODE_ENV=development BASE_PATH=/Sloths-Adventure-/ npx vite build --mode development --outDir <scratch>.
   NOT a build throw: c's probe31 on the kit merge a1cace2f8 + f023b92cd, 3-1 layout 1, read "normal 1: seed 4 rerolls 0 risen 8 intro
   vine 4 x 1236 floor 1772 | introduce refusals 0 | misses 0" and the same on Easy, EXIT 0 (logs/probe31-merge-f023b92cd-l1.txt).
   On a1cace2f8 + 526e440c9 the same layout THREW (c). Then run probe31 on layouts 1-16, both settings, with no timeout.
2. Bars (ruling 5), each in a CLEAN worktree at f023b92cd, two heavy runs at most:
   - w3.test.ts alone: 10/10. Base ENG-INTRO31-a/base-1451a3bfa/w3.test.txt. The run started this box is in §2: read its log line.
   - 3-1 refusals by cause per setting against the base. Only layout 26 seed 73 Easy is known; anything new goes to the lead.
   - Every reader of pipeline.ts, each alone, against the base's 187: c's readers.sh list plus towerRiseRoom, towerIntroduce, towerRise,
     climbDownRisen and vineTop.
   - The lock: DONE on f023b92cd, 0 of 3264 moved (§2). Re-run it on the ruling-(a) commit and diff it the same way.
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
| w3.test.ts | f023b92cd | tests 10, pass 10, fail 0, EXIT 0 (base 10/10: ENG-INTRO31-a/base-1451a3bfa/w3.test.txt; b's bfda46e69 7/10) | green/w3.test-f023b92cd.txt |
| riseCounts31 (step 3), 3-1 draft raw seeds 1-24 | f023b92cd | Normal: clean 24/24 (526e440c9: 2/24); full 61, capped 41, flush 19; smallest capped 48 (seed 2, vine 4, x 367, floor y 2255); wood over a risen top 0; introduce on 24/24. Easy: clean 24/24 (526e440c9: 0/24); full 65, capped 95, flush 25; smallest capped 48 (seed 2, vine 4, x 271, floor y 2255); wood over a risen top 0; introduce on 23/24 (seed 21: risen 101/101/101/71, no full rise, so no introduce). EXIT 0 | logs/riseCounts31-f023b92cd.txt |
| lockall --layouts 16 | f023b92cd (clean worktree) | lock: wrote 3264 builds of 102 stages, EXIT 0 | logs/lockall-f023b92cd.txt, logs/lock-f023b92cd.json |
| lock diff vs ENG-INTRO31-a/base-1451a3bfa/lock-base-1451a3bfa.json (c's lockdiff.mjs) | f023b92cd | builds: base 3264, fix 3264; stages moved: 0; EXIT 0 | logs/lockdiff-base-vs-f023b92cd.txt |

## 3. Stages that move
- The lock on f023b92cd against 1451a3bfa: 0 of 3264 builds moved (logs/lockdiff-base-vs-f023b92cd.txt). No lock stage has a way-down
  trunk, so neither the cap nor the before-lay rise acts on one. The 3-1 DRAFT is not in the lock, and it moves on every roll: catch
  boughs move out of the risen tops' rooms, and trunks rise 48-110 px or stay flush (§2).
- NOT covered by the lock: the engine.ts down rule (b's) changes PLAY on 1-4, 1-5, 1-6, 1-7, 1-9 and 6-8 (c's downReach). That is the
  next box's step 3 (D170).
- Easy seed 21 marks NO introduce: all of its risen trunks are capped (101, 101, 101, 71). Sent to the lead: does a stage with no
  full-rise trunk need its own climb-down lesson, or another full trunk?

## Polish check
SHOW FIRST pair, the smallest capped rise on the page Matt would load: kit merge a1cace2f8 + f023b92cd (scratch, never pushed), dev page
built with NODE_ENV=development, 3-1 list index 1 Normal (roll 4). Fresh load each; Pokey set once beside the trunk, then 3 s of physics,
no pin (show/shot-l1-up.txt, show/shot-l1-side.txt, both EXIT 0, page errors 0):
- show/capped-l1-normal-up.jpg and show/capped-l1-normal-side.jpg: vine 6 at x 1202, risen 85 px (capped; this roll's rises 110, 85,
  110, 101, 110 x4), top y 2586, bottom y 3186; the trunk's floor y 2671 (piece x 1176-1280). Pokey was set at x 1118, LEFT of that
  piece, and settled with feet y 2719, grounded true, vy 0: 48 px BELOW the floor y the dump names. engine.ts:3395 reads
  `const feet = p.y + p.height`, so p.y is the top of his box and 'feet 2719' is right. THIS STANDING FAILS CI #127 (feet within 2 px of
  the floor piece's top). The lead ruled 12-03: a failing dump is RETAKEN, never re-read. My first note ("his y 2671 = the floor's 2671;
  the dump's feet y is a mistake") was WRONG, a misreading of my own dump. Retake (ENG-INTRO31-e): stand him on the trunk's own floor
  piece (inside x 1176-1280, clear of the trunk), and print the piece found under his feet.
- THE LOOK (accepted by the lead 12-03): upright, one tree, its broken cut top a head over him, its trunk going on down past the floor to the
  storey below, to scale with Pokey. Sideways: the same, at the right of the frame, top and trunk in view.
- ROUGH, named and not fixed (ruled find-and-show-first for ENG-INTRO31-e): at the cut top, a thin teal line sticks out to the LEFT of the trunk, wider than the trunk.
  In both stills it reads as a thin floating ledge he might stand on. It is likely the lit hole's rim (the risen top's draw). The lead
  decides whose it is.
- NOT shot: 48 px is the smallest capped rise in raw seeds 1-24 (seed 2), but it is not on listed index 1. The AFTER stills (mid-climb
  down, the top after climbing up), and 1-4 / 1-6, are the next box's.
## Learned
- READ THE ENGINE before reading a dump (law 3). I took player.y for his feet because an older shooter pinned y to a floor's top, and
  called a correct dump wrong. engine.ts:3395 says feet = p.y + p.height: the dump said he stood 48 px below the floor I named, and the
  pair fails CI #127. A dump that fails the bar is retaken, never re-read to pass. A shooter should print the piece under his feet
  (found from feet, within 2 px), not the piece it meant him to stand on, so a miss names itself.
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
