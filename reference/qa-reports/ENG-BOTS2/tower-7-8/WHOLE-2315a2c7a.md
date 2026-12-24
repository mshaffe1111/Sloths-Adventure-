# 7-8 again, with DIRECT-56's cures, and with the slow hand (ENG-BOTS2, 11:29 PM ET, 12-23)

At 2315a2c7a3758b470bcccaccff2c2f8efe231ede, 7-8 under its own name. As in WHOLE.md: DIRECT-56's script, the shared hand 1.2, the game's own touch, 60 climbs a cell. A fall is more than 100 px; a step back down on purpose from a ledge that now hangs 105 up is none, and is left out (Easy: 0.38 / 0.22 / 0.38 a climb).

| falls a climb, by storey | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | all (20270ca3a) | hearts |
|---|---|---|---|---|---|---|---|---|---|---|
| Normal, sure | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | **0** (0) | 0 |
| Normal, ordinary | 0 | 0 | 0.03 | 0.17 | 0 | 0.15 | 0.23 | 0.05 | **0.63** (0.57) | 0 |
| Normal, child | 0.25 | 0 | 1.25 | 2.38 | 0.48 | 2.35 | 1.42 | 2.82 | **10.95** (10.1) | 0.33 |
| Easy, sure | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | **0** (0) | 0 |
| Easy, ordinary | 0 | 0 | 0 | 0.08 | 0 | 0.03 | 0.08 | 0 | **0.20** (0.02) | 0 |
| Easy, child | 0.07 | 0 | 0.48 | 0.22 | 0.32 | 1.20 | 0.47 | 0.05 | **2.80** (2.43) | 0 |

360 of 360 home (359 before; the lost knock is cured). Longest wait 3.8 s. Quickest climb 144 s.
Storey 6 costs the child about one fall more than before (Normal 1.35 to 2.35, Easy 0.58 to 1.20). Its last two knocking places lie 125 and 110 px under their floor now, 75 before; I did not take it apart further.

## The slow hand: he thinks 2 to 5 s before EVERY move
Nobody is that slow for ever, so he comes in four kinds: `1` never gets quicker; `0.8`, `0.6`, `0.4`: back at the same step he thinks only so much of the time before. 20 climbs each, given up after 900 s.

| he gets quicker by | Normal: home, time, falls, hearts | Easy: home, time, falls |
|---|---|---|
| 1 (never) | **0 of 20** | **0 of 20** |
| 0.8 | 20 of 20, 831 s, 50, 8.2 | 7 of 20, 589 s, 20 |
| 0.6 | 20 of 20, 652 s, 28, 4.1 | 20 of 20, 545 s, 7 |
| 0.4 | 20 of 20, 581 s, 20, 2.5 | 20 of 20, 522 s, 5 |

**THE THUMB BESIDE THE LEVEL** (the lead's rule), Normal, storey 4's second flight, the one that never gets quicker:

    151.20 he has knocked, stands on the sill, thinks
    156.80 on the first ledge (it holds 1.1 s), thinks 3.6 s, thumb off
    160.37 the ledge has gone from under him; on the floor; the stone has been out for 4 s
    165.70 up again, no stone: down, and knock again at 177 s

So this is the LEVEL asking for speed, not the hand failing: a cracked ledge holds 1.1 s, and whoever needs longer to make up his mind goes down with it, as he should. He is never shut in: every time he is quicker he gets further.
WHERE IT ASKS: Normal: flights 5, 6, 9, 13, 14 and the hard place, 15. EASY: THE HARD PLACE ALONE (two steps, one of them cracked, while the stone keeps its 4 s): 18 of the 20 falls of `0.8`, and 13 of its 20 climbs never got past it in 15 minutes.
MY READING: Normal is right as it is. On Easy, where nothing else in seven storeys hurries him, the hard place is a wall for a slow child. A stone that waits there while he is on the climb, as every other stone does, would be the smallest cure; NOT TRIED.

```
t3/three normal sure 60 falls 0.0 [0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0] none in 60 most 0 | steps down on purpose left out 0.0 hearts 0.0
t3/three normal ordinary 60 falls 0.63 [0.0, 0.0, 0.03, 0.17, 0.0, 0.15, 0.23, 0.05] none in 34 most 3 | steps down on purpose left out 0.0 hearts 0.0
t3/three normal child 60 falls 10.95 [0.25, 0.0, 1.25, 2.38, 0.48, 2.35, 1.42, 2.82] none in 0 most 20 | steps down on purpose left out 0.15 hearts 0.33
t3/three easy sure 60 falls 0.0 [0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0] none in 60 most 0 | steps down on purpose left out 0.38 hearts 0.0
t3/three easy ordinary 60 falls 0.2 [0.0, 0.0, 0.0, 0.08, 0.0, 0.03, 0.08, 0.0] none in 48 most 1 | steps down on purpose left out 0.22 hearts 0.0
t3/three easy child 60 falls 2.8 [0.07, 0.0, 0.48, 0.22, 0.32, 1.2, 0.47, 0.05] none in 3 most 6 | steps down on purpose left out 0.38 hearts 0.0
```
