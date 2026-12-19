# ENG-44D: two tool faults 4-4 meets (realReach's deck-to-line catch; stageQuality's flower-row sample)

Branch t-eng-44d, base e6741fafb. **Code head c77e1fa4c** (two commits: 2be4a44b6 the fixes, c77e1fa4c the sample comment). Scratch merge
with t-direct-44 480ce061e: c8175569c. Only `src/game/realReach.ts` and `src/game/stageQuality.test.ts` changed. 4-4's data untouched.

## What changed
**(B) realReach.ts:305 `placeAt`: every move starts before the shrine.** The cause was not the move list. Once any move reached the
shrine, the engine latched `exitTotemReached` (engine.ts:4030). RealPlay's `settle()` (realPlay.ts:252) clears `isGameOver` but not that
latch, so one frame after every placement `isWin` fired again (engine.ts:4067) and set `isGameOver`. `updateRope` refuses every grab while
`isGameOver` is set (engine.ts:6244). The trap search runs after the shrine is reached, so the straight-up jump from a hung deck to its line
was tried 98 ways and never caught. Traced: in a fresh sim the jump catches line 4 at frame 4 from every deck x (3100..3327); after
`search()` the same jump never catches (`isGameOver` true, lives 3). The fix clears the latch before each placement: the move list,
bounds and reach are untouched. It is exactly as wide as the latch. The latch also switched off (after the shrine) the air jump
(engine.ts:2174), water and pit deaths (3344-3398) and World 4's kit stepping (9568, 9630). So I ran every realReach user on both trees
(below): only 4-4 changed.
**(D) stageQuality.test.ts "a row or an arc of flowers is one species": the sample is each world's first four GENERATED stages.** The
guard (`pairs > 150`) and the share check (< 3%) are unchanged. There are two joins, measured on the scratch (logs/sample-parts.txt):
- the old `miniIndex <= 4` took fewer than four stages where a world's first slots are ascents or boss rooms (Worlds 1 and 9 one short;
  4, 7 and 10 two short). Taking four horizontal stages per world gives 180 pairs.
- a direct level (direct/registry.ts) lays its petals one by one, 150+ px apart, never in rows. It has no row to judge, so its place goes
  to the world's next generated stage. That gives **187 pairs, 1 mixed (0.5%)** over 37 stages.

The sample stays true: every stage added is a real stage on its designed layout, laid by the generator that lays rows, and judged by the
same question. The guard was not lowered (INT-11's precedent).

## The proof (counts lines copied from the logs, logs under logs/)
| bar item | head | counts line | log |
|---|---|---|---|
| (B) RED on t-direct-44 | 480ce061e | `not ok 50 - 4-4 in the real engine...`; `# tests 59 # pass 58 # fail 1` (9 decks stranded, p2.1..p11.10 y 720) | users-red.txt |
| (B) GREEN on the scratch merge | c8175569c | `ok 50 - 4-4 in the real engine...`; `# tests 59 # pass 59 # fail 0` | users-scratch.txt |
| (B) plant: the reset line commented out | c8175569c + plant | `not ok 1 - 4-4 ...`, the same 9 decks stranded; restored | plant-B.txt |
| (B) nothing else moved: every realReach user (w4RealReach 4-1..4-8, w5RealReach, rollGuard, stage11, edgeFooting) | 480ce061e / c8175569c | 58 pass 1 fail (4-4 only) / 59 pass 0 fail | users-red.txt, users-scratch.txt |
| (D) RED on t-direct-44 | 480ce061e | `not ok 1 - a row or an arc of flowers is one species`, `error: '142 neighbouring flowers in rows'` | stageQuality-red.txt |
| (D) GREEN on the scratch merge | c8175569c | `ok 1 - a row or an arc of flowers is one species`, `# pass 1 # fail 0` | flower-scratch-green.txt |
| (D) the whole stageQuality file on the scratch | e61d9eb09 (the first scratch merge; c77e1fa4c changed only a comment since) | `# tests 26 # pass 25 # fail 1`: the one red is `the lane check catches a lane that cannot be crossed`, INHERITED (below) | stageQuality-scratch.txt |
| (D) plant: the old sample (`miniIndex <= 4`) back | c8175569c + plant | `not ok 1`, `error: '142 neighbouring flowers in rows'`; restored | plant-D.txt |
| tsc | c77e1fa4c | `EXIT 0` | tsc-final.txt |
| generality (no stage id, world or seed in engine code) | c77e1fa4c | `generality check: 103 engine files ..., 26 literals, 26 known` `PASS` | generality-final.txt |
| touched, accept form (touched.ts e6741fafb, its list then the run, whole output) | c77e1fa4c | `# 4 test files`; `# tests 44 # pass 44 # fail 0 # todo 0`, EXIT 0 | touched-final.txt |
| the lock, base e6741fafb recorded, head checked | e6741fafb / c77e1fa4c | `lock: wrote 3264 builds of 102 stages` / `lock: 102/102 stages unchanged`, EXIT 0 | lock-record-base.txt, lock-check-head.txt |

## Found, not mine
- **INHERITED:** stageQuality `the lane check catches a lane that cannot be crossed` is red on 480ce061e on its own
  (logs/inherited-lane-red.txt: `# pass 0 # fail 1`). It is DIRECT-44's item A (the glide line's pins), not touched here.
- RealPlay.settle (realPlay.ts:252) still leaves `exitTotemReached` latched for every other RealPlay user that places him after a win.
  realPlay.ts was outside my brief, so the fix lives in realReach. If the lead wants it at the root, it is a one-line move into `settle()`,
  and it needs every RealPlay user re-run (castBots, the trace plays).

## Learned
- When the real engine allows a move and a realReach search does not find it, first check the sim's latched state after the shrine
  (`isGameOver`, `exitTotemReached`), before widening the move list. A fresh sim against a post-`search()` sim showed it in two runs.
- A sample guard's plant must target the join that carries the count. Skipping direct levels alone still passed (180 pairs); the old
  `miniIndex <= 4` filter is what turns it red.

## Time and cost
Start 1:08 PM, checkpoint (1) 1:14 PM, DONE 1:41 PM (from `TZ=America/New_York date`). Cost: get_session does not show a cost for this session.
