# The ceiling that stops his head: how to lay it (ENG-W6LIGHTS, for 7-2 and any level; DIRECT-52's plan, `reference/qa-reports/DIRECT-72/PLAN.md`)

In six worlds he hops up through any floor. Not through these. To play it: one page, `python3 tools/testlink/build.py --toy ceiling` (two floors, six floors; Easy; sound), or `?fixture=ceiling`.

```
ceilings: [{ x: 560, y: F - 135, stones: 'Fpp' }, { x: 560, y: F - 270, stones: 'ppF' }],
```

A row is one floor: `x` its left end, `y` its top (what he stands on), `stones` left to right, 140 px each, 30 thick.

| Letter | |
|---|---|
| `p` | plain: it never moves |
| `F` | a face, asleep. His head knocks on it from below, or he treads on it from above: its eyes open at once, it draws one breath (2.0 s, Easy 2.5; a light runs round it), and up it swings. It stays open, over a lost life too. Asked again while it breathes it blinks, and does not start over |
| `o` | a hole that is there already |

A hole is 120 wide in its stone of 140; the rims stay.

## Measured on the engine
| | Normal | Easy |
|---|---|---|
| Plain stone, from every place, every second hop, still and on the move | held 990 of 990 | 990 of 990 |
| Up through a hole, 135 up (`hole.mts`'s own count) | 90 of 90 | 90 of 90 |
| Up through a hole, 210 up | 0 of 90 | 0 of 90 |
| Up through a hole with a low ceiling over it: a hole at the left, the middle, the right; nine starts, twelve timings of the second hop, his side said at once, 0.33 s or 0.45 s after | 1,296 of 1,296 | 1,296 of 1,296 |
| Of those, his head on the next ceiling | 0 | 0 |
| His thumb at the wall instead | hangs, drops | hangs, drops |

**His paws on the edge** (DIRECT-52's numbers). He comes up in a hole, his feet 26 px or less under its top: a thumb (or his own drift) toward a side with floor, and he is taken up onto it, 4 px in from the rim, in a few steps. No side said, or a wall there: he hangs half a second, his feet 16 px under the top, and drops. Only from the floor under it, a low storey at most: from the foot of a high one (210) his paws find nothing, on Easy too, so he needs the step. A hole he walks into from its own floor is a hole: he falls.

**His rise is spent** as he comes up through a hole with a low ceiling over it, so he never bumps his head on the way. Under a high one nothing is cut.

His head meets it 16 px off the floor: he is drawn 89 tall, and that is what the stone goes by.

## Checked for you, in words
A floor under every stone; 135 or 210 between them (100 to 150 or 210 and more); no other floor inside the row; the letters; and never two stones side by side that both open (`F` or `o`): he would stand on the sliver between them.

## What you must see to
- **The petal he runs for while it breathes must lie where he can run on stone.** The far corner of the second floor is the hole he has just come up by; after a hole in the middle he has one stone. `petalAt` in `src/game/direct/ceilingHarness.ts` works it out.
- **The sides of a wall are yours,** and an ordinary floor or block does not stop his head: where he can stand under the wall's side, put a stone there too (the toy does).
- A face over the hole he came by is asked by accident as he comes up.

Lines may wait on `ceiling:bump`, `ceiling:knock`, `ceiling:open`. Not in it: the cork, the beetles, the high floors' step, any paint. **Still wanted: a drawing of him holding an edge.** For the half second he hangs he is drawn as in a hop (`two-upright.jpg`, `floor-1-hangs`).

A face trodden open from above stays open, as the lead asked; on DIRECT-52's page it shuts again after 1.5 s. One line to change if 7-2 wants that.
