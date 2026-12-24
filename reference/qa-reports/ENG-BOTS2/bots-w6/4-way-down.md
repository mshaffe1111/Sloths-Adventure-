# 6-7, the way down from the high wheel turned last: the bots, not the level (ENG-BOTS2, 8:57 PM ET, 12-23)

On t-eng-w6a 7cb5699273c537f8d2da7075f67f710d1ae5e4a7, by touch.

A PERSON: from the high shelf, all three wheels turned, the high one last: holds right, two jumps whenever something stops him. At x 3,780, on his way to the first wheel, in 8.9 to 9.0 s, both orders, both settings, no heart (4 of 4). Set down on the bank at x 2,860: 4.9 s.
With the leaf held off the shelf he comes down on the thorn root at x 2,531, where its stump stops him; under it and on he is there too (Easy 14 s; on Normal my simple hand then stuck at the bank at x 3,661, pulling down in its own way, not looked at further).

THE BOT: under the root, off its end, on to the bank at x 2,900. Its road goes from the ledge over him straight to the hump at x 3,077, and never touches the bank. So it took the landing for a fall, climbed again, and after three times it was lifted.

| order | setting | lifted or not home before | after |
|---|---|---|---|
| high,cellar,reed | normal | 0 of 9 | 0 of 9 |
| high,cellar,reed | easy | 0 of 9 | 0 of 9 |
| high,reed,cellar | normal | 0 of 9 | 0 of 9 |
| high,reed,cellar | easy | 0 of 9 | 0 of 9 |
| cellar,high,reed | normal | 0 of 9 | 0 of 9 |
| cellar,high,reed | easy | 1 of 9 | 1 of 9 |
| cellar,reed,high | normal | 2 of 9 | 0 of 9 |
| cellar,reed,high | easy | 5 of 9 | 0 of 9 |
| reed,high,cellar | normal | 1 of 9 | 1 of 9 |
| reed,high,cellar | easy | 0 of 9 | 0 of 9 |
| reed,cellar,high | normal | 6 of 9 | 0 of 9 |
| reed,cellar,high | easy | 6 of 9 | 0 of 9 |

THE CURE (4-way-down.patch, tideSkill.ts alone): he stands under his way, and it comes down further on to within one plain hop of the floor he stands on: he goes on from there.
CHECKED with it, seeds 1-12, every bot, touch: 6-7, 6-8, 6-4, 6-9, both settings: 432 of 432 home (helped: one in 6-8 Normal, one in 6-9 Easy, both as before). directLevel64, directLevel67 and tide tests: 47 of 47.
LEFT: cellar, high, reed on Easy, kid seed 2, lifted at x 1,609; reed, high, cellar on Normal, kid seed 1, at x 12,656. Not traced.
PLAY BY PLAY against the same hash without it, Normal, the level's own order: 6-7 0 of 60 plays differ; 6-8 1 of 60 (middle, seed 11: home in 163.2 s instead of 133.2, nothing lost on top). Not traced: to be looked at before it is laid. Easy, 6-4 and 6-9 not compared play by play.
