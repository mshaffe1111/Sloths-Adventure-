# 7-3's ten friends on their chairs, 7-7's two sleepers (ART-W6)

**Look first:** `ten.jpg` (all ten at phone size, with Pokey: accepted by the lead 9:46 PM, sent to Matt), `in-7-3.jpg` (in the level itself, toy 7-53), `how-they-leave.jpg` (what each does before it goes, and how it goes), `two-sleepers.jpg`. `first-three.jpg`: every state large.

Made by `../w7-paint/friends.py` (no painter, nothing spent). Pictures: `../w7-paint/chairs.webp` + `.json` (7-3), `sleepers.webp` + `.json` (7-7).

## 7-3: how it goes in
1. `chairs.webp`, `chairs.json` to `src/assets/w7/`; `friendStone.ts` to `src/game/`.
2. `patch -p1 < chairs.patch` (against t-direct-61, 278454861). It touches only art files: `animalArt.ts`, `chairArt.ts`, `chairLeaves.ts`, `pictures/crossArt.ts`. No call changes.
Till the picture is in, the gray ones are drawn, so the tests see what they always saw.

**One door for every animal:** `drawAnimal(..., ink, look)`. `ink.how` says which stone: `awake` (AWAKE), `wall` (ASLEEP), `flat` (the carving). Head, eyes and pupils are separate, so a new pose (peeking over its seat, all ten looking up at him) needs no new picture: call `drawAnimal` with AWAKE, turn the canvas, open the eyes. The crocodile and the toucan are seen from the side and look right: turn them with `scale(-1, 1)`.
**Both sides:** `Seat.side` decides; the body, the paws and the two from the side turn over.
**Cost:** each part is cut once into its own small canvas as the picture comes in, the wall and the columns are laid once; the big picture is never read in a frame. With all ten sitting up on one wall: about 50 small stamps a frame.

**Not done:** the eleventh chair's door and the new court wall (DIRECT-61, 9:38 PM); a phone; `drawcheck`; inventory rows; `drawSigh`, the petals and the water rings are still the gray ones.

## 7-7: the two sleepers and the standing stones (for DIRECT-62; against t-direct-62 9d9c98a02)

- **Take:** `sleeperStone.ts` to `src/game/`, `../w7-paint/sleepers.webp` and `.json` to `src/assets/w7/`, then `patch -p1 < reference/art/w7-chairs/sleepers.patch` (only `rollerArt.ts`: two calls, one line moved up). While the picture is not in, the gray ones stay, so every test that reads them still does.
- `stoneSleeper`: the little one and the big ones, in `drawRoller`'s own transforms. The body turns, the light and the face stay. The near eye opens, whichever side he comes from. Every look there is: `sleepers-poses.jpg`.
- `stoneStander`: the wall between two rooms (`drawGate`), 58 wide in the picture. It goes down whole, so its sleeping face comes down to him (`sleepers-play.jpg`, `in-7-7.jpg`).
- **One number is DIRECT-62's to choose:** `WALL.w` in `brinkLay.ts` is 26, so his shoulder is 16 px inside the stone when he stands against it. At **56** he stands against it as he should; the pictures `sleepers-play.jpg` show that. Tests at 26 and at 56: 88 of 88 (roller, heavyHarness).
- Checked in a copy: tsc clean, 0 page errors upright and sideways, 13 to 32 stamps a frame in all, none from the big sheet, 0.17 ms at most here. NOT checked: a phone, drawcheck, the inventory rows.
- Sideways the standing stone's face is above the picture until it sinks: then it comes down through it.
