# The wall of chairs: how to lay it (ENG-W6LIGHTS, for 7-3; DIRECT-54's plan, `reference/qa-reports/DIRECT-73/PLAN.md`)

He sits five small ones down in the carving, each in the chair he chooses. Outside, their wall is a stair of the same chairs: the first one he sat down is the lowest, each in the column he gave it. To play it: one page, `python3 tools/testlink/build.py --toy wall` (the whole road, the first climb, the way down; Easy; sound), or `?fixture=chair-wall`.

```
pictures:   [{ id: 'first', x: 560, floor: F, kind: 'cross', keeps: true }],
chairWalls: [{ x: 720, floor: F, from: ['first'], mode: 'stays', shows: true }],
loneChairs: [{ x: 1500, y: F - 480, animal: 5 }],
```

| Field | What it is |
|---|---|
| `pictures[].id`, `keeps` | the carving's name; done, it goes back into its wall with his animals in their chairs |
| `x`, `floor` | the wall's left side (it is 250 wide, its seats 284) and the ground at its foot |
| `from` | one carving's name for each flight, lowest first, laid before the wall. Two flights: ten chairs, a sill between |
| `mode` | `stays`; `goes` (each goes in a breath after he treads); `asks` (the last climb, below) |
| `way: 'down'` | he comes from the top: the last one he sat down is the first he treads on |
| `beyond` | in place of a ledge over the last chair: the chair alone he goes on to, `{ x, y }`, laid in `loneChairs` |
| `shows` | the first time: in one breath their eyes open one by one in his order, a petal shakes loose under each and falls to the ground, his to catch; as the breath ends the first chair slides out. For the wall beside its carving |
| `petals: true` | a petal hangs over every chair as soon as his order is known, on the animal's head like a flower. For a way down past which he could just fall: whoever takes the chairs has 4 or 5 of the five, whoever falls past has 1 or 2 (all 120 orders, both settings) |

**You lay the floors:** the ground at its foot; its ledge 480 over that (960 for ten), within a hop of every column; for ten, a sill 480 up, right across the wall (thin: he jumps up through it, and it catches every fall from the second flight). Going down, the ledge ends beside the wall, 17 px before its left side or sooner. Anything else throws, in words.
**A chair alone** (`loneChairs`): `x` its middle, `y` its seat, `animal` 0 to 9; it goes in a breath after he treads and is back 1.6 s later; with `down: 80` it goes down that far with him instead. `animal: null`: a plain one. Nobody sits there, and it stays, always.
**A chair on its back** (`fallenChairs: [{ x, floor, animal }]`): he bumps into it and pushes, 0.3 s: nothing. A breath, and it gets up with a grunt exactly where he stood, moves him gently aside, and stays up. He can hop over it. It wants 120 px of floor on both sides.
**The animals**, in the order he carries them: crocodile, hare, owl, bear, cat; in the second carving frog, elephant, parrot, monkey, pig. A chair is always the animal he sat down n-th.

## What it does by itself
- His order is kept for the whole level: over flags, lost lives and pauses. A wall that goes is whole again a third of a second after he stands on plain ground.
- If he walks past the carving, the wall stays shut, and while he stands at it the carving glows.
- WHAT HE SEES: the first time at a flight, before his first hop, the whole flight for a second (his hop ends it). Then the view goes with him in one size, the next two rows up or down in it, clear of the hearts; near the top the chair he goes on to as well. From the ledge he starts down from, the way down is held already. He is 48 to 79 px tall upright, 56 to 64 sideways, 40 to 44 on the lowest phone (782 x 288); off the look at all five the view takes about a second to come in, and there he was 39 px for the first 0.2 s on the sixth chair. Keep hearts and buttons off the wall's middle: 200 px from each side is theirs.
- He stands before the face, so its head comes out beside him and looks up at him. A chair alone stands on a column down to the ground.
- It never hurts him. What is under it is yours.

## The last climb: "Who sat down next?" (`mode: 'asks'`; DIRECT-54, `reference/qa-reports/DIRECT-73/ONE-ROAD.md`)
```
chairWalls: [{ x: 2920, floor: F, from: ['first', 'second'], mode: 'asks', shows: true, beyond: { x: 3310, y: F - 1011 } }],
loneChairs: [{ x: 3310, y: F - 1011, animal: null }],
```
- The first of a flight stands out alone. He treads on a chair, and it stays; two animals in the row over him open their eyes at once, a breath later (2.0 s, Easy 2.5) both are out: the one he sat down next, and another in its own column. The right one holds and the other goes in. The fifth comes alone.
- **The wrong one** lets him stand 0.35 s, shuts its eyes, sighs, and goes in under him. To touch it and run on is no answer. What he had right stays out, over a lost life too; the same two ask again.
- **Wrong twice at one question (Easy: once), the right one waves.**
- The other one stands off his way to the right one in 288 questions of 360. In the rest the order leaves no choice, and he hops over it.
- The first look at the ten: all their eyes at once, so it gives nothing away; on Easy one by one, in his order.
- **Where the chair beyond stands is measured:** 165 on from the last column and 131 over the last chair, the ledge 112 past it and 40 over it. Lower, he goes there from the ninth, or from the tenth straight to the ledge. The tenth has to be in the right-hand column (in `cross-water` the corner chair always is the last).

## Not in it
The giants' shins behind, any words, any paint. The grunt and the wave are stand-ins: the grunt is the log. The sigh is its own (`sound.playStoneSigh`, made in code; `the-sigh.mp3` here to listen to): breath, a low "uhh" that sinks, air; 1.6 s, and the chair goes in without its thud. Nobody has heard it yet: measured only. The level's bots do not play a carving inside a whole run yet (plan, E).

## Counted, all 120 orders of the first carving with all 24 of the second, by touch (`climbs.txt`)
| The last climb, from the ground to the ledge behind the eleventh; looks 0 to 0.3 s each time | Normal | Easy |
|---|---|---|
| a hand that knows his order | never wrong, 25 to 28 s by how long it looks, 30 at the longest | never wrong, 29 to 33 s by how long it looks, 37 at the longest |
| one that knows nothing, and learns | 6 wrong, 50 to 58 s by how long it looks, 64 at the longest | 6 wrong, 57 to 66 s by how long it looks, 72 at the longest |
| from a fall till he stands at his question again | 3.1 s at the most | 4.6 s at the most |
| from the ninth past the tenth, or from the tenth past the eleventh | 0 | 0 |
| the hop from the tenth to the eleventh, whatever he does with his second hop | 30 of 36 | 36 of 36 |

Stills: `road-sideways.jpg`, `road-upright.jpg` (the whole road, nobody wrong), `road-wrong-sideways.jpg` (Easy, wrong once at each question).
