# ENG-SPIREFOOT 2: Matt's "just thrown together" on 4-9, answered (t-eng-spirefoot)

## FIRST: done. Take @@HASH@@ onto main 88d80496dd59e30cd42f8ec00318cedcddba80fa
Cut on that main; its tree has nothing of ENG-LIGHT beyond what main already has (0 added lines name it). The branch also carries its own first
assignment's history, joined with `-s ours`: that history changes no file.
Start 5:58 PM ET 12-22 (the lead's message). CHECKED = by me, on the log named (logs/ here).
FRAME NUMBERS ARE A SOFTWARE RENDERER'S (headless Chromium, no phone GPU): only ever one build beside another.

## What he will see
1. **Where to climb.** Every way up is a braided vine ladder with red rungs, its foot on the ledge, its top over the next one
   (`spire/spireClimb.ts`; art cut from our N-12-a). The ring under it runs on to the wall, so it always leans on stone.
2. **The bridges.** The fern is a deck as long as its gap, at its own size (`spire/spireFern.ts`). A picture wider than 40 px is laid round the tower in
   slices (`spire/spireCtx.ts`), not stood off it like a board.
3. **The last door.** Seated in the wall, no aura bars, its sill with end stones (World 4's gate picture: looked at on 4-1 to 4-8, open).
4. **What stops him.** Every pillar and door buttress is a pale stone wall standing on the ledge he walks: capstone, foot stone, shadow on the ledge;
   side-on it is the same stone in shade on the ledge's own end (`spireArt.ts` drawColumns, drawLedgeEnds).
5. **The ledges.** Pieces that meet are one ledge with one smooth shade; the end stones go on from the ledge's own (they were cut 24 px from every end).
6. **Each ring a face of its own,** built into the wall (`spireArt.ts` drawFaces, `SpireSpec.faces`, `tools/art/spire/faces.py`): moss; flowers; broken
   rooms; a carved course and a sloth in its niche; torn banners; barred windows; her nest and claw marks. Greener low, drier and warmer high. The
   wall is sixteen courses before it repeats, not eight.
7. **The far side.** The backdrop's foot is in a far bank of cloud (it ended in a straight line, on the live game too). The falls are soft streams with no
   stamped edge, spray at their foot (`spire/spireFoot.ts` drawFarCloud, `spire/spireFalls.ts`).
8. **The look down** shows the rings he climbed (it went down a bare tower). Only while he looks.
9. **Words.** Dot: "Flick up by the ladder to grab on." on a spire only; with the Pad, "Jump at the ladder, hold Pad up." Both the lead's yes.

Level data changed: 4-9's ring ends and starts (UNDER 30, OVER 70), her ledge [50, 620], and the list of faces. No other stage's.
No new painting and no Hugging Face call: $0. Originals I re-cut are kept in `reference/art/spire49/`.

## Proof
| Bar item | Result | Log |
|---|---|---|
| The lock (--layouts 4) | main recorded, 816 builds of 102 stages; 6603533b8: only `4-9: platforms, spire` changed. EXIT 1 is that change, meant; run without --intended. No level number has changed since | logs/lock-check-6603533b8.txt |
| castBots 4-9, seeds 1-12, both settings | 108/108 to the shrine, 0 rescued (6603533b8) | logs/bots-6603533b8.txt |
| Whole plays on the page | kid Normal upright 193.2 s, adult Easy upright 199.3 s, adult Normal sideways 202.7 s: shrine, 0 hits, 0 lives, 0 rescues, 0 page errors (6603533b8). Four more before the rings' art, the same. Last walk, touch, finish in both shapes | play-final/, play/ |
| New test, spireWays.test.ts | 18/18 on the engine's own spire frame, both settings: a climb, wall, side, ledge end, face or cloud missing goes red | logs/tests/ |
| Plants | @@PLANTS@@ | logs/plants.txt |
| Frames, STRICT (1 px readback inside the timer), p95 against 4-3, bar 1.2x | @@FRAMES@@ | logs/framepass-*.txt |
| drawcheck 4-9 | @@DRAW@@ | logs/drawcheck-4-9.txt |
| Touched tests | @@TESTS@@ | logs/tests/ |
| tsc; generalitycheck | clean; 26 literals, 26 known, PASS | - |

## Tests I changed, each with why
- directLevel49 3 and 5: the ring's end is read from the level's numbers; the climb to her ledge must come up inside the ledge's near end with the whole
  ladder on stone (was "20 px before it").
- spireMoves 2: every device px of the foot against the ledge pass's own slice in that px, limit still -1. Rim -0.46 to 0.99.
- spireMoves 3: toward the rim the words are not drawn; it asks that they are gone (was: that they stay level).
- spireFoot, spireTop: the wall tile's size (16 courses), and the crown found by what is in it; the fake canvas gained one call. No limit moved.

## Not done, and what to know
- 4-9 costs more a frame than the live one does (the table): inside the bar, but the margin is smaller than it was.
- 4-4's gate stands a few px clear of the ground at its right end: the ground's painting dips there. Not a line of work, so left.
- The faces sheet is 9.9 MB decoded, plus a quarter for its shade copy. The wall's bake went from 29 to 23 MB.
- Not run: the full CI set, paintcheck, clipcheck, the vite build. They belong to the join.
