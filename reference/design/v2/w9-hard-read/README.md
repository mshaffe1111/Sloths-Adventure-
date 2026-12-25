# Can this wall be done? A small tool for 9-5 Lava Steps (SCOUT-W7, Fri 12-25, for ENG-W5H)
`node wall.mjs` shows my three walls and tests itself. `node wall.mjs my-wall.txt --show` tells you about any other, with the best way drawn beat by beat. For a test: `import { read, solve } from './wall.mjs'`, then `solve(read(text))` gives `can`, `best`, `ways`, `stuck`. Plain node; no game code, and nothing in it has been in a hand.
**CHECKED:** a second program written apart from it, from the rules in words (`check.py`), gives the same answer on 40 random walls, each with and without the jump on the boulder.

## The rules it plays by, and that the level must play by too
1. **A beat is the time of one hop.** Each beat he hops to one of the four steps at his step's corners, or he stands still. Standing still only on black: red sinks.
2. **Whatever is landed on flips.** His first step is black. All black: done.
3. **The boulder comes down on its step at the end of beat 2.** Is he standing there, it waits one more.
4. **It hunts: one hop every second beat, after he has landed, to the step with the fewest hops to where he stands NOW.**
   **Ties, always in this order: the LOWER step; then the one nearer to him sideways; then the RIGHT one.** Never by chance: a child has to be able to learn it.
5. It lands on him: caught.
6. **He lands on it, from the first meeting on:** its step is black, and it is cold for 3 beats, a black step like any other. Then it hunts again; if he is on it just then, it waits till he's off.

**The clock:** it goes by TIME, not by his hops. If it only moved when he does, standing still on black would cost nothing. The tool knows whole beats only; a hand that waits half a beat isn't in it.

## Three walls, easy to hard
`S` he begins, `B` it comes down, `x` a step only the boulder can reach. One letter is half a step across.
```
EASY            MIDDLE          HARD
..B..           o.o.o           .o.o.B
.o.o.           .B.S.           o.o.o.
o.o.S           o.o.o           .S.x.o
```
| | Steps | Best | Ways of that length | Without jumping on it | A hand that runs for red and never looks | ...that looks one hop ahead |
|---|---|---|---|---|---|---|
| **Easy** | 6 | 5 beats | 1 | can be done, 6 | 61 in 100 | 93 |
| **Middle** | 8 | 11 | 8 | **can't be done** | 31 | 97 |
| **Hard** | 9 | 10 | 71 | **can't be done** | 26 | 63 |

- **Easy** teaches: it flips too, and it comes after me. He may finish without ever touching it.
- **Middle** can't be done without the jump. This is where he finds it.
- **Hard** has the lead's turn: one step is out of his reach, and the boulder has to go there for him. Jumping on it at every chance is worse here (56) than thinking (63).
- A fourth, long one without the `x` is in the file, in reserve.
- *The hands are programs that hop at random among what looks good, 60 beats at most. They put walls in order. They say nothing about children.*

## What I learned while laying them
1. **Without an `x`, every wall I tried can be done, and nobody can get stuck:** all 382 ways of putting `S` and `B` on seven shapes of 5 to 10 steps.
2. **With an `x`, most places are a trap.** The boulder only goes where it is on the way to HIM. **A step out of reach at the top, or in a corner of these walls, is never visited, so the wall can never be finished.** It has to lie between two others, in the bottom row or the middle. Always run the tool.
3. **`STUCK` must be 0.** It means: he is safe, hops about, and it can't be finished any more. `Cornered` is not a fault: it has him in a moment, and he starts again.

## Not in it
A second boulder · red that sinks while he is in the air · walls over 14 steps · his ordinary hop (in the level one flick has to be one step) · whether any of this is fun.

*`steps.py` is the first, rough model from the hard read: it shows why a boulder that goes his own way undoes him. `lay.mjs` lists all 382 walls.*
