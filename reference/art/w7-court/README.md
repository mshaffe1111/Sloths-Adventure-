# 7-3's old court wall: the gate on its arch, the shaft of his own chair, the ceiling of the room with the door (ART-W6, 12-23, for DIRECT-61)

**Look first:** `in-7-3.jpg` (before, under and past the gate; high beside it; the shaft; the room; below, the same upright).
**Take:** `court.webp`, `court.json` to `src/assets/w7/`; `courtStone.ts` to `src/game/`; `patch -p1 < reference/art/w7-court/court.patch` (t-direct-61 e85d198ae).

A floor of a level may now name a stone: `stone: 'gate' | 'shaft' | 'mass'` (`lay.ts` Floor, `types.ts` Platform); `chairWallPiece.ts` draws it over that floor's own box, in gray and later in paint. No box, no place, no number changes. In `level73.ts` three floors have theirs.
The arch under the gate, and the moss and roots under the ceiling, are pictures only: Pokey walks in front of the arch, and one sees through it.

**One thing for DIRECT-61:** the bank's flag (bank + 60) now stands behind the arch's right pier. About 60 px further right it stands free.
Made by `court.py` (17 s), $0. Each part is cut once; three pictures at most in a frame.
Checked in a copy: tsc; level73, chairWall, chairLeaves and chairChannel tests; 0 page errors both ways up. Not checked: draw check, a phone, catalog rows.
