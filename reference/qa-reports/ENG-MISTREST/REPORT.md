# ENG-MISTREST: the mist look leaves no trace once it is over (0.10.14's union red, mistLook.test.ts:470 upright)

Engine line, Opus 5.5 high. Base 6ce526f55 (release-0.10.14 M1b). Branch t-eng-mistrest. Code head **f3205c007**. CHECKED by me unless marked.

## The cause (CHECKED): the code, and the test's yardstick hid it
- `engine.ts:7709` (base numbering) the landing look, `landingToShow` (which holds the at-rest look: its still clock, `camLandRest`,
  `restFrame`), runs only `if (!look && ...)`. `w4Play.ts:947` `look()` returns the mist look for as long as he stands on a settled
  mist spot, even after MIST_LOOK's hold and ease back: `engine.ts:7660-7664` only scaled its weight to 0, and only where the run ahead did
  not fit beside him. So once the mist look was over, the at-rest look never came back on that stand (a trace), and where the run ahead
  fit beside him (sideways) the mist look's lean never eased back at all.
- Traced on test 2's own scenario (RealPlay, each second; mr-trace-*.txt): upright, mist on at 14 s: view x 1322, 440 wide, frameWide
  1.000, camFrame OFF; the same frames with the mist look off: x 1349, 440 wide, camFrame ON (the at-rest framing). 27 px apart. Sideways:
  1370 against 1018, 352 px apart. Equal again once he walks (16 s, both 1377).
- The old assertion compared the width at 14 s with a "usual" width read as he stepped onto the stand, while an earlier widening was still
  easing out (frameWide 1.063: 469 px); the true usual view is 440. With REST_LAND's dwell made never (REL-44's probe, REPORTED) the stand
  had no at-rest widening to ease out of, which is why it passed then.

## What changed (file:line on f3205c007)
- `src/game/engine.ts:7637-7643`: `over` = a mist band's look (`mist`, `ahead`) whose `since` has passed MIST_LOOK.hold + back; such a
  look is NO look from then on (`look = over ? null : seen`), so everything after it (the landing and at-rest look, a room's focus) runs as
  with no mist.
- `src/game/engine.ts:7660-7666`: the hold and ease back apply whether the run ahead fits beside him (the view leaned) or not (the view
  opened); before, only the second eased back. No queue, no constant, no other camera rule changed.
- `src/game/mistLook.test.ts` `standView` (above test 2) and test 2's last checks: at 14 s, still standing, the view's x and width equal
  the same stand's with the mist look off (the kit's look returning no mist look; same frames, same input), within 1 px, both shapes; and
  standView with the look on replays the test's own run (like with like). The "usual width" line is gone. Header line 20 says so.

## Proof (logs in this folder)

| bar item | counts line / reading | log |
|---|---|---|
| the ruling's test on 6ce526f55 (code unchanged): RED | `# pass 0` `# fail 2`: '390x844: ... 1322..1762 (440 wide); with no mist look the same stand shows 1349..1789'; '844x390: ... 1370..2539; ... 1018..2187' | red-test2-on-6ce526f55.txt |
| mistLook.test.ts whole file on the head | `# pass 9` `# fail 0` (both shapes; framed, no jump over 40 px a frame, never off the view, no trace) | mistLook-f3205c007.txt |
| plant: the engine never ends a mist look (`over = false`) | `# pass 1` `# fail 1`: upright 1322 vs 1349 (sideways the ease back alone already brings it home) | plant-never-over.txt |
| plant: an endless hold in the engine (the test's constant left) | `# pass 0` `# fail 2`: '390x844: ... 1370..2096 (726 wide); ... 1349..1789 (440 wide)', '844x390: 1370..2539 vs 1018..2187' | plant-engine-hold-endless.txt |
| plant: MIST_LOOK.hold / .back made endless (w4Play.ts) | each `# pass 0` `# fail 2`, on the test's guard 'the hold is longer than the test waits' (the test reads the constants) | plant-hold-endless.txt, plant-back-endless.txt |
| jump / he leaves the view | test 2's own `cut` (40 px a frame) and `lost` checks, unchanged and green | mistLook-f3205c007.txt |
| every camera test file | cameraFollow, cameraTurn, mistLook (no diveCam* on this base): `# pass 26` `# fail 0` | camera-f3205c007.txt |
| tsc | `# tsc on head f3205c007...` `EXIT 0` | tsc-f3205c007.txt |
| generality | `PASS` | generality-f3205c007.txt |
| touched | first line `# touched f3205c007452bd7de9dac8c2c38771492e154973 base 6ce526f55`; `# 38 test files`; `# tests 173` `# pass 173` `# fail 0` | touched-f3205c007.txt |
| lock | record on 6ce526f55 `lock: wrote 3264 builds of 102 stages`; check on f3205c007 `lock: 102/102 stages unchanged` | lock-record-6ce526f55.txt, lock-check-f3205c007.txt |
| stills: 4-3's real first mist stand (x 8580-8700, the page, vite dev on f3205c007), 14.2 s of game time standing still | upright: view 8549..8989 (440), him at 8640 in it, the next ledge (8780..9000) 95% in view; sideways: view 8204..9373 (1169), him in, that ledge 100% | stills/4-3-first-mist-stand-14s-390x844.png, -844x390.png, stills-numbers.json |

## Found, not mine
- In both stills Dot's card "Thick mist! Maybe it settles for sloths who wait. / Tap here when you've read it. I'll wait!" is still up
  at 14 s (nobody tapped it); upright it sits over the top third, clear of him and the ledge.
- A scratch page script (stills/still-script.mjs.txt) hung on browser shutdown the first time; its stills were kept, the numbers come
  from the second run (same head, same steps).

## Learned
- A "back to usual" check needs the usual read on the same stand with the effect off, not a width read at some earlier moment: the
  earlier moment was itself mid-ease, and the fixed number hid the real trace.

## Time
Brief read 5:23 PM ET; report 5:51 PM ET: about 28 min. Budget 40 min, hard stop 6:23 PM.
