# World 9's ground, and 9-1 Pepper Air in paint (ART-W6, 12-25, $0, nothing generated)

The strip (`strip.webp`) went to the lead first. Hot, crust and lava: yes as they are (3:53 PM ET). The shade read as water; redone as darkness on the same stone in the crown's outline, with holes of light. A cold
reader, asked "What is the dark place under the tree?": "Solid dark-grey rock ... look like shadow or bare stone, not a hole." Nobody said water.

| file | what |
|---|---|
| `strip.webp`, `ground.py` | the four grounds side by side, in color and in gray |
| `the-set.webp`, `set.py` | the pieces that repeat: hot and its two ends, soft earth and its ends, shade, what grows in it, crust whole, cracked, broken, lava, bubble, trembling air |
| `wood.py` | the stick, its burnt end, peg, leaves, the tree: one tree, the brown one of World 9's own dawn backdrop, its bark unrolled and laid round every limb |
| `rest.py` | the jaguar on his back (jaguar-atlas) and the belly painted for him, the basin, the pot |
| `pack.py` | the two sheets `src/assets/w9/w9-ground.webp`, `w9-pepper.webp` and `src/game/w9PaintData.ts` |
| `9-1-sideways.webp`, `9-1-played-upright.webp` | the game's own pictures |

In this order, from the repo's root: `ground.py`'s strip needs `wood.py` first; `wood.py`, `rest.py`, `set.py` `<repo> <out>`, then `pack.py <out> <repo>`.

**In the game** (`src/game/w9Paint.ts`): on a stage that is not gray, `stickArt.ts` and `heatArt.ts` draw these pictures in the same places, or their plain ones till the sheets are in. For 9-3 and 9-5 there are
`drawCrustW9` and `drawLavaW9`; no level uses them yet, and I have seen them only as pictures.

**Nothing grows on hot ground.** The world's moss, flowers and plants are left out where a level lays hot ground (`groundPaint.ts` setBarren), so what lives says where it is cool.
Still gray's own shapes: the leaf, rock, cloud, wing and puddle of `heatArt.ts`. 9-1 has none of them.
