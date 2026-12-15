# ENG-SHELF: World 4's thin shelves from World 4's own painted rock

Code head **57665a8a07dce4dc8350bf683624f25ce487bdf7** on t-eng-shelf, base 5008aae6453e9d44f63b6c3920771a517f111a15. Branch commits
pushed with [skip ci].

## What was there (CHECKED, checkpoint (a))
The brief named a terrain thin look (thinArt/platformArt). That is wrong for every World 4 stage the kit paints:
- protoArt.ts:1583 paintedPlatforms hands every thin piece to the painted kit (ownKit() && thinKit).
- The branch loop, protoArt.ts:2676, draws each one with drawBranchArt (protoArt.ts:942).
- That draws the World 4 KIT sheet's `branch` frame (src/assets/kits/w4.webp, 273,1244 569x82): the flat blue-grey plank with the dark grass fringe.
- The same plank appears on the DIRECT lines' 40-high moss_stone shelves (traced in the real game on t-direct-42).
- 4-10 (boss lair, kit off) keeps its one moss_stone piece on terrain's look, left alone as the lead ruled.

## What changed
- `src/game/lipShelf.ts` (new). `drawLipShelf(ctx, world, p)`. World data `LIP_SHELF_WORLDS = {4}`. Drawn in order:
  1. A body of the banks' soil (the sheet's fills, on the banks' brick bond), its sides on the bank end's face, `BODY_DEPTH` 62 under
     the walk line, fading over its last 30. This is the lead's point 2 at (a): the lip's see-through roots read as a reflection over water.
  2. The lip strips, laid as groundPaint.ts drawLip lays a bank's: LIP_W 700, `ls[round(x/700) % 3]` from the world's origin, phase
     from `baseX ?? x`, the lip's `surf` on p.y (the collision top).
  3. Each end: the bank end's top corner, its `cx` on the piece's end, mirrored for the left. It is cut `CORNER_CUT` 70 under the walk
     line and faded over 34. The two corners meet at the middle, so a 75-118 px piece is just the two corners (the short form).
  Baked once a piece through platformSprites.ts `bakeSprite` (the thin sprites' own cache and memory budget). One drawImage a frame.
  `bare`, `drawX0` and `drawX1` are clipped as the kit's branch is.
- `src/game/protoArt.ts:946` drawBranchArt: `if (state === 'whole' && drawLipShelf(ctx, kitWorld, p)) return true;`.
  - Creak and snapped keep the kit's frames. World 4 has no fragile shelf today.
  - The perch's bough rest (drawPerchArt) goes through the same call.
  - Collision, positions and every other world: untouched (the lock below).
- Second commit 57665a8a0: the corners are drawn with the piece's own alpha, not groundPaint.ts endSolid. endSolid raised the alpha over the
  moss's top rows and laid a black bar over a shelf's end. Found by looking at 4-2's way back (stills/4-2-back-3-plain-*).

## Proof (counts lines copied from the logs; logs in logs/)
| Bar item | Counts line | Log |
|---|---|---|
| test RED on base | `# pass 0` `# fail 1` `EXIT 1` (15 misses) | logs/test-red-base.txt |
| test GREEN on head 57665a8a0 | `# pass 1` `# fail 0` `EXIT 0` | logs/test-green-head.txt |
| PLANT (the call off, `&& false &&`) | `# pass 0` `# fail 1` `EXIT 1` (15 misses) | logs/test-plant.txt |
| tsc + generality on head | `tsc EXIT 0`; `26 literals, 26 known` `PASS` | logs/tsc-generality.txt |
| touched on head (23 files, touched.ts's list) | `# tests 134` `# pass 134` `# fail 0` `EXIT 0` | logs/touched-57665a8a0.txt |
| lock vs base (16 layouts, both settings) | `lock: 102/102 stages unchanged` `EXIT 0` | logs/lock-57665a8a0.txt (+ base record) |
| drawcheck, World 4 + 1-1 + 3-1 (played once, 523 s, judged in full from its results) | `played 24 of 26` `FAIL: 7 breach(es)` `EXIT 1`: every breach INHERITED (below); 1-1, 3-1 and 4-1..4-9 otherwise ✓ both ways | logs/drawcheck-57665a8a0.txt |
| the same breaches on BASE, alone | 4-6 and 4-10: `FAIL: 7 breach(es)` `EXIT 1`, the same 7 at the same spots (4-6 land gradients 7.00 at x 1604; 4-10 both ways gradients/shadowOrFilter/shrunk) | logs/drawcheck-base-5008aae64-4-6-4-10.txt |

Drawcheck notes:
- The 7 breaches are not mine. 4-6 land: w4Play.ts:900 drawSettleGlow (5.25 gradients a frame). 4-10, the boss lair, both ways: lairSovereign/bossFx (the paint kit is off there, so lipShelf never runs).
- 4-D is "asked for, not played": the harness has no scenario by that name.
- No lipShelf or drawBranchArt call site shows on any World 4 stage. The kit branch now shows only on 3-1 (World 3's own).

## Pictures (stills/, 390x844 and 844x390 at 2x, real game, base and head; I looked at every one)
Neither evidence line (t-direct-42 at 5678caf35, t-direct-43 at 1dc816de5) is in the base. Their stills are taken on scratch trees: the branch
tip as is (base), and the tip with this change applied (head). Nothing was pushed to those branches.
- 4-2-back-3-plain-* (way back, x 9930), 4-2-hollow3-* (x 7670, over the falls): the plank becomes mossy teal rock with a solid body. The ends turn down, his feet are on the moss.
- 4-3-r6-shelf-* (order room, x 10400): both ends turn down, symmetric. It reads as a ledge of the bank's rock.
- 4-3-base-line-x10400-* (the lead's extra still; this base's own 4-3): the lower long petal shelf, ghostly flat on base, opaque rock on head.
- Polish check, named plainly:
  - A thin brown line runs along the body under the moss band. It is the lip strip's own painted lower edge, and reads as the lip's edge.
  - Dot's card sits in a different place between some base/head pairs. That is the card's timing, not this change (the first head shot of the same spot had it where the base does).

## Other worlds whose thin looks are code slabs or stand-ins (CHECKED by reading the code and the frames; not built here)
- Every boss lair (paint kit off): terrain's code-drawn thin looks (thinArt.ts drawStone/drawLog/..., worldLedges.ts slate, jetty, silk,
  root, basalt, steps; terrain.ts drawSlab).
- World 5: its kit has no `branch` frame, so its thin shelves fall back to World 1's painted bough (protoArt.ts frameOf).
- World 10: its kit `branch` frame is a dark grate (painted, not code). Listed only because it is the other flat-looking kit shelf.

## Found, not mine
- A vite started by `npx vite` outlives its `npx` parent when the parent is killed, and keeps its port. My second still run on the same port
  was served the first tree's code. I caught it from a stack trace and re-shot on fresh ports with the vite stopped by pid. tools/direct/shoot.mjs
  kills only the `npx` child.

## Learned
- Trace the drawer in the real game (a drawImage/blit stack hook) before believing a brief's file:line. Here the "code slab" was a painted kit frame.
- Give each still run its own port and stop its vite by pid. A leftover server serves old code without any error.

## Hours and cost
Started 5:36 PM ET; checkpoint (a) 5:45, (b) 5:57, report 6:45 PM ET. get_session reports no dollar figure.
