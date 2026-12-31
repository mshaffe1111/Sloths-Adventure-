# 5-6: my hand was faulty; the tray leaps and the ledge with the mended hand (DIRECT-62, Wed 12-30, 8:35 PM ET)

Live: `f0f7c66c3fc2e5a3fc9520f8bba84c5425e1c4d8`. New: `85a2fc54dadd61c0a9b0b00064c41a08632cfdf8` (t-eng-stepfoot). The real game on the development page, by touch. Nothing in the game changed.

## The fault

Playwright's touchEnd names the fingers that LEAVE the glass. My hand gave it the ones that stay. So with both thumbs down, lifting the right one lifted the left one, and the right one stayed: the second hop never came, the leaf opened instead. Found by listening to the touches the page receives, and proven after the cure (`end2(1)`: finger 2 lifted, finger 1 still down).
It was in my own scripts since Tuesday's 9-5, never committed. With ONE thumb (steps in 9-5's walls, the cat, hops on the spot) the hand was right.

## 1. The leaps off 5-6's trays: new and live are the same. YES for 5-6 stands

| Leap | New | Live |
|---|---|---|
| Ride 1, run and double hop, sideways, 10 distances from 12 to 300 px | falls every time, flies about 325 px | the same |
| Ride 1, second hop with the leaf held | falls at 12, 30, 60; **over from 80 px** (80, 100, 150, 200) | the same |
| Ride 1, straight hop at the front, steering in the air, leaf | falls at 40, 60, 80; over at 100 | the same |
| Ride 2, leaf held | 60: the tea stops him; over at 100, 150, 200, 300 | the same |
| Upright, both rides; Easy, both rides | the same places | the same |

So **with the leaf both rides can be left early in the live game too**, after about 0.9 s of rolling (the ride takes more than 8 s). Not made by this change, not made worse by it.
The hop from the first moment, the hot tea (16 of 16) and the creeping were tried with one finger: they stand.

## 2. The ledge after the laid table

- **On the way he must go:** yes. But there are **two ways up: from the table, and straight from the ground at its wall.** My "from the ground not at all" was wrong.
- **Heights:** the ledge is 100 px over the table, 172 over the ground. One hop rises 97, a double hop up to 169. At the wall the game pulls him over the last few px, so the ground is enough.
- **From which stretch of the table** (it runs from x 8666 to 8946; second flick so long after the first):

| takes off at | one hop | 0.1 s | 0.2 | 0.3 | 0.4 | 0.5 | 0.6 |
|---|---|---|---|---|---|---|---|
| 8707 to 8764 | no | no | no | no | no | no | no |
| 8794 | no | no | no | no | no | up | no |
| 8824 | no | no | no | up | up | up | no |
| 8854 | no | no | up | up | up | up | no |
| 8884, 8914 | no | up | up | up | up | up | no |
| 8944, 8959 | up | up | up | up | up | up | up |

  (at 8944 and 0.4 s he was up already, and the second flick took him on over it)
- **From the ground**, pushing at the wall: up with a second flick 0.1 to 0.4 s after the first, not at 0.5.
- New and live: the same table.

**Three thumbs, ten tries each on each version, leaps until up** (lateness as guessed in `tools/difficulty/hand.ts`; nobody's measured thumbs):

| | live | new | needed more than three |
|---|---|---|---|
| ordinary (0 to 0.35 s late) | 1 1 3 1 1 1 1 1 1 1 | 1 1 1 1 1 1 1 1 1 2 | 0 of 20 |
| child (0 to 0.6 s late, one in three hops too early) | 1 1 2 1 3 1 1 1 1 2 | 1 1 2 1 3 1 1 1 1 1 | 0 of 20 |
| late (EVERY second flick 0.48 to 0.6 s after the first) | 1 1 5 1 13 5 13 1 1 1 | 5 21 5 5 5 1 5 1 5 1 | 11 of 20 |

The shared tool, 300 leaps from the table: sure 0, ordinary about 4, child about 12 in 100 miss.
The late one goes back to the table after three misses at the wall. He is a made-up worst case.

- **Did our whole plays hang there?** DIRECT-56's report: of 360 plain-input bot runs two were rescued, both of the child's; one of the two at x 9059, this very wall. "By touch nobody is."
- **Cure: none needed.** A child is up by the third leap. If it should ever be made softer for the slowest thumb: the table 30 px longer; then one hop from its end does it (up from 8944 on, today's last 25 px).

Picture: `up-from-the-ground.jpg`.

## 3. What this corrects in 9-5

- **Withdrawn: every heart and fall of mine on the open roads between the walls**, in all three plays (Easy 12-30; Normal upright: 7 and 1 on the first long road, 1 on the third; Normal sideways: 4). I called them "my short jumps, fair". They were a hand whose steering thumb was lifted in mid-leap. They say nothing about the roads, for or against.
- **Withdrawn:** "a missed jump drops me to the start of that road" as a measure of how often it happens. That it does drop him there is so.
- **Stands:** all that happened in the walls (steps with one thumb), the red steps and their warning, the lump, Dot's words, the camera, the end; and both verdicts.
- **So the roads of 9-5 have not been fairly played by me.** I can do that with the mended hand.

And in 5-6's whole play (tray-5-6-second): "28 leaps, two got up" and the "tight" 150 px steps are withdrawn. The steps I have not tried again.

## 4. Who else

Of the touch scripts I found on main and on the branches of the last five days (read, not run), two have the same fault: `reference/qa-reports/ENG-W7HALLS/touch79.mjs` (cb456d4877; 7-9's hall: after each hop it lifts the steering finger) and `reference/qa-reports/DIRECT-53/tools/held-thumb.mjs` (f0022f0a2d; one probe). The shared ones that use two fingers (`tools/qa/`, `tools/testlink/`, `tools/engine/`, READ-1's `th.mjs`) name the finger that leaves, as they should; some say so in a comment. Scripts that people never committed I can't see.
