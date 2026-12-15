# ENG-CAM39 job 24: 4-3 on all 16 rolls (proof), and 3-7's flags under its river picture

Branch t-eng-flags37. Code head **b5fcceace**; accept head **d009ba7c3** (code as b5fcceace plus stills), vs base **a5db1a0e1** (job 22,
accepted). Brief: the lead's job 24 message.

## Part 1: w4RealReach on all 16 rolls of 4-3, at a5db1a0e1: NOT CLEAN (w4RealReach-4-3-x16-a5db1a0e1.txt)
6 of 16 rolls fail (seeds 38, 149, 186, 408, 482, 519): the shrine is never reached, the flowers on the final stair are missed, and every
place after is "stranded". Seed 1, the test's default roll, passes.
- Diagnosed on seed 38 (149 is the same shape): the search reaches 96 of 103 platforms and stops at the first 130 px step of the final
  stair (96 → 97). The engine climbs it: of the search's own 84 moves, #10, 19, 20, 30, 42 and more land; the first is #10, past its
  per-target budget (perTarget 8). Job 19's reorder moved this tighter step's first hit only from 13 to 10.
- So it is the search tool's budget, not the engine and not 4-3's data; but only a few take-offs land on this stair, which is a real
  tightness for a player too. Options to the lead: (A) a claimed target missed after perTarget gets the deep budget once more, (B) raise
  perTarget everywhere, (C) leave the tool and note the stair to 4-3's builder. Awaiting the lead's ruling; nothing changed for it here.

## Part 2: 3-7's flags under its river picture: REAL, fixed
- **Cause:** engine.ts render drew the stage's flags in drawWaterAndFlags (engine.ts:8730 on a5db1a0e1), right after the backdrop, BEFORE
  the runtime pieces' 'under' layer. 3-7's river door (riverDoorPiece.ts:33, layers ['under'], its tunnel wall) and its BackdropPiece then
  painted over the flags. On the real page flags 12 and 13 (x 10880, 12700) showed only their stone base; ring and pennant were behind the
  wall and the cave mouth, both ways (contact sheets of every 3-7 flag: stills/m24-contact-*.jpg).
- **Fix (every stage):** the flag pass is its own `drawFlags`, run at the end of `drawBack`, so after the pieces' 'under' and 'back'
  layers, the kit and inventory dressing and the rivers, and behind the ledges and every platform; once a frame in either ground
  (drawProtoScene's afterGround, or directly when the ground is drawn plain). The water stays where it was (`drawStageWater`).

## Counts
| check | result |
|---|---|
| flagOrder.test.ts RED on a5db1a0e1 | red, both shapes: "drawn over the flags: BackdropPiece:under, RiverDoorPiece:under (order: flags, BackdropPiece:under, RiverDoorPiece:under)" (red-a5db1a0e1.txt) |
| plant: the flags drawn first again | red, the same (plant-flags-early.txt) |
| GREEN | 1/1 (the real engine's render() at 3-7's last flag into a recording context, 844x390 and 390x844) |
| camera + label + flag tests whole | 267/267, EXIT 0 (camera-tests.txt) |
| tsc | 0 |
| touched vs a5db1a0e1 (3 chunks, 40 files) | 169 pass, 0 fail, every chunk EXIT 0 (touched-d009ba7c3.txt) |
| lock vs the record on a5db1a0e1 | lock: 102/102 stages unchanged, EXIT 0 (lock-d009ba7c3.txt, lock-record-a5db1a0e1.txt) |
| drawcheck 3-7, both ways | PASS, EXIT 0 (drawcheck.txt) |

## Pictures (stills/): looked at
`m24-sheet-flag{12,13}-{sideways,upright}.jpg` (BEFORE left, AFTER right): before, only the flag's stone base under the river door's wall
and cave mouth; after, the pennant and its gold ring stand in front of them. All 14 of 3-7's flags: contact sheets before.

## Rough, plainly
- The flag test's first version hung its own process when red (a throw mid-loop); it now asserts after both shapes, and a red run exits
  in ~2 s (checked on a5db1a0e1).
- headlessDom.ts never renders a frame; the test gives the frame recording canvases (and DOMMatrix, patterns) for its own process.

## Lessons applied
Confirmed on the real page first (contact sheets of every flag found the two); the cause read in the render's pass order; the test reads
the real engine's own frame, not a copy of the order; RED, plant, then green; part 1's proof reported as found, with its cause measured,
and ruled by the lead, not patched.
