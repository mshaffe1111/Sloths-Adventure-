# ENG-STACKSEAM: the hard seam on the banks (groundStack test 6), report

STATE: final head on `t-eng-stackseam` (the hash is in the lead message that carries this report). Test files only: no game code changed.
The six "hard seams" were the TEST'S recorder misreading SOILSEAM's lip shade. They were never on the screen. Every bar item is green.
NEXT STEP: the lead hands the head to REL-49. Item open for the engine queue: Found 1-3.

Base: release-0.10.17 a3606cc4f8b02d35fd189b888875ed57cb46aad5 (code head 86afcd6a7). Start 5:25 PM ET, report 6:0x PM ET.
Brief: reference/handoffs/briefs-1221/eng-stackseam.txt (2e93f4528). The lead's rulings: 5:36 PM (fix the recorder), 5:45 PM
(towerGround too), 5:52 PM (close the hole), 5:58 PM (the lock).

## What it was (CHECKED by me)
- Reproduced alone on the base: test 6 RED at the six banks (logs/groundStack-t6-base-a3606cc4.txt). GREEN on b9b8e3103 and on main c5c433d56.
- Bisect over every SOILSEAM src commit (logs/bisect-summary.txt, bis-*.txt): the first red one is **a778ccbc4**, "soil rows on the
  exact brick lattice ... the lip band and end pieces take the soil's darkening". Every commit after it is red too.
- The draw it trips on: `shadeLip` (groundPaint.ts:330-337) runs `ctx.save(); ... ctx.globalAlpha *= k; shadeSoil(...); ctx.restore();`
  for each strip. On a real canvas, restore() puts the alpha back (the HTML spec saves the alpha and the composite op).
- The reader's flaw: groundStack.test.ts's RecordingCtx save/restore kept only the transform and the clips. The alpha compounded
  strip after strip (0.063, 0.012, 0.0038 ... 4e-12), and every later draw recorded ~0. The underside strips recorded 2.7e-46 and
  6.6e-35 (logs/probe-seam-draws-base.txt), so the seam rule at :355 (alpha >= 0.8) found no strong strip anywhere.
- Not on the screen (stills/): the real page (?fixture=home, test 6's underside frames planted), the view centred on each change,
  base beside main, 390x844 and 844x390 at 2x, plus 4x crops (crops4x-upright.png, crops4x-sideways.png). The tone step across each
  change is the same on base and main within 0.5/255 (seam-diff.txt). On the real canvas every underside strip's alpha is the same set
  on base and main: 0.083 ... 0.917, 1, the BLEND fade (logs/shoot-*.txt). The lead opened the stills and accepted.

## What changed (test files only)
| commit | file:line | what |
|---|---|---|
| 5175a9ac4 | src/game/groundStack.test.ts:53-57 | RecordingCtx save/restore carry the whole drawing state the recorder tracks (fillStyle, strokeStyle, globalAlpha, globalCompositeOperation, lineWidth, filter, imageSmoothing x2, lineCap, lineJoin, font, shadowBlur, shadowColor, textAlign, textBaseline), as a real canvas does |
| 94a8917bd | src/game/towerGround.test.ts:46-50 | the same fix in its copy of the recorder |
| 55df492db | src/game/groundStack.test.ts (test 7) | new: the lip's shade strips each take their own share of the alpha, and the alpha after the lip is the alpha before it |
| (tool) | tools/inspect/stackseamShoot.mjs | real-page stills of the toy's strip changes (`node tools/inspect/stackseamShoot.mjs <port> <out> <tag>`; SEAMS=, NOPLANT=1); nothing imports it |

## Proof (each test file alone in its own process, clean worktree; counts lines copied from the logs)
| bar item | result | log |
|---|---|---|
| groundStack.test before | base a3606cc4: `# tests 16 # pass 15 # fail 1` EXIT 1 | logs/groundStack-t6-base-a3606cc4.txt |
| groundStack.test after | 5175a9a: `# tests 16 # pass 16 # fail 0` EXIT 0; final 55df492: `# tests 17 # pass 17 # fail 0` EXIT 0 | logs/run-head/, run-final/ |
| PLANT 1: the BLEND tail dropped (a real seam) | `not ok 6`, 'bank x 14049: a hard seam at x 14336' and the same six, EXIT 1 | logs/run-p1/, plant1.diff |
| PLANT 2: shadeLip's restore() removed | groundStack 11/16 (tests 1, 2, 6, 15, 16; test 6 trips on 'roots under the line at 0 of 40 points'); groundSeams 12/15 (tests 7, 8, 12): caught through the clip, not the alpha | logs/run-p2/, plant2.diff |
| PLANT 2b: the alpha ALONE leaked | before test 7: every unit test green (all 14 files); only the page toy saw it (soilseam.cjs: lip band RED, 3 zooms x 5 stages, 'the band darkened by 0'). After test 7: `not ok 7` 'the alpha after the lip is the alpha before it', 16/17, EXIT 1 | logs/run-p2b/, toy-soilseam-plant2b.txt, newtest-plant2b.txt |
| PLANT 2c: a running product inside the lip, the alpha put back after it | test 7 `not ok`: "the band's last whole rows take the whole alpha: 0.063 0.012 0.004 ...", EXIT 1 | logs/newtest-plant2c.txt, plant2c.diff |
| towerGround.test | before (5175a9a) `# tests 3 # pass 3 # fail 0`; after (94a8917) 3/3; plant 2 `# tests 3 # pass 1 # fail 2` EXIT 1. My first plant (protoArt.ts:1990's ceiling clip dropped) did NOT turn it red: its tower takes another path | logs/run-tg-*/ |
| groundSeams, groundInk | 15/15, 2/2 (5175a9a and 55df492) | logs/run-head/, run-final/ |
| every direct importer of groundPaint / lipShelf / mossPiece | 5175a9a: bankCull 2/2, groundEnd 3/3, lipShelf 3/3, mossArt 7/7, mossBody 6/6, mossCam 4/4, mossRocks 7/7, mossSlide 24/24, riverLook 2/2, w1Pits 21/21, tools/engine/paintFall 20/20, no red (later commits change only groundStack/towerGround tests) | logs/sum-head.txt, run-head/ |
| soilseam.cjs toy | head: every line 0 except `lip band 1-1 ... : 1` (1-1 zoom 1 straight edge 0.51 over 0.5), EXIT 1. That is SOILSEAM's own Open item 1, the same reading on its head 7bc5507ad. Not mine; not "inherited" (the toy is not on main); the lead knows it | logs/toy-soilseam-head-5175a9a.txt |
| drawcheck 4-7 + 2-97 alone | base 86afcd6a7 `PASS (124 s)` EXIT 0; head 94a8917 `PASS (124 s)` EXIT 0. Every per-frame number equal (2-97 land: drawImageScreens 5.94, drawImageCalls 177, clips 14) except shrunkOver2_5x 8.63 vs 8.50, a sampling wobble, same src | logs/drawcheck-*.txt |
| lock vs 86afcd6a7 | `git diff --stat 86afcd6a7 HEAD -- src ':!*.test.ts'` prints nothing; with `tools` it prints only tools/inspect/stackseamShoot.mjs (imported by nothing). Base record on 86afcd6a7: `lock: wrote 3264 builds of 102 stages`; head 56f9b77eb `--layouts 16 --check`: `lock: 102/102 stages unchanged` EXIT 0 | logs/lock16-base-86afcd6a7.txt, lock16-head-56f9b77eb.txt |
| tsc | `npx tsc --noEmit -p .` EXIT 0 (after each commit) | |

## Found, not mine
1. **The same recorder flaw elsewhere.** The lead ruled: one job, ONE shared recording context that carries the whole drawing state,
   used by every test in place of the hand-made ones, veilVignette first. Here is the list as sent:
   1. src/game/towerGround.test.ts:46-47: the same RecordingCtx, which dropped the alpha and the op. Its draws record no alpha, and nothing judges one. Latent (now fixed, 94a8917).
   2. src/game/veilVignette.test.ts:14: restore() sets the alpha to 1 and the op to 'source-over' (the defaults, not the saved values). It
      JUDGES the alpha and the op (:38-56). Wrong for any draw that sets the alpha before a save; passes today.
   3. src/game/groundSeams.test.ts:162-163 and groundInk.test.ts:25-26, :100-101: save keeps the transform only. They record pictures, not the alpha. Latent.
   4. src/game/deepRiverLid.test.ts:59, stackViewFloor.test.ts:49, gaitKeep.test.ts:108, chasePiece.test.ts:256: save/restore do nothing
      but the context has a globalAlpha field. None judges the alpha after a restore (chasePiece's own recorder at :274 has no save and
      asserts the piece puts the alpha back itself). Latent.
   5. riverRaft.test.ts:62-63 (translate only, its alpha field never read), fix43, climbTop, pacerBehindBanks, netArtBake, findWords, mistEnds,
      lipRootCap, gorgeEdges, porchPosts, wheelDraw: they read no alpha. Harmless.
   6. Correct for the alpha: gaitPaintRecorder.ts:52-53, humArt.test.ts:40, mistLook.test.ts:120-121 (they do not carry the op, and do not read it).
      inkBox.ts:62 wraps a real context. drawcheck runs a real browser (run.mjs) and has no recorder.
2. **A hard vertical tone edge under the toy's out leg at x 15360 and x 17408** (the lead saw it). It is on main and on the base, and
   the strip is not the cause: it is still there with no underside frames planted (stills/noplant/). The OUT LEG'S POOLS' SOIL draws it.
   Each lidded pool's soil block runs from about 55-65 units before the pool to past its far end, with a wavy edge, and is darker than
   the banks' soil beside it. Pool 17465-17591 makes a block at about 17398-17648; pool 15415-15519 makes the edge at 15360. That both
   fall on 512 multiples is chance. NOT checked: which call makes it darker. Live: not seen on 2-3 (river 8891-9343) or 2-5 (river
   5810-6170) (stills/live/). The toy's pools are lidded (under a ceiling), which no live stage has that I know of. 2-7 (the toy's
   shape) would show it. For the engine queue.
3. **The soilseam toy is the only check that sees a lip-shade alpha fault, and it is not in CI.** Test 7 now covers the alpha.

## Learned
- A test's fake canvas must do what a real canvas does with save/restore (the whole drawing state), or a correct `save; alpha *= k;
  restore` reads as a fault. Before you trust a red from a recorder, check the recorder against the spec.
- When a test goes red right after a draw change it never ran, log the draws the reader sees at one failing spot. Here the 1e-46 alphas
  pointed at the recorder in a single run.

## Hours and cost
About 0.7 h (5:25 PM to about 6:10 PM ET). One session, Opus 5.5 high. get_session gives no cost figure.
