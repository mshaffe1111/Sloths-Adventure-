# ENG-44E (R3): realReach and the direct 4-3 ("Not in a Hurry")

Branch t-eng-44e. Base: the trial tip 5d1bb66b1 (trial-0.10.14; the lead checked it, 1:59 PM), plus ENG-44D cherry-picked as d24d1083a
and 319a1e956. Merging c77e1fa4c itself conflicted in files that are not mine (the art catalog, rescueWait); the cherry-pick conflicted
only in the flower-row sample, which I resolved to ENG-44D's sample and kept DIRECT-42's history line. **Code head e3b18d996.** It changes
only `src/game/realReach.ts`; 4-3's data is untouched.

## The causes
Why t-direct-43 never saw these: since DIRECT-41, main's w4RealReach judges a DIRECT stage as the game builds it, but t-direct-43 still
built the old proto. On the trial, 4-3 failed with flowers #20-22 never picked up and platforms 29, 32, 38 and 12 never reached.
1. **Platform 12 and flowers #20-22. A realReach gap, fixed.** The search never waited on a RISING bud: `workPieces` worked only frond
   spots (realReach.ts:845 on the base). In the engine, bud B's pad (30, rise 260) opens after about 3.85 s still and lifts him to y 560
   (patience.ts stepPatience; w4Play.ts:408). Probed: the pad was at y 750 and still rising by 5 s.
2. **Platforms 29 and 38. A realReach gap, fixed.** These are buds that only open (rise 0): Meeca's leaf, and the great bud at the
   shrine. Their pads lie flush on the ground (11 under 29, 19 under 38). Standing on the spot, the engine names the ground as what he
   stands on, and the bud opens (patience r5 `done` after 3.87 s).
3. **Platform 32 (frond r7's bridge). 4-3's DATA, ruled by the lead at 2:00 PM and sent to DIRECT-43; the test stays red for it.** Its
   spot (x 14780-14900) lies wholly on fragile platform 15. That ledge crumbles after 1.1 s (engine.ts:3317) and regrows only after
   about 30 s, off screen (engine.ts:3467), but the frond needs 4 s still. The frond keeps its level between visits, so only about five
   crumble, fall and regrow cycles unroll it (probed: +0.21 a visit, 0.83 after four). realReach does not model repeated visits (the
   lead's ruling).

## What changed (realReach.ts)
- `risingBud(id)`, `patienceSpots()`: find the bud whose pad a platform is, when that pad lifts.
- `placeAt`: a move from a rising bud's pad stands him on its spot and plays frames until the pad has lifted him as high as it goes.
  This is the same pattern as an existing case, a log on a pool. An empty pad settles back, so every move from its top waits for the
  lift again.
- `standAnchor`: a rising bud pad's place is at its top (`y - rise`), as a pool log's is at `fullY`.
- `budPadsStood()`, added to the report's `platforms`: a bud's pad counts as stood on when a walked stretch covers its spot within
  PATIENCE.reach. That is the engine's own `onSpot` test.

## The proof (counts lines copied from the logs, logs under logs/)
| bar item | head | counts line | log |
|---|---|---|---|
| RED on the trial tip | 5d1bb66b1 | `not ok 49 - 4-3 ...`: flowers #20, #21, #22; platforms 29, 32, 38, 12. `# tests 59 # pass 57 # fail 2` (the other red is 4-4, ENG-44D's, fixed by the cherry-pick) | r3-users-red.txt |
| after | e3b18d996 | `not ok 49 - 4-3 ...` with ONE problem left: `the level check reaches platform 32 ...` (the data, cause 3). `# tests 59 # pass 58 # fail 1` | r3-users-head.txt |
| plant 1: the rising-bud wait and its top anchor off | e3b18d996 + plant | flowers #20-22 and platform 12 back (plus 32); restored | r3-plant-1.txt |
| plant 2: budPadsStood left out | e3b18d996 + plant | platforms 29 and 38 back (plus 32); restored | r3-plant-2.txt |
| every realReach user: w4RealReach 4-1..4-8, w5RealReach, rollGuard, stage11, edgeFooting | 5d1bb66b1 / e3b18d996 | 57 pass, 2 fail (4-3, 4-4) / 58 pass, 1 fail (4-3, platform 32 only). Nothing else moved | r3-users-red.txt, r3-users-head.txt |
| the flower-row sample on the trial (the conflict I resolved) | 5d1bb66b1 / e3b18d996 | `ok 1` / `ok 1`. On the trial my sample gives 192 pairs, 1 mixed (the old miniIndex<=4 gives 139) | r3-flower-trial.txt, r3-flower-head.txt, r3-sample-parts.txt |
| tsc | e3b18d996 | `EXIT 0` | r3-tsc.txt |
| generality | e3b18d996 | `26 literals, 26 known` `PASS` | r3-generality.txt |
| touched (first line `# touched <head> base 5d1bb66b1`) | e3b18d996 | `# touched e3b18d996... base 5d1bb66b1`, `# 4 test files`; `# tests 44 # pass 42 # fail 2`: 4-3 platform 32 (the data) and stageQuality's 125 s floor, INHERITED (below) | r3-touched.txt |
| the lock, recorded on 5d1bb66b1, checked on the head | 5d1bb66b1 / e3b18d996 | `lock: wrote 3264 builds of 102 stages` / `lock: 102/102 stages unchanged`, EXIT 0 | r3-lock-record-base.txt, r3-lock-check-head.txt |

## Found, not mine
- **INHERITED on the trial tip:** stageQuality `every ordinary stage takes the typical player at least 125 s ...` is red on 5d1bb66b1 alone
  (r3-inherited-time.txt: `'4-3@null: typical 123 s'`, the same at 371001 and 664213; `# pass 0 # fail 1`). It is the direct 4-3's time model,
  DIRECT-43's or the lead's, not touched here.
- Platform 32 is 4-3's data (above), with DIRECT-43.
- The flower-row comment's numbers (142, 180, 187) were measured on t-direct-44. On the trial they are 139, 170 and 192 (the comment
  says "measured on the direct 4-4").

## Learned
- Before a realReach search judges a World 4 patience piece, list `w4.patience` by kind. Each kind (frond, mist, rising bud, bud that
  only opens) needs its own way of being worked, and a missing kind shows up only as "the engine never does".

## Time and cost
Start 1:54 PM, checkpoint (1) 1:58 PM, DONE 2:22 PM (from `TZ=America/New_York date`). get_session shows no cost.
