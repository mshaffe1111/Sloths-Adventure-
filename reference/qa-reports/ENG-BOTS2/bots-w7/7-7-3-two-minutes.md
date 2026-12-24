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
