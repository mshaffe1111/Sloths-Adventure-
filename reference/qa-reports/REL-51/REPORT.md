# REL-51: the 0.10.19 candidate (World 5's 5-1 to 5-4). Carried by the REL-50 lane

**STATE (5:32 PM ET 12-22, from `date`): ALL GREEN. Freeze `b28fef7f3253751fa8e0d59a1153ca6cb5ef0da9`, run 51176614275 "completed success", 31 of 31 jobs, 7,496 tests, 0 fail.**
**Next step:** Matt's "push", then the PR with PR-BODY.md, not a draft; "Create a merge commit".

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
| line A 328ba11c9 | 0.10.18's own bots over the 82 ordinary stages outside World 5, both settings, every tier | 738 runs, 738 identical row for row (`logs/early/play-outside-world5-0.10.18-vs-328ba11c9.txt`) |
| line A 328ba11c9 | the lock against 0.10.18 | 96 of 102: 5-1 to 5-4, 5-5's three empty lists, 5-9's snail and petals |
| line A 54dae073a | 59 test files (the named ones and World 5's), greencheck, drawcheck 5-1 to 5-4 both shapes | green; greencheck names one owed spot, w5twi2-near.webp |

## New in the set, for good (the lead, 12-22)
The time of the frames that paint NEW ground on a run, World 5 beside 4-3 and 1-6, both ways up (`tools/newground.mjs`: ENG-STEPFOOT's ringproof
with a 1 px readback closing each timed render). drawcheck counts draws and did not see it. In 0.10.19 a number to read, not a red: its cure,
the pacing, comes with the next levels.

## The three freezes
| Head | Run | Red | Cure |
|---|---|---|---|
| f0022f0a2 | 51166626632 | paintcheck: 180 cured entries of the old 5-1 to 5-4 still on its known list, 0 new breaches | exactly those 180 taken off |
| e521807c8 | 51169631065 | seeds.test: the toy world took its settings from the shipped 5-3 | the toy has its own (tools/gen2/curate.ts) |
| b28fef7f3 | 51176614275 | none | |

## Learned
- Before a freeze, run paintcheck on every stage whose level was replaced, and grep the tests and tools for what still reads the replaced stage's settings: both reds were readable here in a minute.
- A second full run goes to a second branch, so the first one's last shards are not lost (the lead).
- A page check must prove it arrived: my first "back to the Start Screen" stopped on the map's question and still read 0 problems. back19.mjs waits for the screen itself.
- The lock compares layouts, not play: a rule taken out of a world's kit moves no layout. Read the tests that went, and play the old levels.
