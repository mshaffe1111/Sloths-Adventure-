# World 6's shared water, for the level builder (ENG-W6A)

One rule for the child: **see the bottom, swim. Can't see it, somebody's in it. Rings mean up.** Every bad row throws as the level is laid and says what is
wrong. Clear water, mud, lines: `reference/qa-reports/ENG-SWIM/LEVEL-BUILDER.md`. Working examples: `src/game/direct/swimHarness.ts` (6-61),
`ringsHarness.ts` (6-63), `waterLightHarness.ts` (6-64). To open them: `#fixture=clear-gray`, `#fixture=rings`, `#fixture=waterlight`.

## Gray water: `water: [{ kind: 'gray', x0, x1, y, bed }]`
- It costs a heart and the way back to the last root he stood on; Easy, only the way back. You write nothing for that.
- Banks 14 px or more over it. **The first gray of a level: 62 to 66 px, the far root 40 px lower** (running straight on lands past it). Then wider. A level
  hop last. The toy ends at 92 px, Easy 76.
- Low roots to hop along: `roots: [{ x0, x1, up }]`, 90 px wide or more, `up` 14 to 70, 40 px or more in from the ends.
  Where no light falls on that gray, `up` may go to 190: the root stands on long legs, in place of a bare post of earth. 130 or wider is kinder: a double
  jump flies about 300 px and overshoots a narrow one.

## Rings, then up: `rings: [{ at: 1329, up: 'otter' }]` on a beat
| Field | What | Unset |
|---|---|---|
| `at` | an x over gray, a list that takes turns, or `'him'` with `x0`, `x1` (under the root he stands on) | |
| `up` | `'spear'`, `'otter'`, `'fish'`, `'piranha'` | |
| `rings` | how long they spread, 0.8 to 3 s; Easy half as long again | 1 |
| `every` | the beat; Easy 1.3 times it | 3.4 |
| `turn` | from one place's rings to the next one's | evenly |
| `high` | how far over the water it hangs | spear 165, otter 178, fish 196 |

- It starts as he comes within 230 px, never before he can see it. Then it goes round while he is near.
- Things that take turns go in ONE row. Two rows on one spot are refused.
- A line can wait until he has seen one: `says: [{ x, text, on: 'rings:seen' }]`.
- Roots under a `'him'` spear: 90 px at the least, 250 to teach it (room to step aside).
- Nothing rings where a light falls. The same place rings again when the light has gone.

## Light on gray water: `lights: [{ x, r }]` on the gray row
| Kind | Row | Limits |
|---|---|---|
| stands still | `{ x: 900, r: 250 }` | `r` 100 or more; a way out within 147 px of its edge |
| moves there and back | `{ x: 3694, to: 4854, secs: 13, wait: 2.4, r: 170 }` | `r` 100 to 200; at most 150 px/s |
| opens and shuts | `{ x: 5694, r: 260, open: 4, shut: 2, fold: 1.2 }` | `fold` 0.8 or more; from anywhere in it a root or bank he can reach as it goes |

- The gray then needs a bed (a floor under it) and banks he can climb, as clear water does. It may touch clear water at the same height.
- `r` is half its width; Easy makes it a fifth wider. `from: 'leaf' | 'firefly'` picks the picture, `up` how high it hangs.
- Out of the light: rings, and a second (Easy two). From the dry he gets no second, so give him light where he drops in.
- **Dark he must not cross: 700 px or more.** I worked that out from his speeds, I did not fly it: a leap out of the light, then the half second he has left,
  could take him about 450, more with a second jump. Run the bots on anything nearer.
- `r` is its width AT THE SURFACE, and that is the rule. The picture narrows on the way down, so lay petals inside about half of `r` near the bed.
- Another piece may drive a light that has an `id`: `OpenWaterPiece.drive(id, { x, k })`, `k` 0 shut to 1 open.
- Held sideways the leaf in the roof is mostly out of the picture. The shaft and the water must tell it; do not hang the lesson on the leaf.

## Bots
`npx tsx tools/inspect/swimBots.ts --toy 6-64 --seeds 1-12 --input touch`. Always `touch`: the old input makes hops no phone can. `--norings` and `--nolight`
turn a skill off, to see that the level needs it.
