# 8-4 Lantern Run in paint (DIRECT-68, Fri 12-25, for the lead)
**The paint is in for real, and nothing was bought.** Every picture is cut and tinted from art we own (`tools/art/w8/home84.py`). The gray drawing is gone from the piece. Page: `python3 tools/testlink/build.py --toy w84level`.

**Pictures** in `reference/qa-reports/DIRECT-84/paint/`, all phone size from the running page, each upright and sideways: `landing-*` (a landing in the dark, before the leap), `afar-*` (the great tree seen from afar on the way there), `tree-*` (he stands in its crown), `still-*` (the ride), `more-*` (gate, way out, cold one, quiet place, trunk).

## What it is made of
| What 8-4 needs | From |
|---|---|
| The flower: open, shut, cold, double; the two petals over his lap; the great one; the small ones before his feet | World 5's moonflower and its bud |
| The trunk as wide as a wall | World 8's kit. Its wood lies there twice, once upside down, so it meets itself without a seam |
| The crown | ART-W6's leafy domes from 8-6, those without hanging moss (ceiba, fig, mangrove), laid over each other and turned from sea green to night blue. Kept in `reference/art/w8-home/` |
| The same tree from afar | ART-W6's own great tree from 8-6, darkened, six lights in it |
| Leaves on the end of each trunk he climbs | One round bush of the same leaves |
| The gate, shut and open; the jar; the moth | World 8's own |
| Flicker | His own painted clip |
| The sky | World 6's night with its moon taken out (its trees and near bank are the same files, not copies) |

**By code, because it moves with him:** the stalks, the light, the dark, the ring on the beat, the scratches.

## The lead's list, 11:54 AM
| | Done |
|---|---|
| The next flower cut by the edge, upright | The picture shows a little more ahead, and the tall heads are a little smaller. It is whole now |
| The great flower too bright | Turned down, and it lies flat: it covers only his feet |
| The seam in the trunk | Gone |
| World 8's strands and drifting lights | A real switch, `bareAir`, which any level can lay |
| Petals blown out to flat yellow | Their veins and folds show; the light lies round them, behind the petals |
| The white dashes at the ledges' ends | Out. Each ledge's own edge catches the light, brightest where it ends, and its wood shows through the dark |
| The gray stone at the left | Gone, with its rule: nobody sleeps on the road any more |

## The lead's one change, 12:41 PM
- **Leafy crowns** like the rest of World 8: done.
- **He sees the tree once from afar:** on the wide bough of the third stretch, long before he comes to it, the dark opens on a black crown high over the others with lights in it, and shuts again behind him. It is far off, so it stays ahead of him and never slides past. Nothing stops for it.

## Speed beside 4-3
**Counted per frame** (five moments of 8-4, five places of 4-3): 8-4 makes no gradients (limit 2) and draws at most 4.8 screens of pictures, 4-3 at most 5.3 (limit 7.5). The standard check does not see the second canvas the dark is painted on, so I counted it apart: about one more screen before I halved its size.
**Timed on this machine, which has no graphics chip** (so only the comparison says anything), the middle frame at each place, in ms:

| | 8-4 | 4-3 |
|---|---|---|
| Upright | 25 to 34 | 18 to 32 |
| Sideways | 24 to 38 | 22 to 35 |

At its heaviest 8-4 is as heavy as 4-3; in between it is slower, upright by about half. Half of its frame is the dark: one see-through sheet over the whole picture. Painted at half its size it gained 1 to 2 ms. **No phone has measured it.**

## Still to look at
1. **Nobody has played it in paint;** scripts have. Of five sideways plays one lost two tries on the way out, four none. I did not find out why.
2. **The moon's patch in the sky** is a script's work. I see nothing wrong in it at phone size; a painter's eye should still go over it.

## Weight
The sheet is 411 KB, the sky's two strips 123 KB. (Counted on the files.)
