# ENG-43FIX: 4-3's fern bridge and mist (Matt held 0.10.14, 12-17 8:05 PM)

**ACCEPTED BY RULING (the lead, 12-17 9:47 PM ET) at code head e0c617cdc; it goes to REL-44 as FREEZE 4.**
- The lead's reasons:
  - The full touched set passed on af71fdcc4 (1490/1490).
  - The delta to e0c617cdc is the arch only, and its touched set is 146/146.
  - The cut full run stood at 454/0.
  - Freeze 4's CI runs everything on the exact head.
- The 40-min rerun was not wanted. I stopped the one I had started (9:50 PM), so it left no log.
- Carried: the deck's lower outline may look beaded at device scale (the 3-px strips?). The lead checks it on freeze 4. If it shows, it
  comes back here as a small job: wider strips where the deck is flat, narrower at its ends.


Branch `t-eng-43fix`, base **579a85d8c** (release-0.10.14 freeze 3), code head **e0c617cdc** (the mist and the frond's cull since af71fdcc4; the arch since e0c617cdc). Started 8:14 PM ET (date); this report
9:47 PM. Brief: reference/handoffs/briefs-1215/eng-43fix.txt (ccr-30301e37-pzupmq 06e9d7ee3).

## The causes (sent to the lead 8:14-8:15 PM, before any change)
1. **The fern bridge vanishes halfway.** `w4Play.ts:679` (base) drew a frond only `near(s.x1)`: its ROOT edge within 300 px of the view.
   The bridge reaches 700 px across. Upright, he stands about a third into a 440 px view, so once he is about 450 px past the root
   (past halfway) the whole painting was skipped, while the bridge platform stayed solid. That matches Matt's two shots.
2. **The mist never clears on the ledges.** `patience.ts:139` (base): a mist he is not standing still on ebbs back at a quarter fill a
   second. `patience.ts:141`: a mist was never `done`, so a full one could rise again.

## Round 2: the arch (the lead, 8:40 PM: "if he walks under the leaves, it is still cosmetically broken")
- **Cause:** the painting's walk, its brown deck along the bottom, is itself arched in the art: its top is about frame row 89 mid-span
  and 120-135 at the ends (frame 408 x 130). Drawn whole at the bridge's scale (1.81) with its foot at the bridge top + 14, the deck rode
  20-62 px above his feet, so he walked under the leaves. Matt's fern-before shot shows it.
- **Fix, placement and shape only, the art unchanged:**
  - `drawW4Bent` (w4Art.ts) draws a piece in 3-px upright strips, each at its own height, with its joins on whole device pixels.
  - drawFrond draws the bridge so, each strip lowered by `FROND_DECK`, a quadratic fitted to the deck's measured top, so the deck lies
    flat on the bridge he walks on.
- **Test, fix43 1c, both directions:**
  - It records the real draw calls with the atlas set in (setW4ArtForTest).
  - With the art's measured opaque pixels (tools/art/frond/opaque.py -> src/game/frondBridgeOpaque.json), at 31 points along the bridge,
    painting must exist within 8 px of his feet.
  - RED on 579a85d8c: from x 1269 on, his feet are at frame row 122, under the arched deck. Green on the head.
- **Stills:** side-by-side-fern-{0start,1quarter,2half,3threeq,4farend}-{upright,sideways}. His feet are on the deck at every point,
  the leaves rising beside him, both shapes.
- **4-1:** on this release 4-1 is a direct level (level41.ts) and lays NO frond. protoStage.ts's frond is the old generated 4-1, which
  is no longer live. 4-3 is the only live stage with a frond; the toy rows' frond tests run in touched.

## What changed
- `w4Play.ts`: a frond is culled by its whole drawn span, `frondSpan` (its root, the curl standing there, and its bridge with the
  painting's 20 px past each end), either way it unrolls, for every frond.
- `patience.ts` (the lead's ruling, "what it has done stays"):
  - The mist's ebb is gone; a part-settled mist stops where it is when he moves, as a frond does.
  - A fully settled mist is `done` and stays settled for the rest of the visit.
  - `PATIENCE.ebb` is deleted.
  - **Respawn:** W4Play, and every patience spot with it, is laid only at the stage's start (`engine.ts:1417`, `startStage`). A lost
    life keeps it, so a settled mist stays settled after a fall, exactly as an unrolled frond or an opened bud does. A stage
    (re)start lays it fresh.
- **The words** (the lead's, 8:15 PM; dotLinesData.ts rows and the stage data that says them):
  - `hint.4-6.mist` "Thick mist! Stand still here and it settles to show the ledges." / "Thick mist! Stand still and it shows the ledges."
  - `hint.4-6.mist2` "More mist further up. Stand still and it settles again."
  - `hint.4-9.mist` "Mist again! Stand still at the foot to settle it."
  - The inline copies in protoStage.ts (4-6) and w4Stage49.ts (4-9) are changed with them.
  - `say.4-3.mist` is unchanged.
- **Retired `w4.mist`** ("The mist is coming back!..."): its dotLinesData row, its dotTips.ts entry, the w4Play.ts tip that sent it,
  and w4Stage46.test's check of it.
- **Comments** that said the mist rises: patience.ts (top and :72), lay.ts:417, level43.ts:11, protoStage.ts:4584, and w4Play.ts's
  settle glow.
- **Tests:**
  - fix43.test.ts (new).
  - patience.test.ts: its "rises again when he moves" test now holds the new rule.
  - w4Stage46.test.ts:145: its "back again a couple of seconds after he moves" test now holds "clear it stays", without the retired tip.

## What changes for 4-6 and 4-9 (both live, both use the mist)
- **4-6:** each mist column, once settled, stays settled; Dot no longer says "The mist is coming back!"; its two hints are the new words.
  Its played time (stageQuality's quick model) is 224.3 s; the model counted each mist's fill once, so it is unchanged.
- **4-9:** the same, with its one hint's new words. Played 294.8 s.
- The lock shows exactly that: 4-6 and 4-9 move in `proto.hints` only (your words), no layout.

## Proof
| bar item | counts line | log |
|---|---|---|
| RED on 579a85d8c (fix43.test.ts + patience.test.ts of the head, on the base) | `# pass 5 / # fail 4`: the frond not drawn over its far half; no frondSpan; 4-3 played: the mist rose on ledge 2; "what it has done stays" | logs/RED-on-579a85d8c.txt |
| GREEN on the head | fix43 3/3, patience 6/6, w4Stage46 15/15 | logs/patience-mist-files.txt |
| every patience/mist test file whole (24 files) | `# tests 160 / # pass 160 / # fail 0` | logs/patience-mist-files.txt |
| plants (each fix taken out) | P1 the frond culled by its root: fix43 1 red. P2 the mist rises again: fix43 2, patience 7 and w4Stage46 15 red. P3 a settled mist not done: patience 7 red | logs/plants.txt |
| castBots 4-3 s1-40, both settings (d913cc7cb; 4-3 behaviour is the same on af71fdcc4, which only changed 4-6/4-9 words since) | every run to the shrine; 0 under 2:00; 0 hits; 0 strands. Rescues 16: 15 at the two mist stands (x 8640: 12, x 16640: 3; freeze 3 had 16 there) and 1 at x 12963 ("the way on is 260 px down") | logs/castbots-4-3.txt |
| rollGuard, rollGuardPatience, stageQuality | `# tests 63 / # pass 63 / # fail 0`; played 4-3 178.7 s (>= 120), 4-6 224.3, 4-9 294.8 | logs/rollguard-stagequality.txt |
| tsc | 0 errors | - |
| generality | `103 engine files ... 26 literals, 26 known` PASS | - |
| touched, full 579a85d8c set (175 files), on af71fdcc4 (the mist, the frond's cull, the words) | `# touched af71fdcc4 base 579a85d8c`, `# tests 1490 / # pass 1490 / # fail 0`, EXIT 0 | logs/touched-af71fdcc4-full.txt |
| touched on e0c617cdc (the arch since) | **The full set was CUT by the 30-min background limit at 454 passed, 0 failed** (darkBots.test, about 30 min alone, had not finished; logs/touched-e0c617cdc-cut.txt). Run whole instead: the arch's own touched set, `touched.ts af71fdcc4` on e0c617cdc, 15 files: `# tests 146 / # pass 146 / # fail 0`, EXIT 0. The full set needs one more run on e0c617cdc (about 40 min) before accept.ts can PASS on it | logs/touched-e0c617cdc-delta.txt (= logs/touched.txt) |
| lock 579a85d8c recorded, e0c617cdc checked (--intended 4-6,4-9) | `lock: 100/102 stages unchanged`; `4-6 (intended): proto.hints`, `4-9 (intended): proto.hints`, EXIT 0. No layout moves; only 4-6's and 4-9's hint text, your new words. The first check (af71fdcc4) without --intended named the same two parts | logs/lock.txt, logs/lock-base-record-and-first-check.txt |

## Stills (stills/, the real game, 390x844 and 844x390 at 2x, base 579a85d8c | head af71fdcc4; I looked at every pair)
- `side-by-side-fern-{0start,1quarter,2half,3threeq}-{upright,sideways}`: the first frond (bridge 1100..1800) crossed with him pinned at
  its start, a quarter, half and three quarters.
  - Upright: at half, both builds draw it. At three quarters, the base has no frond and he stands on air (Matt's shot); the head draws it.
  - Sideways: the root stays in view all the way, so both builds draw it.
- `side-by-side-mist-on-ledge2-{upright,sideways}`: he stood on the mist's stand until it settled, then stood on the second hidden ledge
  for 3.5 s. Base: white mist all round him, the ledges gone (level 0). Head: the ledges and the room plain (level 1), both shapes.

## Found, not mine
- castBots: the child's rescues at the mist stands ("set down here 8 times") are real misses on the hops, as ENG-43A traced. The ledges
  now stay shown, but the child still misses the hop.

## Learned
- Cull a drawn piece by the box it draws, never by a point on it: any piece longer than the cull pad has this fault.
- A painting a player walks on is placed by the line he walks on, measured from the art, never by its bottom edge.
- Process: never end a `git checkout && ...` chain with `&`. The checkout goes to the background with it and races the next command.
  It bit me twice here; both runs were caught by the log's first line, stopped and redone.
