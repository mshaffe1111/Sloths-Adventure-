# World 7's two carvings, square by square, for a phone held up (SCOUT-W7, 12-23)

Belongs to `../w7-old.md` (7-3 Frogger, 7-6 Dig Dug). Design, no game code. The three small Python files are models: they check the rules on this page, not the game.
Read against ENG-W7DIG's toy at 9a26b5470 (`src/game/pictures/`). **CHECKED** = a model here ran it. **A guess** = to try in the hand.

## One picture, not two (RULED by the lead, 12-23)
The toy laid each picture out twice, 9 by 15 upright and 16 by 8 sideways, and started it again when the phone was turned. That is fine for a picture that only has to be finished.
**It cannot work in 7-6, where his own dig becomes the real hall:** turn the phone and his hall is gone. And at 9 by 15 upright the picture runs down to 14 px from the foot
of the screen, so his thumb lies on the bottom rows. So for both carvings here:

**A SQUARE PICTURE, 9 BY 9, THE SAME ONE BOTH WAYS.** Turning the phone moves the frame and nothing else.

| Phone | Screen | A square | The picture | Left free for the thumb |
|---|---|---|---|---|
| ordinary, upright | 390 x 844 | 42 px | 378 | 334 px under it, the full width |
| small, upright | 320 x 782 | 34 px | 306 | 344 px under it |
| big, upright | 412 x 915 | 44 px | 396 | 387 px under it |
| ordinary, sideways | 844 x 390 | 41 px | 369 | about 230 px on each side |
| lowest, sideways | 782 x 288 | 30 px | 270 | about 250 px on each side |

- Upright: hearts and chips on top (132 px, the toy's own number), then the picture, then nothing but thumb. In `pictureRect` that is `foot` 240 upright, where it was 14.
- Sideways: hearts to the left of the picture and chips to the right, not above it. Above it the lowest phone would have 22 px squares, too small to read.
- 9 is odd, so there is a middle; five chairs fit with a wall between each two; and a square is as wide as in the toy today, so its drawing can stay.
- Pictures: `7-3-giants-A.png`, `7-3-giants-B.png`, `7-6-upright-390.png`, `7-6-sideways-844.png`. Code-drawn, for the layout only.

## His thumb
A square is something to see, never something to hit. He touches anywhere, and best in the free part.
- 24 px of travel from where the thumb went down is one square that way. Keep the thumb down and he keeps going. Bend it 24 px another way and he turns, without lifting. (24 is a guess; a flick in the game is 46.)
- Lift, and he stops on the next square. In 7-3 he always stops there; he never slides.
- A thumb that starts on the picture works too. It only covers it.
- Left and right hand are the same. Both thumbs down: the last one that moved.
- A tap is the tickle in 7-6 and nothing in 7-3. The toy gives its picture one way at a time and no tap yet.

## 7-3, the first carving: across the court
```
     A B C D E F G H I
 0   c | c | c | c | c     five chairs, a wall between
 1   . f . f . f . . .     <  the oldest: two feet and a stick, a square each 1.1 s
 2   . . . . . . . . .     the last bank: line up with a chair here
 3   . f . f . . . f .     >  owls, 1.1 s
 4   . . . . . a . . .     a bank, one small animal waiting
 5   . f . f . . . f .     <  panthers, 1.2 s
 6   . . . . . . . . .     a bank
 7   f . f . . . . . f     >  crocodiles, 1.3 s
 8   . . a . P . a a .     he starts here, one animal on his back
```
**The lanes have moved since 82bafda05:** a bank after every lane. Where two lanes touched, the giants stood on each other's feet and nobody could have read it.

**The giants must read as giants at 42 px.** Two ways, upright: `7-3-giants-A.png` (the whole giant from above, see-through, feet solid) and `7-3-giants-B.png` (legs like tree trunks, fading out above).
**My pick is B.** Seen at the phone's own size, B says "somebody enormous is walking past" before you look twice. A says "a strange animal": from above, a paw in front of a head looks like the head.
B is what the old games did too: the floor from above, everybody on it from in front. Its price: a shin covers part of the square above, so it fades to nothing there and never covers a small animal or him.

- `f` is a foot that is down. A lane is a ring of 12 squares, 9 in view: `f.f.....f.f.`, `.f.f...f.f..`, `.f.f...f.f..`, `.f.f.f......` for rows 7, 5, 3, 1.
- **Everything goes by whole squares.** A foot never slides: its shadow falls on the next square 0.4 s before it (Easy 0.6), then it is there. So one look tells him, and nothing has to be guessed.
- Each chair filled, every lane steps 8 in 100 quicker. A chair is filled once and stays filled, even if the third chip puts him out.
- A foot on him is a chip and he is back on row 8 with his animal. It lifts again at once, and its owner bows.
- Out in the court, chair by chair as he fills them: the real one grinds up out of the floor. Five make the stair.

CHECKED (`python3 cross_check.py`), with a model hand that sees only the square in front and is slow to go again (child 0.45 s, 6 hops in 100 without looking; ordinary 0.30 s, 3; sure 0.18 s, none):

| | Chipped on the first crossing | on the last | The whole carving |
|---|---|---|---|
| Normal, child | 30 in 100 | 49 | 3.0 chips (one heart), 48 s |
| Normal, ordinary | 12 | 18 | 0.7 chips, 32 s |
| Normal, sure | 0 | 0 | none, 25 s |
| Easy, child | 13 | 19 | 1.1 chips and never a heart, 42 s |

A careful road was there from 200 of 200 starts. A planted lane with no gap: nobody crosses. A quarter quicker, the child loses 8 chips and not 3. These hands are mine,
not the shared hand; they say which way a number pushes, not what a child will do.

## 7-6, the first carving: one stone, two sleepers
```
     A B C D E F G H I
 0   P . . . . . . . .     the hall's floor line: he walks along the top
 1   # # # # # # # # #
 2   # # # # # # # # #
 3   # # # # O # # # #     the stone
 4   # # # # # # # # #
 5   # # # # # # # # #
 6   # z z # # # z z @     two little rooms, a sleeper in each; @ a face, asleep
 7   # # # # # # # # #
 8   # # # # # # # # #
```
In the toy's own letters (`.` earth, `=` hollow, `B` beast, `P` the way in): row 0 `P========`, row 3 `....O....`, row 6 `.=B...B=.`, the rest `.........`. `@` is new.
- **What it teaches, with no words:** down D, and the left room opens; along the bottom, and the right one does; back, up under the stone, and out sideways. They follow. The stone comes down on both.
- A sleeper sleeps until its room is opened. Then it yawns, for **3 s in this first picture**, and comes. (The toy's beasts walk about from the start. These must not.)
- `@` looks out of the right-hand room. Opened, it is the way on: out in the hall a low door opens where it is.
- Both under the stone, or one there and one gone home, or both gone home: it ends either way. Nobody is squashed. They are sat on, and offended.

CHECKED at the toy's speeds (`python3 first_dig.py`: dig 4 squares a second, walk 5, beast 2.6, wobble 1.2 s). Along that road, by how long he dawdles under the stone:

| Yawn 3 s | goes straight on | dawdles 1 s | 1.5 s | 2 s | longer |
|---|---|---|---|---|---|
| sure | catches nobody | one | both | both | one, then he is touched |
| ordinary | nobody | one | both | one | touched |
| child | one | both | touched | touched | touched |

With a yawn of 1 s a child is touched every time; with 2 s, unless he goes straight on. So: 3 s here, 2 in the second picture, 1 in the third.

## The hall falls where he dug: the rule, for a machine
**Outside.** One square of the picture is one bay of the hall, 320 px wide and 140 deep (the lead's ruling; it was 120): 9 bays, 2,880 px. Row 0 is the hall's air and row 1 its floor.
1. **AIR.** Every square he hollowed is air out there too.
2. **THIN.** A floor square (row 1) of earth with a hollow right under it is thin. It shows a crack. One breath after he treads on it, it goes, and is air from then on.
3. **HOLD.** What he dug, he can hold: he walks its floors, climbs its walls, creeps under its roofs, and goes round their corners. The claw marks are his own.
4. **FALL.** He may let go anywhere, and lands on the next floor below. More than 3 rows (420 px; a fall in a climb may be 450 at most) costs a heart on Normal, nothing on Easy.
5. **STONES** that fell go back to sleep in the earth and leave the hollow open. A sleeper he did not settle is out there, in the same tunnel.

**The check. A dig leaves a road when, from every place he can ever stand or land, he can still get to the door and back to the carving,** both before the thin floor goes and after all of it has gone.
Run it on his dig the moment he steps out. If it ever says no, the wall is wrong, not the player.

**It never says no, and here is why.** He digs from the edge, so his dig is always one piece, joined to the hall. If he can hold every side of it, he can go round the whole of it by hand.

CHECKED (`python3 dig_check.py 1500`), random digs of 10 to 70 squares, from neat to greedy:

| What he can hold | Digs that leave him stuck |
|---|---|
| floors, walls, round their corners | 363 of 1,500 |
| **and under roofs: the rule** | **0 of 1,500** |

**So the roof is the piece to build.** Without the creep under a roof he dug, one dig in four traps him. World 6's claw (roll under, go round, creep) is the nearest thing we have: ask ENG-STEPFOOT whether it can hold
a side it is given instead of a marked root. The model counts no jumps, so it is harder on him than the game. Two planted faults go red: a cave he can only walk in, and a dig in two pieces.

**What greed costs.** Thin floor over a drop that takes a heart: 0.28 a hall for a neat digger, 0.50 for a middling one, 0.83 for a greedy one. Open shafts cost him time: down one wall and up the other.
Crossing 9 bays is about 10 s at a run, more with holes. (`w7-old.md` said twenty seconds; corrected there.) A thin bay takes 1.1 s to cross and the breath is 2.0, so a child who keeps moving is never dropped.
The danger is stopping, and the sleepers he left.

## Not known
- Nothing here has been in a hand. The 24 px, the shadow's 0.4 s, the yawn and the bay's size are guesses to try.
- The deep carving of 7-6 and the water carving of 7-3 are not laid out yet.
- The rule has not been tried in the engine. The check counts squares, not px, so 140 for 120 changes nothing in it (run again: the same 0 of 500).
