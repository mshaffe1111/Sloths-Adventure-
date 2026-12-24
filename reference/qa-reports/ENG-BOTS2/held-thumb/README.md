# The held thumb (845372254) and the hands that play World 7 (ENG-BOTS2, 12-24 evening). CHECKED

Before = bcaac3325 (frozen World 7), after = 845372254 (DIRECT-59's cure on it). All ten levels, both settings, quick and
typical hand, 3 seeds each (`raw/put-backs.txt`): nine levels play as before (no put-back happens in them).

**7-9 no longer ends: 0 of 12 plays, 12 of 12 before.** The hand stands in the doorway of the last room for good.

Why: 7-9's doors set him down with `host.setBack` (hallPiece.ts `rest`), which goes through `softFall`, so the engine
takes a walk through a door for a put-back. A thumb held through the door is then an old push.
It is a player's matter too, not only a hand's. The same push kept for 1.5 s after a door (`raw/door.mts.txt`):
before, he goes on 276 to 322 px in every hall; after, 0 px in hall 2 (the play ends there).

Other callers of `setBack` / `lanternSetBack` I read: basketPiece, gaitPiece's knock, strokePiece's fall, 8-4's fall, the
moss valley, the priced ledge: all real set-backs. Only `rest` in hallPiece is a walk (its `missed` is a real fall).
