# ENG-36R: five engine reds 3-6 found (and REL-1210's castBots red)

Branch t-eng-36r from 39708af4b. Final head: see the last line of this page. Clock: started 7:10 PM ET 12-10 (`date`); times below from `date`.
Every log is in `logs/`; each log's first line names the head it ran on. Stills are in `stills/`.

## Job 1: 3-6's Easy goal was 2 (goalsEasy.test.ts:45), and ruling B (the map card)
- **Cause.** `withGoals` (goals.ts:158-163) sets `easyGoal = heldEasyGoal(2) = 1`. `easyStage` then returns at easyMode.ts:452
  (`if (stage.direct) return stage;`), which comes before :458, the line that applies `easyGoal`. The direct lay (lay.ts:389) copied
  `config.targetCount` 2 onto both settings.
- **Fix.** direct/lay.ts: on its Easy build, a set goal (`config.countSet`) is written as `heldEasyGoal(goal)`. A direct level is Easy's
  already, so the lay is where Easy's numbers are written (easyMode.ts:451). The rule is general, with no stage id. Of the direct levels it
  moves only 3-6: base vs fix in `job1-direct-goals-base.txt` / `-fix.txt`. 3-2 to 3-5 lay 1/1 on both runs; 3-6 Easy goes 2 -> 1.
- directLevel36 test 1 now reads Normal 2, Easy 1, per the lead's ruling, quoted in commit 89f911201.
- **Ruling B.** The map card fills `{n}` with the goal of the setting being played: worldsData.ts `stageDescription(level, setting)`. WorldMap.tsx reads the
  setting through `useSyncExternalStore(subscribeDifficulty, difficulty)`, so the card redraws when the setting changes in Settings over the map.
  The words do not change. Cards that change, base vs fix, every stage, both settings (`job1-mapcards.txt`): **one**, 3-6 Easy
  "Find 2 of them." -> "Find 1 of them.". 3-7, 7-3, 7-7 and 9-8 ask the same goal on Easy as on Normal in Play, rolls 1-3, so their cards stay.
- **What the player sees on Easy** (stills, upright):
  - the map card says "Find 1" on Easy and "Find 2" on Normal, and it redraws when the setting is switched with the map open (`map-3-6-*`);
  - the HUD plaque has ONE slot on Easy, checked at the first thing (`3-6-easy-port-door1-c-parted.jpg`);
  - the "Grandma's things N of 5" chip counts everything the stage hides, the same on both settings, as designed;
  - the end card's things chip is the same `got/of` of all five (StageCleared.tsx:181-183; read in code, not shot: it needs a full run);
  - the goal-met line is not said with 1 of 5 hidden (goals.ts `goalDoneSaid`: target > 1 and hides <= target; read in code).
- **Counts.** `job1-green.txt`: goalsEasy + directLevel36, pass 17, fail 0.
  - Planted, the lay's Easy line removed (`job1-red-lay.txt`): fail 3.
  - Planted, the card says Normal's number on Easy (`job1-red-card.txt`): fail 1. The new test is in goalsEasy.test.ts: every `{n}` stage, both settings, rolls 1-3, card number == Play's goal.

## Job 2: the liana let-go flight (helpRungFlight.test.ts, 6 fails)
- **Cause.** `lianaOverWater` (:80) read 3-6's liana over water. The hand-made 3-6 has none: its pit is moss.
- **Fix.** The six tests fly **3-8** (its generated roll 1: deadly water under a liana; a let-go is `lostLife water`). Both settings, all
  three shapes and every assert are kept. 3-4 was tried first: its one liana over water is teaching water (safeWater), which sets him back with no
  lost life, so 'one real put-back' read 0. 3-8 is the next level to be hand-made, so the test's comment says so: the lead's Next list moves this to a toy row before DIRECT-38.
- **Counts.** `job2-green.txt`: pass 22, fail 0. Planted, `RUNGS.move` 3 -> 2 (`job2-red-rung.txt`): fail 21.

## Job 3: a relic inside the fern door's gate (pickups.test.ts:31)
- **Cause.** The gate is laid at `at(h.x0 - KIT.gateW/2)` (lay.ts fernRooms), so it spans [x0-90, x0] (puzzleKit.ts:346-347). That box is
  exactly the painted rock with the hole (puzzlePlay.ts drawFernPassage draws `mouth` at the gate's centre). The door fern and its thing
  stand at x0-64 (FERN_DOOR.gap), so the thing was inside the solid. The same was true on the toy 3-88 (thing 1236 in gate 1210-1300).
- **Fix (the lead's accepted plan change).** The gate and its rock stay. A door fern's thing is placed at
  `min(its x, h.x0 - KIT.gateW - FERN_DOOR.clear)` (clear 16). That is 42 px left, still in the fern's leaves and inside the 64 px find reach, where he
  crouches against the closed rock. No data, no gap number and no test changed.
  - Built: 3-6 things at 5694 and 31544, gates at 5710-5800 and 31560-31650.
  - Built: 3-88 thing at 1194, gate at 1210-1300 (`stills-*.txt`).
  - No platform, gate or `beyond` moved.
- **Stills** (both ways): 3-6 Normal and Easy, both doors; 3-88. Each door is shot closed, parting and parted. The door art is unchanged, and the
  thing's icon and name pop over the fern's left leaves the moment it parts.
- **Counts.** `job3-green-pickups-fern-36-petals.txt`: pass 30, fail 1. The 1 is petals 'spread out' '3-6: 2580 px from 11950', inherited
  and identical in DIRECT-36's suite log; it is 3-6's data and DIRECT-36's to fix. Planted, the thing left at its fern (`job3-red-thing-in-gate.txt`): fail 1.

## Job 4: 3-6's preload row, and why registrycheck passed without it
- **Fix.** STAGE_DRAWS '3-6': ['props2']; W3_CAP_STAGES adds 3-6 (its shelves' caps).
- **Why the gate missed it.**
  1. registrycheck walked only `Object.keys(STAGE_TABLE)`, and the direct levels are not rows there.
  2. Its sheet reading took only `foe:` and `props2`, never w3-caps, hum-* or giant.
  3. Once it walked them, libstage's `buildStage` is gen2-only, so every direct level threw and read "unchecked".
- **Now.** What a built stage draws is read ONCE, in src/game/stageDrawKeys.ts (`stageDrawKeys`, `drawsCapsSheet`), by stageSheets.test.ts and
  registrycheck.ts. registrycheck also walks DIRECT_LEVELS, built as the game builds them (`generateStage`, both settings).
- **Counts.**
  - registrycheck PASS (`job4-registrycheck.txt`): 18 table stages + 5 hand-made levels; **no miss in the live 3-2 to 3-5**.
  - stageSheets + registrycheck.test: pass 23, fail 0.
  - Planted, 3-6's row removed: registrycheck `3-6: 1 missing ... props2 (seed 1 normal), props2 (seed 1 easy)` EXIT 1; stageSheets test fail 1.

## Job 5: castBots.test #29 (ENG-RAIL's plant) after ENG-DRIFT
- Merged 6080db08e `--no-ff` by hash (599fb2e10; merge base 739b3ffd9: rail.ts, railHunter.test.ts and its report only).
- **Finding.** The wait still matters with DRIFT in. A probe of 3-5 over 80 pairs (5 bot/settings x seeds 25-40, wait+react OFF vs ON; `job5-probe-*.txt`):
  - middle Easy is rescued with the wait OFF on rolls 26, 34 and 39 (rescues 1); with it ON, shrine, 0 rescues, 0 lives;
  - the other four bot/settings show no rescue either way.
  The 80-pair probe (3-5, seeds 25-40, castRun with waitOutSleeper+railReact OFF, then ON):

| bot, setting | pairs | wait OFF: rescued | wait ON: rescued | lives lost (both) | not at shrine (both) | rolls rescued with the wait OFF |
|---|---|---|---|---|---|---|
| adult normal | 16 | 0 | 0 | 0 | 0 | - |
| child easy | 16 | 0 | 0 | 0 | 0 | - |
| kid easy | 16 | 0 | 0 | 0 | 0 | - |
| middle easy | 16 | 3 | 0 | 0 | 0 | 26, 34, 39 |
| middle normal | 16 | 0 | 0 | 0 | 0 | - |

- **Fix.** The plant is re-founded on roll 26, with both arms and every assert kept. It runs against the real head, so no old-clamp switch went into rail.ts (told to the lead, 7:4x PM).
- **Counts.** castBots.test.ts whole: tests 29, pass 29, fail 0 (`job5-castBots-green.txt`). Planted, the wait-out never holds (`job5-red-nowait.txt`): fail 1.

## Job 6: "GRANDMA'S BUTTONTIN!" (an engine fault: the id was printed)
- **Cause.** engine.ts:3695 printed `c.thing`, which is the fern's name or id (lay.ts:309). 3-6's data names its things by their ids
  (level36.ts THINGS_36), and no words existed for an id.
- **Fix.** fernPiece.ts `THING_WORDS` gives every THINGS id its words ('button tin', Matt's; the rest one word), and `thingWords(name)` turns an id
  into its words while a level's own words pass through. It is used wherever a thing's name shows as text:
  - the lay's find words and its fern names (lay.ts), which feed the find text, the chip, the plaque and the end card (engine.ts countChip);
  - the find text itself (engine.ts:3695);
  - the countChip names.
- **Counts** (head 934e38803).
  - fernPiece + directLevel36 + fernPlaque + pickups: tests 33, pass 33, fail 0 (`job6-green.txt`). fernPlaque.test.ts alone: 4/4 (`job6-plaque.txt`).
  - The new test (fernPiece.test e.) checks that every id has words and that, in the real engine, the button tin is found as "GRANDMA'S BUTTON TIN!".
  - Planted, the id put back: fail 1 (`job6-red.txt`).
- **Lock** on 3-6, base 401be144a vs head 934e38803 (`job6-lock-compare.txt`): only `collectibles` and `searchFerns` move, i.e. the thing's
  words and the fern's name. Nothing laid moved.
- **Still:** door 2 parted, both ways (`stills/job6/`), reads "GRANDMA'S BUTTON TIN!".

## Job 7: the lime shape at 3-6's last door: FIXED 12-11 (the lead's ruling (a))
- **Cause** (found 12-10): the rock cover drew ONE face picture (rock-face.webp, 512 x 395) scaled to cover the whole bake,
  `k = max(1, w/fw, h/fh)`. On hollow3's 1976 x 442 cover that is 3.86x, so the picture's small moss tuft became a flat lime shape at the
  mouth. Switching off `drawHollowCover` removed it (`stills/job7/cover-skipped.jpg`).
- **Fix** (fernArt.ts `faceTiles`, used by `coverBake`):
  - the face is drawn at its own scale, `max(1, h/fh)`, with its floor on the cover's floor;
  - its copies run across the width, each one mirrored, so every join meets itself (the back walls' rule; their row and this one share `mirroredTiles`);
  - the picture's own edge sits at the cover's MOUTH (the side he sees it from), and the copies run on into the room. The first version centred the
    row like the back walls, and its first after-still put a mirror join right behind 3-6's last door: a symmetric peak, upright. I rejected it
    and anchored the row at the mouth. The first join is now about 570 px into the cover and never at a door.
- **Stills.** `stills/job7/before/` (code 934e38803) and `stills/job7/after/` (a75b70c1e): 3-6's two door hollows and 3-88's, Normal, closed,
  parting and parted, upright 390x844 and sideways 844x390. The lime shape is gone. The moss tufts are at the painting's own size. No hard seam shows
  (a mirrored join is the picture meeting itself).
- **Counts** (a75b70c1e).
  - fernArt + fernPiece + directLevel36 + pickups + fernPlaque: tests 37, pass 37, fail 0 (`job7-green.txt`).
  - New test in fernArt.test: every copy at its own scale, edge to edge, floor on floor, joins meeting themselves, the picture's edge at the mouth,
    from either side. Planted, the old scale back: fail 1, '1976 x 442 from the left: drawn at 3.859 x 3.859, its own scale is 1.119' (`job7-red.txt`).
  - My FIRST plant did not apply (its pattern missed the edited line; diff empty) and ran green. I caught it from its log and re-planted.
- **Lock** 3-6, base 98be3f7e7 vs a75b70c1e: 1/1 unchanged (`job7-lock-compare.txt`). lockall does not build the toy 3-88 (not a worldsData
  stage), so its laid stage is hashed instead: base and head are identical on both settings (`job7-toy-base.txt`, `job7-toy-head.txt`). A draw only.
- **drawcheck** 3-6 and 3-88, both ways: `job7-drawcheck.txt`: PASS, 4 of 4 played (3-6 and 3-88, upright and sideways; two "shrunk" notes from the ground flora, reported, under their limit).

## Job 8: UI-22 (stagePlanGoals.test.ts:13) RED after job 1, and the touched set
- **Cause.** The test read `l.description` and assumed "the map line is the same on Easy". Since job 1 the map shows
  `stageDescription(l, setting)` (worldsData.ts), which says 1 on 3-6 Easy.
- **Fix** (the lead's ruling (c)). The test reads the map line as the player sees it on each setting, `stageDescription(l, setting)`. Every part
  of its intent is kept: a named count is the engine's goal on every roll, both settings; the floor of 5; 2-3's keeper words.
  stagePlanGoals: 1/1 (`job8-green.txt`). Planted, Normal's count on Easy: fail 1 (`job8-red.txt`).
- **Why my touched run missed it.** stagePlanGoals.test.ts imports worldsData.ts, which job 1 changed. My touched list was built by grep for
  SOME of the files I changed (lay, direct levels, stageSheets, WorldMap, stageDrawKeys, registrycheck), not all of them. I left out worldsData and
  goals ("worldsData only gained a function"), and that reasoning was wrong: a test of what the map says is exactly what the new function changes.
- **Now a tool.** `tools/team/touched.ts <base>` prints every test file that directly imports a source file changed since `<base>`, plus the changed tests.
  Planted check: on 39708af4b..98be3f7e7 it lists stagePlanGoals.test.ts (`job8-touched-tool-check.txt`). For this branch it lists
  280 files (`job8-touched-list.txt`), the same set the re-run ran.
- **The re-run** of those 280 files (`job8-touched.txt`, on 51dbbf233): stopped on the lead's word at 11:14 AM ET (RULES 6: REL-1210 runs the FULL set on the shipping head). One counts line per runner:
  - runner 1, files 1-130 (all finished, then stopped): ok 1067, not ok 1 = the known TODO R-165.312 (the flag placer), 0 fail
    (`job8-touched-runner1-files1-130.txt`);
  - runner 2, files 131-221 asked: about 131-160 finished before the stop (files 161-163 were mid-run): ok 231, not ok 1 = the same TODO, 0 fail
    (`job8-touched-runner2-files131-221.txt`);
  - file 280 alone (routeWalls): tests 2, pass 2, fail 0 (`job8-touched-file280.txt`);
  - runner 3, files 222-279: started, stopped before any finished: 0 results (`job8-touched-runner3-files222-279.txt`).
  - **About files 161-279: not run here, covered by REL-1210's full set.**

## The rest of the bar
- `npx tsc --noEmit -p .` EXIT 0 on 1393e1434; generalitycheck PASS (26 literals, 26 known).
- **Lock** (lockall --layouts 16, the tool's own comparison: `lockcmp.mjs`, `lock-compare.txt`). Base 39708af4b vs head 95f66006e, on World 3
  (3-1 to 3-10) and the other set-goal stages (2-5, 2-9): 384 builds each. **11/12 unchanged; only 3-6 moves: `collectibles` (its two things, 42 px
  left) and `size` (its Easy goal 2 -> 1).** The first head run (1393e1434) also showed 3-6 Easy `normalGoal` 2 -> 1. It was harmless (nothing reads it
  on a direct level), but untrue, so withGoals now keeps Normal's goal as designed (StageSpec.count; 95f66006e). The toy 3-88 is not a
  worldsData stage, so it is not in the lock; its move shows in its stills and in fernPiece.test (green).
- **castBots 3-6 seeds 1-12, both settings, all five bots** (`castbots-3-6.txt`, on 1393e1434, which has the same doors and things as the head):
  every row PASS 12/12, lives 0, under the floor 0 (a PASS is shrine + goal + 0 rescues). castBots prints no `dark.unlit` field. 3-6's dark is held
  by directLevel36.test (darkRims), green on the head.
- **Final head 95f66006e:** goalsEasy + directLevel36 + fernPiece + pickups, tests 32, pass 32, fail 0 (`final-goals-fern-pickups.txt`).
- **Touched files** (every test file importing lay.ts, direct/level3x, stageSheets, WorldMap, stageDrawKeys or registrycheck, plus goalsEasy,
  helpRungFlight, pickups, petals, castBots, railHunter): `touched.txt`, on 1393e1434: **tests 542, pass 541, fail 1**. The 1 is the inherited petals 'spread out' '3-6: 2580 px from 11950' (DIRECT-36's data). The head's later goals.ts change is covered by `final-goals-fern-pickups.txt` and the lock.

## Not run / cut
- The full lock (every stage, 16 layouts) is cut. At about 1 min a stage it would have run about 80 min, past the hard stop. It was run on World 3
  (every level the direct lay builds) and the set-goal stages 2-5 and 2-9 (withGoals' changed branch). The other changes do not reach other stages' builds: the map card is UI, the preload rows are not
  hashed, and DRIFT's rail change has its own lock in its report.
- drawcheck 3-6: not run. Job 3 moved no platform or art. Only a hidden relic's x moved, so only where its find text pops moved.
- The full suite: not run (the release runs it). worldsData.ts only gained a function, so the files that import it were not all run.
- The end card on Easy is read in code, not shot.

## Found, not mine
- 3-6's petal spacing ('3-6: 2580 px from 11950'), DIRECT-36's.
- (Was: "GRANDMA'S BUTTONTIN!". The lead ruled it an engine fault; fixed in job 6.)

## Learned
- A gate is only as good as the builds it can make: registrycheck's builder could not build a hand-made level and said "unchecked", not "fail".
  A check that cannot build a stage should FAIL loudly.
- A plant built on an engine quirk dies with the quirk. Re-found it by measuring which rolls still show the fault, before adding a switch.

Hours: 7:10 PM to 8:30 PM ET (jobs 1-5 by 8:15; jobs 6-7 after; hard stop moved to 8:50). The container restarted once (about 7:51 PM) and killed a lock run; it was rerun. Cost: get_session gives no cost figure; the lead reads it from the finished turn.
