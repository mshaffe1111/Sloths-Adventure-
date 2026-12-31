# The final walk of 0.10.32, Thu 12-31, 11:09 AM to 12:01 PM ET

**No new red.** The closed hash is 4b188f305d271546d459cdbb98e4d89bf315fda0. The shares began before its last two commits.

| Share | Who | On | Files | Green | Red |
|---|---|---|---|---|---|
| 1, the six new ones, and all that names 2-10 or plays the guardians | ENG-W6MUD | ff10a71fee | 277 | 277 | 0 |
| 2 | ENG-W9HEAT | cb403e2709 | 223 | 222 | tools/validate/validate, tests 40 to 43 (old) |
| 3 | ENG-W5T | cb403e2709 | 222 | 221 | tools/validate/world1, five of seven (old) |
| 4 | ENG-W5F | cb403e2709 | 222 | 222 | 0 |
| 5 | DIRECT-63 | cb403e2709 | 222 | 222 | 0 |
| 6 | DIRECT-62 | cb403e2709 | 222 | 222 | 0 |
| 7 | DIRECT-61 | cb403e2709 | 222 | 222 | 0 |

The two old reds were red on ad3754b181 with the same numbers and are not in CI's list.

## What came after cb403e2709, and what ran on it
- ff10a71fee, 2-10 (DIRECT-64): its tests are in share 1's row; lock (only 2-10's own data moved); draw check of 2-10, 3-10, 4-10, 9-10 PASS (ENG-W6LEAF); clip check's short look PASS (W8-PITCH-2).
- 4b188f305d, "Onward" for a second "Back" after a guardian: the 40 test files that read App.tsx or the player's words, green; seen on the page. Every test that walks all the levels (664 files, without gen2/worlds) runs on this hash itself since 11:48.

## Not checked by this walk
- The store build (its test skips itself without one): REL-52.
- Draw check of 6-10, 7-10, 8-10, 10-10: it cannot play them. The paint check: last run on 8ea1227d21; GitHub runs it on the release branch.
- w1Arc19 test 11 (TODO, R-165.312), chaseBots' old TODO.
