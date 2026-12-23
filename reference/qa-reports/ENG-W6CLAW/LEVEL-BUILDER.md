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
  or `grows: 'left' | 'right' | 'both'` (it grows out of a stilt or a big root's side there). THIS IS THE ONE FOR A ROOT IN MID-CLIMB: see below.
- `stumps: [{ x0, x1, up }]` wood standing on it, solid. Up to 200 px it is drawn broken off, pale wood on top. Over 200 he can never jump
  onto it (his best rise is 167 px Normal, 186 Easy) and it is a tree: wood and picture both
  go on up into the first floor over it, or out of the picture, whatever `up` says. Under another marked root it stops at its `up`, broken off, so he can hang over it.

## A root in mid-climb, high among storeys
`trunk` is solid from the root up out of the picture and cuts every storey over it; `from` wants ground or water within 420 px. High in the air use `grows`:

    stiltRoots: [{ x: 948, w: 72 }],
    clawRoots: [{ x0: 970, x1: 1300, y: 700, roll: true, catch: true, round: 'right', grows: 'left' }]

- `stiltRoots: [{ x, w?, top? }]` in a beat: great upright roots, drawn BEHIND everything, solid nowhere. `x` its middle, `w` 36 to 150 (64). It goes down to the
  lowest ground, or into the water, or out of the picture; up out of the picture unless `top` lies in a floor. A bare top in the open is refused.
- Its middle about 22 px outside the root's end (at most half its width + 16 px).
- Or no stilt: the end touches a solid's side 90 px tall or more (a cliff, a big root), at most 24 px away.
- The root adds its own top and nothing else: no solid over it, none under it. Its other end may be `round`, bare, or grown too.
- Refused by name: grown out of nothing; one end both grown and round, or grown and arched.
- GLIDE TO IT: the root's top 80 px above the lip he leaves; 400 px Normal, 370 Easy (the toy's; 420 and 380 are the most I measured). Out of a glide he takes its near
  end, creeps, goes round the far end on one thumb and stands on top, ready for the next glide.

- OFF A LIANA: a root with `catch` whose near end is 500 px on from the liana, its top level with the liana's foot (6-8's crux; toys 6-67 to the right, 6-68 to the left).
  He lets go at the far end of the swing and keeps his way and the leaf held. A press works for about a second of every swing. The level check and the bots know it.
- OVER A TIDE a stilt and a trunk's legs go down to the water wherever it stands. An end that arches down (`from`) is laid to the tide's LOWEST mark: within 420 px, or refused.
- The level check flies the second jump to and from an underside, and a chain of lianas on a hand-made stage, both ways.

## Room
- Hanging, his feet are 124 px under the root's top. No floor closer than 130 px under its top.
- The toy: banks 86 px under the root's top (one plain hop up), clear water 154 px under it (his toes stay dry).
- Flags, ferns, cloths and the door never stand on a marked root. All of this is refused by name.

## Dot's lines
Give a line `does`, not `passX`: he is hanging, so he never "stands past" its spot. `'claw-under' | 'claw-up' | 'claw-round' | 'claw-catch' | 'claw-next'`:
the line goes the moment he has done it, and is never said if he did it before.

## To see it
`?fixture=claw-root` (toy 6-65), four roots over clear water, then the same four over gray.
`?fixture=claw-climb` (toy 6-66), two glides between roots in mid-climb, a storey over them and one under.
