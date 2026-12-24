# World 7's pace, all ten levels, one tree (ENG-BOTS2, 12-24). CHECKED

Tree: 238163798694d1bff48954826d0252690a77fbbd (t-eng-w6a). handMadePace.test.ts, the 20 World 7 cases: 20 of 20 green.
Asked: 120 s or more for a quick player; never over 4 s with nothing to do; at most a fifth of the level in stretches
over 2 s (3 s on Easy). 7-10 is a guardian and is not held to the 120 s. Times are seed 1; 7-3 and 7-8 are tested on eight seeds.

| level | Normal | Easy | longest stretch with nothing to do, Normal / Easy | share, Normal / Easy | |
|---|---|---|---|---|---|
| 7-1 | 139 s | 145 s | 2.7 s / 3.1 s | 19 % / 2 % | whole |
| 7-2 | 134 s | 141 s | 3.2 s / 3.2 s | 6 % / 2 % | whole |
| 7-3 | 141 s | 144 s | 1.4 s / 1.7 s | 0 % / 0 % | whole |
| 7-4 | 197 s | 201 s | 3.4 s / 3.4 s | 10 % / 7 % | whole |
| 7-5 | 143 s | 147 s | 2.9 s / 2.9 s | 8 % / 0 % | whole |
| 7-6 | 135 s | 139 s | 3.9 s / 3.8 s | 17 % / 5 % | whole |
| 7-7 | 190 s | 200 s | 3.6 s / 3.5 s | 6 % / 4 % | whole |
| 7-8 | 137 s | 140 s | 4 s / 2.7 s | 10 % / 0 % | whole |
| 7-9 | 140 s | 132 s | 3.6 s / 3.6 s | 4 % / 3 % | whole |
| 7-10 | 68 s | 62 s | 1.2 s / 1.2 s | 0 % / 0 % | whole |

Close to the line, all on Normal: 7-8 (4.0 s, x 591 at y 5,306), 7-6 (3.9 s, x 6,023 to 7,075), 7-1 (19 % of it).
A change at those places needs a new read.

## 7-3's second landing (93a7c0dc6), Normal
24 seeds: quickest 130.0 s, all over 120; eight seeds in the test: 138 to 161 s. It was 117 s; 8 s were asked and it gained more than 20.

## 7-2 on Easy for a slow thinker (2946a2e9c), sure hand, 6 plays each
Thinking 3.5 s, 2 to 5 s, or 5 s before every move: up both walls 6 of 6 each time, no heart. Normal as before: with
3.5 s of thinking he does not get up (0 of 6). Without thinking, ordinary and child hands: 20 of 20 on both walls, both settings.

## 7-3's road test (roadBots.test.ts, `10-put-out-of-a-carving.patch`)
Seed 30's child was thrown out of the second carving while its last bank was whole. The FIRST landing (12424952b6, found by
bisect) cured that, so the test had been red since then; today's second landing did not do it. A child is still put out
elsewhere: over 40 seeds, 10 runs in the first carving and 1 in the second (before today's landing 10 and 5).
The test now plays two seeds: 1 (out of the first, twice) and 8 (out of the second). 11 of 11 green, types clean.

## The changed touch controls (ENG-W6LIGHTS, f9b0b61c4), not yet in t-eng-w6a
All 200 recorded runs replay exactly (tierBots 9 of 9). World 7's 20 pace cases read the same with and without them.
