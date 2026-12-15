# ENG-43A-art: 4-3's eight paintings and World 4's keepsake in the game (code head 38e7b6f0d, base 2640f6e8c)

The lead's GO came at 1:39 PM ET on 12-15, with the six kept paintings (lead branch 6aeafabc4). The two open buds followed at 1:59 PM
(3e4dc3321). All eight 4-3 pieces are now drawn from their paintings, and **no code stand-in is left for 4-3**. The one code-drawn
piece left is **the pad he rides**. It has no painting yet; the lead is painting one (12-15, 2:11 PM), and wiring it is my next job.
World 4's keepsake is now the knotted half ribbon: its card picture and its pickup cut. Every run below was made in a clean worktree at
the code head.

## What changed (file:line on 38e7b6f0d)
- **The pictures** are in `src/assets/w4-43/`, named after the lead's cut files: bud-closed, bud-open, bud-stalk, great-closed,
  great-open, leaf-closed and leaf-open. The keepsake's pickup is `src/assets/pickups/ribbon-knot.webp` and its card picture is
  `src/assets/items/ribbon-knot.webp`.
- **The catalog and inventory.** `reference/art/CATALOG-MASTER.csv` gained 9 rows, `w4-43#*`, with pokey_scale filled. The inventory
  was regenerated with `catalog_master.py --emit`: w4.json gained 7 rows and cast.json gained 2, with 0 rows changed or removed.
  - Each piece is sized against Pokey's 89.1. The bud is 1.00 closed and 0.94 open. The great bud is 2.00 closed and 1.99 open. The
    leaf is 0.99 rolled and 1.11 open. The pickup is 0.54.
  - The stalk is stretched to the lift, so it has no scale verdict.
- **`src/game/budArt.ts`, new.**
  - `BUD_ART` (:28) lists each piece's inventory id, file, world size (half the file's size) and stem's foot. The foot was measured on
    the cut: the middle of the stem's lowest row.
  - `budLook` (:61) gives each spot its closed and open pictures and where it stands.
  - `budFade` (:71) blends the two pictures:
    - 'over' for the buds: the open picture comes in over the closed one in the first half of the opening, and the closed one goes out
      under it in the second half, so a bud is never see-through;
    - 'swap' for the leaf, whose two pictures are different shapes: it changes across the middle 30% of the opening only, so there are
      never two whole leaves on screen.
  - `budArtLoad` (:84) loads the pictures through atlasLoader's trackAtlas. World 4's pieces are let go when play leaves the world.
  - `drawBudArt` (:103) draws a piece on its foot, with a small sway.
- **`src/game/w4Play.ts`.**
  - `drawBud` (:1322) draws the painted stalk under a lifted pad and the code pad, then cross-fades the bud on its foot (:1344). The
    small bud stands `BUD_IN` = 10 px in from the pad's far end, beside him. The great bud stands at the stand's far end. The leaf stands
    `LEAF_BESIDE` = 40 px past the stand.
  - `drawBack` (:609) draws every bud except one at the shrine.
  - `drawOverShrine` (:853) draws the great bud over the shrine's door and under Pokey. Once it is open, the shrine opens with it and the
    bloom gives way to the shrine's light over `SHRINE_SETTLE` = 0.9 s (:1314). It is never gone in a single frame.
  - The old code petals (drawBudOpenStandIn) are deleted.
- **`src/game/engine.ts:8887`**: one call to `this.w4?.drawOverShrine` right after the collectibles, which include the shrine's door.
- **The preload** (wiring method hf-props.md, step 4): `stageManifest.ts:105` asks for 'w4-43' for any built stage that holds a bud,
  and `stagePreload.ts:276` starts it.
- **`src/game/finds.ts:132`**: w4_keepsake's icon is now 'ribbon-knot'. World 9's thread (stagePlan.ts relicArt) keeps the first ribbon.
- **Placement changes from the sizes.json notes.** I sent these to the lead at 2:09 PM and the lead accepted them at 2:11 PM.
  - The small bud stood at the pad's middle and read as a halo behind his head. It is now beside him.
  - The great bud was drawn under the shrine's door and could not be seen. It is now over the door.
  - After the lead's message I changed two more things, both from the stills:
    - The opened bloom first settled *behind* the door, but a petal wider than the door then stood over Pokey's head. Now it gives way
      to the shrine's light instead.
    - The leaf's 'over' blend showed two whole leaves for most of its opening. It now swaps.

## The proof (counts lines copied from the logs; paths under reference/qa-reports/ENG-43A-ART/)
| Check | Result | Log |
|---|---|---|
| tsc | EXIT 0 (art-fast.txt) | art-fast.txt |
| touched (tools/team/touched.ts 2640f6e8c, 69 files, 2 chunks) | `# tests 348 # pass 348 # fail 0` EXIT 0 + `# tests 190 # pass 190 # fail 0` EXIT 0 (69 `# file` lines; 2:25 and 2:26 PM ET) | touched-38e7b6f0d.txt |
| lock --layouts 16 vs the base's own record | `lock: 102/102 stages unchanged`, 3264 builds, EXIT 0 (2:31 PM ET) | lock-38e7b6f0d.txt |
| RED on the base / GREEN on the head (budArt.test.ts, 6 tests) | base as is `# pass 0 # fail 1` (cannot load); base + budArt.ts `# pass 1 # fail 5`; head `# pass 6 # fail 0` | art-redgreen.txt |
| 7 plants, one at a time | 7 of 7 RED (`# fail 1` x6, `# fail 2` x1); put back: 0 files changed | art-plants.txt |
| drawcheck, 4-3's toys 4-30..4-33 | `PASS (206 s)` EXIT 0 | art-drawcheck.txt |
| paintcheck --stages 4-3 | `paintcheck: PASS` 32 builds of 1 stage, EXIT 0 (the toys: not stages, EXIT 1, below) | art-paintcheck.txt |
| artcheck, generalitycheck | artcheck PASS; generality PASS (26 literals, 26 known) (art-fast.txt) | art-fast.txt |

- **RED on the base.** On 2640f6e8c as it is, the test file cannot load: budArt.ts does not exist there. With only budArt.ts copied
  onto the base, 5 of the 6 tests are RED:
  - the inventory rows are missing;
  - the keepsake is still 'ribbon';
  - the base's drawBud draws code ellipses and no pictures;
  - the manifest does not ask for the paintings;
  - W4Play has no drawOverShrine.

  Test 2 passes there because it reads only the new module.
- **The plants.** Each one turns its own test RED:
  1. a see-through, linear blend for the buds -> test 2;
  2. the bud's pokey_scale changed to 1.5 -> test 1;
  3. the keepsake back to 'ribbon' -> test 3;
  4. the manifest line taken out -> test 5;
  5. the open draw drawing the closed picture -> tests 4 and 6;
  6. the great bud drawn behind the door as well -> test 6;
  7. the leaf blending 'over' -> test 2.

  After each plant, git checkout put every file back (0 files changed).
- **paintcheck** passes on 4-3 (32 builds). The toy ids 4-30..4-33 are not in paintcheck's stage list: run with them, it checks
  nothing and fails, as R-165.330 says it should. That run is kept in the log so the gap is visible.

## Pictures (real game, the dev server of the head; 390x844 and 844x390 at 2x; pics/)
- **The bud** (4-30, Normal), each upright and sideways: `4-30-bud-{closed,mid,open,lifting}-*.jpg`. Pokey is set down on the pad and
  waits. Each still's level and lift come from the engine (shoot-open.txt).
- **The great bud**: `4-30-great-{closed,mid,open,settled}-*.jpg`.
  - closed: it stands over the shrine's door;
  - mid: it blooms;
  - open: the shrine opens and the bloom is giving way;
  - settled: the open way glows and nothing is left beside the door.
- **Meeca's leaf** (4-33): `4-33-leaf-{closed,mid,open}-*.jpg`. When it is open, her note is read out by Dot.
- **The bud in shade** (4-31): `4-31-normal-bud-in-shade-*.jpg`, dimmed.
- **The keepsake**:
  - `keepsake-satchel-*.jpg`: its thumb among the Keepsakes, on a save with Worlds 1-4's keepsakes found;
  - `keepsake-card-*.jpg`: its card, "Half a ribbon", with the knotted ribbon picture.
- **Clips**: `clip-4-30-buds-normal-{upright,sideways}.mp4`. Pokey is set down on the bud's pad and is lifted to the top; then he is
  set down before the great bud, which opens over the door until the shrine opens. Each set-down is a cut (he is placed, not walked).
  Times are in shoot-clip.txt.
- **Scripts**: shootopen.mjs, shootcard.mjs and shootclip.mjs are in pics/. The shade stills come from ENG-43A's shoot43.mjs with
  ONLY=4-31.

## Polish check (judged on the stills and clip, upright and sideways)
- **The bud** (4-30, both orientations): it sits beside him on the pad's far end. Closed, opening and open all stand on one foot, and
  the open bloom comes in over the closed bud with no see-through frame. Lifted, the painted stalk runs from the ground to the pad's
  middle. PASS.
- **The great bud**: closed, it blocks the shrine's door, two Pokeys tall. It blooms with its golden heart. Once open it gives way, and
  the glowing door and "Touch the door!" show with nothing left beside the door. PASS (the clip shows the whole action).
- **Meeca's leaf** (4-33): rolled, then open with her note, standing beside him. In the middle of its opening the two leaves dissolve
  into each other: in the mid still both show at half strength. That lasts about 0.75 s in motion. I judge it acceptable, but it is not
  on a clip (the clip covers 4-30 only). NAMED.
- **The bud in shade** (4-31): dimmed, closed. PASS.
- **The keepsake**: its card (the knotted ribbon on parchment) and its thumb among the Keepsakes, both orientations. PASS.
- **ROUGH, named: the pad he rides** is a code-drawn flat green ellipse with a dark rim, in every bud still. By the lead's own still
  rule, a code-drawn primitive in play view holds the test link. The lead is painting a 4-3 pad (12-15, 2:11 PM). Its wiring is my next
  job, and I sent the lead the pad's sizes, feet line, motion and stalk join at 2:12 PM.

## Found, not mine
- The keepsake's pickup cut (pickups/ribbon-knot.webp) is in the inventory and the build, but nothing draws it in a stage yet. World 4's
  keepsake hides in a hush fern (vectorArt.ts 'find'), and the card shows the card picture. If the lead wants the knot to rise out of
  the fern at the touch, that is a small engine job.

## Lessons applied
- **Judge the real screen in both orientations (D1, D2, D12), and judge the whole screen (D79).** The first stills showed what no test
  could: the bud as a halo, the great bud hidden under the door, and then a petal over his head. Each was fixed and re-shot.
- **The subject of a picture must read (D17).**
- **Every prop stands on something (D16).** Each piece stands on its measured stem's foot.
- **Size art against his drawn 89.1 (D41).**
- **A gate must call the code the screen calls (D19).** budArt.test.ts draws with the real drawBud and W4Play.drawOverShrine on a
  recording canvas.
- **An interaction is judged on a clip (D63).**
- **A still is labelled by what the game built (POLISH lesson).** The shooters print the stage, level and lift from the engine.
- **Read the queue before reporting (D57).**
- **A member never stops with a run in the background.** Every run here ended before this report.
- **Inventory first.** I did not borrow World 2's lily pad: it is labelled for worlds 2, 5 and 6.

## Method used, and Method update (hf-props.md, "wiring a cut piece"; proposed, for the lead to merge)
- **Used**: steps 1, 3, 4 and 6. Each piece is its own file, so there is no sheet and step 2 does not apply.
- **Proposed step 4b, "Where it stands, judged beside him".** Before the first still, work out what is drawn over the piece: Pokey,
  and anything the engine draws after its layer (the shrine's door). A piece on his spot is a halo behind his head. A piece under a
  later layer is hidden. Place it beside him, or draw it in the layer that shows it, and judge it on the first still. (4-3: three
  re-shoots.)
- **Proposed step 4c, "A closed/open pair".** Anchor both pictures on the stem's foot measured on the cut (the middle of the lowest
  opaque row), not the picture's middle. Blend 'over', never see-through, when the two are one shape. Swap across the middle third when
  they are two shapes.
- **Proposed test pattern** (step 6): a recording canvas, i.e. a Proxy context plus an Image stub that loads at once. It proves a draw
  uses the pictures and no code shape, with the real draw function (budArt.test.ts tests 4 and 6).
- **A trap**: add catalog rows as raw text lines. Python's csv.writer re-quotes rows you did not touch: the first try changed 15 w3 rows.

## Learned
- The lead's sizes.json notes come from the painting, not the screen. Read placement as a starting point, and let the first still
  decide.
- In this game the shrine's door is drawn after World 4's back layer, so any piece standing at an exit needs a layer above the door.

## Hours and cost
- 1:39 PM GO to 2:32 PM ET. Five code heads, each superseded by what its stills showed: 9b8e3e53c, 97161a799, 93f0ed5b5, 3ad6c3163,
  38e7b6f0d.
- Cost is not visible to me. Context: not visible to me; my estimate is about 25% of the 1M window (this session was compacted once).
