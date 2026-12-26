# What the painter owes open water

Sizes are game px, with Pokey 89 px standing. Every stand-in is drawn at these sizes through one lookup, so a painted frame drops in by its name.

## His poses (first, in this order)
Facing right, **head at the right**, on clear. 2.25 sheet px a game px, and about 130 game px nose to feet stretched out, to match the 6-7 swim sheet. `SWIM_OWED` in `src/game/heroSwim.ts`.

| Name | Frames | Size | What it is | Drawn today by |
|---|---|---|---|---|
| `back` | 4 | 150 x 55 | **The sleepy float.** On his back, paws on his belly, eyes shut, one slow breath over the four | the tread tipped over; its head is at the left and is turned when yours lands |
| `leap` | 3 | 130 x 90 | Out like a small dolphin: going up, over the top, coming down | the underwater glide, turned |
| `shake` | 4 | 100 x 95 | On the bank, shaking his fur dry, drops flying | his own body wobbled |
| `glide` | 2 | 150 x 45 | After a stroke, arms back along his sides | the crawl's long reach, held |
| `dive` | 2 | 120 x 100 | Nose down, tail end just under | the underwater glide, turned |
| `kick` | 2 | 80 x 130 | Straight up, arms over his head | the underwater glide, turned |

Do not repaint: the crawl (`surf`), the underwater stroke (`under`), the tread (`tread`), the surprise (`first`).

## Clear water (`WATER_FRAMES` in `src/game/openWaterArt.ts`)
2 sheet px a game px. "Repeats" means its left and right sides meet.

| Name | Frames | Size | What it is |
|---|---|---|---|
| `clearBody` | 1 | 512 x 380 | behind him: light at the top, blue-green below, far roots, shafts of sun. Repeats |
| `clearTop` | 1 | 256 x 30 | the top edge, scalloped and bright. Repeats, slides |
| `sand` | 1 | 512 x 74 | dunes, ripples, pebbles, a shell; its foot fades into the earth. Repeats |
| `sandBar` | 1 | 128 x 74 | sand on a shelf or a bar: a slab with a foot of its own, level at both sides. Repeats, pulled a little to fit |
| `sandEnd` | 1 | 58 x 74 | the slab's open right end, a rounded shoulder. Mirrored for the left |
| `sandUnder` | 1 | 64 x 74 | sand thinning away where it runs in under a bank. Mirrored |
| `bankToe` | 1 | 56 x 92 | the foot of a low bank: earth, small roots, grass hanging over the water's end. Mirrored |
| `lightWeb` | 1 | 256 x 46 | the net of light on the sand, soft, gone at top and foot. Repeats; two copies slide |
| `weed` | 3 | 46 x 84 | three plants, one frame each; the code sways them from the foot |
| `fish` | 6 | 36 x 20 | three small kinds facing right, two tail beats each |
| `ring` | 1 | 128 x 30 | a ripple ring lying on the water |
| `drop`, `bubble` | 1 each | 10 x 14, 12 x 12 | one drop thrown off; one bubble |

## Gray water and mud
The two waters must be told apart **by shape** with the colour taken away: clear is scalloped and full of things; gray is ruler-flat and empty.

| Name | Frames | Size | What it is |
|---|---|---|---|
| `grayBody` | 1 | 640 x 380 | solid, a straight pale top line, the trees upside down under it. Repeats |
| `mudBody` | 1 | 64 x 380 | stirred mud, brown-green, thick at the bottom, thinner at the top, see-through enough for shapes. The same all the way across: it is pulled wide |
| `mudEdge` | 1 | 240 x 380 | its front: creeps along the sand first, billows up, uneven, gone at its right. Its left side is `mudBody`. Mirrored |
| `mudPuff` | 3 | 150 x 120 | three soft billows |

The splash is the game's own painted crown; the arches, cattails and root shelves are World 6's (`w6-stilt`). None is owed.
