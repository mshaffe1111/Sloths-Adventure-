# 7-3's ten friends on their chairs, 7-7's two sleepers (ART-W6)

**Look first:** `ten.jpg` (all ten at phone size, with Pokey: accepted by the lead 9:46 PM, sent to Matt), `in-7-3.jpg` (in the level itself, toy 7-53), `how-they-leave.jpg` (what each does before it goes, and how it goes), `two-sleepers.jpg`. `first-three.jpg`: every state large.

Made by `../w7-paint/friends.py` (no painter, nothing spent). Pictures: `../w7-paint/chairs.webp` + `.json` (7-3), `sleepers.webp` + `.json` (7-7).

## 7-3: how it goes in
1. `chairs.webp`, `chairs.json` to `src/assets/w7/`; `friendStone.ts` to `src/game/`.
2. `patch -p1 < chairs.patch` (against t-direct-61, 97b4b4557 or later while these four files are the same). It touches only art files: `animalArt.ts`, `chairArt.ts`, `chairLeaves.ts`, `pictures/crossArt.ts`. No call changes; the parrot becomes the toucan.
Till the picture is in, the gray ones are drawn, so the tests see what they always saw.

**One door for every animal:** `drawAnimal(..., ink, look)`. `ink.how` says which stone: `awake` (AWAKE), `wall` (ASLEEP), `flat` (the carving). Head, eyes and pupils are separate, so a new pose (peeking over its seat, all ten looking up at him) needs no new picture: call `drawAnimal` with AWAKE, turn the canvas, open the eyes. The crocodile and the toucan are seen from the side and look right: turn them with `scale(-1, 1)`.
**Both sides:** `Seat.side` decides; the body, the paws and the two from the side turn over.
**Cost:** each part is cut once into its own small canvas as the picture comes in, the wall and the columns are laid once; the big picture is never read in a frame. With all ten sitting up on one wall: about 50 small stamps a frame.

**Not done:** the eleventh chair's door and the new court wall (DIRECT-61, 9:38 PM); a phone; `drawcheck`; inventory rows; `drawSigh`, the petals and the water rings are still the gray ones.
