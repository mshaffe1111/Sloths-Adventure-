# World 7 on Normal: where hearts and lives go (ENG-BOTS2, 12-24, 7:40 PM ET)

Tree: 281897eadd37841d6e4bc2090a07f501532a9712, what ships tonight. CHECKED. Hearts a play, on average; 40 plays a hand unless said.
"Middle" is the ordinary hand, or the middle bot on 7-3. Four levels have fewer than three places because nowhere else costs a heart.

| level | hand | hearts a play | lives | the dearest places |
|---|---|---|---|---|
| 7-1 | child, middle | 0, 0 | 0 | none |
| 7-2 | **child** | **2.0** | 3 in 40 plays | 1. second wall, storey 10 (y 5,321): 0.65 to 1.0. 2. storey 16, the last (y 1,985): 0.5 to 0.6. 3. storey 8 (y 6,476): 0.15 to 0.5 |
| | middle | 0.3 | 0 | 1. storey 13 (y 3,649): 0.1 to 0.25. 2. storey 16: 0.05. No third |
| 7-3 | child | 1.3 | 2 in 40 | 1. the channel, the chair at x 2,923: 0.5. 2. off the stair's edge on to the first chair, x 2,151: 0.35. 3. the chair at x 2,405: 0.3 |
| | middle | 0.03 | 0 | the channel, x 2,819, one heart in 40 plays |
| 7-4 | child | 1.2, all on the slide | 0 | 1. the gaps: 0.84. 2. the rubble: 0.35. 3. the columns: 0.01. The ride and the way up: 0 |
| | middle | 0.6 | 0 | 1. the gaps: 0.30. 2. the rubble: 0.16. 3. the columns: 0.09. The ride: 0.05 |
| 7-5 | **child** | **about 3.3** | about 1 play in 4 loses five hearts | 1. leap row 3 (x 13,858, "a door for two"): 0.64. 2. row 4 (x 17,472, "the prints"): 0.57. 3. row 2 (x 12,788, "a door for two"): 0.55 |
| | middle | about 1.3 | about 1 play in 45 | 1. row 3: 0.36. 2. row 2: 0.23. 3. row 1 (x 10,595, "a door for one"): 0.19 |
| 7-6 | child | 1.2 the first time, 0.25 once he knows it | 0 | 1. the last floor, x 15,090: 1.1. 2. the same floor, x 14,905: 0.1. 3. under it, y 3,727: 0.03 |
| | middle | 1.0 the first time, 0 after | 0 | the last floor, x 15,090: 1.0. No second |
| 7-7 | child, middle | 0, 0 | 0 | none; it costs thought |
| 7-8 | child | 0.4, by DIRECT-56's hand | 0 | storey 8, the hard place: the only fall that costs a heart. The child bot: 0 |
| | middle | 0 | 0 | none |
| 7-9 | child, middle | 0, 0 | 0 | none |
| 7-10 | child, middle | 0.4, 0.4 | 0 | 1. ring three, x 427: 0.3. 2. ring three, x 754: 0.1. No third |

## Is there a place where one profile loses more than 3 hearts?
**On average, nowhere: the dearest place is the child's 1.1 (7-6's last floor, the first time).**
**In single plays, yes, the child only:**
- **7-2, storey 10: 4 hearts in 8 of 100 climbs.** (In the 40 whole plays: 5 in one of them, and the life with it.) His fifth stone is at 412 px and the sixth, at 495, stands free: 140 px from the
  shaft's left side, with air beyond it. He flies over it to the left and drops the whole 495 px. Elsewhere the last stone mostly has a wall behind it.
- 7-2, storeys 8 and 16: over 3 in 1 of 100 climbs each (4 and 5 hearts).
- 7-5, any one leap row: over 3 in 1 to 2 of 100 plays (reckoned from the misses).
The child hand never learns: he makes the same miss five times running. A real child would do something else by the third, so these single plays are the worst case.

If one thing is changed after tonight: 7-2's storey 10, its sixth stone 60 to 90 px further left, or a rest half-way. Nothing here has to stop the release.

## How it was read, and how far to trust it
- 7-1, 7-2, 7-6, 7-7, 7-9, 7-10 and 7-4's ride: the owner's hand through the whole level in its own place, real engine, the game's touch, hearts and lives as the game counts them. 7-2's ranges: the
  whole level (40 plays) and the wall by itself (100 climbs). 7-10's ring three is played alike by both hands. 7-2's child stops where he loses his life twice in 40: the hand does not begin again.
- 7-3: the child and middle bots. 7-8: those bots and DIRECT-56's hand.
- 7-4's slide: slide74Thumb.ts, 400 slides; "child" is its late thumb, "middle" its child's thumb, as this morning.
- 7-5: 200 plays of every leap row by real flicks (d75flicks.ts), hearts reckoned from how often he falls; the pilot who plays it whole never misses. "Loses five hearts" takes no healing into account.
- The hands' habits are guesses. They know each level's rule. No person has played this.
- One of the child's 40 rides on 7-4 (seed 31) did not end. The HAND's fault: both heads are home, he is still on the last floor above them, and the hand has no line for that and stands there. The level is
  open: made to walk right from there he drops to the lowest floor and is out by the door 17 s later (`hands/7-4-seed-31.mts.txt`).

**The pace test on the same tree: 20 of 20.** At the line as before: 7-8 4.0 s, 7-6 3.9 s, and 7-1 and 7-6 each 19 of 100 seconds in empty stretches (20 allowed; 7-6 was 17).
