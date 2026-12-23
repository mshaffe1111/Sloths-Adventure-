# ENG-SPIREFOOT 2: Matt's "just thrown together" on 4-9, answered (t-eng-spirefoot)

## FIRST: done, with ONE THING FOR THE LEAD TO DECIDE: what a turning frame costs (below, "The cost")
TAKE LINE: merge the tip of t-eng-spirefoot (the hash is in my last message, pasted from ls-remote) onto main 88d80496dd59e30cd42f8ec00318cedcddba80fa.
The game's code is final at 9c0cb181a88affad8f2252c28e698de95696a9a5; after it only spireWays.test.ts (one line), stills, logs, tools and this file.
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
| Plants | 24 faults put in, one at a time: 24 red; unplanted green | logs/plants.txt |
| Frames, STRICT (1 px readback inside the timer), p95 against 4-3, bar 1.2x | the standard walk. 9c0cb181a, one round: upright 53.3 / 64.0 = 0.83x, sideways 47.3 / 65.7 = 0.72x. 3b3bbad0d, two rounds: 0.92x, 0.93x; 0.83x, 0.76x. PASS. It walks only the first stretch: read "The cost" too | logs/framepass-*.txt |
| drawcheck 4-9 | PASS on 9c0cb181a's code: upright 6.10 screens (limit 7.5), 230.5 calls (400); sideways 4.84, 171.3. The run before it passed at 7.41 | logs/drawcheck-4-9.txt |
| Touched tests | 120 files on 9c0cb181a: 877 pass, 0 fail, counting spireWays as run again after its fix. On the first run its tests 5 and 12 were red: they asked for cloud half a px inside the stretch the rock covers; corrected by 1 px, and its plant (the foot bare) is red | logs/tests/ |
| tsc; generalitycheck | clean; 26 literals, 26 known, PASS | - |

## The cost (the lead's question, 7:58 PM): where the frames over 50 ms fall
tools/slowwhere.mjs: the same strict timer, the walk started on nine places from the foot to ring 6, 7 s each, one run a build.

| | live 88d80496d | this head |
|---|---|---|
| upright, over 50 ms | 21 of 2058 (1.0%) | **501 of 1420 (35.3%)** |
| upright, median turning frame, by place | 27 to 40 ms | 50 to 67 ms |
| sideways, over 50 ms | 2 of 2112 (0.1%) | **225 of 1736 (13.0%)** |

- They do NOT bunch where something first comes into view: 11 of the 501 and 4 of the 225 are on such a frame. Painting under the title card would
  not help. They are spread evenly over every ring, on the frames where the tower TURNS. So, as told, I changed nothing.
- But this is a worse picture than the standard pass gives, and I do not want it read as "fine". In this renderer a turning frame is about twice live's.
- Where it goes (upright, switches in a scratch copy, one noisy run, so rough): what is built into the wall about 10 ms, the wall's sixteen courses laid
  again each turn instead of eight about 10 ms, the rest 1 to 5 ms each.
- What I cannot say: how a phone does. This is pixel filling in software, which a phone's GPU does far faster; drawcheck, the count that carries over,
  is inside every limit. Nobody has timed it on a phone.
- The ways to cut it, neither done: (a) the wall back to eight courses, about 10 ms, and the rings' stones repeat again behind the pieces; (b) fewer or
  smaller pieces a ring. I would try it on a phone first, and take (a) if it is not smooth.

## Tests I changed, each with why
- directLevel49 3 and 5: the ring's end is read from the level's numbers; the climb to her ledge must come up inside the ledge's near end with the whole
  ladder on stone (was "20 px before it").
- spireMoves 2: every device px of the foot against the ledge pass's own slice in that px, limit still -1. Rim -0.46 to 0.99.
- spireMoves 3: toward the rim the words are not drawn; it asks that they are gone (was: that they stay level).
- spireFoot, spireTop: the wall tile's size (16 courses), and the crown found by what is in it; the fake canvas gained one call. No limit moved.

## Not done, and what to know
- The tower's edges while it turns, both shapes, six places: no gap beside it (stills/job9-tower-edges-turning.jpg). Looked at, not scanned.
- The bots, the lock and the three final plays ran on 6603533b8; only drawing code has changed since.
- 4-4's gate stands a few px clear of the ground at its right end: the ground's painting dips there. Not a line of work, so left.
- The faces sheet is 9.9 MB decoded, plus a quarter for its shade copy. The wall's bake went from 29 to 23 MB.
- Not run: the full CI set, paintcheck, clipcheck, the vite build. They belong to the join.
