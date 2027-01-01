# 0.10.34: the checks on 45b8da6b8c3b303f46caa4d2a8cfad302490d625, Thu 12-31, from 7:25 PM ET

**FROZEN by the lead at 7:55 PM.** No late row went in. REL-52 starts GitHub's full run on it, one merge for 0.10.33 and 0.10.34.

## The whole list of test files, 1,575 in seven shares
| Share | Who | Files | Result |
|---|---|---|---|
| 1 | DIRECT-61 | 224 | 224 green, 7:25 to 7:57 PM (libstage.test, the longest, 1,953 s) |
| 2 | DIRECT-63 | 225 | 225 green, 7:25 to 7:50 PM |
| 3 | ENG-W5F | 225 | 225 green, 7:25 to 7:52 PM |
| 4 | ENG-W6LIGHTS | 225 | 225 green, 7:25 to 7:57 PM; seedlist.test was red first on a full disk, 16 of 16 with room |
| 5 | ENG-W6HERD | 226 | 226 green, 7:25 to 7:45 PM |
| 6 | ENG-W5D | 225 | 225 green, 7:25 to 7:52 PM |
| 7 | ENG-W5T | 225 | 225 green, 7:25 to 7:54 PM |

**1,575 of 1,575 files, NO RED LEFT.** The shares hold every .test.ts of the frozen tree once. This release adds no skipped and no to-do test; the old ones are w1Arc19 test 11 (R-165.312) and one in chaseBots; the store build's test runs only with a store build, and REL-52 ran it so.

## The gates
| Check | Who | Result |
|---|---|---|
| clip check, whole | W8-PITCH-2 | PASS, 30 known, none new |
| draw check, parts 1, 2, 3 | ENG-W9HEAT, DIRECT-62, ENG-W6LEAF | PASS, 22 + 28 + 30 = 80 of 80 plays |
| paint check, three parts | ENG-W5H | PASS, 103 levels |
| keyboard check, alone; five .test.mjs | ENG-STEPFOOT | PASS, first page 16 s; 27 of 27 |
| roadmap, time, store build with its test, a finished 0.10.33 save, 432 kept starts | REL-52 | PASS, 219,478,722 bytes unpacked |
| types, build, chunks, file list, art, known, green, generality, joinlists | ENG-W6MUD | PASS |
| picture lists of all 103 levels, walked | ENG-W6MUD | they hold, every layout |
| buildcheck, alone | ENG-W6MUD | PASS, 18 levels, 150 ms allowed |
| lock against 0.10.32 (on 813ba9d531, the same but the words) | ENG-W6MUD | 102 of 103 unchanged, the one is 6-10 |
| 6-10 by touch in the real game | ENG-W6BASKET | four players home, five hearts |

## Not checked
A real phone; the sound by ear.

The release's head: 6a7236987c8e30326c0c5069b74b5628c537b7ca (release-0.10.20) = this hash and two papers of REL-52. GitHub's full run on it, 53065588998: GREEN, 45 of 45 jobs (read at 8:50 PM ET).
