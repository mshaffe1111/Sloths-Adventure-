# World 7's two carvings, square by square, for a phone held up (SCOUT-W7, 12-23)

Belongs to `../w7-old.md` (7-3 Frogger, 7-6 Dig Dug). Design, no game code. The small Python files are models: they check the rules on this page, not the game.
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
- Pictures: `7-3-giants-B.png` (and A, not taken), `7-3-water-390.png`, `7-6-upright-390.png`, `7-6-sideways-844.png`, `7-6-second-390.png`, `7-6-deep-390.png`. Code-drawn, for the layout only.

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
 1   . f . f . f . . .     <  the oldest: two feet and a stick, a square each 1.3 s
 2   . . . . . . . . .     the last bank: line up with a chair here
 3   . f . f . . . f .     >  owls, 1.3 s
 4   . . . . . a . . .     a bank, one small animal waiting
 5   . f . f . . . f .     <  panthers, 1.4 s
 6   . . . . . . . . .     a bank
 7   f . f . . . . . f     >  crocodiles, 1.5 s
 8   . . a . P . a a .     he starts here, one animal on his back
```
**Slower since b7c9a47fe** (the rows are the same, the beats and the shadow are not), so that both carvings together cost a child about one heart's worth.
And since 82bafda05 there is a bank after every lane. Where two lanes touched, the giants stood on each other's feet and nobody could have read it.

**The giants must read as giants at 42 px.** Two ways were drawn: `7-3-giants-A.png` (the whole giant from above, see-through, feet solid) and `7-3-giants-B.png` (legs like tree trunks, fading out above).
**RULED by the lead: B.** Seen at the phone's own size, B says "somebody enormous is walking past" before you look twice. A says "a strange animal": from above, a paw in front of a head looks like the head.
B is what the old games did too: the floor from above, everybody on it from in front. Its price: a shin covers part of the square above, so it fades to nothing there and never covers a small animal or him.

- `f` is a foot that is down. A lane is a ring of 12 squares, 9 in view: `f.f.....f.f.`, `.f.f...f.f..`, `.f.f...f.f..`, `.f.f.f......` for rows 7, 5, 3, 1.
- **Everything goes by whole squares.** A foot never slides: its shadow falls on the next square 0.5 s before it (Easy 0.75), then it is there. So one look tells him, and nothing has to be guessed.
- Each chair filled, every lane steps 5 in 100 quicker. A chair is filled once and stays filled, even if the third chip puts him out.
- A foot on him is a chip and he is back on row 8 with his animal. It lifts again at once, and its owner bows.
- Out in the court, chair by chair as he fills them: the real one grinds up out of the floor. Five make the stair.

CHECKED (`python3 cross_check.py`), with a model hand that sees only the square in front and is slow to go again (child 0.45 s, 6 hops in 100 without looking; ordinary 0.30 s, 3; sure 0.18 s, none):

| | Chipped on the first crossing | on the last | The whole carving |
|---|---|---|---|
| Normal, child | 15 in 100 | 30 | 1.4 chips, 42 s |
| Normal, ordinary | 6 | 5 | 0.3 chips, 32 s |
| Normal, sure | 0 | 0 | none, 25 s |
| Easy, child | 10 | 17 | 0.7 chips and never a heart, 44 s |

**What the real toy says** (ENG-W7DIG, `cross.ts` CROSS_FIRST at 69b5d1606, 200 plays a hand, reported to me, not seen): Normal, child 2.1 chips in 46 s, ordinary 0.4 in 30 s, sure none in 26 s; Easy, child 0.3 in 39 s. A little dearer for a child than my model, and close.
Left to right costs no more than nearest first there either. **A foot that already stands in a square only blocks him; it is a chip only when it comes down on him** (their choice, and a good one: the giants would be horrified to step on anyone).

A careful road was there from 200 of 200 starts. A planted lane with no gap: nobody crosses. These hands are mine,
not the shared hand; they say which way a number pushes, not what a child will do.

## 7-3, the second carving: the last five chairs, over the water
```
     A B C D E F G H I
 0   c | c | c | c | X     the last five chairs; X has its back to him until the other four are filled
 1   t t . . t t . . t     <  turtles in pairs, 1.8 s: they sink
 2   s s s . . . s s s     >  slabs of three, 1.4 s
 3   s s s s . . s a s     <  slabs of four, 1.5 s; one small animal riding by
 4   E . . . . . . . .     the middle bank; E the eleventh chair
 5   . f . f . . f . f     <  panthers, 1.2 s
 6   . . . . . . . . .     a bank
 7   f . f . . f . f .     >  crocodiles, 1.3 s
 8   . a a . P . . a .     he starts here
```
Rings of 12: row 7 `f.f..f.f....`, 5 `.f.f..f.f...`, 3 `ssss..ssss..`, 2 `sss...sss...`, 1 `tt..tt..tt..`.
- What he feared becomes what he needs: below the bank he dodges what moves, above it he must stand on it. It carries him a whole square on its beat; a ripple shows the next square 0.5 s before.
- **A turtle he stands on for 2.4 s goes under,** both of the pair, for 1.5 s. It pulls its head in first.
- In the water, or carried off the edge: a chip, and he is back **on the last bank he stood on**, not at the start.
- **The polite one.** Stand still on a bank for 1.2 s and the lane in front stops, one foot in the air, for 1.8 s. Once a lane, each crossing. It is his oldest trick, and the giants have manners.
- **The tenth chair is always the corner, I0.** It keeps its back to him, and turns round when the other four are filled. For it alone everybody is another 5 in 100 quicker.
- **The eleventh chair** (RULED: middle bank, far left) is at A4. Plain, no carving, no wall round it, always open, and he passes it on every crossing. He can hop into it whenever he
  likes: nothing happens, and the procession stands still and looks the other way until he hops out. It costs nothing and gives nothing.
- A chair already filled, or the wall between: he just doesn't go. No chip.
- Each chair filled, every lane is 5 in 100 quicker.

CHECKED (`python3 water_check.py`), the same three hands, 300 carvings each:

| | Chips at each chair, first to last | In all | Time |
|---|---|---|---|
| Normal, child | 0.3, 0.3, 0.5, 0.5, **2.1** | 3.7 | 91 s |
| Normal, ordinary | 0.1, 0.1, 0.2, 0.2, **1.2** | 1.8 | 80 s |
| Normal, sure | 0, 0, 0, 0.1, 0.1 | 0.2 | 56 s |
| Easy, child | 0.3, 0.2, 0.5, 0.3, 1.8 | 3.1 and never a heart | 110 s |

A planted water lane with nothing in it: nobody crosses.
**One hard place, on purpose (RULED): the tenth chair.** The four before it are kind: 1.6 chips for a child, together.
**Both carvings together, Normal: a child loses 1.1 hearts** (0.2 and 0.9: a heart is three chips in one carving, and chips are not carried to the next); an ordinary hand 0.3; a sure one none. In about two and a quarter minutes for a child.
It makes no odds in which order he fills the four. (An earlier page put a dry stone under the corner. It made the tenth chair as easy as the rest, so it is gone.)
Not measured: how much the polite one helps. My hand goes when it is clear and hardly ever stands still long enough to be seen.

## 7-6, the first carving: one stone, two sleepers
```
     A B C D E F G H I
 0   P . . . . . . . .     the hall's floor line: he walks along the top
 1   # . . . . . . . .
 2   . . . . . . . . .
 3   . . . . O . . . .     the stone
 4   . . . . . . . . .
 5   . . . . . . . . .
 6   . z z . . . z z @     two little rooms, a sleeper in each; @ a face, asleep
 7   . . . . . . . . .
 8   . . . . . . . . .
```
In the toy's own letters (`.` earth, `#` rock, `=` hollow, `B` beast, `P` the way in): row 0 `P========`, row 1 `#........`, row 3 `....O....`, row 6 `.=B...B=.`, the rest `.........`. `@` is new.
- **What it teaches, with no words:** down D, and the left room opens; along the bottom, and the right one does; back, up under the stone, and out sideways. They follow. The stone comes down on both.
- **He holds the stone up while he is under it (RULED by the lead, 12-23),** paws over his head, and it trembles. It comes down 0.5 s after he leaves. So the question is never "am I quick enough", it is "when do I let go".
- A sleeper sleeps until its room is opened. Then it yawns, for **3 s in this first picture**, and comes. (The toy's beasts walk about from the start. These must not.)
- `@` looks out of the right-hand room. Opened, it is the way on: out in the hall a low door opens where it is.
- Both under the stone, or one there and one gone home, or both gone home: it ends either way. Nobody is squashed. They are sat on, and offended.

CHECKED at the toy's speeds (`python3 first_dig.py`: dig 4 squares a second, walk 5, beast 2.6, and the stone 0.5 s after he leaves it). Along that road, by how long he holds the stone up:

| Yawn 3 s | goes straight on | holds 0.5 s | 1 s | 1.5 s | 2 s | 2.5 s | longer |
|---|---|---|---|---|---|---|---|
| sure | catches nobody | nobody | nobody | one | both | both | one, then he is touched |
| ordinary | nobody | nobody | one | one | both | touched | touched |
| child | nobody | one | one | both | touched | touched | touched |

With a yawn of 1 s a child is touched every time; with 2 s, unless he holds it less than a second. So: 3 s here, 2 in the second picture, 1 in the third.

## 7-6, the second carving: two in one room
```
     A B C D E F G H I
 0   P . . . . . . . .
 1   # . . . . . . . .     A1 is the sill
 2   . . . . . . . . .
 3   . . O . . . . . .     a stone for the one
 4   . . . . . O . . .     a stone for the two
 5   . . . . . . . . .
 6   = B . . . . . . .     one sleeper
 7   . . . . . . B B @     two sleepers in one room, across the only way to the face
 8   . . . . . . . . .
```
In the toy's letters it is `PICTURE` in `second_dig.py`. Yawn 2 s. Picture: `7-6-second-390.png`.
- **What it teaches: one stone for two who follow.** In the first carving two came from two sides. These two lie in one room and come out in single file, so the stone has to wait for the second one.
- **A sleeper is fat. Nobody gets past one who lies there,** asleep or yawning. (NEW: a rule for the toy. It changes nothing in the first carving or the deep one.) So he can't slip along to the face: he has to
  wake them and bring them out.
- **Step out on the far side** (THE TOY SAYS OTHERWISE, see below). Back the way he came there is a second road to him, and they take it, round the stone. On the far side the only way to him is under it. This is the thing to find out, and the lone sleeper
  on the left shows it first, with one.
- No seeds and nothing on the top line. What his digging costs waits for the deep one: one thing at a time.
- Three sleepers and two stones. If he wastes a stone he can still lead them off and go round to the face. It ends when he is there, settled or not.

CHECKED (`python3 second_dig.py`), how many of the pair the stone takes, by how long he holds it up. No chips where a number stands alone:

| The pair | lets go at once | 0.5 s | 0.75 | 1.0 | 1.25 | 1.5 | 2.0 |
|---|---|---|---|---|---|---|---|
| far side, sure | 0 | 0 | 1 | **2** | **2** | **2** | 1 |
| far side, ordinary | 0 | 1 | 1 | **2** | **2** | **2** | 1, a chip |
| far side, child | 0 | **2** | **2** | **2** | **2** | 1, two chips | touched |
| back the way he came, anybody | 0 | 0 to 1 | 1 | 0 to 1 | 0 to 1 | 0; a child is touched | 0; all but the sure hand touched |

**Holding it about a second works for every hand,** and letting go at once works for none: that is the lesson, and the held stone made it clearer than it was at 1.2 s.
**What the real toy says (ENG-W7DIG, a65561712, reported to me at 1:06 PM; it is right and my model is not):** holding it 0.75 to 1.5 s takes both whichever side he steps out, 40 of 40, because both are in the shaft by then.
So **the lesson of this picture is the holding, not the side.** There is also a way with no stone: wake them from the left, let them follow him up, and dig down to H7 from above. That stays: it is a clever child's way.
In the deep carving a 1 s yawn catches any thumb 0.15 s late at a corner; at 1.5 s the short, neat and greedy roads all work up to 0.2 s late. **The yawn there is 1.5 s now,** until the lead's play says otherwise.

In my model, back the way he came never gets both. Straight at the face past the pair: he is stopped, as he should be. The lone one gives every hand a second or so.
All three settled: 34 squares, 17 s for a hand that knows the way.
**Out in the hall** four bays are gone, B, D, E and G, and nothing is thin. The low door is at H7, seven rows down his own shaft: 7 s, hand over hand. This is where he first climbs a shaft he dug himself, with nothing after him.

## 7-6, the deep carving: the lock
```
     A B C D E F G H I
 0   P . . . . . . . .     the hall, with what stands on it: petals on B C D E G, a heart on F
 1   # . . . . . s # #     # is rock: it can't be dug, and it never falls
 2   . s O . . . # = @     @ the face, and the little hole beside it
 3   . . . . . . # O .     THE LOCK: the stone at H stands in the only way to that hole
 4   . = B . s . # . .
 5   . . . . . O # s .
 6   . . # . . . # . .
 7   s . . . B = . = B     the wall of rock in G has one gap, down here
 8   # . . . . . . . #
```
In the toy's letters it is `PICTURE` in `deep_check.py`, ready to copy (`@` and the yawn are new to the toy).
- **One idea, turned round.** Until now a stone was a thing to drop on somebody. This one is a door. Dig under it from the far room, step aside to I, and it comes down; go up through the place where it stood.
- **And the far room has one way in.** Whoever he woke on the way is coming in behind him. So the stone he has to drop for the door is the stone that drops on them. That is the picture's best moment.
- Each sleeper has a stone near it: C over the first, F over the second, the lock over the third. A sleeper yawns 1 s here.
- Five seeds, all off the road. The one at G1 hangs right under the hall's floor.
- The door is at H2, up a rise: he goes to the bottom to get to the top. When he is there the face opens its eyes, and the picture is over, settled or not.

CHECKED (`python3 deep_check.py`), four roads at the toy's speeds, with a hand that knows the way:

| The road | Squares dug | Seeds | Sleepers settled | Chips, quick thumb / slow | The hall after |
|---|---|---|---|---|---|
| short | 19 | 2 of 5 | 2 of 3 | 0 / 1 | 1 bay gone |
| short, dawdling in the far room | 19 | 2 | 1 | 3 / 5 | 1 gone |
| neat, all three | 26 | 2 | 3 | 0 / 1 | 2 gone, 1 thin |
| greedy, every seed | 34 | 5 | 3 | 0 / 1 | 3 gone, 1 thin |

These take 8 to 16 s because the hand already knows the answer; a person has to find it, and my guess is a minute. **The held stone made this one kinder:** the slow thumb loses one chip where it lost three or four. The far room is still the crux, but if it feels too easy in the hand, shorten the yawn to half a second before anything else.
## The hall falls where he dug: the rule, for a machine
**Outside.** One square of the picture is one bay of the hall, 320 px wide and 140 deep (the lead's ruling; it was 120): 9 bays, 2,880 px. Row 0 is the hall's air and row 1 its floor.
1. **AIR.** Every square he hollowed is air out there too.
2. **THIN.** A floor square (row 1) of earth with a hollow right under it is thin. It shows a crack. One breath after he treads on it, it goes, and is air from then on.
3. **HOLD.** What he dug, he can hold: he walks its floors, climbs its walls, creeps under its roofs, and goes round their corners. The claw marks are his own.
4. **FALL.** He may let go anywhere, and lands on the next floor below. More than 3 rows (420 px; a fall in a climb may be 450 at most) costs a heart on Normal, nothing on Easy.
5. **STONES** that fell go back to sleep in the earth and leave the hollow open.
6. **THE SILL.** The floor square under the carving itself, A1, is rock in all three pictures. That is where he steps out, so he can never step out into his own hole.

**Taken back:** this page said a sleeper he did not settle walks the same tunnel out there. A tunnel is 140 px high and Pokey is 89: nobody could get past it, over or under. So the ones he left have gone home.

**The check. A dig leaves a road when, from every place he can ever stand or land, he can still get to the door and back to the carving,** both before the thin floor goes and after all of it has gone.
Run it on his dig the moment he steps out. If it ever says no, the wall is wrong, not the player.

**It never says no, and here is why.** He digs from the edge, so his dig is always one piece, joined to the hall. If he can hold every side of it, he can go round the whole of it by hand.

CHECKED (`python3 dig_check.py 1500`), random digs of 10 to 70 squares, from neat to greedy:

| What he can hold | Digs that leave him stuck |
|---|---|
| floors, walls, round their corners | 363 of 1,500 |
| **and under roofs: the rule** | **0 of 1,500** |

**So the roof is the piece to build.** Without the creep under a roof he dug, one dig in four traps him; with the sill (rule 6) it is 646 of 1,500, because the outer wall is no longer a ladder home. With roofs it is 0 either way.
Nearly all of them are "can't get back to the carving", not "can't get to the door" (359 and 4 of the 363). BUILT and CHECKED on the real engine by ENG-W6LIGHTS, toy 7-82: 2,400 digs, none stuck (reported to me, not seen). World 6's claw (roll under, go round, creep) is the nearest thing we have: ask ENG-STEPFOOT whether it can hold
a side it is given instead of a marked root. The model counts no jumps, so it is harder on him than the game. Two planted faults go red: a cave he can only walk in, and a dig in two pieces.

**What greed costs: I had it wrong, and the model caught it.** `w7-old.md` said a greedy digger gets a hard run and a neat one a stroll. He doesn't. He can hold whatever he dug, so his own
tunnels are always a short cut, and more digging is no slower. The deep carving, dug neatly and then with more squares hollowed at random, 120 halls each:

| Squares more than neat | To the door | Bays gone or thin, of the 6 that can go |
|---|---|---|
| none | 11.5 s | 3.0 |
| 8 | 11.0 s | 3.8 |
| 16 | 11.0 s | 4.5 |
| 24 | 11.8 s | 5.1 |

**What does go up is the floor he loses. So the price is what stood on it (RULED: yes).** The top line of the picture is the hall, and it shows what stands on each bay: petals, a heart. A bay that is gone, or that goes under him, takes its things
with it. Seeds in the wall or petals in the hall: he can see both, and he chooses. It is a fair price, it needs no words, and it is one line of data a bay.
It is shown **before** he digs, so he sees what his greed costs and may still choose it. **It is never the way itself:** nothing he needs for the road ever stands on a bay.
Moving the way out to the hall's far end does not help (22.0, 20.9, 20.6, 21.1 s); I tried it.
The hall is 11 to 14 s to the door, my sums at 285 px a second, 220 climbing and 130 creeping. A thin bay takes 1.1 s to cross and the breath is 2.0, so a child who keeps moving is never dropped. The danger is stopping, and the sleepers he left.

## Not known
- Nothing here has been in a hand. The 24 px, the shadow's 0.5 s, the yawn and the bay's size are guesses to try.
- In 7-6 the model's sleepers always take the shortest way. If the toy's choose between two equal ways differently, "back the way he came" may catch a little more or less.
- The rule has not been tried in the engine. The check counts squares, not px, so 140 for 120 changes nothing in it (run again: the same 0 of 500).
- **The levels round the carvings,** beat by beat: `../../../handoffs/briefs-1223/direct-73-76.txt`. The court's climb is checked by `court_check.py`.
