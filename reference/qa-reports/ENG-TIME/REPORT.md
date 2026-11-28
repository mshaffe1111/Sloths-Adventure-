# ENG-TIME (R-165.615): the time model counts the glow-dark stops. Stamped Sat 11/28 6:46 PM ET (`TZ=America/New_York date`)

## EXACT NEXT STEP (at the box line; branch t-eng-time at ac8bbefb0, ls-remote equal)
1. LOCK DONE (late, started inside the box at 6:46 PM ET, finished 6:54 PM ET; lock-check-ac8bbefb0.txt): `lockall --layouts 16
   --check` vs the base lock of 9c01b3cc (3264 builds of 102 stages): "lock: 102/102 stages unchanged", EXIT 0. Every World 1/2 stage is
   byte-identical, and so is every World 3 stage in the lock (3-1 is a draft, not in it). The "gained verdicts and drops (not hashed)" line
   is lockall.ts:29's information line (stages that carry those fields), not a move.
2. The D168 set vs 9c01b3cc: the 132 test files that import pipeline.ts (list: `grep -rlE "gen2/pipeline|\./pipeline" --include=*.test.ts
   src tools`) + src/game/gen2/glowStops.test.ts. UNRUN on ac8bbefb0 (a run on 4fa6ac735 was stopped because that commit over-counted).
3. The CI tool line (gates.md): UNRUN.
4. Rewrite reference/handoffs/engine-core.md §3 with the trap below (UNDONE).
5. The lead's call (see THE FINDING): the clock fix is real but does not by itself bring 3-1's signature to its share.

## After the line (6:55 PM ET): the lead's three messages, read late (MY MISS, D57)
I did not read my queue at each push: the lead's messages of 23:37Z (t-eng-w3 moved to 4c7712a9d, merge it by hash before freeze),
23:39Z (the method docs live on the lead's branch) and 23:48Z (RULING: ac8bbefb0 lands as is; a successor finishes) sat unread until
after my report. Nothing was built against them (I did not freeze). For the successor: `git merge-tree --write-tree 16fd0c2d8
4c7712a9d` is CLEAN (exit 0, tree 4dec02cc5); 4c7712a9d changes dark.ts by 14+/4- (R-165.601's darkRims), not the signatures of
darkRims or litAfter that glowStops reads. darkRims' rim set may differ, so re-run `probe/stops.mts` and `probe/probe.mts` on 3-1's
row merged with it, and re-run the lock on the merged head (the lock above is ac8bbefb0 on 9c01b3cc only).

## THE FINDING (read this first, lead)
The stops are real and now counted, but they are SMALLER than the design's guess, so 3-1 still grows, less than before:
- RED (t-kit-w3a 0288a6496 = ls-remote, 3-1 GEN2_DRAFT, `probe/probe.mts`, red-kit.txt): n13 (the signature) laid 9/7/8/8 Normal
  seeds 1-4 and 9/7/8/8 Easy; grew 8/6/7/7 and 8/6/7/7 times. fast 143.6/143.2/151.3/152.7 vs fastFloor 142.86 (the binding floor:
  QUICK 120/0.84); typical 169-205.
- GREEN (the fix on the same row, green-kit2.txt): n13 laid 7/5/5/5 Normal, 7/5/5/5 Easy; grew 6/4/4/4 both. Every other node laid 1.
  fast 149.3/149.0/144.8/147.6 Normal, 160.9/150.6/166.5/153.5 Easy; typical 172.0/171.5/166.8/170.9, 185.6/174.7/192.4/178.0.
- The stops (stops-kit2.txt): 15.7-20.4 s per roll (typical and fast within 0.4 s), from 14-17 drops in the dark on his route
  (route.mts). Per stop ~0.85-1.3 s: GLOW_STILL 0.7 s (zones.ts:110) + the wake's travel at GLOW_REACH.speed 900 px/s (zones.ts:116,
  dark.ts:501 litAfter; the engine's own wake, engine.ts:9238-9246) + braking/start 0.097 s (v/2·groundDec + v/2·groundAcc,
  physics.ts:14-15). 3-1.md:16's "~1.5 s x ~14 = ~20 s" was close in total; the derived per-stop wait is shorter.
- So, seed 1 Normal: 14 sections read 149.5 - 59.0 (the overcount's stops) = 90.5 s fast without stops, + 18.1 s honest stops = ~109 s
  (derived from two runs, not a third roll); the floor is 142.86 s. 3-1's own sections are short of the floor by
  ~4-6 sections' worth, and growPlan (R-165.616) still piles that on S. That is a design/length question (are 3-1's sections shorter than
  3-1.md's ~150 s designed?) or R-165.616's spread, not this clock.
- MY OWN MISS, caught before freeze: the first commit (4fa6ac735) counted every sleeping-light rim on the stage (67-88 stops, 56-76 s;
  overcount-*.txt) and made n13 lay 1: a green that was the model over-reading 3x. ac8bbefb0 counts one stop per drop on the tower's
  route (the first rim each drop meets). Lesson: a fix that turns a red green in one step gets its added seconds printed against the
  design's number before it is believed.
- vs castBots (the lead's numbers, child/middle 132-188 s on box 6's head; not re-run here): the model's typical now reads 167-192 s on
  a stage that still grows; the gap can't be named honestly until castBots runs on the grown-less stage.

## The drop model (checked, not changed)
drops-kit.txt (`probe/drops.mts`, a fall of each route drop's height at SIM_DTS 1/30 and 1/60, gravDown 2500, maxFall 950,
physics.ts:25-27): 20-22 drops per roll, tallest 470-548 px, 10.1-11.4 s of fall in all, but the model counts a tower route's walk by
x only (tower.ts:170), and a fall overlaps the walk of its own dx: what is NOT counted is 1.7-3.3 s per roll (30 and 60 fps within
0.1 s). Not fixed: it is ~2% and it is every tower's (World 1's up towers move too), so it needs its own lock + castBots (D170). Proposed:
R-165.615b, count max(0, fall(dy) - |dx|/v) per route step in modelStage's tower branch.

## What changed (src only)
- src/game/gen2/pipeline.ts: gen2Model returns `t + glowStops(st, P)`; new exported glowStops (typical, fast and Easy fast alike: the
  same function on the same three calls at pipeline.ts:5223-5225; glowStops at :417, the add at :404). 0 when no zone has a sleeping unclocked light (World 1/2, the
  fireflies' dark) or no tower route (a glow-dark run: named next, not counted yet).
- src/game/gen2/glowStops.test.ts (new): 3 tests, `# pass 3 # fail 0`; the plant (gen2Model without `+ glowStops`) `# pass 2 # fail 1`.
- tsc 0; generalitycheck PASS (68 files, 26 literals, 26 known). No STOPGAP, no stage id/seed/x in the engine.

## Learned
- KIT-W3a-t's find holds: the clock under-counts the dark (by ~16-20 s on 3-1), but the dark was not the whole of 3-1's short.
- Print a fix's added seconds against the design's estimate before trusting a red→green: my first count over-read 3x and looked perfect.
- darkRims lists every rim of every piece in the dark (106-121 with a light on 3-1); only the route's drops are his way.

## Lessons applied
D15/D19 (every count with its line and file), D59 (gates named UNRUN, not "will finish"), D168 (named, UNRUN), D170 (the drop fix
held back: it moves shipped towers), rule 22 (general: any glow-dark tower, no stage id), law 22 (no test or rule changed).
