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

## The lead's two small things, 1:35 PM
- **One tree:** the trunks he climbs are cut from the kit's blue log now, in the great trunk's light. The pink ones are gone from this level.
- **Something far below, upright:** up in the tree the other crowns lie dim beneath him and sink as he climbs; down on the road there is a glint of still water here and there.

## Speed
**The dark was half of the frame.** It was already a small picture stretched over the screen; what cost was blending a stretched picture over every pixel. Where no light falls it is one colour, so there it is laid as a plain colour now, and the picture only where some light touches (`DarkSheet`), smoothed only where the light falls off steeply: stretched plainly everywhere it was cheaper still, but there was a fine grid in the glow round each flower. No pixel is off by more than 3 of 255.

**Beside 4-3**, five places in each, the machine quiet and **without a graphics chip**; ms for a whole frame (d9f39ffab):

| | 8-4 | 4-3 |
|---|---|---|
| Upright, the middle one | 22.6 | 21.5 |
| Upright, all five | 19.9, 25.4, 22.6, 22.2, 33.5 | 21.5, 21.2, 35.4, 20.6, 32.0 |
| Sideways, the middle one | 29.7 | 30.1 |
| Sideways, all five | 21.7, 29.7, 30.9, 23.9, 40.0 | 30.1, 23.4, 34.4, 29.5, 30.3 |

So it was level with 4-3, within what two runs differ by. **Since then the layout is `lean`** (the plain filter on big soft pictures, as all of World 7 has; ENG-LIGHT, who measured in the tree 39.8 ms before and 22.5 after, on the long road 27.0 and 16.6). Before and after side by side at 2x I see no difference. The dearest place is the tree's crown (the last number), sideways 40 against 4-3's worst of 34. **No phone has measured it.**
Counted per frame: no gradients (limit 2), at most 4.8 screens of pictures (limit 7.5; 4-3 has 5.3).

## Still to look at
1. **Nobody has played it in paint;** scripts have. Now and then one loses a try or two on the way out. Found: the script's hand is late with the second jump when the machine is busy, misses a high flower on the first stretch, and with no new light the dark closes on it, as the rule says.
2. **The moon's patch in the sky** is a script's work. I see nothing wrong in it at phone size; a painter's eye should still go over it.

## Weight
The sheet is 486 KB, the sky's two strips 123 KB. (Counted on the files.)
