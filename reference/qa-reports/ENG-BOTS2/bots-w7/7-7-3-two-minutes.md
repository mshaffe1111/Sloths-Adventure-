# 7-3 on Normal: 121 s, then 117 s. What took the seconds (ENG-BOTS2, 12-24)

**No petal. My 121 s held one slip on the ten chairs (3.7 s). The new build moved the wall 70 px, the quick bot arrives
there on another beat, and with the same seed it no longer slips. A quick climb without a slip was under 120 s before too.**

The quick player here is the expert bot, seed 1, as the pace test plays it. CHECKED, each run on its own tree:

| tree | seed 1 | second carving to the wall's top | slips |
|---|---|---|---|
| before (d6b8a764c) | 120.6 s | 18.0 s | 1 |
| now (906b7e55c) | 117.2 s | 14.3 s | 0 |
| now, all petals back (both `shakes: 3` out) | 117.2 s | 14.3 s | 0 |
| now, the bank 70 px shorter again (297 to 227) | 120.6 s | 18.0 s | 1 |

The last row gives the old time back on each of the nine seeds run; the third row equals the second on all 24.
The change is 6c4784c017 (the bank 70 px longer, so the flag stands clear of the arch). Nothing is wrong with it.

24 seeds, Normal:

| | median | under 120 s | climbs without a slip: median |
|---|---|---|---|
| before | 120.7 s | 11 of 24 | 116.5 s (16 runs) |
| now | 118.2 s | 14 of 24 | 117.6 s (22 runs) |

So 7-3 was never safely over two minutes for a quick player on Normal. I read one seed, 1 s over the line, and called it
whole; I should have said how thin it was. Easy was 144 s on one seed; I did not run it again.

A slip = he drops more than 150 px below his highest point on the wall before he reaches its top.
Runs: `raw/7-3-w78.txt` (before), `raw/7-3-j72.txt` (now), `raw/7-3-v73.txt` (petals back), `raw/7-3-way-back-to-227.txt`; script `raw/7-3-seeds.mts.txt`.

## Several seeds from now on (`8-several-seeds.patch`, on t-eng-w6a 98bc05d94; the lead, 12-24)

From World 7 on, a level a bot plays (7-3, 7-8) is read over seeds 1 to 8. The middle run, and the mean of the fastest
quarter (two runs), must each be 120 s or more. Stretches with nothing to do are asked of all eight runs.
World 6 and the levels with a hand of their own keep their one run.

| | eight runs, s | |
|---|---|---|
| 7-3 Normal | 117.1 120.4 114.1 134.0 119.1 115.7 115.5 118.3 | RED: middle 117.7, fastest quarter 114.8 |
| 7-3 Easy | 143.7 140.1 128.0 138.0 122.5 141.0 128.4 125.9 | whole |
| 7-8 Normal, Easy | 136 to 137, 140 to 141 | whole |

CHECKED: these four cases of handMadePace (3 green, 7-3 Normal red as it should be, 1 min 45 s together), its 8 planted
cases 8/8 (one of them new), types clean, generality PASS. The rest of the file was not run again.

## Second reads

| level | tree | Normal | Easy | longest with nothing to do |
|---|---|---|---|---|
| 7-6 | 269191e16 (t-eng-w7face) + patches 5, 6 | 135 s | 139 s | 3.9 s, 3.8 s: whole |
| 7-4 | 6041a5932 (on 906b7e55c) | 197 s | 201 s | 3.4 s, 3.4 s: whole |
| 7-7 | 309a91056 (t-direct-62, on 22391befc) | 190 s | 200 s | 3.6 s, 3.5 s: whole |
| 7-1 | 08b409e9c (t-direct-64) + patches 5, 6 | 139 s | 145 s | 2.7 s, 3.1 s: whole |
