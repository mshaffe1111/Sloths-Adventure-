# ENG-33F: the time models read a giant's pace. Branch t-eng-33f from t-eng-33e 208f28277 (code c758ecb8e + its docs)

**EXACT NEXT STEP (at 7:37 PM ET Sun 12-06): WAIT for GitHub run 47721662425 (the full set on the code head 32bbd5a74; queued 7:19 PM ET behind
this session's two other runs). Everything local is green (table below). FINAL when it is green; DIRECT-33G then merges t-eng-33f
(it holds t-eng-33e and 33D) before its last push. Later commits here are docs only ([skip ci]).**
CHECKED = I ran it and the counts line is copied from the named log (reference/qa-reports/ENG-33F/logs/, or GitHub's run by id).
REPORTED = someone else's word, or read in code and not run.

## The fault, confirmed in the code first (c758ecb8e)
`stageTime.ts:179-180`: `walk = (exit - spawn) / v`: the model walks the floor at the player's pace and nothing in it reads
`stage.gaits`. `tools/inspect/eraRoll.ts:166-171 variantRoute`: the quick route's time is `findBeats(...).total`, the route's own
moves and waits; no giant in it either. The script that holds him is `gait.ts`: it sets off as he comes to its stretch (`:406`),
walks `steps` footfalls a beat then stops (`:375 stepGait`), and its stretch is over only once he is past `to` (`:426`); a closing
counts his hold, sniffs, and breaks the wall on its last step (`:501`, `:517`).

## What changed (file:line on the code head 32bbd5a74; 5 files)
- **One definition, `src/game/gaitTime.ts` (new):** `gaitSeconds` (`:28`) is a giant's own time over its stretch, READ OFF ITS SCRIPT:
  the giant is stepped by gait.ts's own `stepGait` at 30 steps a second with him standing still at the stretch's start (never heard:
  a clean run, as the models' are). One he FOLLOWS (it walks the way he travels): until its hindmost foot stands past his stretch's
  end, or it has walked its whole path and marks time. A CLOSING: until its last stamp breaks the wall. One that walks TOWARD him
  (`:29`): 0, it holds him by no pace of its own. A stretch whose body slept first gets up (1.4 s). `gaitFloor` (`:48`): over each
  giant's stretch, how much longer that is than the model's own time there, never under 0; no giants, 0.
- `stageTime.ts:182 modelStage` (every player): `+ gaitFloor(stage.gaits, (g) => stretchLen(g) / v)`.
- `tools/inspect/eraRoll.ts:175-179 variantRoute` (the guard's and the inspector's quick route): `+ gaitFloor(st.gaits, own)`, `own` =
  the route's time from its first step onto the stretch to its first step past it.
- `tools/engine/generalitycheck.ts`: gaitTime.ts listed as engine code (no stage id, world number, seed or x in it).
- `src/game/gaitTime.test.ts` (new, 7 tests, the two toy rows).

## Proof
| Bar item | Result | Counts line and log |
|---|---|---|
| RED on the base: 3-3 (origin/t-direct-33g 5cf682a3d merged in a SCRATCH worktree, never pushed) reads under every floor | CHECKED: red | modelStage typical 102.3 s (needs 125), fast 83.1 (needs 95); guardRoll quick 68.5 (needs 120). The two checks themselves, whole files: "# tests 61 # pass 59 # fail 2": "not ok 21 - 3-3: every sampled roll is long enough", "not ok 37 - every ordinary stage takes the typical player at least 125 s...": '3-3@null: typical 102 s', '3-3@null: fast 83 s', "?layout=0: 69 s for a quick player (needs 120)". f-3-3-times.txt, f-33g-two-checks-base.txt |
| GREEN after, the same scratch merge on ENG-33F's code | CHECKED | typical 173.1 s, fast 161.7, guard quick 153.4. stageQuality.test + rollGuard.test + directLevel33.test, whole: "# tests 74 # pass 74 # fail 0". f-33g-two-checks.txt |
| near the bots, never over them | CHECKED | the bots on the same merge, the real engine, whole run: ADULT 164.8 s, KID easy 167.3, MIDDLE easy 176.2, EXPERT 182.3, MIDDLE 186.9, CHILD easy 240.3, CHILD 342.1. Model FAST 161.7 and guard QUICK 153.4: both under the quickest bot (164.8). Model TYPICAL 173.1: over the two quickest tiers, under the other five (it is the typical player). STRETCH BY STRETCH the giant's own time is never over a bot's time there: follow 63.0 vs 68.1 at the least; rhythm 37.2 vs 38.5; closing 12.4 vs 12.4; under 0 vs 11.6. f-3-3-times.txt |
| EVERY OTHER STAGE'S MODEL TIME UNCHANGED: modelStage typical / fast / slow, total and every part at full precision, all 102 stages x stageQuality's 3 variants | CHECKED: IDENTICAL | 918 lines base, 918 head, `cmp` identical, sha256 c1be3109b1feb199... both; 0 lines with a giant, 0 errors. f-timedump-compare.txt (the script: f-timedump.ts.txt) |
| the same for guardRoll's quick / floor / ok on every rollGuard roll (36 stages x 10 rolls) | CHECKED: IDENTICAL | 360 lines base, 360 head, `cmp` identical, sha256 6c08ec1f16f8d9af... both |
| the new test: red on the base, green after | CHECKED | base: "Cannot find module ... gaitTime.ts", "# tests 1 # pass 0 # fail 1" (f-red-on-base-c758ecb8e.txt); head: gaitTime.test 7/7, in the 366 below |
| the toy rows (committed test): each model carries exactly the floor, stretch by stretch; no giant, the plain walk to the bit; never more than the bots | CHECKED | first row: fast 71.3 s, typical 74.6, guard quick 68.3; rest row: 68.0, 69.0, 67.1; both under the quickest of the adult and expert bots on that row and within a fifth of it (the test's own bound) |
| plants, once each, clean worktree, put back | CHECKED: each red | the floor taken out "# pass 1 # fail 6"; the floor read on the wrong stretch "# pass 3 # fail 4"; the quick route's own time read from the route's start "# pass 3 # fail 4". f-plants-32bbd5a74.txt |
| the whole test file of every file changed and of every test that imports stageTime.ts, eraRoll.ts or gaitTime.ts, with the giant's own files (31 files, clean worktree of 32bbd5a74) | CHECKED | "# tests 366 # pass 366 # fail 0 # todo 0", EXIT 0. f-tests-32bbd5a74.txt |
| tsc; generalitycheck | CHECKED | no output, EXIT 0; "generality check: 91 engine files (309 exempt under the engine folders), 26 literals, 26 known" PASS |
| the lock vs 34c13cfa0 (3264 builds of 102 stages), two runs, two clean worktrees of 32bbd5a74 | CHECKED: CHANGED 0 | each "lock: 102/102 stages unchanged", EXIT 0 (7:35 PM ET); both records byte-identical to the base's. f-lock-run1.txt, f-lock-run2.txt |
| the shipping build and its chunk plan (stageTime.ts now imports gait code) | CHECKED | `BASE_PATH=/Sloths-Adventure-/ npx vite build` EXIT 0; "chunkcheck: PASS" |
| buildcheck (1-1's build time, a timing gate), ALONE | CHECKED, with a caution | head: "PASS ... normal: p50 66 ms, p95 137 ms" (limit 150). The BASE alone on this box, a minute later: "FAIL ... p50 66 ms, p95 157 ms". The same middle, a tail that swings across the limit on this 4-core box: noise, not this change (1-1 lays no giant; gaitFloor returns at once). GitHub's runner decides. f-buildcheck-alone.txt |
| GitHub, the full set on 32bbd5a74: run 47721662425 | RUNNING | queued 7:19 PM ET |

## Rough, named plainly
- **One that walks TOWARD him adds no floor.** In the real game he still has to stand through its stops as he passes under it: the bots
  took 11.6 to 21 s on 3-3's under-belly stretch (the child 55 s) where the model walks it in 8.3 to 10.3 s. So the model is still a
  little SHORT there. I did not add a guess for it: the brief's floor is the giant's own time over the stretch, and that one has none.
- **Model TYPICAL (173.1 s) is over the two quickest bot tiers** (164.8, 167.3) on 3-3. The floor itself never passes a bot on any
  stretch; the difference is the model's ordinary walk between the giants (a typical first-timer at 0.65 of top speed; the adult
  bot runs flat out there). Say if "typical" should be held under the quickest bot too: that would be a change to the old model.
- The floor is Normal's script. Easy's is a few seconds different either way (3-3: follow 68.6 against 63.0, rhythm 34.7 against
  37.2, closing 11.0 against 12.4); both checks build on Normal.
- A stretch that overlaps a two-lane fork would have its own time taken as its plain walk (no stage has both).

## Found, not mine
- buildcheck's tail on this box sits on its limit (base 157 ms, head 137 ms, the same p50): it cannot be trusted here beside
  anything else, and barely alone.

## Learned
- Read a timed thing off its own stepper, not off arithmetic about it: gaitSeconds is 20 lines and cannot drift from the script.
- "Unchanged" for a model is a dump and a cmp, not a test that still passes: 918 + 360 lines, full precision.

## Hours and cost
Started 7:14 PM ET Sun 12-06 (the lead's message 7:13 PM). Code pushed 7:19 PM (32bbd5a74). Local proof done 7:37 PM ET Sun 12-06.
