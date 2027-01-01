# The ten world tests, cheaper (ENG-STEPFOOT, Thu 12-31; for the release after 0.10.34)

One commit, `1b50b80c5c`, on 0.10.34's frozen tree `45b8da6b8c`. It changes two tools and a test, nothing the game ships.

**Why they were slow.** Each level is asked in a process of its own, and each process read all the game's source files anew (2.2 of about 5 processor seconds). And where the first view lacked something, a search by halves went looking for WHICH file it waited for, up to 150 looks: on every run for 3-3 on Easy.

**What changed**
1. The walker is put together into plain files once per test file; every level runs from there.
2. The test asks only WHETHER something lacks (two looks at the most). Which file it is, the cure asks (`wholeLevel.ts --write`), as before.
3. Two faults of the walker, found by asking why 3-3 was never explained:
   - it took what is drawn BESIDE the screen for seen: 3-3's first frog on Easy is drawn at 1306 px across a screen of 844. Only what touches the screen counts now.
   - in the look "only what is fetched first has come" it closed the card too soon. The game draws a frame under its card every second while it waits; the walker does so too now.
   With both, no level on either setting lacks anything, and the search never runs.
4. The second look runs beside the first.

**Seconds on my machine, one file at a time, nothing else running**

| | W1 | W2 | W3 | W4 | W5 | W6 | W7 | W8 | W9 | W10 | all |
|---|---|---|---|---|---|---|---|---|---|---|---|
| this morning | 219 | 187 | 320 | 184 | 206 | 188 | 226 | 176 | 180 | 150 | 2036 |
| now | 86 | 62 | 64 | 54 | 82 | 63 | 76 | 60 | 67 | 53 | 667 |

Measured again side by side this evening: W3 274 s, now 64 (processor 286, now 139); W5 189, now 82 (processor 261, now 187). On GitHub, where several files share the cores, the processor seconds count: expect about half for World 3 and about 70 % for World 5, NOT a third. Not measured there.

**Does it prove no less?**
- From the source and from the plain files, 412 answers (103 levels, both settings, the walk and the first look): 405 the same to the letter. The seven others (4-D twice, 6-10, 7-8 twice, 8-3, 10-10): petals in the wind, and how far along far-off pictures first show. Of these I ran 8-3 and 7-8 four times each from the source alone: they differ from run to run there as well.
- It can say no: 7-8 without `w7/ways.webp`, a sheet that is never on the screen itself, and its room and its sun are named (new test). The two older counter-tests stand.
- One thing is stricter: where the search gave up after 150 looks the test used to pass; now it is red.

CHECKED on 1b50b80c5c: all eleven files, 106 tests, none red (two at a time 488 s); tsc; generality. The stage lists are as they were: NOT recorded again. By the exact walker some `first` groups could be a little shorter; that wants a recording and films, and nothing is wrong without it.
`tools/engine/test.seconds.json` still holds GitHub's old times for the ten; whoever reads the next run's log puts the new ones in.
