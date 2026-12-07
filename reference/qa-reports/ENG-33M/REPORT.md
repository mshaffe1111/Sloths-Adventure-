# ENG-33M: a nose closing's walk off keeps to its follower

Engine builder: ENG-33K's session. Brief: `reference/handoffs/briefs-1207/eng-33m.txt` (lead's branch, 28d0ca10d), then the lead's
ruling by message the same morning: do the PACE RULE first, the camera second and only with time to spare. Branch `t-eng-33k`.
Every line is CHECKED by me unless it says REPORTED.

## NEXT STEP
Nothing of the pace rule is open. Two things are NOT done, by the ruling's order and said plainly:
1. **The camera part of the first brief was dropped** (keep framing a closing that walks off however far back he is; lead toward
   it sideways too). With the pace rule the giant is in view on 40 of 40 seeds for every bot in both shapes, so it is not needed
   for 3-3. It would still be right for a follower who simply stops: see "Found, not mine".
2. **No picture was taken** of it standing for him. The stance is the drawer's own pose of the instant after a footfall (all four
   feet down, its head forward as in its walk off), held; nothing new is drawn. The lead should still look at it on the nose row
   (`tools/engine/gaitshoot.mjs`) before a level leans on it.

## What I found before any code (the brief's cause was not the cause)
Scratch worktree = t-eng-33k 273d2916 + origin/t-direct-33s 9e4cbb3f merged, never pushed.
- Upright, the follow view ALREADY leads toward the closing as it walks off: CHILD Normal upright seed 1, from its 9th footfall on,
  follow = 1.00 and the view is open to the giant's cap (1.65: 726 px). The red was that the child was 603 px behind its hindmost
  foot when Dot spoke; a 726 px view that keeps his end shows 594 px ahead of him: 9 px short.
- Why he was that far back: his thumb's rhythm. Over the walk off he meant right on 444 frames and pressed on 113 (a steer, then a
  gap: the child's calibrated limit), about 64 px/s. It walks off at 84 px a footfall, 93 px/s. It out-walked a child.
- It was not one seed. "The giant in view when Dot says it", seeds 1-40, BEFORE: CHILD Normal upright 29/40 (gaps 597-603 px on
  ten, 774 on seed 20), CHILD Normal sideways 38/40 (seeds 26, 33: about 770 px), CHILD Easy 40/40, KID 40/40
  (`logs/BEFORE-*.txt`).

## What changed
- `src/game/gait.ts`
  - `NOSE_KEEP = 400` (681) and its rule in the walk off (638-644): as a step of a nose closing's walk off begins, if that step
    would leave its hindmost foot more than 400 px ahead of his middle, it does not take it. It stands (`GaitState.kept`), all four
    feet down, and asks again each frame; it walks on when he has closed the gap. A walk off never listens, so nothing is heard and
    nothing can stamp. Not once the dark has begun to close over it (its `out`th footfall): from there it walks on whatever he does.
  - `walking()` (343) is false while it stands for him: no foot in the air, no shadow, and its beat says it is not walking.
  - `GaitLink.behind`: what the piece tells the script. `respawnGait` clears `kept`.
- `src/game/pieces/gaitPiece.ts`: `rearNext` (96) and the line that tells the script (257), for a nose closing only.
- `src/game/gaitNose.test.ts`: `keepTo` (304) and the test (351).

**Only the timing changes.** Every footfall, the stamp at the wall, its `out` and the dark are where the level laid them (the test
holds the lead's x at the wall and the footfall it is gone at). Nothing changes for a stretch, for a closing that is not `nose`, or
for a follower who keeps up (the test: one who keeps up is waited for on 0 frames). No level data and no test's bar was touched.

Why 400: the gap is asked against where its hindmost foot WILL stand after the step, so he is never more than 400 px behind it
(measured: 270 at most on 3-3, because that foot moves two strides at a time). The lead's bar was the body at least 150 px inside
the upright view when Dot speaks; measured, its rear is 311 px inside at the least.

## The proof (clean worktrees of the head's code, 617b1a8f; logs in `logs/`)
| Item | Result | Log |
|---|---|---|
| The new test, on the fix | green: gaitNose.test.ts 23 tests, 23 pass (inside the 164 below) | giant-camera-tests.txt |
| The new test, with the plant (the rule's one line taken out of gait.ts) | RED: gaitNose.test.ts tests 23, pass 22, fail 1: "normal upright, stand: he was 764 px behind its hindmost foot at the furthest (NOSE_KEEP 400 and a stride, 484)" | plant-gaitNose.txt |
| gaitNose, gaitDark, gaitCamera, gaitFollowCam, gait, gaitRest, gaitRow, gaitFlight, gaitDraw, gaitTime, frogLine, cameraFollow, cameraLead, chaseCamera, whole | tests 164, pass 164, fail 0 | giant-camera-tests.txt |
| gaitBots.test.ts whole | tests 11, pass 11, fail 0 | gaitBots.txt |
| tsc; generalitycheck | EXIT 0; EXIT 0 | tsc.txt, generality.txt |
| 3-3 merged (head + origin/t-direct-33s, not pushed): the giant in view when Dot says "it's a sloth", seeds 1-40 | CHILD Normal up 40/40, side 40/40; CHILD Easy up 40/40, side 40/40; KID up 40/40, side 40/40; ADULT up 40/40, side 40/40. Before: 29/40 and 38/40 for CHILD Normal | reveal-child.txt, reveal-kid-adult.txt |
| The same, how far inside the view: CHILD Normal | its rear inside the far edge by 311 px at the least upright (median 330), 795 sideways; he is 270 px behind it at the most | reveal-child-normal-margin.txt |
| 3-3 merged: the level's own test file, directLevel33.test.ts whole | tests 16, pass 16, fail 0 (its "reveal in view" was 13/14) | directLevel33.txt |
| 3-3 merged: castBots, seeds 1-40, both settings, kid adult child middle expert | 9 rows, each PASS 40/40: 360/360; hits 0, lives 0, under the floor 0 | castBots-3-3.txt |
| The lock (16 layouts x both settings), head against 34c13cfa0's run of last night | base 3264 builds, head 3264 builds of 102 stages; 3264 the same; stages moved: 0 | lock-head.txt, lock-compare.txt |

The scripts: `_reveal-sweep.ts.txt` (the 40-seed count), `_reveal-trace.ts.txt` (the frame trace); copy one to `tools/inspect/` in
a worktree that holds 3-3 to run it.

NOT RUN: the draw check and the page checks (nothing new is drawn and no screen changed); tierBots (no bot code changed; 1-1 has
no giant); the other bot-importer test files.

## Found, not mine
- **The frame drops when he is about 650 px behind it** (gaitPiece.ts FRAME_NEAR 520, from its rump): the view then goes back to
  him alone, and a body that goes into the dark is gone for good the step it is out of the view. With NOSE_KEEP he cannot fall that
  far behind a nose closing before the dark; on any other giant that walks on with no stop it can still happen.
- **Sideways the view does not lead toward a giant he follows** (the follow view is upright only, by ENG-33E's design). Not needed
  for 3-3 now (its rear is 795 px inside the view at the least).

## Learned
- Before changing a camera, trace where the two bodies ARE: the view was already doing what the brief asked for, and the gap was
  the fault.
- A giant with no stops out-walks the child's thumb (about 64 px/s over a long follow). Any piece he must keep up with needs a rule
  that waits for him, or stops of its own.

## Hours and cost
Start 7:12 AM ET Mon 12-07 (TZ date); the pace rule ruled 7:18 AM; code and its tests done by 7:26 AM, the lock by 7:31 AM. One session, no helpers.
