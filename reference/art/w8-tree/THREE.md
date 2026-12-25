# 8-8's three hunters from pictures we own (12:33 PM, 12-25). $0, nothing generated
`three-from-our-own.jpg`: every pose at the size it has on a phone (390 wide), the gray one over ours. `three-in-the-rooms.jpg`: in the painted tree. Neither the toy nor the game has them.

| | strolls | hit once | up, to stamp | on her back | asleep | sits up in her door |
|---|---|---|---|---|---|---|
| **the spotted cat** (3-9's jaguar cub, by ENG-W89's cubs.py) | good | **good: the ear that hangs is seen** | nearly: her head hides her paws | good | good | good |
| **the round-eared one** (World 4's capuchins in silver: a night monkey) | good | good | good | nearly: it reads as a cartwheel | nearly: small old picture, rough | nearly: a fist, she looks for a fight |
| **the bird** (World 8's own owl, on the legs of 1-7's harpy) | good | good: she flies up | nearly: the same picture as flying | nearly: her legs only | good | good: the face upside down |

**12 good, 6 nearly, no "no".** What makes the cat not the cub of 8-9: a cool gold-gray coat for its gold, ears three times as long, legs a third longer, brows when she is cross. Her tail has the cub's spots and dark tip; it is not ringed yet.
**Two of them change who they are:** the tayra becomes a night monkey, the harpy an owl. In World 8's own rules the harpy hunts Pokey and the owl is about as a friend, whom she fears (predators/roster.ts ALLIES): a friend is one to put to bed. The rules of the level stay as they are.
**Not there at all:** the long tails along the shelf (3). The monkey and the owl have one walking picture each, tilted a little for the second step; the cat has two.
**To buy, at the most:** the six that are nearly and the three tails, about $2.25 (it was $5.00). I would buy nothing yet: put these in the toy, see them move, and then say which of the six still bother.

## The frame time in paint (tools/perf/pairtree.mjs; 12-25, nothing else running; 480 frames a side, in turns, 4-3 beside it; gray animals)
| | upright, middle | slowest 5% | sideways, middle | slowest 5% |
|---|---|---|---|---|
| 4-3 | 21.8 ms | 36.5 | 23.8 | 37.5 |
| the middle tree | **0.56x** | 0.54x | **0.65x** | 0.62x |
| the three doors | **0.78x** | 0.72x | **0.86x** | 0.71x |
| the crown | **0.57x** | 0.53x | **0.64x** | 0.60x |
Worst single frame 26 to 37 ms (4-3: 49 to 55). The still part of a room is drawn once into one picture and kept; drawn anew every frame it cost 1.13x. Drawing it that once is about 11 ms on one frame. A software renderer: read the sides against each other, not the ms. Not measured: a real phone.
