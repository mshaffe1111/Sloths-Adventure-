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

THE CURE (4-way-down.patch, tideSkill.ts alone; second version, 9:11 PM ET): he stands under his way, and further on it comes down, onto a floor, within one plain hop of where he stands: he goes on from there.
The first version (6fb17a546) also counted two points up a rope he stood under: one play of 6-8 (Normal, middle, seed 11) took 30 s longer. Mended: the way has to come down 60 px or more and end on a floor.
CHECKED, second version, touch: the two orders with the high wheel last, kid, adult, middle, seeds 1-4, both settings: 0 of 48 lifted. The orders cellar, high, reed and reed, high, cellar: 2 of 48, the same two as before.
PLAY BY PLAY against the same hash without it, the level's own order, every bot, seeds 1-12: 6-7 Normal, 6-8 both, 6-4 Normal, 6-9 both: 0 of 336 plays differ. Not compared: Easy of 6-7 and 6-4.
The tests directLevel64, directLevel67 and tide, on the second version: 47 of 47. The 200 recorded runs were not run; the new lines are reached only where a level has a tide, wheels or mud to dig.
LEFT: cellar, high, reed on Easy, kid seed 2, lifted at x 1,609; reed, high, cellar on Normal, kid seed 1, at x 12,656. Not traced.
