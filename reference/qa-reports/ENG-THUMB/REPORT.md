# ENG-THUMB (12-07): the bots' late lift-off, the child's re-fit, baitPlan at the lip

**FINAL STATUS (1:04 PM ET by `date`; the lead STOPPED this job at 12:59 PM: usage goes to ENG-33Q): NOT MERGEABLE until a
follow-on job.** Code head 1945cc193; calibration re-record 66af47a3b; this report on top. Branch t-eng-thumb, every commit [skip ci].
Earlier report of the same name (11-26, another job): REPORT-1126.md.

### Green (CHECKED by me, the logs in d/1207/logs/)
- The thumb toys (hopJudged): slip toy (1296 let-gos, 0 back, 0 later than releaseMax; base RED 624 / 960); travel toy (c) (648, 0
  toward the target; 28e2382f RED 56); finished-travel toy (c2) (108, 0 the old way; 76ce08fba RED 104). logs/thumbtoys-*.txt
- baitPlan at the lip (ii): lureBots 8/8 (the lip toy RED on 00e4971d 5 of 6 walked off, GREEN 6 of 6); the lure toys on their own floor.
- snapRide:41 (group A 3, verdict (b)) FIXED: the step back; its toy RED on c7a1c1f2 3/3 bitten, GREEN 3/3; snap files 38/38.
- The calibration re-recorded on 1945cc193: 64 of 200 moved vs c7a1c1f2, no check's verdict changed, child Normal put-backs 3.3 (3.4),
  finish 409.9 (444): no re-fit (readHold 0.4 from the fit stands). **tierBots on 66af47a3b: 9/9.**
- The 47 importer files on 1945cc193: 530 tests, 515 pass, 13 fail, 2 todo (logs/all-c2-1945cc193-summary.txt); green there that were
  red on c7a1c1f2: snapRide:41, castBots:427 (group B); firstTimerBot 12/12 (KID_RUNS_59 holds), lureBots, tierBots (on 66af47a3b).
- The lock: base 06e936dac recorded (3264 builds, 102 stages); c7a1c1f2 and 1945cc193 both **102/102 stages unchanged**, EXIT 0.
- tsc exit 0; generalitycheck PASS (26 known); timecheck PASS (163 commits, 126 stamps) on c7a1c1f2's tree.

### Still red on 1945cc193 (12, none on base; tierBots:133 is red on 1945cc193 only because its re-record is the next commit)
| file:line | group | note |
|---|---|---|
| src/game/gen2/darkBots.test.ts:220 | C (the lead accepted) | the toy's 40 s cap: base reaches the stop at 39.93 s |
| tools/inspect/cageBot.test.ts:56 | C (the lead accepted) | the toy's 45 s cap: base 38.37 s at the cage, head 45.77, freed 46.90 |
| tools/inspect/wheelRide.test.ts:26 | A, NOT traced | sparse middle Easy v1 now rides as base (c2); a NEW case is red: 'top kid normal v2: left a bucket 1 times other than onto the street' |
| src/game/gen2/darkBots.test.ts:259 | B | noSeamWalk plant no longer bites |
| src/game/gen2/darkBots.test.ts:461 | B | noLipEnd plant no longer bites |
| tools/inspect/gaitBots.test.ts:81 | B | noPrintGap plant: 1 foot on 1 of 16 runs |
| tools/inspect/padRide.test.ts:84 | B | waitRise-off plant: child N 1 lives the same both ways |
| tools/inspect/riverRide.test.ts:285 | B | upstream-off plant: child N 16 still clean |
| tools/inspect/wheelBoard.test.ts:115 | B | boardWatch-off plant: seed 29, 0 scrambles |
| tools/inspect/wheelStepOff.test.ts:96 | B | stepOff-off plant: seed 39, no rescue |
| tools/inspect/hopJudged.test.ts:752 | C | 2-2 child Easy 21: 0 put-backs with a plan held (was :711) |
| tools/inspect/hopJudged.test.ts:823 | C | 2-1 child Normal 20: no landing on a log running his way (was :782) |

### Remaining work, by name (the follow-on job)
1. **wheelRide:26 'top kid normal v2'** (group A): trace first, (a) or (b), as the four above were.
2. **Group C** (re-pick the toy's moment, start him nearer it, NEVER widen a cap; the lead's rule): darkBots:220, cageBot:56,
   hopJudged:752, hopJudged:823.
3. **Group B** (re-plant each at the SAME bar on a live case measured on the head; never lower a bar): darkBots:259, darkBots:461,
   gaitBots:81, padRide:84, riverRide:285, wheelBoard:115, wheelStepOff:96.
4. **snapGo's flee test reads p.x, not his middle** (firsttimer.ts, snapGo, the `here.pad?.on === 'bites' && p.x >= here.x ...` line,
   ~6139 on 1945cc193; was :6120): its own comment says the stone holds him by his MIDDLE (padPiece.ts hurts). Not changed (the lead).
5. Then the whole bar once on the follow-on's head: the 47 importer files, tierBots, the lock, tsc, generalitycheck, timecheck; and
   3-3 giantMisses all bots 1-40 (last run on the fit, child Normal only: misses 0).

## What changed (tools/inspect/firsttimer.ts unless named)
- **Variant B** (first builder, 8a2a1e923 + 0d6776f95, the lead's ruling 10:38 AM): the late lift-off is counted from the let-go on
  every frame (a slip's and a travel's too), never pressed later than releaseMax; thumbify ~6575.
- **(c)** (the lead's ruling 11:37 AM): `padSteer` (:1905), the steer the PAD last got; the lift-off arms with it (:6565) and presses
  only it (:6581), never a turn's travel target; 0 = none pressed. hopFlight's mirror (:1442, ThumbAt.pad) and the edge plan's
  stood flight (:6048) follow it.
- **(ii)** baitPlan (the lead's ruling 11:44 AM): a middle at or past the lip with the feet on (to -width/2) steps back (:5659); a
  failed member check at the lip with a bait animal still on that ground stands (or steps back inside BAIT_EDGE_MIN) (:5673).
- **(c2)** (the lead's ruling 12:36 PM): at the arm, a let-go with no turn's travel and no slip running lifts off the steer he holds
  (the thumb is on that pad: a travel that ends between frames with the let-go on the next is seen by no frame, so padSteer cannot
  hold it); else padSteer. The mirror (th.lift) and the edge plan's `way` read the same.
- **STEP BACK** in the pad plan's snap branch + `snapBack` (group A 3).
- Child Normal `readHold` 0.5 -> 0.4 (:545; tierBots.test.ts:40 TUNED pin with it). calibration-main.jsonl re-recorded twice
  (3d6c45d03, c7a1c1f2; BOTS.md 12-07 lines). KID_RUNS_59 re-recorded (gen2/game.ts:89; recorded pin, its own test says so).
- lureBots.test.ts: the Normal lure toys start on the toy's own floor (`near`, :69-90; the lead's ruling 11:31 AM; cap and every
  assertion kept); new "BAIT AND CLIMB from the lip" (:256). hopJudged.test.ts: new "a let-go inside a turn's travel" (:606);
  the slip toy's set-up also sets padSteer (:554).

## Proof (CHECKED by me; summaries in d/1207/logs/)
| Bar item | Counts line | Log |
|---|---|---|
| Slip toy (hopJudged :554) | base 06e936dac RED: 1296 let-gos, 624 pressed back (960 f), 960 later than releaseMax. c7a1c1f2's code GREEN: 0 back, 0 later, 112 pressed after the slip | toy-base, toy-c |
| Travel toy (hopJudged :606) | 28e2382f RED: 56 of 648 toward the travel's target (64 f). 00e4971d GREEN: 0 of 648 | toy-b2, toy-c |
| Lip toy (lureBots :256) | 00e4971d RED: 5 of 6 walk off (land 1.3 s after put there). 7f876ee6 GREEN: 6 of 6 baited and clear | lip-c2, lure-d2 |
| lureBots whole file | 7f876ee6 8/8; base (near version) 7/7; B red on BAIT AND CLIMB Normal (no (c), no (ii)) | lure-d2, lurenear-* |
| Lure arrival, child Normal | stone: ~224 s (A), ~237 s (B), ~197 s (fit), cap 240 -> 0.67 s near; bait landing 22.80 s | sweep, lure-d2 |
| Child band (1-1, v1-40) | putbacks 2.95 (committed) -> 1.98 (B) -> 3.33 (fit) -> 3.13 (c7a1c1f2); finish 405.8 -> 398.8 -> 404.1 -> 408.7 (444); every verdict unchanged | d/1207/calcmp-*.txt |
| tierBots + firstTimerBot | 28e2382f 21/21; firstTimerBot c7a1c1f2 12/12 | final-tier-ftb, ftb-final |
| 3-3 giantMisses child Normal 1-40 | fit: misses 0, shrine 40/40 (not re-run on c7a1c1f2) | scratch |
| 47 importer files | base 523/525 pass, 0 fail, 2 todo; fit 508/526, 16 fail; **c7a1c1f2 512/528, 14 fail** | logs/all-*-summary.txt |
| tsc, generalitycheck, timecheck | exit 0; PASS (26 known); PASS (163 commits, 126 stamps) | - |
| Lock | base recorded (3264 builds, 102 stages); check on c7a1c1f2 RUNNING at this writing | - |

## The 14 reds on c7a1c1f2 (none on base)
| # | file:line | kind | on fit? | what |
|---|---|---|---|---|
| 1 | src/game/gen2/darkBots.test.ts:220 | A real | yes | a run off a lit edge: 'he stopped at it' false |
| 2 | tools/inspect/cageBot.test.ts:56 | A real | yes | child seed 2: the bank cage stays shut |
| 3 | tools/inspect/snapRide.test.ts:41 | A real | yes | wave, child Easy v2 bitten once at the pond |
| 4 | tools/inspect/wheelRide.test.ts:26 | A real | yes | sparse middle Easy v1 left a bucket other than onto the street |
| 5 | src/game/gen2/darkBots.test.ts:259 | B plant | yes | noSeamWalk no longer bites |
| 6 | src/game/gen2/darkBots.test.ts:461 | B plant | new | noLipEnd no longer bites |
| 7 | tools/inspect/castBots.test.ts:427 | B plant | new | stop-not-meant plant: KID roll 1 stays up |
| 8 | tools/inspect/gaitBots.test.ts:81 | B plant | yes | noPrintGap: 1 foot on 1 of 16 runs |
| 9 | tools/inspect/padRide.test.ts:84 | B plant | yes | waitRise off: child N 1, lives 1 both ways |
| 10 | tools/inspect/riverRide.test.ts:285 | B plant | yes | upstream off: child N 16 still clean |
| 11 | tools/inspect/wheelBoard.test.ts:115 | B plant | yes | boardWatch off: seed 29, 0 scrambles |
| 12 | tools/inspect/wheelStepOff.test.ts:96 | B plant | yes | stepOff off: seed 39, no rescue |
| 13 | tools/inspect/hopJudged.test.ts:711 | C toy | yes | 2-2 child Easy 21: 0 put-backs with a plan held |
| 14 | tools/inspect/hopJudged.test.ts:782 | C toy | yes | 2-1 child Normal 20: no landing on a log running his way |
Red on fit only, green on c7a1c1f2: rowWheels.test.ts:95 (trunkCatch plant).

## Group A verdicts (filled as each lands)
1. **darkBots.test.ts:220, VERDICT: neither (a) nor (b): the toy's 40 s cap, not the bot.** Traced (d/1207/groupA/dark220.mts.txt,
   the test's own run with his glowStop and path logged): on BASE the adult reaches the run-off stop (556, 3672) at **39.93 s of the 40 s
   cap** (0.07 s to spare; the toy was written when it came at ~36 s, e1fa96c63). On c7a1c1f2 his lift-offs over 40 s of play put him
   0.34 s later and the cap ends before the edge. With the cap at 50 (probe only, the test untouched): c7a1c1f2 **stops at that edge at
   40.27 s, waits to 42.67 s, goes on, unlit []** (base: 39.93 -> 42.37, unlit []). The behaviour the test checks holds; its window
   does not. Kind C (the toy's recorded moment), for the follow-on job with group C; no change here.
   The lead accepted it as kind C (12:26 PM): start him nearer the moment, never widen the cap; for the follow-on job.
2. **cageBot.test.ts:56, VERDICT: neither (a) nor (b): the toy's 45 s cap against the child's own pace.** Traced (groupA/cage.mts.txt,
   cage3.mts.txt; the test's own run, child Normal seed 2, 2-3): on BASE he comes within 150 px of the bank cage at **38.37 s** of the
   45 s cap, hits it at 39.13 and frees it at 39.50. On c7a1c1f2 he gets there at **45.77 s**, after the cap (probe with cap 90, the
   test untouched: hits at 46.53, **freed at 46.90**, end 'time', no harm, no stuck). The runs are frame-identical to **16.10 s**; at
   16.13 s, in the air on a jump, his height differs (y 408 base, 410 head): the hold of that jump was drawn with the RE-FIT's readHold
   0.4 (0.5 on base), not with the thumb. From there the draws differ: a turn in the air at 16.20 (travel to 16.40), and on the ground
   the child's own measured rhythm (rhythm(): steerQ 56-524 ms holds, gapQ 268-1489 ms stands, gapShare 1) gave short steers and long
   stands (16.73-17.53 stood, 17.70-18.90 stood ...) where base drew long holds. 7.4 s later at the cage, the same skill frees it.
   No plan leaned on the old press; the cage skill works. Kind C (the toy's window): for the follow-on job, start him nearer the cage.
3. **snapRide.test.ts:41, VERDICT (b): the snap plan leaned on the old wrong press. FIXED** (9a8b85677, the lead's ruling 12:30 PM).
   Traced (groupA/snap.mts.txt; wave fixture, child Easy v2; stones #5 1753-1833, #6 1863-1943, #7 1973-2053): off a landing at #5's
   far end he slid onto #6 at 13.80 while #6 was biting (since ~13.5, groupA/beat2) and #5 had gone quiet; the plan read here #6 and
   walked him its 94 px toward the lip (a stand of his rhythm and a slip on the way): bitten at 14.23. Base: his let-go at 13.93 armed
   the OLD lift-off, which pressed LEFT (the bug), back onto #5; the plan waited there and hopped on the count at 14.40.
   FIX, inside the pad plan's snap branch (firsttimer.ts ~5962) and a helper by snapGo (`snapBack`, ~6130): on a stone that bites before
   his walk to the lip and his press could have him off it, with the floor he came from a step behind and quiet until that bite is over
   and his press after it, he STEPS BACK onto it (`steady`: no rhythm stand in the step) and the count times the hop from there; with no
   safe step back, as before. TOY snapRide 'wave: put on the stone ahead while it bites ...': the child Easy put standing (thumb off the
   pad) with his middle 8 px over #2 when #2 has bitten 0.1 / 0.3 / 0.5 s and #1 is quiet: **RED on c7a1c1f2: 3 of 3 bitten, none back.
   GREEN on 9a8b85677: 3 of 3 back on #1 0.33 s after, 0 bites.** The run itself: shrine, 0 bites (back on #5 13.97-14.10, hop 14.47).
   snapRide + snapperBonk + snapperTaught on 9a8b85677: **38/38** (logs/snap3-9a8b85677.txt).
   For the follow-on (the lead's ruling, NOT changed here): snapGo's flee test, firsttimer.ts ~6127 `p.x >= here.x && p.x <= here.x +
   here.width`, reads his LEFT SIDE while its own comment says the stone holds him by his MIDDLE (padPiece.ts hurts); tried alone in
   scratch it does not move this run, and it could move others.
4. **wheelRide.test.ts:26, sparse middle Easy v1: VERDICT: a fault in (c) itself, FIXED as (c2)** (1945cc193, the lead's ruling 12:36
   PM). Traced (groupA/wheel2.mts.txt, wheel-*-frames.txt): he jumps LEFT off the jetty, turns RIGHT in the air at 8.90 to brake (the
   travel to 9.01), lands in bucket 9 at 9.03 and lets go on that frame; (c)'s padSteer still held LEFT (the right press never reached a
   frame) and the lift-off ran him out into bucket 8; base's old lift-off pressed RIGHT and he braked. On 1945cc193 the run is base's frame
   for frame (bucket 9, the street at 16.67). Its toy: hopJudged 'a let-go on the first frame after a turn's travel ends' RED 104/108 on
   76ce08fba, GREEN 0. **Still red in the file on 1945cc193: a different case, 'top kid normal v2: left a bucket 1 times other than onto
   the street', NOT traced (the job was stopped).**

## Found, not mine
- The lure toys sat at the end of 3-2's long draft row: one life lost to the row's own foes before the toy turned them red (the
  child's hopFoe draw at firsttimer.ts:4711). Cured in the test (started on the toy's floor), by the lead's ruling.
- The first builder had run 2 of the 47 importer files on variant B; the other 45 were never run before checkpoint 1.

## Learned
- A thumb change moves every bot on every stage: run ALL the files that import firsttimer.ts on the first candidate, before any
  ruling or calibration; the lock cannot see it.
- An old wrong-way press can be holding up a plan (baitPlan, the snap plan): when a fix turns a toy red, trace whether the plan leaned
  on the bug.
- A toy whose recorded moment sits at the end of its cap (darkBots:220 at 39.93 of 40 s) turns red on any change that costs a few
  frames: a toy should start him near its moment.

## Slips, owned
Four typed times in messages to the lead (11:38, 11:52, 12:25, 12:40), each corrected. Countermeasure for the next builder: run
`date` and paste its output into the message in the SAME step; never type a time.

## Hours and cost
11:03 AM - 1:04 PM ET (about 2.0 h, this session; the first builder's hours are its own). Cost $22.24 at 1:04 PM (get_session).
