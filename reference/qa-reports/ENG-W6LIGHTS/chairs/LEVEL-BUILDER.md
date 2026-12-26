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

**The way down over water** (7-3's beat 5; to play: 'Down over the water' on the toy page):
```
floors: [..., { the terrace, y: F - 480, x1: 1600 }, { the bank, y: F, x0: 2352 }],
water: [{ kind: 'gray', x0: 1600, x1: 2352, y: F + 40, bed: F + 300 }],
chairWalls: [{ x: 2085, floor: F, from: ['first'], mode: 'goes', way: 'down', petals: true }],
loneChairs: [{ x: 1780, y: F - 480, animal: 5 }, { x: 2010, y: F - 460, animal: 6 }],
```
A way down with no ledge begins from the lone chair beside it: its middle 60 or more from the wall's side, 280 at the most from the far column's middle (300 if it stands 40 or more over the top chair), 0 to 80 over the top chair. It may stand in a `water` row; then a bank at `floor` begins within 280 of the far column. Flown: every order, both settings, from three places on the seat with two ways to hop, 1440 of 1440; all the way down to the bank 240 of 240 at each of four looking times (0 to 0.43 s).
- Going down, the chair he has LEFT goes as soon as he stands on a lower one (DIRECT-61: on Easy it caught him again on his way to a far one).
- **The animals get up and go** (`chairLeaves.ts`; `seven-ways-to-go.jpg`), on a way down that goes and from every lone chair with an animal: asleep till he lands; one eye at once; in the last 0.7 s one small thing of its own; at the end of the breath the seat goes as ever, and the animal leaves past him, on the side he does not hop to. Nothing of that can be stood on or hurts. An empty stone stays; they are back when he stands up at the start of it, or is put back.
- **The next but one peeks** (the lead, 12-23; `the-next-but-one-peeks.jpg`): over the lone chairs before a way down, and down it, the animal two chairs ahead puts its head over the edge of its seat and looks at him, from the ground before the first chair on; as he sets out for the next it goes back, and is asleep when he lands. A look only, within 620 px. Nothing to lay.
- Uneven hops over the lone chairs (DIRECT-61: 200, 150, 260): with even ones a thumb that never looks came over dry in 80 of 120 runs, for his five fill all five columns.
- Seven have a way of their own (crocodile, hare, owl, bear, cat, frog, elephant); parrot, monkey and pig hop off as the frog does. To add one: a row in LEAVES, and one in MOODS.

**You lay the floors:** the ground at its foot; its ledge 480 over that (960 for ten), within a hop of every column; for ten, a sill 480 up, right across the wall (thin: he jumps up through it, and it catches every fall from the second flight). Going down, the ledge ends beside the wall, 17 px before its left side or sooner. Anything else throws, in words.
**A chair alone** (`loneChairs`): `x` its middle, `y` its seat, `animal` 0 to 9; a breath after he treads its animal gets up and goes, and the seat with it; it is back when he stands where he may want it again (plain ground within 200 px of its height), or is put back at a flag; with `down: 80` it goes down that far with him instead. `animal: null`: a plain one. Nobody sits there, and it stays, always; with `down` it is his own (the last climb, below).
**A chair on its back** (`fallenChairs: [{ x, floor, animal }]`): he bumps into it and pushes, 0.3 s: nothing. A breath, and it gets up with a grunt exactly where he stood, moves him gently aside, and stays up. He can hop over it. It wants 120 px of floor on both sides.
**The animals**, in the order he carries them: crocodile, hare, owl, bear, cat; in the second carving frog, elephant, parrot, monkey, pig. A chair is always the animal he sat down n-th.

## What it does by itself
- His order is kept for the whole level: over flags, lost lives and pauses. A wall that goes is whole again a third of a second after he stands on plain ground; a way down, only up where he starts down it.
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
- **A face that is awake carries him** (the lead, 12-23): from the frame the two open their eyes both seats hold him, whatever the drawing still does. The right one counts from then; the wrong one sighs and goes.
- **The eleventh can be his own** (the lead, 12-23; `his-own-chair.jpg`; toy way "And his own chair"): `{ x: x + 390, y: F - 1011, animal: null, down: 311 }`, the same x and y in the wall's `beyond`. As he leaves the tenth all ten fall asleep. He comes to rest on it and slides to its middle; in that step all ten open their eyes and turn to him, and the view holds them all with him (sideways as many as fit); one breath (2.0 s, Easy 2.5), then down it goes with him, 311 px in 2.8 s at the default speed, and stays there for good. Off it before the breath is over, and it asks the same again; put back at a flag, it is up again.
  It is the plug of a shaft (DIRECT-61), or he glides past it to the door: a wall from x + 284 to x + 348, as high as its seat, down to the sill; rock from x + 432 on, 239 over the seat; the room behind it from 700 to 1000 over the floor. Tried from chairs 6 to 10, the sill and the eleventh, 336 ways on each setting: nobody gets in but with the chair. Its column is only drawn, and stops nobody.
- **Where the chair beyond stands is measured:** 165 on from the last column and 131 over the last chair, the ledge 112 past it and 40 over it. Lower, he goes there from the ninth, or from the tenth straight to the ledge. The tenth has to be in the right-hand column (in `cross-water` the corner chair always is the last).

## A line may wait on it
`chairs:wrong3` (CHAIR_MOMENTS): he has answered wrong three times on a wall that asks. Said once.

## Not in it
The giants' shins behind, any words, any paint. The grunt and the wave are stand-ins: the grunt is the log. The sigh is its own (`sound.playStoneSigh`, made in code; `the-sigh.mp3` here to listen to): breath, a low "uhh" that sinks, air; 1.6 s, and the chair goes in without its thud. Nobody has heard it yet: measured only.

## Counted, all 120 orders of the first carving with all 24 of the second, by touch (`climbs.txt`)
| The last climb, from the ground to the ledge behind the eleventh; looks 0 to 0.3 s each time | Normal | Easy |
|---|---|---|
| a hand that knows his order | never wrong, 25 to 28 s by how long it looks, 30 at the longest | never wrong, 29 to 33 s by how long it looks, 37 at the longest |
| one that knows nothing, and learns | 6 wrong, 50 to 58 s by how long it looks, 64 at the longest | 6 wrong, 57 to 66 s by how long it looks, 72 at the longest |
| from a fall till he stands at his question again | 3.1 s at the most | 4.6 s at the most |
| from the ninth past the tenth, or from the tenth past the eleventh | 0 | 0 |
| the hop from the tenth to the eleventh, whatever he does with his second hop | 30 of 36 | 36 of 36 |

Stills: `road-sideways.jpg`, `road-upright.jpg` (the whole road, nobody wrong), `road-wrong-sideways.jpg` (Easy, wrong once at each question).
