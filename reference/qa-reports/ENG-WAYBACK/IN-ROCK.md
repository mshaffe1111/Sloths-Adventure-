# Tests that stand him inside a rock: does what they prove still hold? (ENG-W6HERD, Thu 12-24, read only)

**Answer: yes, all of them.** Each was run on ENG-W6A's 7d6dd187e (World 4's on my own branch's base, 728db05c2) in a scratch copy where a start inside a rock is moved to the nearest clear place; no test was changed. All green, but for one red that is there without any of this (fallEnds, planted, 7-10). No fault of a live level came out of it.

| Test | Where he is put | How deep | Moved to | What it proves | Holds? |
|---|---|---|---|---|---|
| directLevel33 (3-3), lines said once | 13,470, 770 | 29 px | 13,499 | each line said once, where it is laid | yes |
| directLevel52 (5-2), up without the chair | 14,348 and 14,378; 20,723 and 20,790 | 7 px | 7 px back | no jump gets him up the ledge | yes |
| the same | 20,515; 20,582 | 38 px | 48 px back | the same | yes |
| directLevel52, the curtain call | 22,745; 23,064 | 4 px | 4 px on | four chairs bow, one after another | yes |
| directLevel54 (5-4), flights from a web's lip | 14,705, 752 | right inside | 14,764, beside it | he cannot fly over with the leaves shut | yes. In play he has 41 px of run-up there; the test gave him 100, so it asked for more than he can do |
| directLevel55 (5-5), nothing skipped | 7,730 to 7,870, 2,176 | 32 px under the top | on its top, or beside | two jumps and the leaf never reach the far side | yes |
| directLevel56 (5-6), leaps | 9,238; 9,378; 14,883; 15,503 | 9 px | 9 px on | his best leaps | yes |
| fallEnds (6-6) | 16,618; 17,513 | 4 to 9 px | beside | a fall into the gray ends well | yes |
| stage11gen2 (1-1), dips and the bounce lesson | six places | 6 px to right inside | on top, or beside | he gets out of each dip | yes |
| w4RealReach (4-3, 4-8; realReach.ts:444, :775) | 7,097; 10,746; 11,080 | 16 to 34 px | beside | everything picked up, the shrine reached, nowhere stranded | yes, 4-1 to 4-9 |
| levels.test, the dug hall (7-6; hallCosts.ts:40) | 11,634; 12,594 | right inside a lip of rock | beside | nothing in the hall costs him anything | yes |
| speaker, w5HotTea (toy 5-51) | 2,770; 1,260 | right inside | beside | a face moves with him; what the picture shows | yes |
| DIRECT-64's finder for 7-1 (road71Stuck) | 29 places, all in gates shut again behind him | | not run by me | | mended by them, af762330d: such a place is not tried now, and named |

Not a fault: w4RealReach on 4-5 has him in the rock too, holding a net on its face; whoever climbs is not stopped by it.

**Seen:** the 213 test files that ask the level check, of 334 that use `stand`. **Not looked at: the other 251.**
**After World 7:** move these starts, then let `stand` refuse as `put` does.
