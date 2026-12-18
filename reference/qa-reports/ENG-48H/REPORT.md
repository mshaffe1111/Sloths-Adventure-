# ENG-48H: RealReach works 4-8's keepers (report)

Engine builder, Opus 5.5 high. Start 7:46 PM ET 12-17, report 8:21 PM (times from `date`). Base 8ac91bc22 (origin/t-eng-48f's code
head). Branch t-eng-48h, change commit 3ee31a583 (this report on top). All CHECKED by me unless marked REPORTED.

## The fault (confirmed in the code first)
`src/game/realReach.ts` stretchAt (base lines 224-264): a walk that stops waits once (300 frames) and ends. A collared gatekeeper
(`capuchin.ts` capBlocks: a lookout with a `stair` blocks unless it is eating) never moves, so on 4-8 the walk of floor I ended at the
first lookout (stranded p1.0 x 20..3233). Nothing in RealReach punched fruit, and nothing waited in cover on a horn floor.

## What changed (file:line, 3ee31a583)
- `src/game/realReach.ts:147` `REACH_KEEP = { fruit, hide }` (the plant switches); `:155` `KEEP_REACH` numbers.
- `:261, :279` stretchAt: each frame on a horn floor `hornHold` may hold him still; a walk stopped by a gatekeeper calls `freeKeeper`
  before the old one-time wait (that wait is unchanged: it is still how a guard is passed, pushing on into it until a gust knocks it).
- `:323` freeKeeper: the gatekeeper in his way on his floor (by its row: `job` lookout + `stair`, its own `x0..x1` watch), its tree
  (on its floor, within `CAP.lure`), a stand `side` px beside the fruit, OUTSIDE its watch and on ground this walk covered; waits for an
  eaten fruit to grow back, turns to it, punches until it falls, stands still until the lookout's mode is `eat`; then the walk goes on.
- `:370` hornHold: a horn lookout (not fumbled) on his floor: in cover (the engine's `behindFall`, or outside its stretch) he waits
  until `awayLeft` (capuchin.ts) covers the run to the next cover at `PHYS.maxRun` + `spare`; out in the open he keeps going. Its
  bristle and ENG-48F's grace are left to the engine.
- `:306, :313` caps / hornVeils: the engine's own rows and states (w4Play.ts's filter for a horn's veils).
- New `src/game/w4KeepReach.test.ts`: RealReach on the toys (tools/inspect/toys48.ts: lookout, horn lookout, guard both winds,
  two on one ledge), Normal and Easy; plants fruit OFF and hide OFF.
- No stage id, world, seed or x in engine code (generality PASS).

**Reused from castBots** (tools/inspect/firsttimer.ts KEEP_BOT, keeperPlan, hidePlan): the stand 45 px beside the fruit outside the
watch, the tree pick (same floor, within CAP.lure), 4 blows then still till it eats, `before` 160, `spare` 0.4, next cover = the next
veil's near edge + 12 or 20 past the stretch, "set off: keep going". **Could not reuse**: the code itself (a tool; the engine does
not import tools/), its walk speed 170 (a thumb's stop-start; RealReach holds the run, so `PHYS.maxRun`), its hesitation and swap
gaps (person traits), its Dot-said gate (`learned`): RealReach has no Dot.

## Proof table
| Bar item | Counts line | Log (reference/qa-reports/ENG-48H/logs/) |
|---|---|---|
| w4RealReach 4-8, scratch merge WITHOUT the change: df2975714 = 8ac91bc22 + origin/t-direct-48 f19609dd2 | `# pass 0 # fail 1` (shrine never reached, 23 missed, stranded p1.0 x 20..3233) | w4RR-48-merge-base-df2975714.txt |
| w4RealReach 4-8, scratch merge WITH it: c8473c3ca = 3ee31a583 + f19609dd2 | `# pass 1 # fail 0` | w4RR-48-merge-head-c8473c3ca.txt |
| 4-8 probe, Normal / Easy | `exitReached true missed 0 traps 0 ... hornBlows 0 sendBacks 0` both; 4 keepers freed (x 3095, 4125, 12925, 14255) | probe-48-plants-c8473c3ca.txt (script rr48probe.ts.txt) |
| plant fruit OFF on 4-8 | Normal `exitReached false missed 23 traps 1`; Easy `exitReached false missed 31 traps 1` RED | same |
| plant hide OFF on 4-8 | Normal `exitReached false traps 30 hornBlows 98` RED; Easy `hornBlows 23` RED by the blow, BUT `exitReached true` (see below) | same |
| toys + plants in code | `# tests 12 # pass 12 # fail 0` (10 toy rows, both plants RED as asserted) | touched-3ee31a583.txt |
| other stages unchanged: w4RealReach (4-1..4-7), w5RealReach, stage11, edgeFooting whole | base 8ac91bc22 `# tests 22 # pass 22 # fail 0`; head 3ee31a583 `# tests 22 # pass 22 # fail 0`; every subtest line the same. No count moved | rr-others-8ac91bc22.txt, rr-others-3ee31a583.txt |
| tsc | EXIT 0 | tsc.txt |
| generality | `103 engine files ... 26 literals, 26 known PASS` | generality.txt |
| touched.ts 8ac91bc22 (whole output) | 4 test files; `# tests 29 # pass 29 # fail 0` | touched-3ee31a583.txt |
| lockall --layouts 16, record on base, check on head | `lock: wrote 3264 builds of 102 stages`; `lock: 102/102 stages unchanged` EXIT 0 | lockall-record-8ac91bc22.txt, lockall-check-3ee31a583.txt |

Scratch merges were never pushed. Conflicts were tests only: w4Runtime.test.ts and w4Stage48.test.ts took the base's side (ENG-48E
retired the nests and the old 4-8 tests); w4Puzzles.test.ts took t-direct-48's retirement comment.

## Found, not mine
1. **The merge drops 4-8 from w4RealReach's default list.** ENG-48E (5ac38d053) removed '4-8' from `STAGES`; t-direct-48 never touched
   that line, so the merged file runs 4-1..4-7 only and the whole suite would not run 4-8. Whoever merges 4-8 must put '4-8' back (on
   8ac91bc22 alone 4-8 is not the direct level, so it cannot be added on this branch). The runs above used `REAL_REACH_STAGES=4-8`.
2. **Easy's horn stretch can be walked through.** With hide OFF on Easy, RealReach is seen and sent back 23 times and still reaches the
   shrine (Normal: never). ENG-48F's aim was "a wall nobody walks through". Sent to the lead 8:10 PM. The lead's ruling (8:10 PM,
   from ENG-48F's 7:07 PM): Easy's mercy is allowed; the wall's job is that hiding always pays (23 send-backs is far slower). No change;
   the Easy hide-OFF plant stands as red by its blow count.

## Learned
- A RealReach skill belongs in the stretch walk: the walk is where a piece that stands in the way is met, and a stretch it opens is then
  legitimately somewhere to move from (the engine let him there).
- The toys (TOYS_48 + DIRECT_LEVELS + withFixtureConfig) run RealReach on a base without the level, so the plants live in code.

## Hours and cost
About 0.6 h (7:46 to 8:21 PM ET) against a 1 h 15 budget. Cost: get_session gives no cost figure (model claude-opus-5-5, effort high).
