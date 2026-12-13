# ENG-LIP: the lip hoist caught a sloth walking off a ledge's end (engine line)

Branch t-eng-lip, base e04569e28 (ENG-39B's accepted head). Brief: reference/handoffs/briefs-1212/eng-lip.txt (lead branch).
STATUS: DONE. Ruled at (b) 10:45 PM ET; final code head 15b77e5b4 (the fix fee74e33e plus the rulings' re-plants and recommit); every
final run below names that hash on its first line. accept.ts: FAIL only on ruling D's two riverRide cases (2-1 child Normal 11, ENG-BAT's job 6).

## The fault (CHECKED in code and in frames)
engine.ts's solid-block loop, the lip hoist (`lipL` / `lipR`, only where `stepHelp` is on): a body a little way over a block's corner
(within LIP_IN, 13 px) with its feet just under the top (more than 6 px, `blockBeside`; up to `forgive.mantle`) is lifted onto the top.
It never asked which way he was going. A sloth walking (or hopping) OFF a block's end is in exactly that spot on his second frame in the
air, so he was put back on the lip; walking on, again, every other frame. Slow walks (the pup carry on 3-79) stick for 40 s; at full
speed the hoist still catches him once on many steps (a one-frame hitch back up the step he is walking down).

## The fix (engine.ts, fee74e33e)
- `leftFloorId` / `leftFloorVx` (engine.ts:1046-1049): the floor he last stood on and its carry then, set at the platform-collision
  reset (engine.ts:3134-3135), cleared by a climb, hang or swing (engine.ts:3104).
- `lipL` / `lipR` (engine.ts:3053-3060) refuse that floor's lip only when (a) it is the floor he has just left, (b) his speed against it
  (p.vx less its carry when he left) is away from it, and (c) his thumb is not pressed back toward it.
- Kept as before (each from the frames, below): a jump off a log or pad (not a solid block, never in this loop); coming over ANOTHER
  block's corner in the air; a slip a pixel off an end with the thumb turned back (2-2 child N 1, t 110.4).
- Tests: src/game/lipWalkOff.test.ts, from 25193ec42 unchanged (2 cases), plus one Normal case: the thumb turned back still takes the
  lip (RED with (c) left out: "at 2931, 580").

## Why the tried fix (25193ec42, world p.vx) was wrong, and the lead's hint (CHECKED in frames)
The tried fix refused every hoist with p.vx away from the block. Traced on e04569e28 with it (scratch, `__LIPMODE` 1; logs/part-river.txt):
every 2-1 riverRide case parts at the SAME place, 2-1 x ~3,386, seconds into the stage (adult N 16 t 15.9; child N 16, 15, 39, 6, 11 at
t 25-39). He runs off a higher step (block 11, top 696, sitting on block 10) and flies over block 10's far corner moving right at 268 px/s,
carry 0, and the base hoists him 8 px back up onto block 10; either way he ends on block 12 just past it. Not a log's carried speed (the
lead's hint): a fly-over of ANOTHER block's corner, which re-timed every 2-1 run before the river. Refusing only the floor he has just left,
4 of those 7 runs never part from the base at all. One refinement came from the frames: 2-2 child N 1, t 110.4, slides 1 px off block 40's
left end while pressing back right; the base caught him (right), the walked-off rule alone dropped him in the water (3 -> 6 lives): the
thumb turned back keeps the hoist (c).

## The feel (for the lead's ruling at (b))
- Walking or running off a step's end, he was snapped back up onto the lip he was leaving, for a frame on most steps (a hitch, then off
  again), and for as long as he walked at a slow walk (the pup carry: 40 s). Now he goes on down the step, as his thumb says.
- Unchanged: jumping up at a ledge and coming over its near corner a foot short (the hoist's purpose, World 5), coming over ANOTHER block's
  corner in the air, riding logs and pads, and a slip a pixel off an end with the thumb turned back toward it (still caught).
- What a player sees: no snap-back at step ends; the first stages' wider landing (assistNow) still lands him on the same floor where it
  reaches. Pictures: pics/ (base and fix, upright and sideways, on the frame the base build put him back).

## The moved lines (each traced to the frame where base and head part; logs/trace-*.txt, the tracer reference/qa-reports/ENG-LIP/tools/)
How a line is traced: the same run on e04569e28's physics (`__LIPMODE` 0) and on the fix (3), frame by frame (x, y, speed, footing,
thumb), on one instrumented copy of the fixed engine.ts (tools/trace-engine.diff); the first frame they differ is printed with the
refused hoist there and where each lands next (tools/lipPart2.mts). Every parting found is a refused hoist on the floor he had just
left, going away, thumb not turned back; none is a hoist he needed (no log, pad, carrier or climb: those are never refused).

### The tests (CHECKED; logs/head-ride-tier.txt, trace-*.txt, plant-*.txt)
| line | base | head | kind | the frame where they part |
|---|---|---|---|---|
| pupCarry.test (normal), planted RED | RED: "at 2938, 523", 40 s at the lip | GREEN 3/3 | the fault | 3-79's bank, x 2,944: walking left off its end with the pup, put back every other frame |
| lipWalkOff.test (2 + 1 new) | RED (normal) | GREEN 3/3 | the fault | as above; the new case: thumb turned back still takes the lip (RED without (c)) |
| riverRide #44 + #48: 2-1 child N 11 crosses clean | shrine, 0 rescues, 1 life | rescued at x 19,465 (back river), 0 lives | LEANED ON THE FAULT | t 80.03, x 8,057: hops straight up from block 37, thumb right 3 frames in the air, lets go; comes down past 37's right corner going away (170 px/s, no thumb); base put him back on 37, the fix lets him down to block 36 (50 px below). 130 s later at 2-1's back river the child bot boards the logs running back at him, is carried back to the bank, re-boards, for 40 s, and is rescued: no lip event there; the base met that river at another log phase |
| riverRide #49: upstream plant, child N 16 'rescued' off | rescued (set down 8 times at x 25,836) | shrine, 0 rescues, +6 lives | LEANED ON THE FAULT | t 364.17, x 25,429: off bank 106's right end coasting (58 px/s, no thumb) toward the river; base put him back on the bank, again and again, until the stuck rule rescued him. The other three: +12, +11, +10 more lives (bar 5+) |
| padRide #24: waitRise plant, seeds 1,4,6,7,20,26,39 | each loses more without it | 7 and 26 run the same on and off | LEANED ON THE FAULT | seed 7: t 83.13, x 8,605, walking off block 32 to block 33 (53 px below), thumb right (away); seed 26: t 41.10, x 3,635, off block 10's end over a 113 px gap: base put him back on 10, the fix drops him in (set back, no life) and the run finishes on 0 lives, not 3. On head 1, 4, 6, 20, 39 still separate, 15 (+4) and 19 (+2) newly do, net +14 lives over 40 |
| tierBots 'every committed run replays' (1-1 calibration) | 200/200 | 34 moved | LEANED ON THE FAULT | each below |
| KID_RUNS_59 (firstTimerBot.test) | 14,13,17,18,5,5 | the same | none | no run parts |
| helpBots 3-79 / 3-78, seeds 1-12 | every line 12/12 | every line 12/12 | none (13 runs on 3-79 faster: kid N 1 34.4 -> 20 s, the fault itself; 3 runs on 3-78 within 0.2 s) | logs/helpBots-*.txt |

### The 1-1 calibration: 34 of 200 runs moved (all LEANED ON THE FAULT; logs/trace-calibration-34.txt)
Each walks or runs off a step's end going away; the base put him back on it for a frame or more; on head he goes down to the step below,
or lands on the same floor by the early stages' wider landing (engine.ts assistNow: Easy, and World 1 fading out), as a player would. None is hurt at the parting.

| line | base | head | kind | the frame where they part |
|---|---|---|---|---|
| 1-1 child easy v2 | 274.4 s, lives 0, put-backs 0 | 293.8 s, lives 0, put-backs 0 | LEANED ON THE FAULT | t 53.367, x 5726: off #20's left end, 39 px/s away, thumb none, carry 0; base back on #20 (top 1297); fix on #25 (top 1350) (the step below) |
| 1-1 child easy v4 | 308.8 s, lives 0, put-backs 0 | 314.8 s, lives 0, put-backs 1 | LEANED ON THE FAULT | t 125.967, x 14374: off #57's right end, 267.7 px/s away, thumb right, carry 0; base back on #57 (top 637); fix on #57 (top 637) (the same floor: the early stages' wider landing, assistNow, catches him; not the hoist) |
| 1-1 child easy v12 | 306.5 s, lives 0, put-backs 0 | 294 s, lives 0, put-backs 0 | LEANED ON THE FAULT | t 173.9, x 19450: off #81's right end, 58.3 px/s away, thumb none, carry 0; base back on #81 (top 1033); fix on #84 (top 1087) (the step below) |
| 1-1 child easy v19 | 293.7 s, lives 0, put-backs 0 | 289.5 s, lives 0, put-backs 0 | LEANED ON THE FAULT | t 31.733, x 4384: off #17's right end, 267.7 px/s away, thumb right, carry 0; base back on #17 (top 1479); fix on #22 (top 1533) (the step below) |
| 1-1 child normal v3 | 402.6 s, lives 0, put-backs 5 | 396.5 s, lives 0, put-backs 4 | LEANED ON THE FAULT | t 64.533, x 5889: off #24's right end, 285 px/s away, thumb right, carry 0; base back on #24 (top 1336); fix on #24 (top 1336) (the same floor: the early stages' wider landing, assistNow, catches him; not the hoist) |
| 1-1 child normal v10 | 401.3 s, lives 0, put-backs 2 | 377 s, lives 0, put-backs 3 | LEANED ON THE FAULT | t 21.8, x 1735: off #7's left end, 60 px/s away, thumb none, carry 0; base back on #7 (top 1488); fix on #13 (top 1556) (the step below) |
| 1-1 child normal v13 | 387.8 s, lives 0, put-backs 1 | 433.9 s, lives 0, put-backs 1 | LEANED ON THE FAULT | t 90, x 7361: off #27's right end, 267.7 px/s away, thumb right, carry 0; base back on #27 (top 1370); fix on #27 (top 1370) (the same floor: the early stages' wider landing, assistNow, catches him; not the hoist) |
| 1-1 child normal v14 | 367.6 s, lives 0, put-backs 1 | 367.4 s, lives 0, put-backs 4 | LEANED ON THE FAULT | t 39.367, x 3635: off #15's left end, 52.3 px/s away, thumb none, carry 0; base back on #15 (top 1418); fix on #19 (top 1486) (the step below) |
| 1-1 child normal v19 | 396.7 s, lives 0, put-backs 4 | 428.8 s, lives 0, put-backs 5 | LEANED ON THE FAULT | t 38.7, x 3677: off #16's right end, 285 px/s away, thumb none, carry 0; base back on #16 (top 1487); fix on #15 (top 1541) (the step below) |
| 1-1 child normal v20 | 408.3 s, lives 0, put-backs 0 | 394.4 s, lives 0, put-backs 2 | LEANED ON THE FAULT | t 63.167, x 5186: off #22's right end, 267.7 px/s away, thumb right, carry 0; base back on #22 (top 1398); fix on #22 (top 1398) (the same floor: the early stages' wider landing, assistNow, catches him; not the hoist) |
| 1-1 child normal v22 | 405.8 s, lives 0, put-backs 6 | 408.6 s, lives 0, put-backs 7 | LEANED ON THE FAULT | t 175.767, x 11866: off #49's right end, 267.7 px/s away, thumb right, carry 0; base back on #49 (top 943); fix on #49 (top 943) (the same floor: the early stages' wider landing, assistNow, catches him; not the hoist) |
| 1-1 child normal v24 | 416.5 s, lives 0, put-backs 4 | 442.1 s, lives 0, put-backs 4 | LEANED ON THE FAULT | t 145.3, x 10111: off #42's right end, 267.7 px/s away, thumb none, carry 0; base back on #42 (top 1028); fix on #42 (top 1028) (the same floor: the early stages' wider landing, assistNow, catches him; not the hoist) |
| 1-1 child normal v27 | 385.5 s, lives 0, put-backs 5 | 384.9 s, lives 0, put-backs 5 | LEANED ON THE FAULT | t 168.633, x 13365: off #55's right end, 267.7 px/s away, thumb right, carry 0; base back on #55 (top 1141); fix on #59 (top 1209) (the step below) |
| 1-1 child normal v30 | 441.8 s, lives 0, put-backs 4 | 441.1 s, lives 0, put-backs 4 | LEANED ON THE FAULT | t 77.067, x 6094: off #26's right end, 285 px/s away, thumb right, carry 0; base back on #26 (top 1334); fix on #37 (top 1404) (the step below) |
| 1-1 child normal v34 | 402.9 s, lives 0, put-backs 4 | 397 s, lives 0, put-backs 2 | LEANED ON THE FAULT | t 311.8, x 25831: off #120's right end, 285 px/s away, thumb none, carry 0; base back on #120 (top 755); fix on #120 (top 755) (the same floor: the early stages' wider landing, assistNow, catches him; not the hoist) |
| 1-1 child normal v36 | 409 s, lives 0, put-backs 2 | 415.2 s, lives 0, put-backs 2 | LEANED ON THE FAULT | t 159.067, x 12811: off #57's left end, 60 px/s away, thumb none, carry 0; base back on #57 (top 1081); fix on #56 (top 1134) (the step below) |
| 1-1 child normal v38 | 388.6 s, lives 0, put-backs 2 | 419 s, lives 0, put-backs 2 | LEANED ON THE FAULT | t 101.633, x 6803: off #23's right end, 285 px/s away, thumb right, carry 0; base back on #23 (top 1349); fix on #29 (top 1417) (the step below) |
| 1-1 child normal v40 | 423.4 s, lives 0, put-backs 6 | 427.3 s, lives 0, put-backs 5 | LEANED ON THE FAULT | t 238.767, x 18896: off #82's left end, 52.3 px/s away, thumb none, carry 0; base back on #82 (top 965); fix on #90 (top 1033) (the step below) |
| 1-1 middle easy v7 | 192 s, lives 0, put-backs 1 | 197.7 s, lives 0, put-backs 0 | LEANED ON THE FAULT | t 21.967, x 3984: off #15's left end, 60 px/s away, thumb none, carry 0; base back on #15 (top 1196); fix on #19 (top 1250) (the step below) |
| 1-1 middle easy v9 | 193.6 s, lives 0, put-backs 0 | 191.1 s, lives 0, put-backs 1 | LEANED ON THE FAULT | t 71.667, x 11906: off #50's left end, 91.7 px/s away, thumb none, carry 0; base back on #50 (top 1031); fix on #49 (top 1085) (the step below) |
| 1-1 middle easy v11 | 215 s, lives 0, put-backs 0 | 208.1 s, lives 0, put-backs 0 | LEANED ON THE FAULT | t 87.5, x 16094: off #66's right end, 267.7 px/s away, thumb right, carry 0; base back on #66 (top 700); fix on #72 (top 755) (the step below) |
| 1-1 middle easy v21 | 194.3 s, lives 0, put-backs 0 | 194.7 s, lives 0, put-backs 0 | LEANED ON THE FAULT | t 149.633, x 26812: off #115's right end, 285 px/s away, thumb right, carry 0; base back on #115 (top 654); fix on #114 (top 706) (the step below) |
| 1-1 middle easy v27 | 194.8 s, lives 0, put-backs 0 | 194.6 s, lives 0, put-backs 0 | LEANED ON THE FAULT | t 170.767, x 30389: off #132's right end, 267.7 px/s away, thumb right, carry 0; base back on #132 (top 766); fix on #132 (top 766) (the same floor: the early stages' wider landing, assistNow, catches him; not the hoist) |
| 1-1 middle normal v3 | 206.4 s, lives 0, put-backs 1 | 213.5 s, lives 0, put-backs 2 | LEANED ON THE FAULT | t 36.1, x 5558: off #23's right end, 267.7 px/s away, thumb right, carry 0; base back on #23 (top 1336); fix on #23 (top 1336) (the same floor: the early stages' wider landing, assistNow, catches him; not the hoist) |
| 1-1 middle normal v8 | 199.2 s, lives 0, put-backs 0 | 197.5 s, lives 0, put-backs 1 | LEANED ON THE FAULT | t 23.867, x 3764: off #16's left end, 48.3 px/s away, thumb none, carry 0; base back on #16 (top 1425); fix on #20 (top 1493) (the step below) |
| 1-1 middle normal v16 | 214.4 s, lives 0, put-backs 0 | 220.9 s, lives 0, put-backs 0 | LEANED ON THE FAULT | t 135.567, x 21006: off #96's right end, 285 px/s away, thumb right, carry 0; base back on #96 (top 1166); fix on #96 (top 1166) (the same floor: the early stages' wider landing, assistNow, catches him; not the hoist) |
| 1-1 middle normal v17 | 198.1 s, lives 0, put-backs 1 | 194 s, lives 0, put-backs 0 | LEANED ON THE FAULT | t 94.4, x 15518: off #69's left end, 48.3 px/s away, thumb none, carry 0; base back on #69 (top 1001); fix on #76 (top 1069) (the step below) |
| 1-1 middle normal v24 | 200.8 s, lives 0, put-backs 0 | 197.7 s, lives 0, put-backs 1 | LEANED ON THE FAULT | t 26.2, x 5244: off #19's right end, 285 px/s away, thumb right, carry 0; base back on #19 (top 1334); fix on #23 (top 1402) (the step below) |
| 1-1 middle normal v33 | 214.8 s, lives 0, put-backs 1 | 202.1 s, lives 0, put-backs 1 | LEANED ON THE FAULT | t 46.6, x 7517: off #30's left end, 60 px/s away, thumb none, carry 0; base back on #30 (top 1112); fix on #34 (top 1180) (the step below) |
| 1-1 expert normal v3 | 176.1 s, lives 0, put-backs 1 | 169.3 s, lives 0, put-backs 1 | LEANED ON THE FAULT | t 55.667, x 10251: off #45's right end, 94.3 px/s away, thumb none, carry 0; base back on #45 (top 1039); fix on #46 (top 1064) (the step below) |
| 1-1 expert normal v6 | 163.8 s, lives 0, put-backs 1 | 169.1 s, lives 0, put-backs 2 | LEANED ON THE FAULT | t 88.5, x 16477: off #73's right end, 94.3 px/s away, thumb none, carry 0; base back on #73 (top 990); fix on #75 (top 1019) (the step below) |
| 1-1 expert normal v13 | 172.6 s, lives 0, put-backs 0 | 173.6 s, lives 0, put-backs 0 | LEANED ON THE FAULT | t 152.7, x 29501: off #132's right end, 94.3 px/s away, thumb none, carry 0; base back on #132 (top 757); fix on #133 (top 785) (the step below) |
| 1-1 expert normal v29 | 161.2 s, lives 0, put-backs 0 | 169.6 s, lives 0, put-backs 0 | LEANED ON THE FAULT | t 38.233, x 7261: off #27's right end, 285 px/s away, thumb right, carry 0; base back on #27 (top 1244); fix on #33 (top 1312) (the step below) |
| 1-1 expert normal v36 | 180.7 s, lives 0, put-backs 0 | 177.7 s, lives 0, put-backs 2 | LEANED ON THE FAULT | t 14.367, x 2573: off #5's right end, 267.7 px/s away, thumb right, carry 0; base back on #5 (top 1557); fix on #3 (top 1557) (the step below) |


### castBots, all ten worlds (the lock's 102 stages), seeds 1-8, both settings, base e04569e28 vs head fee74e33e (CHECKED)
Logs: logs/castBots-base-p1..p5.txt, castBots-head-p1..p5.txt (p4 was stopped at its chain's 2 h limit during 8-9; 8-9 and 8-10 re-ran in
p4b), the per-run rows compared by tools/castCmp.py: logs/castBots-base-vs-head-all.txt. Every moved run is traced, 1,320 of 1,320
(logs/trace-cast-batch1..6.txt, one row a run in logs/castBots-moved-runs-traced.md):
each parts at a refused walk-off hoist (the floor he stood on, going away, thumb not back); none never parts, none parts at anything else.
Every run that flipped pass is in logs/castBots-flips-all.md, with where it parts, why it passes or fails now, and every refused hoist in
its fix run. 34 runs now fail: in the 23 that name a stuck place, the nearest refused hoist is 613 px or more from it, and in each it is a
walk-off long before (7-7 child N 7's, 613 px, is one walk-off of the loop below); the other 11 end one to four short of an arena's goal (8)
or are rescued with no place named (3: 6-3 adult N 8, 6-7 adult N 4, 8-5 child N 5). The failures are bot weaknesses on the new timing: a stand at a step (5-7's 56/57 px steps, as ENG-39B
saw), set-down and fall-back loops (ENG-BAT's job 5 has 4-2, 4-5, 6-3, 6-7), arena goal counts on 5-9, 6-9, 7-3, 7-5, 7-9 (the door stays
sealed one to four short, and the same flips the other way on others), and 7-7 child N 7's walk-off loop at block 105's right lip (the
lead's Next list). Pictures: one place a stage for the runs that now fail, and the World 1-2 places whose lives moved by 2+ or hits by 3+
(at most 2 a stage); three places each set did not reproduce the base's catch on the page (moving hazards differ between tries), named in
logs/shots-cast-*-base.txt (putBack false).

Totals: 918 lines (stage x bot x setting), 500 unchanged, 418 moved: 23 with fewer passes, 29 with more; 1320 runs moved.

| world | lines moved | fewer passes | more passes |
|---|---|---|---|
| 1 | 46 | 0 | 0 |
| 2 | 45 | 0 | 0 |
| 3 | 23 | 0 | 0 |
| 4 | 43 | 2 | 2 |
| 5 | 44 | 7 | 2 |
| 6 | 67 | 5 | 12 |
| 7 | 38 | 5 | 3 |
| 8 | 47 | 2 | 3 |
| 9 | 36 | 1 | 6 |
| 10 | 29 | 1 | 1 |

**Lines with fewer passes (each flipped run: why it fails now, where it parts, the nearest refused hoist to its trouble):**

| line | pass | flipped run: base -> head | parts at | nearest refusal to the trouble |
|---|---|---|---|---|
| 4-2 middle normal | 7/8 -> 6/8 | seed 4: shrine, goal 1/1, rescues 1, lives 17, hits 0, stuck: x 25921 set down here 8 times | t 123.7, x 17379, off #101's right end, 56.7 px/s away, thumb right | 8542 px (refusal x 17379, trouble x 25921) |
| 4-5 kid normal | 8/8 -> 7/8 | seed 2: shrine, goal 1/1, rescues 1, lives 14, hits 1, stuck: x 24241 set down here 3 times | t 35.167, x 5923, off #27's right end, 41 px/s away, thumb none | 7507 px (refusal x 31748, trouble x 24241) |
| 5-1 child normal | 8/8 -> 7/8 | seed 5: shrine, goal 1/1, rescues 1, lives 2, hits 10, stuck: x 17988 nothing in the way the bot can see; x 34901 nothing in the way the bot can see | t 14.2, x 1481, off #2's right end, 115 px/s away, thumb right | 16507 px (refusal x 1481, trouble x 17988) |
| 5-4 middle normal | 7/8 -> 6/8 | seed 6: shrine, goal 1/1, rescues 1, lives 0, hits 0, stuck: x 22090 on a vine at 22090,252 with no way on; x 24284 on a vine at 24284,315 with no way on; x 28456 on a vine at 28456,238 with no way on; x 35478 on a vine at 35478,313 with no way on | t 25.633, x 4338, off #14's right end, 285 px/s away, thumb none | 17752 px (refusal x 4338, trouble x 22090) |
| 5-7 child normal | 5/8 -> 3/8 | seed 3: shrine, goal 1/1, rescues 1, lives 0, hits 0, stuck: x 17760 a 56 px waist-high step ahead | t 225.567, x 15507, off #36's right end, 125.2 px/s away, thumb right | 2253 px (refusal x 15507, trouble x 17760) |
| 5-7 child normal | 5/8 -> 3/8 | seed 7: shrine, goal 1/1, rescues 1, lives 1, hits 9, stuck: x 19007 a 57 px waist-high step ahead | t 213.267, x 16665, off #38's right end, 115 px/s away, thumb right | 2342 px (refusal x 16665, trouble x 19007) |
| 5-9 kid normal | 6/8 -> 4/8 | seed 1: sealed door, goal 18/21, rescues 0, lives 0, hits 4 | t 24.1, x 5246, off #17's right end, 125.2 px/s away, thumb right | - |
| 5-9 kid normal | 6/8 -> 4/8 | seed 5: sealed door, goal 20/21, rescues 0, lives 0, hits 5 | t 25.367, x 4626, off #17's right end, 41 px/s away, thumb none | - |
| 5-9 adult normal | 6/8 -> 5/8 | seed 7: sealed door, goal 20/21, rescues 0, lives 0, hits 2 | t 18, x 4043, off #14's right end, 125.2 px/s away, thumb right | - |
| 5-9 child normal | 5/8 -> 4/8 | seed 4: shrine, goal 25/21, rescues 1, lives 0, hits 5, stuck: x 12918 a spider near; x 25796 nothing in the way the bot can see | t 80.967, x 6052, off #16's left end, 191.7 px/s away, thumb left | 6865 px (refusal x 6053, trouble x 12918) |
| 5-9 child normal | 5/8 -> 4/8 | seed 1: sealed door, goal 20/21, rescues 1, lives 1, hits 10, stuck: x 6161 nothing in the way the bot can see; x 18542 a spider near, the way on is 64 px down | t 16.733, x 1688, off #8's left end, 121.7 px/s away, thumb none | 915 px (refusal x 5246, trouble x 6161) |
| 5-9 middle normal | 7/8 -> 6/8 | seed 1: sealed door, goal 20/21, rescues 0, lives 0, hits 2 | t 29.6, x 5245, off #17's right end, 142.5 px/s away, thumb right | - |
| 6-3 adult normal | 3/8 -> 1/8 | seed 2: shrine, goal 1/1, rescues 3, lives 12, hits 0, stuck: x 9065 set down here 3 times; x 25632 set down here 3 times | t 5.2, x 1415, off #5's right end, 143.3 px/s away, thumb right | 7650 px (refusal x 1415, trouble x 9065) |
| 6-3 adult normal | 3/8 -> 1/8 | seed 8: shrine, goal 1/1, rescues 1, lives 7, hits 2 | t 11.867, x 2726, off #10's right end, 41 px/s away, thumb none | - |
| 6-3 expert normal | 6/8 -> 5/8 | seed 1: shrine, goal 1/1, rescues 1, lives 0, hits 1, stuck: x 7452 the way on is 228 px down | t 19.533, x 3238, off #13's left end, 39 px/s away, thumb none | 4214 px (refusal x 3238, trouble x 7452) |
| 6-7 adult normal | 3/8 -> 2/8 | seed 3: shrine, goal 1/1, rescues 1, lives 7, hits 2, stuck: x 14688 set down here 3 times | t 26.267, x 2776, off #10's right end, 41 px/s away, thumb none | 11911 px (refusal x 2777, trouble x 14688) |
| 6-7 adult normal | 3/8 -> 2/8 | seed 4: shrine, goal 1/1, rescues 1, lives 9, hits 1 | t 12.267, x 958, off #5's right end, 171.7 px/s away, thumb none | - |
| 6-7 child normal | 6/8 -> 4/8 | seed 5: shrine, goal 1/1, rescues 1, lives 0, hits 1, stuck: x 19367 a 310 px wall ahead, an open drop ahead, the way on is 80 px up | t 153.567, x 17615, off #64's left end, 222.3 px/s away, thumb left | 1061 px (refusal x 20428, trouble x 19367) |
| 6-7 child normal | 6/8 -> 4/8 | seed 6: shrine, goal 1/1, rescues 1, lives 3, hits 3, stuck: x 29404 fell back down from here 8 times | t 125.767, x 15844, off #63's right end, 211 px/s away, thumb right | 2240 px (refusal x 31644, trouble x 29404) |
| 6-9 child normal | 1/8 -> 0/8 | seed 5: sealed door, goal 19/23, rescues 0, lives 4, hits 15 | t 16.9, x 2248, off #9's right end, 143.3 px/s away, thumb right | - |
| 7-1 child normal | 8/8 -> 7/8 | seed 1: shrine, goal 1/1, rescues 1, lives 15, hits 0, stuck: x 23185 set down here 8 times | t 11.7, x 1086, off #3's right end, 143.3 px/s away, thumb right | 1000 px (refusal x 22185, trouble x 23185) |
| 7-3 child normal | 6/8 -> 5/8 | seed 6: sealed door, goal 3/4, rescues 0, lives 4, hits 5 | t 48.167, x 4121, off #16's right end, 90 px/s away, thumb right | - |
| 7-3 child easy | 5/8 -> 4/8 | seed 8: sealed door, goal 3/4, rescues 0, lives 0, hits 0 | t 205.067, x 23380, off #118's left end, 52.3 px/s away, thumb none | - |
| 7-5 expert normal | 2/8 -> 1/8 | seed 8: sealed door, goal 14/17, rescues 0, lives 3, hits 4 | t 47.367, x 3761, off #14's right end, 143.3 px/s away, thumb right | - |
| 7-7 child normal | 8/8 -> 7/8 | seed 7: shrine, goal 4/4, rescues 1, lives 17, hits 4, stuck: x 26429 set down here 8 times | t 46.933, x 4459, off #16's right end, 285 px/s away, thumb right | 613 px (refusal x 25816, trouble x 26429) |
| 8-5 child normal | 3/8 -> 1/8 | seed 3: shrine, goal 1/1, rescues 1, lives 3, hits 0, stuck: x 9411 the way on is 266 px up; x 9554 fell back down from here 8 times | t 79.567, x 6246, off #24's right end, 143.3 px/s away, thumb right | 3165 px (refusal x 6246, trouble x 9411) |
| 8-5 child normal | 3/8 -> 1/8 | seed 5: shrine, goal 1/1, rescues 4, lives 22, hits 0 | t 38.833, x 3689, off #14's right end, 171.7 px/s away, thumb none | - |
| 8-5 expert normal | 6/8 -> 5/8 | seed 3: shrine, goal 1/1, rescues 1, lives 0, hits 0, stuck: x 28769 the way on is 233 px up | t 125.433, x 22712, off #87's right end, 143.3 px/s away, thumb right | 6057 px (refusal x 22712, trouble x 28769) |
| 9-5 child normal | 6/8 -> 5/8 | seed 2: shrine, goal 1/1, rescues 1, lives 12, hits 19, stuck: x 4187 set down here 8 times | t 57.8, x 3313, off #8's right end, 285 px/s away, thumb right | 874 px (refusal x 3313, trouble x 4187) |
| 9-5 child normal | 6/8 -> 5/8 | seed 8: shrine, goal 1/1, rescues 1, lives 20, hits 15, stuck: x 5892 fell back down from here 8 times | t 94.4, x 4905, off #15's right end, 115 px/s away, thumb right | 987 px (refusal x 4905, trouble x 5892) |
| 10-1 middle normal | 6/8 -> 5/8 | seed 7: shrine, goal 1/1, rescues 1, lives 18, hits 12, stuck: x 18085 set down here 8 times | t 110.533, x 12655, off #44's right end, 143.3 px/s away, thumb right | 5430 px (refusal x 12655, trouble x 18085) |

**Lines with more passes:** 4-2 child normal 6/8 -> 7/8; 4-4 child normal 1/8 -> 3/8; 5-4 child normal 6/8 -> 7/8; 5-9 expert normal 5/8 -> 6/8; 6-1 kid normal 2/8 -> 5/8; 6-1 middle normal 7/8 -> 8/8; 6-3 kid normal 1/8 -> 2/8; 6-3 child normal 5/8 -> 6/8; 6-3 middle normal 5/8 -> 6/8; 6-4 child normal 7/8 -> 8/8; 6-5 adult normal 0/8 -> 2/8; 6-6 kid normal 0/8 -> 2/8; 6-6 adult normal 0/8 -> 6/8; 6-6 middle normal 3/8 -> 4/8; 6-9 kid easy 0/8 -> 1/8; 6-9 middle normal 1/8 -> 2/8; 7-3 middle normal 3/8 -> 4/8; 7-5 child normal 2/8 -> 3/8; 7-9 middle normal 0/8 -> 1/8; 8-1 middle normal 5/8 -> 6/8; 8-5 middle easy 7/8 -> 8/8; 8-8 child normal 0/8 -> 1/8; 9-1 middle easy 6/8 -> 7/8; 9-1 expert normal 5/8 -> 6/8; 9-3 child normal 7/8 -> 8/8; 9-5 middle normal 6/8 -> 7/8; 9-5 expert normal 7/8 -> 8/8; 9-8 child normal 5/8 -> 6/8; 10-1 child normal 5/8 -> 6/8



## The lead's ruling at (b) (10:45 PM ET, on REPORT 901bf7c23)
The lead opened the base/fix pictures of 3-79 v1, 2-1 v16 upright and 1-1 v10, 2-2 v8 sideways before ruling.
- **A. The feel: ACCEPTED.** The 1-1 calibration recommitted (R-165.59/calibration-main.jsonl, BOTS.md's 12-12 line; run on fee74e33e,
  whose engine, bots and 1-1 the final head 15b77e5b4 carries unchanged). KID_RUNS_59 unchanged, nothing to re-record.
- **B. riverRide #49: ACCEPTED,** re-planted at the SAME bar because the engine moved it: UPSTREAM_CASES 16 -> 17 (riverRide.test.ts:221-227).
- **C. padRide #24: ACCEPTED,** the same: RISE_LIVES 7, 26 -> 15, 19 (padRide.test.ts:82-88).
- **D. riverRide #44 and #48 (2-1 child Normal 11): RED on t-eng-lip, by ruling.** A bot fault (firsttimer.ts, bankUp at 2-1's back river);
  not touched, skipped or re-pointed here. Base e04569e28: clean (shrine, 0 rescues, 1 life); head: rescued at x 19,465. ENG-BAT fixes it
  at the cause, its job 6, on this head; the release ships only when it is GREEN.
- **E.** Within 2 a line, the fix stands. The four set-down loops go to ENG-BAT's job 5 (it re-checks 4-2 middle N 4, 4-5 kid N 2, 6-3 adult
  N 2, 6-7 adult N 3); 7-7 child N 7's walk-off loop at block 105's right lip, a bot weakness, to the lead's Next list.

## My proposals at (b), as sent (kept for the record)
- **A. The feel** (above): accept. Then the 1-1 calibration is re-run and recommitted (tierBots.ts --calibrate, all tiers, both settings,
  variants 1-40): 34 of 200 runs move; every tier's verdict is unchanged (logs/calibration-head-scratch.jsonl). KID_RUNS_59 does not move.
- **B. riverRide #49, the upstream plant (riverRide.test.ts:221-224):** re-plant at the SAME bar, as ENG-PLANT and ENG-THUMB did when
  the engine moved it. Child N 16's 'rescued off' came only from the hoist holding him on bank 106; the head search (2-1 child N 1-40, skill
  on and off, logs/plant-upstream-head*.txt) has 8 live 'rescued off, clean on' cases (5, 7, 8, 17, 19, 24, 26, 35): UPSTREAM_CASES 16 ->
  17 (0 lives on, rescued off with 12). UPSTREAM_LIVES 15, 39, 6 stay (+11, +10, +12; bar 5).
- **C. padRide #24, the waitRise plant (padRide.test.ts:82):** the same: RISE_LIVES 7 and 26 (now the same run on and off) -> 15 (+4)
  and 19 (+2); 1, 4, 6, 20 and 39 stay (+3, +1, +5, +6, +3). Net over 2-2 child N 1-40: +14 lives without the skill (logs/plant-waitrise-head.txt).
- **D. riverRide #44 and #48, 2-1 child N 11:** a bot fault (firsttimer.ts, not mine). The only checks that read it are riverRide.test.ts:246
  and :282 (a CI rolled unit, tools/engine/rolled.units.json:12); seedlist --check, rollGuard, funcheck, the deploy suite and the lock do
  not run it. The lead rules its owner.
- **E. castBots lines with fewer passes:** each is down 1 or 2 (the lead's rule: within 2 the fix stands). Every flipped run is traced
  (below); the set-down loops (4-2 middle N 4, 4-5 kid N 2, 6-3 adult N 2, 6-7 adult N 3) are ENG-BAT's class (a put-back taken as a
  landing, the same jump again: logs/putbacks-setdown-loops-head.txt); 7-7 child N 7's loop is AT block 105's right lip (he walks off it
  without a jump, 6+ times; one of those walk-offs the base would have caught, t 360.2), named for the lead.

## Proof table (final code head 15b77e5b4 unless named; every count copied from its log)
| bar item | result | log |
|---|---|---|
| tsc | `EXIT 0` | logs/tsc-15b77e5b4.txt |
| generalitycheck | `generality check: 97 engine files (309 exempt under the engine folders), 26 literals, 26 known` `PASS` | logs/generality-15b77e5b4.txt |
| pupCarry.test all GREEN | base e04569e28: `# tests 3 # pass 2 # fail 1` (normal RED); head: 3/3 in the touched run | logs/base-pupCarry.txt, touched-15b77e5b4.txt |
| lipWalkOff RED on base, GREEN on head | base: `# tests 3 # pass 2 # fail 1` (normal: "he walked off down to the floor (at 2938, 523)"); head 3/3; with the thumb not read (scratch): `# fail 1` (the thumb-back case, "at 2931, 580") | logs/base-lipWalkOff.txt, touched-15b77e5b4.txt, nothumb-lipWalkOff.txt |
| riverRide, padRide | padRide all GREEN (#24 re-planted, ruling C); riverRide #49 GREEN (re-planted, ruling B); riverRide #44 and #48 RED by ruling D (2-1 child N 11; base: shrine, 0 rescues, 1 life) | touched-15b77e5b4.txt, head-rolled-units-*.txt |
| tierBots (the 1-1 calibration replay) | GREEN on the recommitted file: `ok 235 - the committed calibration runs, judged again, give the committed table`, `ok 238 - every committed run (all 200) replays exactly as committed` | logs/head-rolled-units-2.txt |
| castBots base vs head, no line worse unless ruled | 918 lines: 23 with fewer passes, each by 1 or 2; ruled E (within 2 the fix stands) | logs/castBots-base-vs-head-all.txt |
| touched run (accept.ts's list at b70dfd33d: 33 files, plus pupCarry) | `# touched 15b77e5b4... base e04569e28`, 34 files: `# tests 166 # pass 164 # fail 2` `EXIT 1`; the 2 are riverRide #44 and #48 (ruling D). validate.test and stumps.test (the inherited 5 + 1) are not on this list | logs/touched-15b77e5b4.txt |
| lock vs db2b3351a, --layouts 16 | `lock: 102/102 stages unchanged` `EXIT 0` | logs/lock-check-15b77e5b4.txt (base file: logs/lock-db2b3351a.json.gz) |
| the CI rolled units that can step the engine (61 of rolled.units.json's 63 test files; libstage and registrycheck build layouts only) | part 1 (31 files): `# tests 281 # pass 278 # fail 2 # todo 1` (the 2: riverRide #44/#48, ruling D; the todo: chaseBots.test.ts, on the base too); part 2 (30 files): `# tests 262 # pass 262 # fail 0` `EXIT 0` | logs/head-rolled-units-1.txt, -2.txt |
| helpBots 3-79 / 3-78 seeds 1-12 | every line 12/12, base and head (fee74e33e) | logs/helpBots-*.txt |
| KID_RUNS_59 | unchanged: the case GREEN on fee74e33e, `# tests 1 # pass 1` | logs/head-kidruns59.txt |
| text-readers (gates.md: any engine.ts edit) | 15 files `# tests 227 # pass 227 # fail 0` (fee74e33e; engine.ts unchanged since) | logs/head-textreaders.txt |
| accept.ts t-eng-lip 15b77e5b4 --kind engine (t-eng-accept b70dfd33d) | `accept: FAIL ENG-LIP engine head 15b77e5b4: RED touched logs/touched-15b77e5b4.txt does not end green: `# fail 2`; lock logs/lock-check-15b77e5b4.txt (lock: 102/102 stages unchanged)` `EXIT 1`: the one red is ruling D's two riverRide cases; the touched log covers its whole list | logs/accept-15b77e5b4.txt |

## Found, not mine
- **2-1's back river, the child bot (tools/inspect/firsttimer.ts SKILLS.upstream / bankUp; ENG-TOOLS' and ENG-39C's file).** On head, child
  N 11 boards the logs running back at him (x 19,437-19,977), comes within 116-170 px of the far bank five times, never takes the 28 px hop
  up (the gate refuses, tablePick finds none) and is carried back each time until rescued at t 252.5. The same class as ENG-PLANT-c's
  (riverRide #45). The base met that river at another log phase on this seed. 2-1 child Normal seeds 1-40: base 40/40 clean, head 39/40.
- **The dev page's 1-1 after another world's stage** builds its stand-in (seed 9652), not the listed seed for the layout asked: seen with
  `__play` on a development build (lipshoot.mjs works round it by playing World 1 first and reloading on a mismatch). Not checked on the
  release flow (world map -> 1-1 after a 2-x stage): if the same, a player gets 1-1's one stand-in layout there. For the lead's list.

## Learned
- A hoist (any catch) that asks 'which way is he going' must read his own speed against the floor he left, and his thumb: world p.vx
  carries a log's speed and a jump's kept carry, and a rule on it alone also refused fly-overs of ANOTHER block (every 2-1 run parted at
  x 3,386) and a slip with the thumb turned back.
- To trace what a physics fix moves, one instrumented copy of the fixed engine with a mode switch (old rule / new rule) runs the same run
  both ways in one process and prints the first frame they differ (tools/lipPart2.mts): the 34 calibration runs were traced in about 5 minutes.

## Hours and cost
Brief read 8:05 PM ET, checkpoint (a) 8:10, GO 8:11, (b) ruled 10:45, final code head 15b77e5b4 at 10:46, final runs done 11:03 PM ET:
about 2.9 h from GO (budget 3 h, hard stop 4 h). Cost from get_session: $45.03 at 10:54 PM ET (the final figure goes in the (c) message).
Where the hours went: traces and the design (0.3 h); castBots base and head on all ten worlds (about 2 h of machine time, shared); the
picture tool (lipshoot.mjs: the page's 1-1 built its stand-in until the seed list's wait was respected, then the camera's framing; 0.6 h);
tracing every moved run and flip (0.4 h); the rulings' changes and the final runs (0.3 h).
