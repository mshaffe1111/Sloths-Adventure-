# CURED (Thu 12-31, 4:05 PM ET), for the release after 0.10.32
The seven are off the list; on it stand only 6-10's two lines, which ENG-W6BASKET has cured in 53ac237f5b (reported by them, not looked at by me). Pictures of the real game: `cured/`.

| Guardian | Hash | What one sees now |
|---|---|---|
| 5-10 | 5bfc9d9ade | her arm comes from among her legs in 0.2 s with the pot, and goes back there; at the end she takes the pot off the table, pours, puts it back; who is given the last round early walks to his chair as it comes down |
| 2-10 | 382cbf0403 | the bough has two ends and goes by with the liana; the lily pads come with the river; a fish comes out of the bank's shade; the crown is lifted on to Pokey's head in 0.3 s |
| S-1 | 975414d464 | a given hole opens in height too, the heap by the roots grows, its thorns stand up one after the other |
| 1-10 | 8bdb307f9b | the near half of his ring hangs there before Pokey arrives |
| 4-10 | 0750351fce (ENG-W5G) | wind and shadow die away, the chimes come up out of the floor, she turns with a stroke. Filmed by me both ways up: clean |
| 9-10 | ed08452c67 (ENG-W5F) | the floor cracks and sinks, and closes the same way. Filmed by me both ways up: clean. Still there, asked of nobody: in round one given his head goes from full face to side face in one picture |

All of them together, tried by me: d739edc3b3 on 371e64e0cf, the jump test 12 of 12.

# As it was found (Thu 12-31, 2:25 PM ET, on 98ec656143)

`src/game/guardianJumps.test.ts` on 98ec656143 (hash 20604849e0). Every round left alone, given and won, upright and sideways. The stills here are two pictures of the real game, one thirtieth of a second apart, on Easy.

## The ones a child can see, the largest first
1. **9-10, round two opens** (`9-10-upright-2-opens-0.jpg`): the whole stone floor is lava in one picture, in full light, and Pokey is in the air. Round three: pillars of rock and the coal are there at once.
2. **4-10, rounds two and three open** (`4-10-upright-2-opens-0.jpg`, `-3-`): wind gone, chimes there, and she faces the other way, all in one picture; in round three she lies on the floor and in the next picture she flies.
3. **5-10, the end** (`5-10-upright-3-end-5.83.jpg`): the teapot goes from the table to an arm that was not there, over Pokey, and back two seconds later. In round one her arm with the pot is out, and gone, at once.
4. **5-10, round three, given early** (`5-10-upright-3-end-0-given-early.jpg`): Pokey is 180 px farther, sitting. Seen when the frame gives it 4 s in; whoever is left alone for the whole time sits already.
5. **2-10**: the trunk over his back is there, and gone, at once (`2-10-upright-1-seam-1.37.jpg`); his crown goes 136 px to Pokey's head in one picture (in numbers; on film I have it before and after, not the step itself); lily pads lie there at once.
6. **S-1**: a dark piece of the hedge at its foot, 130 px high, there and gone at once; small thorns at Pokey's feet.
7. **1-10**: a coil of him, some 110 px, as round three opens. Read in numbers only.
- **3-10: none** that is not a light. His body is painted by strokes; of him the test knows where his head is.
- **6-10 on 3696f9ca7f** (`6-10-upright-3-end-3.3.jpg`): the fruit and the jackfruit are cured. New: 3.3 s into the end his whole body under the water is gone at once, while head and arms stay; at 8.2 s Pokey stands on the bough and in the next picture hangs under it. My page of 6-10 said "nothing open": that was wrong.

## The whole list (guardianJumps.known.json; it only shrinks)
| Guardian | Round | When (s) | At once | What |
|---|---|---|---|---|
| 1-10 | 3 | opens 0 | there | (played) a coil of him, some 110 px of it, is there at once as the third round opens. Read in numbers, not looked at on film |
| 2-10 | 1 | plays 0.2 to 60 | there | a small dim fish (72 px) comes out of the bank’s edge whole, and goes into it whole |
| 2-10 | 1 | plays 0.2 to 60 | gone | a small dim fish (72 px) comes out of the bank’s edge whole, and goes into it whole |
| 2-10 | 1 | seam 0.65 to 0.75 | there | the lily pads lie on the water at once, four of them |
| 2-10 | 1 | seam 1.3 to 1.45 | there | the long trunk over his back is there at once, all across the picture |
| 2-10 | 2 | seam 1.95 to 2.1 | gone | and it is gone at once |
| 2-10 | 3 | plays 0 to 60 | there | a lily pad lies there at once (sideways, played) |
| 2-10 | 3 | end 3.7 to 3.9 | there | his crown, from the water on to Pokey’s head: 136 px in one picture |
| 2-10 | 3 | end 3.7 to 3.9 | gone | his crown, from the water on to Pokey’s head: 136 px in one picture |
| 4-10 | 2 | opens 0 | gone | the wind is gone at once, in full light |
| 4-10 | 2 | opens 0 | there | the chimes stand there at once, in full light (and she has turned round in the same picture) |
| 4-10 | 2 | seam 0.05 to 0.15 | gone | round two’s wind is gone at once |
| 4-10 | 3 | opens 0 | there | three chimes stand there again at once, and she who lay on the floor flies |
| 5-10 | 1 | opens 0 to 0.15 | there | her arm with the pot is stretched out at once, and the cup is there |
| 5-10 | 1 | opens 1.1 to 1.25 | gone | her arm with the pot is gone at once |
| 5-10 | 1 | seam 0 to 0.1 | gone | (played) her arm with the pot is gone at once |
| 5-10 | 2 | opens 0 | gone | (played, sideways) her arm with the pot is gone at once |
| 5-10 | 2 | seam 0 to 0.1 | gone | (played) her arm with the pot is gone at once |
| 5-10 | 3 | plays 0.85 to 1 | there | as the table and the chair stand, their shadows are there at once and their threads gone |
| 5-10 | 3 | end 5.75 to 5.9 | there | the pot stands on the table, and in the next picture an arm that was not there holds it over Pokey, and the second cup is full |
| 5-10 | 3 | end 7.75 to 7.9 | gone | and back on to the table at once |
| 5-10 | 3 | end 0 | there | (given early, 4 s in) he stands before the table, and in the next picture he sits beside it: 180 px |
| 5-10 | 3 | end 0 | gone | (given early, 4 s in) he stands before the table, and in the next picture he sits beside it: 180 px |
| 6-10 | 3 | end 3.2 to 3.4 | gone | his whole body under the water is gone at once, while his head and his arms stay (3696f9ca7f) |
| 6-10 | 3 | end 8.1 to 8.3 | there | he stands on the bough, and in the next picture he hangs under it |
| 9-10 | 1 | seam 1.9 to 2.1 | gone | (given) the coal that lies before Pokey is gone at once, and the Drake’s head turns from full face to side face in the same picture |
| 9-10 | 2 | opens 0 | there | the stone floor is lava at once, with its shores, in full light |
| 9-10 | 2 | opens 0 | there | and the three stones lie in it |
| 9-10 | 2 | opens 0.2 to 0.35 | gone | the rest of the crust is gone at once |
| 9-10 | 3 | opens 0 | there | the coal lies there at once |
| 9-10 | 3 | opens 0 to 0.75 | there | the lava between the stones is walled off at once: pillars of rock stand in it |
| S-1 | 1 | seam 0 | there | a dark piece of the hedge, 130 px high, is at its foot at once |
| S-1 | 1 | seam 2.7 to 2.85 | gone | and it is gone at once |
| S-1 | 2 | seam 0 | there | the dark piece again |
| S-1 | 2 | opens 0 | there | a low thorn bush is behind Pokey at once |
| S-1 | 2 | seam 1.65 to 1.9 | there | small thorn tufts at Pokey’s feet, and by the hedge, are there at once |

## Called meant by me: say so if one is not
Lights that go on or out (S-1's light on the safe place, 3-10's light in his hand and on the mushroom, 1-10's red stone); the stars and splashes of a blow; the coal he spits and the coal that is struck; cups that come up from behind her; the crown that comes up with a splash; S-1's withered hedge that has sunk into the ground; words that hang over the chick; 1-10 off to the next room, out of the picture. 6-10: ring and wake on the water, his spear.

## Proven
- Red on 6-10's 41986cc68c (fruit in rounds one and two, the jackfruit), green on 3696f9ca7f with the four 6-10 lines of the list. Red on 8ea1227d21 for 1-10 (533 px), 3-10 (208 px) and 5-10 (the armchair).
- Three plants in made-up pictures, one in the real 5-10; a name nothing answers to is red.
- 2 min 40 s of machine in all.

## What it does not see
A body that changes in its place (pose, eyes, turning round); what is painted by strokes alone; light laid on as light; Dot; Normal; in a round left alone what happens between 16 and 57 s, and the step out of it when the round ends by itself in that while (one lily pad of 2-10 was seen there once, sideways, and is on no list).
