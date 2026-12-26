# Stand-ins for ART-W6 (ENG-W6BASKET). Pokey stands 89 px. One lookup, `pic()` in `src/game/basketArt.ts`: a painted frame drops in by its name

| Name | Size drawn, px | Pictures | What |
|---|---|---|---|
| `basket` | 104 by 76 | 3 | a lunch basket with no lid, big enough for one sloth: whole, a dark inside at the top; HIS, its front alone, to go over their heads, a step lighter than any other; one of the line, farther back and well darker |
| `lid` | 112 by 30 | 3 | its lid, domed, a loop on top; the darker one of the line; and his, a step lighter |
| `gap` | 100 by 62 | 1 | the dark between the lid and the rim, behind their heads |
| `pokey` | 54 by 46 | 3 | Pokey's head up out of it, seen from the front: looking at you; peering to the right as he goes; eyes squeezed shut |
| `cheeks` | 62 by 34 | 1 | Dot's two cheeks blown right up, one each side of her shut beak, growing out of her own face (her atlas's "surprise", 46 wide) as her head comes 16 px up over the rim: the warning. As wide as his head, her eyes over them, and never over his |
| `foot` | 24 by 12 | 1 | one of his feet, out from under it as he shuffles |
| `fish` | 40 by 26 | 2 | one fish lying on the lid, two ways up |
| `raft` | 140 by 40 | 1 | a raft of tied logs, its deck level, drawn at the queue's own width |
| `post` | 136 by 186 | 1 | a thick mooring post an otter stands on, its foot down in the water. PAINTED: the game's own (w6c) |
| `stick` | 40 by 136 | 1 | the tall stick a watcher's lantern hangs on, with its short arm: it holds the lamp over his head |
| `lantern` | 30 by 60 | 2 | a watcher's own lamp, hung over his shoulder: dim; lit (he is the one who looks next). PAINTED: the game's own (dressnew-w6) |
| `glow` | 180 by 180 | 1 | the lit lantern's light |
| `beam` | 300 by 150 | 1 | the light of an otter's look, from his face at its left down to the floor at its right |
| `ears` | 36 by 18 | 1 | two small round ears sprung straight up, a little bigger than the otter's own |
| `start` | 40 by 34 | 1 | three short strokes over his head as the ears go up, and as he is caught |
| `blush` | 34 by 16 | 1 | two red cheeks over the sitter's own |
| `sweat` | 11 by 16 | 1 | one drop of sweat |
| `rub` | 26 by 16 | 1 | a sleeping otter's forearm, its paw at the left, with which he rubs his nose |
| `snore` | 24 by 24 | 1 | the bubble at a sleeper's nose at its fullest, a light in it |
| `otter` | 128 by 128 | 6 | an otter: on watch, looking away; ears up; his head turned round to look; falling over backwards at what he found; asleep on his back; embarrassed, sitting. Matt's own sheet |
| `wings` | 52 by 34 | 1 | Dot's two wings up over her eyes, one from each side as a hand would be, four long feathers each, their tips apart: she cannot look |
| `patch` | 220 by 20 | 1 | a lamp's light lying on the ground, its two ends clear to see: how far a one-way light goes |
| `foam` | 46 by 12 | 1 | the water curling white at the end of a raft that goes |
| `lunch` | 26 by 26 | 1 | the otter's lunch: a round red fruit in the shape of a heart, a leaf at its stalk |

**Asked for by the lead, 12-23 (2:19 PM), in this order:**
1. `wings`. Mine read as feathers now, and were two leaves before. Best as part of her painted head: crown and beak showing, eyes covered.
2. **The clam** on the chest of the otter asleep on the water, 22 by 16, and the bubble at his nose (`putNapper` in `basketArt.ts`; the otter himself is the painted sleeper, his spear cut off under the water).
3. **Dot's puffed head**: crown, both eyes and the beak must stand clear of the two cheeks at play size, on a sideways phone too. That is what the stand-in does since 42a482204; the numbers further down are from before it:
   her head now grows to 0.83 of the atlas's size at the warning, middle at +27, 84 up; the cheeks 0.9 of their size, middle at +22, 70 up.

**From Matt's own sheet** (`reference/prop-sheets/w6/runners.jpg`), six poses cut into `src/assets/w6/basket-otters.webp`, a light rim round each: on watch, ears up, head turned, falling
over backwards, asleep, embarrassed. The leap and the dive are ENG-W6A's cut, read from its file.

**Already painted, the game's own:** the post and the lamp, cut into `src/assets/w6/basket-props.webp` (`tools/art/w6basket/cut-props.py`), on ART-W6's word.

**In ART-W6's first run:** the basket (front rim whole, one dark oval), the lid, Dot's whole puffed head 60 by 50 in two pictures. Pokey's three faces are cut already, on t-art-w6.
**Still waiting, in this order:** the sitter: sitting, looking away, red to the ears; an otter seen from behind, on watch; a raft from the SIDE, its deck level (ENG-W6TIDE's is seen from
above at a slant: seven of them end to end do not read as a floor).

**Where the two heads sit** (px from the middle of the basket's foot; right and up are plus). The basket is 104 wide, its rim's middle 52 up, its lid 112 wide. Pokey's head: middle at -23,
its foot 49 up, 54 wide; it goes down 10 for a look, eyes shut. Dot's head: middle at +24, 46 wide, its middle 69 up; for the warning it comes up 17 more and a little to the right, her eyes
over her cheeks. Her cheeks: middle at +27, 77 up, 62 wide by 34 high, from -4 to +58: they stop short of his eyes. The lid tips up on her side, 11 degrees.
A watcher's lantern stands 32 px behind him (17 on a post), its lamp 101 px up, and is lit only while he is the one who looks.
