# ENG-WIND: the level check reads a gust lane the way he crosses it

Engine line. Base 0597afad6f94d733f03b954278a4275145790a49, branch t-eng-wind. Code head: **854ce2464** (for `accept --kind engine --base 0597afad6`).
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
TODO

## Per lane: how the check reads it (the lead's condition)
TODO

## Found, not mine
- **4-2's door gaps are never seen by the gust rule.** The far side of each of 4-2's gust doors lies STEP (60) under the lane's floor, below the band's unchanged bottom (floor + 60). That door gap is judged by the graph's reach, not by the wind rule. Widening the band downward would change verdicts on other stages, so I left it.
- **My first two commits carry the wrong session link.** 1cc8ba370 and 3992b278c have the lead's session id in their `Claude-Session` line. Mine is session_01FhBbYMXgFEnRcJYs6Az8Xv. I did not rewrite them (no force-push); 854ce2464 and later carry the right one.

## Learned
- The walk in levelCheck is depth-first (`q.pop()`), so `seen` says nothing about order. Anything that needs "which side first" must run its own breadth-first pass over `adj` after the final walk.
- A background `cd X && git checkout … && nohup … &` puts the whole chain in the background. A second job started on the next line can read the old HEAD. Check out first, in the foreground.

## Hours and cost
TODO
