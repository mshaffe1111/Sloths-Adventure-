# The wall of chairs: how to lay it (ENG-W6LIGHTS, for 7-3; DIRECT-54's plan, `reference/qa-reports/DIRECT-73/PLAN.md`)

He sits five small ones down in the carving, each in the chair he chooses. Outside, their wall is a stair of the same chairs: the first one he sat down is the lowest, each in the column he gave it. To play it: one page, `python3 tools/testlink/build.py --toy wall` (the first climb, the way down, the last climb; Easy; sound), or `?fixture=chair-wall`.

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
| `mode` | `stays`; `goes` (each goes in a breath after he treads); `calls` (only the next two are out, three on Easy; what he treads on goes) |
| `way: 'down'` | he comes from the top: the last one he sat down is the first he treads on |
| `shows` | the first time: in one breath their eyes open one by one in his order, a petal shakes loose under each and falls to the ground, his to catch; as the breath ends the first chair slides out. For the wall beside its carving |

**You lay the floors:** the ground at its foot; its ledge 480 over that (960 for ten), within a hop of every column; for ten, a sill 480 up, inside the wall (about 130 wide, in the middle). Going down, the ledge ends beside the wall, 17 px before its left side or sooner. Anything else throws, in words.
**A chair alone** (`loneChairs`): `x` its middle, `y` its seat, `animal` 0 to 9; it goes in a breath after he treads and is back 1.6 s later; with `down: 80` it goes down that far with him instead.
**The animals**, in the order he carries them: crocodile, hare, owl, bear, cat; in the second carving frog, elephant, parrot, monkey, pig. A chair is always the animal he sat down n-th.

## What it does by itself
- His order is kept for the whole level: over flags, lost lives and pauses. A wall that goes is whole again a third of a second after he stands on plain ground.
- If he walks past the carving, the wall stays shut, and while he stands at it the carving glows.
- While he is on the wall the view holds its whole width and every chair of the flight he is on; going down, the chair after next. On every phone.
- He stands before the face, so its head comes out beside him and looks up at him. A chair alone stands on a column down to the ground.
- It never hurts him. What is under it is yours.

## Not in it
The knocked-over chair that gets up late, the giants' shins behind, the eleventh chair, any words, any paint. The level's bots do not play a carving inside a whole run yet (plan, E).
