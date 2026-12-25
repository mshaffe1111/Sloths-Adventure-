# 8-2 "Night Blooms", the whole level in gray (DIRECT-65, 12-25, 12:26 PM ET)
**Nobody has played it.** The heart was played by W8-PITCH-2 (a21a376d1, YES); parts 1, 3 and 6 are new, and only my scripts have been through them.
Toy: `python3 tools/testlink/build.py --toy w82` (it opens the level; "The heart alone" is the old road). Laid in `src/game/direct/level82.ts`. Picture: `the-level-in-gray.jpg`.

## What is new
1. **The first flower.** Eight easy boughs up through the crown; the floor rises with them, so who falls loses a step or two. Dot sits by the first flower. He takes hold, a breath goes up from him; a second later her beak opens wide.
3. **The tree twice.** Four turns round one trunk, up one side and then the other: awake up two boughs to a flower, asleep up three to the next. Wherever he wakes, it lies under him. No fruit. On top a stretch with nothing asked.
6. **The door.** It lies before it. He comes, it opens one eye, looks at him, and shuffles over; while it does, two huge orange eyes open over the door. It moves awake here and nowhere else. No words.
- **The dream's sky:** no trees, no mountains; big slow stars, and a floor of cloud under him wherever he is.
- The giant's chin tuft is gone; a beard looks out from under his jaw, the same fur as his back (`his-beard-and-his-back.jpg`).
- He is caught 640 px under his last place, so nobody falls for long from the tall tree.

## Length (on the engine, 48 plays, all won)
| hand | the plain way | with the find |
|---|---|---|
| quick, 0.15 s | 116 to 118 s | 126 to 130 s |
| knows it, 0.3 s | 122 to 126 s | 134 to 137 s |
| ordinary, 0.35 s | 124 to 144 s | 139 to 148 s |
| Easy, 0.5 s | 139 to 148 s | 155 to 168 s |

**The very quickest hand on the plain way is 2 to 4 s under two minutes.**

## By touch: four whole plays, all won, no fall, no page error
Upright 126 s, sideways 144 s with the find (just before the last change: the two eyes moved over the door, the door behind the tapir); after it upright 139 s with the find, Easy sideways 151 s. Since then only the beard was drawn again, nothing in the rules.

## Found and mended on the way
- A dead end in the tree: he woke at a turn's first flower, fell, and the tapir lay on the one bough he needed, out of reach. One more small bough in each turn.
- The door opened only after he had walked by it, and he stood there hugging the tapir.
- After the tree it lay so close to the two fruits that nobody could lead it past the near one. The stretch on top cures it.
- 74 hands that ran, hopped and let go at random for 12 to 15 s, on every part of the way: all got to the end.

## Not in it
The pink bell with its note, flags and petals (they come when the level gets its place in the game), the feather missing from Dot's tail, his own yawn (idle-yawn) and any paint.

## Doubts
- **Four turns may be one too many.** They differ by side only. If it drags, one comes out, and the level is about 8 s shorter: then under two minutes.
- Upright, in the tree, many boughs and dotted lines hang over each other. I can read it; I know it.
- At the end a runner sees the eyes for about a second before the win.

## Checked, and not
Checked: tsc, 27 tests of the dream (three new for the level), monarch, piece sounds, ciTests, generality. **Not checked:** the full suite, the slow performance gates (the tree and the cloud floor draw more than before), a phone, sounds by ear.

## 12:34 PM ET: whichever fruit he stands beside wins (the lead, from W8-PITCH-2)
Of the two, the tapir takes the one he is nearer to; and for 2.5 s after it has set off it still minds him: if he runs to the other, it turns and comes after him. By touch 4 of 4: he stops beside the right one or the left one, upright and sideways, and it eats that one. My first cure passed on the engine and failed by touch: a hand looks for a second first.
