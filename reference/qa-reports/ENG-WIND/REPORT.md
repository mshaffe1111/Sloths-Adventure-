# ENG-WIND: the level check reads a gust lane the way he crosses it

Engine line. Base 0597afad6f94d733f03b954278a4275145790a49, branch t-eng-wind. Code head: **854ce2464** (the firsttimer guard rides on top: 964987e89) (for `accept --kind engine --base 0597afad6`).
Brief: reference/handoffs/briefs-1214/eng-wind.txt (d72c88424, with the 10:45 PM ADDED item). Plan v1 and v2 went to the lead before any code. The lead said GO at 10:43 PM.

## What changed
- `src/game/levelCheck.ts`, the zones' wind block (~:1322-1361):
  - **Footing band.** A wind lane's "under" now keeps only solid pieces with `p.y >= z.baseY - SAFE.rise2`, i.e. no more than 151 px (a double jump's rise) over the lane's floor. The bottom edge is unchanged (`p.y < z.bottom + 20`). Other zone kinds are untouched.
  - **Direction.** For each gap in the footing, the check reads which way he crosses it. It takes the hop counts from the spawn on the check's own graph `adj`: a breadth-first pass, memoised in `hops()` (~:1246), starting from `startKey`, which `walk()` now records. If the east lip has fewer hops, he crosses WEST. A tie or an unreached lip reads EAST (today's reading).
  - Head- and tailwind follow from that travel direction: the glide pass needs `z.dir === travel`, with the lips in his travel order, and the headwind rule needs `z.dir === -travel`. For an eastward crossing both are exactly the old rule.
  - **The box holds the flight.** From each gap's takeoff lip (or the lane's `baseY` when the footing has no gap), the box must hold his body point (`ZONE_BODY_UP`, 30 px over his feet) from takeoff to the peak of a plain jump (`JUMP_RISE`, 108). So `top <= lip - 138` and `bottom >= lip - 30`. The new errors read "its box stops N px under the top of his jump … lets go of him mid-jump" and "its box ends over his body …".
  - `CheckOptions.windLanes` (new, optional) hands over each lane's read (`WindLaneRead`: footing ids, and per gap the hops, travel, tie and lip). It is for tests and reports.
- `src/game/direct/lay.ts:464` (and the row type at :269): a gust row takes its own `up`, so `top = floor - (up ?? GUST.up)`. A row without `up` lays exactly as before.
- `src/game/zones.ts:213`: `ZONE_BODY_UP = 30` is now a named constant. `src/game/engine.ts:2336` reads it (same value, no behaviour change).
- `src/game/windLane.test.ts` (new, 6 tests): a toy loop row on lay.ts pieces (4-2's config), the `up` row, and 4-4's own headwind.
- `tools/engine/verdictdump.ts` (new): every stage's levelCheck verdict, built the way lockall.ts builds it, for the before/after diff.

## Proof table
| Bar item | Counts line (copied) | Log |
|---|---|---|
| RED on base, toy loop (windLane.test.ts on 0597afad6) | `# pass 1` `# fail 4`; base errors: "x=2060: a headwind of 120 makes the 140px gap too far…", "x=600: a 250px gap is wider than a plain jump", and its headwind line | logs/windLane-base.txt |
| GREEN after (head) | `# pass 6` `# fail 0`; the toy passes the whole levelCheck | logs/plants.txt (last lines) |
| 4-2 at t-direct-42 f23cbe18f with my head merged | `4-2 normal: errors []`, `4-2 easy: errors []` (before: the two gust-door errors on Normal, one on Easy) | logs/lanes-42-44-after.txt |
| Plant (a): headwind rule off (4-4's kind) | `not ok 3` (toy eastward headwind), `not ok 6` (4-4's own lane, seeds 1/38/75); `# fail 2` | logs/plants.txt |
| Plant (b): the high catch counted again (band off) | `not ok 1`, `not ok 2`, `not ok 5`; `# fail 3` | logs/plants.txt |
| Plant (c): direction forced east | `not ok 1`, `not ok 2`, `not ok 5`; `# fail 3` | logs/plants.txt |
| Plant (d): the box-holds-the-jump test off | `not ok 5`; `# fail 1` | logs/plants.txt |
| Reverted | `0 lines of diff in levelCheck.ts`, `# pass 6 # fail 0` | logs/plants.txt |
| Every stage's verdict, before vs after (all worlds, 16 layouts x both settings) | `TOTAL builds=3264 differingLines=0 throws=0` (W4: 1922 wind lanes; W8: 432) | logs/verdict-diff.txt, verdicts-{base,after}-wN.txt |
| Lock vs 0597afad6's record | `lock: 102/102 stages unchanged` (head 854ce2464 vs the base record written on 0597afad6, both `--layouts 16`) | logs/lock-base-0597afad6.txt, logs/lock-head.txt |
| tsc / generality | `TSC 0`; `generality check: … 26 literals, 26 known` `PASS` | (run inline) |
| Touched set (every test file importing levelCheck, zones, engine or direct/lay: 179 files in 12 chunks, + validate/world1 as chunk 12) | All at head 854ce2464. Chunks 00-11: 67+131+105+134+222+115+138+92+112+125+149+178 = **1568 pass, 0 fail** (chunk 10 also has 2 `# todo` that were already there: the boulder wall check). Chunk 12 (validate/world1): `# tests 50 # pass 41 # fail 9`, exactly validate 40-43 and world1 45-49. The **same 9 on base 0597afad6** (`touched-base-12.txt`: `# fail 9`; the `not ok` lines diff empty). Chunk 00's first run started mid-checkout and is kept as touched-RACED-checkout-00.txt, not counted | logs/touched-head-00..12.txt, touched-base-12.txt |
| firsttimer guard (own commit 964987e89) | `# tests 18` `# pass 18` `# fail 0` | logs/firsttimer-test.txt |
| 4-2 `up` range for a low lane under the high path (lead's ask), at t-direct-42 f501d8fe9 | Normal and Easy: lane 5990-7280 Δ 840, clean up range [138, 840]; lane 8990-10270 Δ 800, range [138, 800]; lane 12090-13380 Δ 1040, range [138, 1040]. Rule: up >= 138 (the check: body point 30 + jump peak 108), up <= Δ keeps the shelf out of the box, Δ + 29 is the edge where the box reaches his body standing on the shelf | logs/up-range-42.txt |

## Per lane: how the check reads it (the lead's condition)
Hops = how many links from the spawn's platform on the check's own graph. A tie or an unreached lip reads east.

| Stage | Lanes | What the check reads | Log |
|---|---|---|---|
| 4-2 Normal and Easy (f23cbe18f + head) | 8 (3 low, east, dir 1; 2 way-back, dir -1; 3 top, dir 1) | **No lane has a gap in its footing after the band, so no direction is read on 4-2 at all.** Way-back lanes: footing [15] and [19], the near shelf alone. The top's catches (39@700, 40@760, 35@870) left the band, and each door's far side lies 60 under the floor, below the band. 4-2 is fixed by the band, not by the direction rule. | logs/lanes-42-44-after.txt |
| 4-4, its 16 test seeds (buildProtoStage) | `COUNTS seeds=16 lanes=175 gapsInFooting=0` | No lane has a gap in its footing: the swing lanes have none, and the taught headwind is one 70px stone at its floor. So no direction is read. | logs/lanes-44-seeds.txt |
| 4-4 plant (a): two stones a plain jump apart in its taught headwind lane, seeds 1/38/75 | 1 each | hops W 9, E 10 -> **EAST**, no tie, on all three; "headwind of 140 makes the 140px gap too far" | logs/lanes-44-plant.txt |
| Toy loop (head) | low lane 1200-2200 d1; lane A 2060-2700 d-1; lane B 600-1100 d-1 | Lane A: gap 140, hops W 3, E 2 -> **WEST**, no tie (a tailwind for him, no fault). Lane B: footing [3] alone (the catch at 290 is out of the band). Low lane: no gap. | logs/lanes-toy.txt |
| Toy, low road cut and dir -1 (headwind variant) | same | Low lane: gap 140, W 0, E unreached -> **EAST by the unreached rule, not by hops**. Lane A then reads east because its whole high path is unreached. The fault stands either way; the hop-proven east read is 4-4's. | logs/lanes-toy.txt |

## Found, not mine
- **4-2's door gaps are never seen by the gust rule.** The far side of each of 4-2's gust doors lies STEP (60) under the lane's floor, below the band's unchanged bottom (floor + 60). That door gap is judged by the graph's reach, not by the wind rule. Widening the band downward would change verdicts on other stages, so I left it.
- **My first two commits carry the wrong session link.** 1cc8ba370 and 3992b278c have the lead's session id in their `Claude-Session` line. Mine is session_01FhBbYMXgFEnRcJYs6Az8Xv. I did not rewrite them (no force-push); 854ce2464 and later carry the right one.

## Learned
- The walk in levelCheck is depth-first (`q.pop()`), so `seen` says nothing about order. Anything that needs "which side first" must run its own breadth-first pass over `adj` after the final walk.
- A background `cd X && git checkout … && nohup … &` puts the whole chain in the background. A second job started on the next line can read the old HEAD. Check out first, in the foreground.

## Hours and cost
10:37 PM to 11:50 PM ET: **1 h 13** of the 2 h budget. Session cost **$12.51** (get_session `cost_usd`, at 11:48 PM).
Most of the time went to the long runs: the verdict dumps, the lock and 13 test chunks of about 13 min each, with chunks 07-12 split over both worktrees once they ran slow.

## Commits
- Wind work: 1cc8ba370 (the code), 3992b278c (the 4-4 plant, plants log), **854ce2464 (the code head: the lip's height read from the gap's own record)**; the later commits are logs and this report only ([skip ci]).
- firsttimer guard, separate (the lead's ask): **964987e89**, `tools/inspect/firsttimer.ts:8444` `${typeof process !== 'undefined' && process.env.FT_BROKEN ? …`; firsttimer.test.ts 18/18.
