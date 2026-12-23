# ENG-SPIREFOOT 2: Matt's "just thrown together" on 4-9, answered (t-eng-spirefoot)

## FIRST: done. What a turning frame costs is cut; upright 4-9 is level with 4-3 now (below, "The cost"). Nobody has timed it on a phone.
TAKE LINE: merge the tip of t-eng-spirefoot (the hash is in my last message, pasted from ls-remote) onto main 88d80496dd59e30cd42f8ec00318cedcddba80fa.
The game's code is final at 1f3853b1c36a96a5160f1d1b036f7f394c0f5347; after it only spireFoot.test.ts, stills, logs, tools and this file.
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
4. **What stops him.** Every pillar and door buttress is a wall of the tower's own stone, a clear step lighter, mossed like it (redone 10:20 PM, stills/job10-*), standing on the ledge he walks: capstone, foot stone, shadow on the ledge;
   side-on it is the same stone in shade on the ledge's own end (`spireArt.ts` drawColumns, drawLedgeEnds).
5. **The ledges.** Pieces that meet are one ledge with one smooth shade; the end stones go on from the ledge's own (they were cut 24 px from every end).
6. **Each ring a face of its own,** built into the wall (`spireArt.ts` bakeSkin, `SpireSpec.faces`, `tools/art/spire/faces.py`): moss; flowers; broken
   rooms; a carved course and a sloth in its niche; torn banners; barred windows; her nest and claw marks. Greener low, drier and warmer high. The
   wall is sixteen courses before it repeats, not eight.
7. **The far side.** The backdrop's foot is in a far bank of cloud (it ended in a straight line, on the live game too). The falls are soft streams with no
   stamped edge, spray at their foot (`spire/spireFoot.ts` drawFarCloud, `spire/spireFalls.ts`).
8. **The look down** shows the rings he climbed (it went down a bare tower). Only while he looks.
9. **Words.** Dot: "Flick up by the ladder to grab on." on a spire only; with the Pad, "Jump at the ladder, hold Pad up." Both the lead's yes.

## What "4-9: platforms, spire" means for the player
Main against this head, built and compared field by field, Normal and Easy the same: 88 platforms each, 18 moved an edge. Everything else in the stage
(ladders, ropes, gusts, flags, hearts, petals, doors, exit, sizes) is identical.
- 11 right edges, +30 px: the end of a ring, and of the ring below it, before a way up. All 11 end inside a wall that already stood there: he cannot
  reach them. It is so the ladder leans on stone.
- 7 left edges, -70 px: the start of rings 1 to 6 (x 1740 -> 1670, 6440 -> 6370, 14030 -> 13960, 20060 -> 19990, 26090 -> 26020, 32120 -> 32050) and her
  ledge (35640 -> 35570). THIS ONE HE CAN FEEL: 70 px more ledge at the top of each ladder, so he can step off it to the left as well.
- No gap, jump, ladder or timer changed: none of the seven has a floor to its left on its own line, and a ring is 270 px up, past his double jump.
- Bots' median times, before (553a168b8) and now, s: kid Normal 210 / 194.9 (its two rescued runs now clean), adult Normal 200.1 / 200.7, middle Normal
  222.7 / 225.8, expert 204.5 / 201.3.
- `spire`: her ledge's start, as above, and the list of what is built into the wall, which nothing touches.

No new painting and no Hugging Face call: $0. Originals I re-cut are kept in `reference/art/spire49/`.

## Proof
| Bar item | Result | Log |
|---|---|---|
| The lock (--layouts 4) | main recorded, 816 builds of 102 stages; 6603533b8: only `4-9: platforms, spire` changed. EXIT 1 is that change, meant; run without --intended. No level number has changed since | logs/lock-check-6603533b8.txt |
| castBots 4-9, seeds 1-12, both settings | 108/108 to the shrine, 0 rescued (6603533b8) | logs/bots-6603533b8.txt |
| Whole plays on the page | kid Normal upright 193.2 s, adult Easy upright 199.3 s, adult Normal sideways 202.7 s: shrine, 0 hits, 0 lives, 0 rescues, 0 page errors (6603533b8). Four more before the rings' art, the same. Last walk, touch, finish in both shapes | play-final/, play/ |
| New test, spireWays.test.ts | 18/18 on the engine's own spire frame, both settings: a climb, wall, side, ledge end, face or cloud missing goes red | logs/tests/ |
| Plants | 35 faults put in, one at a time: 35 red; unplanted green | logs/plants.txt |
| Frames, STRICT (1 px readback inside the timer), p95 against 4-3, bar 1.2x | the standard walk. 9c0cb181a, one round: upright 53.3 / 64.0 = 0.83x, sideways 47.3 / 65.7 = 0.72x. 3b3bbad0d, two rounds: 0.92x, 0.93x; 0.83x, 0.76x. PASS. It walks only the first stretch: read "The cost" too | logs/framepass-*.txt |
| drawcheck 4-9 | PASS on 1f3853b1c: upright 5.73 screens (limit 7.5), 142.1 calls (400); sideways 4.71, 131.3. Before this cut: 6.10 and 230.5; 4.84 and 171.3 | logs/drawcheck-4-9-1f3853b1c.txt |
| The 120 test files, after the cut | 877 pass, 0 fail, on 70ed2e19a | logs/tests/full-120-files-70ed2e19a.txt |
| Touched tests | 120 files on 9c0cb181a: 877 pass, 0 fail, counting spireWays as run again after its fix. On the first run its tests 5 and 12 were red: they asked for cloud half a px inside the stretch the rock covers; corrected by 1 px, and its plant (the foot bare) is red | logs/tests/ |
| tsc; generalitycheck | clean; 26 literals, 26 known, PASS | - |

## The cost (the lead, 7:58 PM and 8:19 PM): what a turning frame pays for
**What changed.** The tower's skin (wall, its colour by height, the pieces) is painted ONCE, when the level starts (`spireArt.ts` bakeSkin). A turning
frame lays only the rows in view, straight onto the frame, then one shade over all of it: no tile, no copy, no wash, no dark copy of the pieces.
- Mine, not yours: the wash and the pieces are in the skin, so they cost a turning frame nothing. You had them laid each frame, picture only.
- Standing still, the same rows are copied from a sheet. Laid by the same call a whole number of px away: over 36 places each shape no px changes by more
  than 2 of 255 as he stops (rounding), nothing moves (tools/stopdiff.mjs). About half the walk's frames do not turn, and each saved about 20 ms.
- Two wastes of my own, found on the way: the far cloud and the ladders were drawn with the slow smoothing, and both shades stretched every frame.

**The numbers** (tools/slowwhere.mjs, nine places, 7 s each, on 1f3853b1c; 4-3's nine are spread over all of it). Share of frames over 50 ms:

| | new | 4-3 | old f5a697272 |
|---|---|---|---|
| upright, first pair | **4.0%** (75 of 1895) | 4.8% (90 of 1889) | |
| upright, second pair | **7.4%** (133 of 1806) | 8.0% (144 of 1795) | 30.3% (472 of 1558) |
| sideways | **1.5%** (30 of 1984) | 10.1% (171 of 1690) | 9.3% (165 of 1782) |
| median turning frame, upright | 39 and 41 ms | 30 and 32 ms | 54 ms |
| median turning frame, sideways | 32 ms | 35 ms | 41 ms |

- Quality: resolution was held at full on every timed frame, on both levels. The polish pass is a prototype that is off in the shipped game
  (src/game/polish.ts), so there was no tier to drop. The tool now records polish, quality and canvas on every row and refuses any other.
- The goal is met, upright by a little and not by much. This box's speed drifts: the old build read 35.3%, 9.0%, 19.7%, 18.2% and 30.3% in five runs
  today. So only runs taken side by side mean anything, and I ran them in turn: new, 4-3, new, 4-3, old.
- The set before the last small change was mixed: new 2.0% and 6.9%, 4-3 5.7% and 2.8%, one win each (logs/cost/before-last-change).
- A turning frame upright is still about 9 ms dearer than 4-3's. 4-9 is level on the share because its frames that do not turn are cheap.
- About half of what is left of a turning frame is laying the wall itself, round, once. I found no cheaper way here to lay the same picture.
- Memory, worked out and not measured: about 38 MB of skin and 5 MB of sheet, against about 39 MB before.

**The picture**, old against new, six turns each shape (logs/cost/stopdiff.txt; stills/cost-upright.jpg, cost-sideways.jpg), of 255:
- the rock: mean 2.4 to 5.0, the most on one px 144 (a hard edge moved by part of a px);
- its outer tenth each side: mean 5.3 to 11.3. That is your order: the colour by height used to lie OVER the shade and greyed the dark side. Now the
  shade is last, so the right side is a little darker and greener high up;
- better: the straight upright bars the dark copies left on windows and banners are gone, and so is an unshaded line 1 px wide at the rock's right side.

## Tests I changed, each with why
- directLevel49 3 and 5: the ring's end is read from the level's numbers; the climb to her ledge must come up inside the ledge's near end with the whole
  ladder on stone (was "20 px before it").
- spireMoves 2: every device px of the foot against the ledge pass's own slice in that px, limit still -1. Rim -0.46 to 0.99.
- spireMoves 3: toward the rim the words are not drawn; it asks that they are gone (was: that they stay level).
- spireFoot, spireTop: the wall tile's size (16 courses), and the crown found by what is in it; the fake canvas gained one call. No limit moved.

- spireFoot 5 and 6 (8:19 PM's work): there is no tile to copy any more, so they ask of the lay itself: every column's rows on the wall's line, none
  missed or laid twice, none nobody sees, one shade after it, no slice past the rock at four scales; and that standing shows the same rows at the same px
  as turning. "A hop lays nothing round again" is still asked, now with a small allowance: the sheet is laid 2 to 5 times over nine heights.
- spireWays, the pieces: found in the skin, whole and once at their place, and the skin laid with them there (was: the pictures stamped on the frame).
- Plants: 35 of 35 red (logs/plants.txt). Two passed at first, a slice past the rock and a sheet from the last place; I tightened spireFoot for both.

## Not done, and what to know
- The tower's edges while it turns, both shapes, six places: no gap beside it (stills/job9-tower-edges-turning.jpg). Looked at, not scanned.
- The bots, the lock and the three final plays ran on 6603533b8; only drawing code has changed since.
- 4-4's gate stands a few px clear of the ground at its right end: the ground's painting dips there. Not a line of work, so left.
- Not run: the full CI set, paintcheck, clipcheck, the vite build. They belong to the join.
