# Is every thing he looks for really seen? World 7, 12-24 (ENG-W6LEAF)

`node tools/perf/thingsee.mjs 7-8,7-7` (in t-eng-w6a since 425ad109e): each flag, heart, petal and find is drawn at the same moment with it and without it; what changes is
what can be seen of it. A whole flag with its ring shows about 4,000 px, a heart 2,200, a petal 1,300. Under a quarter is RED. Planted faults (a wall over all, a veil over all) come out red.

| level | gray | not seen |
|---|---|---|
| 7-1, 7-3, 7-8 | out | nothing: all seen |
| 7-2 | out | 5 of 7 flags, behind the painted old wall. CURED in this commit (the wall is drawn before the flags) |
| 7-7 | out | the last flag (x 8105): behind the carved pole; about 950 px of 4,000 upright, 1,270 sideways |
| 7-5 | in | with gray off: flags 5, 6, 8, 9, 10 and both hearts, behind the arches and the great mouth; flags 7, 11, 12 half covered |
| 7-10 | in | its one flag (x 788), behind the hall, gray on or off |
| 7-6 | in | with gray off nothing; 11 petals are buried and come out by digging, 1 petal has no floor near it: neither judged |
| 7-4 | in | with gray off nothing (before ART-W6's paint: to be run again) |
| 7-9 | out | it lays no flag, heart, petal or find in the engine's lists at all: nothing to judge |

Run on Normal and Easy with the softer limits first; the table's numbers and the final limits are from Normal, both ways up. In 7-2 the great bird at the end, which is the way out, is
drawn by its own piece: the tool counts it and does not judge it. The 25 petals under the stone birds are judged since (below).

## The root, cured (seenorder.bundle, on 425ad109e)

The engine drew the flags before the pieces' layers 'under', 'back' and 'world'; a piece that painted a wall, a hall, a tree or a sky in one of them hid them. Now such a piece says in which layer it does
(`StagePiece.paintsOver`), and the flags come after the last of them, whichever piece comes first; after 'world' the hearts, petals and finds too. A level with no such piece is drawn as before.

| level | what hid them | seen now |
|---|---|---|
| 7-4 | the house ('back') | 4 of 4 flags (3 were hidden) |
| 7-10 | the Golem's hall ('world') | 1 of 1 |
| 5-7 LIVE | the great tree ('under') | 26 of 26 (6 were hidden) |
| 4-4 LIVE | the storm sky ('under') | 12 of 12 (all were hidden) |
| 3-7 LIVE | a painted backdrop ('under') | 14 of 14 (2 were hidden) |
| 3-4 LIVE | a painted backdrop ('under') | 12 of 12 (1 was hidden) |
| 3-8 LIVE | a painted backdrop ('under') | 11 of 11 (1 half covered before) |

Whole frames compared, the old order against the new, upright, over each level's length: 0 px changed away from the flags in 3-4, 3-7, 3-8, 4-4 and 5-6; 543 px in two of 115 places of 5-7, which came from tiles still baking
(looked at one of them again by itself: no difference).

## Since then (seen76.bundle, on bdf58f083)

- 5-3 LIVE: the feast's far table lay over all its flags (two were hidden, more were pale). Same rule, World 5's own painter says it too: 25 of 25 seen, both settings, both ways up; 0 px changed away from the flags.
- `--played 1`: the sure hand's run is played again on the page and each thing is looked at while it is there. 7-9: 92 of 92 petals its halls make (nine lie flat and small: "to look at"); 7-10: its flag in round two; 7-6: every petal
  he digs free. Both settings, both ways up. With a planted wall, 93 of 93 red.
- Not judged: Meeca's ribbon in 7-6 (w7_pocket) is buried on purpose and the sure hand does not dig there.
- 7-6 as painted (joined in bdf58f083): sideways, three of its seven flags were behind the dug hall's lit way out. Same rule, one word: 7 of 7, both settings, both ways up.
- 7-2's 25 petals under the stone birds, one by one (7-2-birds-one-by-one.jpg: upright above, sideways below; asleep, awake, in flight): a bird never walks off its petal, it flies away with it a breath after he lands, unless
  he touches it first. The petal itself, without its light: 270 to 315 px asleep, 286 to 332 awake, 724 to 775 in flight, on both settings; with its light 997 or more at every moment. thingsee judges them now (66 of 67 things of 7-2 seen,
  the 67th is the great bird).
