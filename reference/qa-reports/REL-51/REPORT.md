# REL-51: the 0.10.19 candidate (World 5's 5-1 to 5-4). Carried by the REL-50 lane

**STATE (2:10 PM ET 12-22, from `date`): preparing. The branch holds 0.10.18's tip, the version and What's New; World 5 is NOT in yet.**
**Next step:** ENG-W5C's one final hash (about 2:40 PM), joined as one commit; main brought in once 0.10.18 is merged; then the lead's named
bar, the freeze, and CI once 0.10.18's publish run is past its test shards.

## The bar before the freeze (the lead, 12-22)
By name: farSky, softPop, w5OwnRows, zones, fallEnds, the feast's and the direct levels' tests; drawcheck 5-1 to 5-4 both shapes; the lock
against 0.10.18; buildcheck; the store build with chunkcheck. Mine besides: registrycheck, replayAir, castBots and page plays of the four
levels, the old-save snail on the final head, every test that lost a number read by eye.

## Early readings (scratch joins, never pushed)
| On | What | Result |
|---|---|---|
| J5.2 b18108b2b | holds 0.10.18's freeze and both late fixes; tsc, registrycheck, coveragecheck, generality, chunkcheck | EXIT 0 each |
| J5.2 | the lock against 0.10.18, 3,264 builds | 100 of 102: 5-1 new, one hint row of the old 5-2 |
| line A 0cd9906ac | the lock | 96 of 102: 5-1 to 5-4, 5-5 (three empty lists), 5-9 (the snail) |
| line A 0cd9906ac | the lead's named tests | 15 of 16; fallEnds red on 5-4 Easy, cured in 36459bf2f (3 of 3, its proof read) |
| line A 36459bf2f | standing still 20 s in 5-5, 5-7, 5-9 | no silk, no heart lost (0.10.18: three hearts); ruled: ships so |
| line A 36459bf2f | 5-3's snail on a save that has it, and on one that has not | kept, not doubled; the control gains it |

## Learned
- The lock compares layouts, not play: a rule taken out of a world's kit moves no layout. Read the tests that went, and play the old levels.
