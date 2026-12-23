# The hall that falls where he dug: how to lay it (ENG-W6LIGHTS, for 7-6)

One row on a beat, `dug: { x0, y, rows: wholeHall(9, 8), falls: { ... } }`, one hall on a level. Every bad row throws and says why. To see it: `?fixture=dug-falls` (the first hall), `?fixture=dug-deep` (the third).

| Field | What it is |
|---|---|
| `x0`, `y` | the hall's left side and its floor. A square is 320 by 140, nine across, eight deep: 2,880 by 1,120 |
| `falls.squares` | leave it out. The carving hands its list over when the picture is done: `DugHallPiece.give(walls[i].game.squares)`, whole squares `{ x, y }` as ENG-W7DIG's picture keeps them. Until then the hall stands, however often he treads on the sill. Given in the row (the toys do), it falls at his first step out |
| `falls.rock` | the squares the picture would not let him dig (they never crack) |
| `falls.door` | the square the way out begins in. A plain low way opens from it to the hall's right side, and comes out there |
| `falls.stands` | nine entries, `'petal'`, `'heart'` or `null`: what stands on each bay. Never on the sill (A), never anything the road needs |

**Round it you lay:** a bank at its left, level with `y`; at its right a floor at the door's own floor height, and rock over the way from `y` down to its roof. All as deep as the picture.
**The carving hangs in the middle of bay A**, 160 px into the hall: he goes in and comes out within 90 px of its middle, and the sill counts from 60 to 380 px in. He need not take a step for it to fall.
**A flag** goes just before the hall's left side: the sill is A, and he steps onto it from there.

## What happens
1. The hall stands whole. He steps on the sill, and all holds still.
2. One breath (2.0 s, Easy 2.5): his picture as he left it, with what stands on its top line, comes up before him, and grows until every square of it lies on its bay.
3. It falls out, column by column, as the view goes along it to the door and home again (2.9 s; any press brings it home). What stood on a bay he hollowed goes down with it and is lost.
4. It is his: he walks, climbs, creeps and goes round corners on every side of it.
- **A thin bay** (earth with a hollow right under) is cracked. A breath after he treads on it, it goes, with what stands on it. Put back, it is whole and cracked again; what fell stays lost.
- **A fall** of more than three rows costs a heart on Normal, nothing on Easy.

## Lines may wait on
`dug:breath` (he is on the sill), `dug:fell`, `dug:bay` (a thin bay went), `dug:opened` (the check found no road and opened the door's column: tell the lead, it should never come).

## The road
`fallen(hall)` gives the hall his dig leaves, and asks: from every side he can be on, can he get back to the hall's floor and out by the door's way, before the thin floor goes and after? If a dig ever fails that, the door's own
column is opened down to it, and it says so.

## Not in it
The carving itself, the sleepers, the stones as things to see, the second hall under the first, the face behind the door. The level check and the level bots read the hall as it stands BEFORE it falls: a level that goes on
from the door's way needs a hand for the hall (tools/inspect/dugPlay.ts has one that knows the map).
