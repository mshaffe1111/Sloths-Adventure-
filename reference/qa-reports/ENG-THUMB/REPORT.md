# ENG-THUMB (12-07): the bots' late lift-off, the child's re-fit, baitPlan at the lip

**STATUS (12:24 PM ET by `date`): NOT MERGEABLE.** Safe-keeping head c7a1c1f2 (+ this report). The 47 test files that import
firsttimer.ts are 14 red on it and 0 red on the base 06e936dac (CAUSED by the thumb change, none inherited; table below). The lead's
ruling (A): group A is traced here, one at a time; group B (re-plant at the SAME bar) and group C (re-pick the toy's run) are the
follow-on job. Earlier report of the same name (11-26, another job): REPORT-1126.md. Branch t-eng-thumb, every commit [skip ci].

## What changed (tools/inspect/firsttimer.ts unless named)
- **Variant B** (first builder, 8a2a1e923 + 0d6776f95, the lead's ruling 10:38 AM): the late lift-off is counted from the let-go on
  every frame (a slip's and a travel's too), never pressed later than releaseMax; thumbify ~6575.
- **(c)** (the lead's ruling 11:37 AM): `padSteer` (:1905), the steer the PAD last got; the lift-off arms with it (:6565) and presses
  only it (:6581), never a turn's travel target; 0 = none pressed. hopFlight's mirror (:1442, ThumbAt.pad) and the edge plan's
  stood flight (:6048) follow it.
- **(ii)** baitPlan (the lead's ruling 11:44 AM): a middle at or past the lip with the feet on (to -width/2) steps back (:5659); a
  failed member check at the lip with a bait animal still on that ground stands (or steps back inside BAIT_EDGE_MIN) (:5673).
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

## Found, not mine
- The lure toys sat at the end of 3-2's long draft row: one life lost to the row's own foes before the toy turned them red (the
  child's hopFoe draw at firsttimer.ts:4711). Cured in the test (started on the toy's floor), by the lead's ruling.
- The first builder had run 2 of the 47 importer files on variant B; the other 45 were never run before checkpoint 1.

## Learned
- A thumb change moves every bot on every stage: run ALL the files that import firsttimer.ts on the first candidate, before any
  ruling or calibration; the lock cannot see it.
- An old wrong-way press can be holding up a plan (baitPlan): when a fix turns a toy red, trace whether the plan leaned on the bug.

## Slips, owned
Three typed times in messages to the lead (11:38, 11:52, 12:25), each corrected; times now pasted from `date` in the same step.

## Hours and cost
Session from 11:03 AM ET; cost at 11:30 AM $3.67 (get_session); final figure at hand-over.
