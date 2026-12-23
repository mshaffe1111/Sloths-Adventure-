# The Claw, for level builders

## What makes it hard: the gap from one root to the next
He lets go of one marked root and must catch the next. Misses in 100, real engine, Normal (Easy the same), the next root's top 140 px lower:

| gap along x (px) | sure hand | ordinary | child |
|---|---|---|---|
| 6 | 0 | 0 | 0 |
| 30 | 0 | 27 | 39 |
| 50 | 18 | 37 | 45 |

He hangs 22 px in from a bare end, and claws catch up to 40 px out from one. So up to about 18 px he can simply let go; past that he must steer as he falls.
The other moves (sure, ordinary, child): roll under 4, 6, 9 (he only ducks, and tries again); up on top 0, 0, 3; round the end 0, 0, 0; a catch out
of a glide over 420 px 4, 4, 7. The hands' habits are guesses, nobody's measured thumbs: say "about".
Read your own place: `npx tsx tools/difficulty/clawHand.ts` (it plays the toy's row, direct/clawRootHarness.ts).

## The row, in a beat
`clawRoots: [{ x0, x1, y, roll?, catch?, round?, from?, trunk?, stumps?, thick?, speed? }]`
- `y` its top; 38 px thick unless `thick`. `speed` how fast he creeps under it (120 px/s).
- `roll` hold down 0.2 s: under. A flick up: back on top at the same x. A flick 35 degrees or more off: he hops off that way.
- `catch` he takes hold of it falling or gliding past, thumb on or off. Never with down held, nor steering out past its end.
- `round: 'left' | 'right' | 'both'` creeping on takes him up round that end; it shows a curled knob.
- WHAT HOLDS IT, one of these always: `from: 'left' | 'right' | 'both'` (it arches down at that end into ground or water, at most 420 px), or
  `trunk: { x0, x1 }` (a tree that goes up out of the picture and stands on stilt roots; solid, no way past it on top). An end cannot be both arched and round.
- `stumps: [{ x0, x1, up }]` broken wood on it, solid.

## Room
- Hanging, his feet are 124 px under the root's top. No floor closer than 130 px under its top.
- The toy: banks 86 px under the root's top (one plain hop up), clear water 154 px under it (his toes stay dry).
- Flags, ferns, cloths and the door never stand on a marked root. All of this is refused by name.

## Dot's lines
Give a line `does`, not `passX`: he is hanging, so he never "stands past" its spot. `'claw-under' | 'claw-up' | 'claw-round' | 'claw-catch' | 'claw-next'`:
the line goes the moment he has done it, and is never said if he did it before.

## To see it
`?fixture=claw-root` (toy 6-65), four roots over clear water, then the same four over gray.
