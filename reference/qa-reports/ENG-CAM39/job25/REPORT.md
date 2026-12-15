# ENG-CAM39 job 25: the real-reach search tries a claimed way at other moments (MOMENTS); 4-3 on 16 rolls

## FOR JOB 26 (a fresh lane, from this report): the roll-186 fix, exact steps
Base: this job's head (t-eng-reach43). Tools only (src/game/realReach.ts); no engine or level file.
1. RED first: add to src/game/realReachMoments.test.ts a second test, 4-3 roll 186, the same assertions as roll 38's (shrine reached,
   every pickup, no trap, every claimed ledge stood on). On this head it is red ("the shrine is never reached"; boulder 83 never pushed).
2. The fix, in realReach.ts search(): the deep pass (`for (let pass = 0; pass < 2; pass++)`, after the first loop at :1059-1070) calls
   explore() when a round finds anything; after that explore(), also run the first loop's pieces again: `while (this.workPieces() ||
   this.pushBoulders()) { this.requeue(); this.explore(); }` (bounded as the first loop is, e.g. 12 rounds). A boulder whose shelf is first
   reached in the deep pass (roll 186: shelf 82, stances p82.155/158 cover its push spot x 26981) is then pushed to its slot (x 27208),
   its fall is plugged, and the stair above 87 can be climbed (531/660 engine jumps land once plugged; 0/660 while it pours).
3. Plant: drop the new call: the roll-186 test red again.
4. 4-3 x16: `REAL_REACH_STAGES=4-3 REAL_REACH_SEEDS=16 npx tsx --test src/game/w4RealReach.test.ts` (~5 min), expected 16/16.
5. No target lost: the same table as targets-before-after.md here (every W4 and W5 stage on seed 1, old vs new, with times; the script is
   ENG-CAM39's j19table.ts pattern: the old realReach.ts copied beside the new one, both searched, every platform, pickup and the shrine
   compared). Any target reached before and not after is RED.
6. Gates: tsc; touched (realReach's readers: w4RealReach, w5RealReach, stage11, realReachMoments); lock vs this head's record (expect
   102/102: tools only); accept.ts --kind engine --base <this job's head>.


Branch t-eng-reach43. Code head **b82a7ba44** (tools only: src/game/realReach.ts + realReachMoments.test.ts), vs base **d009ba7c3** (job 24,
accepted). Brief: the lead's job 25 message (option A), replaced by this fix at the lead's word (3:17 PM ET).

## The cause (not the budget)
Job 24 found 4-3 failing 6 of 16 rolls at its last stair. Option A (a claimed target missed after perTarget gets the deep budget once more)
would not have fixed it: the deep pass ALREADY gives claimed targets 120 moves from the 4 nearest places, and it tried 96 → 97 on roll 38
and missed every move. Job 24's count (#10 lands) was run at the clock as it stood; the search runs every move after prepareTime, which
jumps to the longest CALM of the timed things nearby. 4-3's last stair stands under two surging falls (x 31529 and 32257, unplugged): in
their quiet spell 0 of 70 moves land, at other moments 2-7 do. The calm the tool waits for is the one moment the stair does not work.
(Letting the deep pass loop more did nothing; checked.)

## The fix (realReach.ts, generic, tools only)
A claimed target (the level check says it is reachable) still missed after the deep pass is tried again at **MOMENTS** = 1.5, 3, 4.5, 6,
7.5 s past that calm (a surging fall's whole ~9 s cycle in steps). A player can wait for any moment. Only still-missed claimed targets pay
the cost. No engine file changed.

## Counts
| check | result |
|---|---|
| realReachMoments.test.ts (4-3 roll 38: shrine, every pickup, no trap, every claimed ledge) RED on d009ba7c3 | red: "the shrine is never reached", flowers 118.. missed (red-d009ba7c3.txt) |
| plant: MOMENTS = [] | red, the same (plant-no-moments.txt) |
| GREEN | 1/1, 10 s (green.txt) |
| 4-3 x16 rolls (REAL_REACH_SEEDS=16) | **15/16** (was 10/16 on a5db1a0e1); roll 186 the one miss, a different cause (below) (w4RealReach-4-3-x16.txt) |
| no target lost (targets-before-after.md: old vs new, every W4 and W5 stage on seed 1, and 4-3's six failing rolls) | LOST 0 everywhere; W4/W5 seed 1 identical; 4-3 rolls 38, 149, 408, 482, 519 gain their last stair, every pickup and the shrine; 186 unchanged |
| search time, before → after (s) | the same within noise, except 4-4 40 → 61 (same targets) and 4-3's failing rolls 29-33 → 12-14 |
| tsc | 0 |
| touched vs d009ba7c3 (realReach's readers: w4RealReach, w5RealReach, stage11, realReachMoments) | 19 pass, 0 fail, EXIT 0 (touched-b82a7ba44.txt) |
| lock vs the record on d009ba7c3 | lock: 102/102 stages unchanged, EXIT 0 (lock-b82a7ba44.txt, lock-record-d009ba7c3.txt) |

## Roll 186: named, not fixed (outside this job's ruling)
It stops at platform 87 → 88 (a 130 px step onto a 125 px ledge), under a NON-surging fall (x 27304..28074, top 2019) that pours onto 87
until its plug, boulder 83 (x 27002 on a shelf at y 1931, push range 26953..27304), is pushed to x 27208. The search never pushed 83 on
this roll. Fall pouring: 0 of 660 engine jumps land (every take-off, run-up and second-jump frame), and 0 at every moment. Plugged by hand:
531/660. So the engine and the stair are fine once the puzzle is done; the gap is the search's boulder push on this roll.

## For 4-3's builder (DIRECT-43, sent to it directly, the lead's rules)
1. The last stair's first 130 px step landed only at some moments of the falls' surge (never in their quiet spell) and from few take-offs:
   a child at it while the falls are quiet would find it impossible, otherwise fiddly. **No step may land only at some moments of a
   surge.** (A step that passes only through MOMENTS' retries is exactly this case.)
2. A stair under a fall that needs its plug first must have its plug **always reachable**, and the unplugged step must **show why** (Dot
   or art), never just fail.

## Roll 186: why the search skips boulder 83 (findings only, the lead's time box; no code change)
- **Its route is reachable.** Boulder 83 stands on shelf 82 (x 26853..27304, y 2019). The level check claims 82, and the search reaches it:
  stances p82.155 (x 26855..26983) and p82.158 (x 27117..27308). Its push spot (21 px behind it, x 26981, away from its slot at 27208) lies
  inside p82.155.
- **Why it is skipped:** realReach.ts search() pushes boulders only in its first loop (explore → workPieces → pushBoulders, realReach.ts
  :1059-1070). The deep pass after it (the claimed targets tried harder, and its explore()) never calls workPieces or pushBoulders again. On
  roll 186 shelf 82 is first reached during the deep pass (its stances are numbered late), so 83 is never pushed, the fall keeps pouring on
  87, and the stair beyond is never climbed. The notes list boulders 7, 27 and 36 pushed, not 83.
- **The fix it points to (not made):** after each deep-pass round that finds anything, run workPieces/pushBoulders and explore again, as
  the first loop does. Then 4-3 x16 again (expected 16/16) with the same no-target-lost table.

## Rough, plainly
- Roll 186 stays a miss today (named above, findings only).

## Lessons applied
Measured the claimed cause before building the ruled fix, and it was not the cause (said so, with numbers, before building); the fix
generic and tools-only; RED, plant, then green; every reader's targets before and after, none lost; the remaining miss measured to its
real cause and named, not patched.
