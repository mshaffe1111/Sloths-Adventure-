# 7-10's hall held sideways: its two walls (ART-W6, 12-23, for DIRECT-65)

**Look first:** `in-7-10.jpg` (round one, round two, his laugh, near, upright).
**Take:** `hall-side-a.webp`, `hall-side-b.webp` to `src/assets/w7/`; `hallSides.ts` to `src/game/`; `patch -p1 < reference/art/w7-hall/sides.patch` (t-direct-65 5a88e8628: one line each in `copyHandPiece.ts` and `golemPiece.ts`). Gray till both pictures are in.

By your measures (`../w7-hand/HALL-SIDES.md`): 375 px each side in detail, quiet to 800, 530 over the floor to 370 under it, dark past that. Old stones as high as Pokey, moss, roots, lit from the room. Nothing in them is a step, a sign, a door, a ring or a vine. In round one the gray floor no longer runs out under the walls.
Two pictures a frame, 36 KB together, about 9 MB unpacked. Made by `sides.py` (6 minutes), $0.
Checked in a copy: tsc, copyHand and golemFight tests 51 of 51, 0 page errors, both ways up. Not checked: draw check, a phone, catalog rows, upright on the buttons.
