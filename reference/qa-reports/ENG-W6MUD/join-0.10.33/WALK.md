# The whole test list on the frozen tree 41abfe22f996fc77fbaf585d2ef00b8af358d383 (0.10.33), Thu 12-31, 3:40 to 4:30 PM ET

1,568 files, every one run once, each on its own, on full trees. **No new red.**

| Share | Who | Files | Green | Red | Cause |
|---|---|---|---|---|---|
| 1 and the 15 new files | ENG-W6MUD | 235 | 235 | 0 | |
| 2 | ENG-W9HEAT | 223 | 222 | tools/validate/validate, tests 40 to 43 | old: the same four on 69fbfced41 (0.10.32); not in CI's list |
| 3 | ENG-W5T | 222 | 221 | tools/validate/world1, five of seven | old: the same five, the same numbers on 69fbfced41; not in CI's list |
| 4 | ENG-W5F | 222 | 222 | 0 | |
| 5 | DIRECT-63 | 222 | 222 | 0 | |
| 6 | DIRECT-62 | 222 | 222 | 0 | |
| 7 | DIRECT-61 | 222 | 222 | 0 | |
| the five .test.mjs | DIRECT-61 | 5 | 5 | 0 | they prove the tools, not this release's history |

## The other checks on it
| Check | Who | Result |
|---|---|---|
| types, build, chunks, file list, art, known, green, generality, joinlists --check | ENG-W6MUD | PASS |
| buildcheck, all 18 rolled levels, alone on the machine | ENG-W6MUD | PASS (150 ms allowed) |
| lock against 0.10.32, 103 levels, both settings, 16 layouts | ENG-W6MUD | nothing moved |
| the picture lists of all 103 levels, walked (on the join with part B, before ENG-W6A's row) | ENG-W6MUD | they hold |
| clip check, whole | W8-PITCH-2 | PASS, nothing new |
| draw check: 1-10 to 5-10, 7-10 to 10-10, S-1, 4-1, both ways up | ENG-W6LEAF | 21 of 22; RED 10-10 sideways, 2.25 gradients a frame against 2 |
| 1,145 shorter files that reach the generator | ENG-W6A | green |

**The one red of the draw check:** the engine's hit spark made a new gradient in every frame for every spark alive. Old, shared by every level; seen now because the draw check has played 10-10 only since today. Mended by ENG-W6LEAF as one commit on this tree (the lead's yes, 4:14 PM), due about 5:10 PM; the frozen hash moves by that commit alone.

## Not checked
- The store build (its test skips itself without one), roadmapcheck, timecheck, the keyboard check, the paint check: with REL-52.
- The draw check of 6-10: its old fight is owed, a new one takes its place.
- w1Arc19 test 11 (TODO, R-165.312), chaseBots' old TODO. A real phone.

## Afterwards (5:16 PM)
THE LAST FROZEN HASH is 89d4e7a24617995d375ce4b36c3fb37480e33c52 = the tree above and the hit spark (ENG-W6LEAF), nothing else. On it: types, build, chunks, file list, art, known, green, generality, joinlists; buildcheck alone PASS; lock 103 of 103 as in 0.10.32; draw check of 10-10 three times and every other guardian but 6-10, 4-1 and 2-6 once, 28 of 28 PASS; 139 test files that read the engine or the particles, green. The whole list and the clip check ran one commit earlier.
On 41abfe22f9 by REL-52: roadmapcheck, timecheck, store build with its test 5 of 5, paint check in three parts, 35 new and changed test files, all PASS. THE KEYBOARD CHECK WAS RED: the search for style names read the 18 seed lists (2 MB of numbers), and the development page took 85 s to open. Cured by REL-52 with one line in src/index.css, as the first commit of their layer, once the lead has said yes; same style sheet to the byte.
