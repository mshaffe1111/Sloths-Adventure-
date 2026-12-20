# ENG-WAITHELP: every World 4 wait place says where (REPORT)

**STATE (4:07 PM ET): done; every bar item run at code head ef5b7fc68 on t-eng-waithelp** (base: t-eng-slitcue at 3a6b44868). No engine.ts
change. One open ruling for the lead: castBots 4-3 child on Easy is 0.4 s slower at the median (still PASS 40/40), and the cause is the new
frond line on the card (below, "castBots"). **NEXT STEP (the lead):** rule on that line, then lift the code commits 689dad2e3, a8a6e1f4a,
6d6bcbf0d, 3caad0c1f and ef5b7fc68 onto the release branch that carries t-eng-slitcue (they touch only w4Kit.ts, w4Play.ts, dotLinesData.ts
and two new test files).

## What changed
- `src/game/w4Kit.ts` (one piece for every wait place, the slit's cue made general):
  - `WAIT_CUE` :208 {stuck 2 s, far 200 px, frame 1 s, over 52 px, lift 130 px};
  - `WAIT_LINE` :214 (each row's words, read from dotLinesData.ts); `stepWaitCue` :235 (2 s still off the place: Dot goes out to the place and stays while he is near; the line is said once a stage);
  - `nearSpot` :244 (on a ground spot's own ground within 200 px; a frond's: never out over its gap); `knotWaitKind` :253 (tied on a mesh: netKnot; tied over the ground: groundKnot; caught: tangle; a far knot through a slit: none, because the tear has its own cue);
  - `besidePlace` :190 (his place beside a caught Dot: 36 px from her on the spot's side, his feet 45 px under her middle, well inside CAUGHT.beside);
  - `dotAskAt` / `dotWaitAt` :183/:186 (she waits just over the mark, 52 px up, and rises from there to his head as he asks; `dotAtKnot(.., waiting)` :281).
- `src/game/w4Play.ts`:
  - `stepKnotWait` :1198 / `stepWait` :1226 (per knot, by kind; near = on the spot's net / on her net / on the knot's ground; stuck = keeping still there off the place). The line goes through `h.say`, the slit's route and gating, and comes down through `h.unsay` the moment the wait it was for ends: she sets off for a knot, or she is free from the tangle.
  - The frond's cue is in the patience step :510 and goes down as it unrolls.
  - `dotOut` :1242 and the scouts' `busy` both count her waiting.
  - `look()` :1318 eases the view between him and the place, aimed 130 px over it.
  - Drawing:
    - `drawKnot` :2040: while she is caught, the mark is at his place beside her, not at the knot's spot.
    - `drawFrondSpot` :2124: a frond's spot gets the knot spot's mark. It fills as he waits, fades once unrolled, and is hidden while the spot is shaded or when it was unrolled with no time of its own.
    - `drawFrondDot` :2131: Dot waiting at the frond.
  - **The lead's edge item (3:24 PM):** the knot's own view, held sideways, now caps `leftX` (:1303, `KNOT_LEFT_IN` :261) so that Pokey's body and his ring stay at least SLIT_CUE.edge (40 px) in from the screen's left edge.
- `src/game/dotLinesData.ts` :370-373: four rows, kind 'help', old text null (keyed by their words, so `unsay` matches), with the lead's words.
- Tests: `waitHelp.test.ts` (the real engine on each toy: 4-51, 4-53, 4-54, 4-39, 4-34; both settings; the page's queue) and
  `waitHelpDraw.test.ts` (marks, Dot's place, the cue, nearSpot). The toy file uses no new export, so it loads on the base and is RED there by behaviour.

## Proof (CHECKED by ENG-WAITHELP; every log on this branch, `logs/`)
| Bar | Counts line | Log |
|---|---|---|
| (a) toys RED on 3a6b44868 | waitHelp.test.ts `# pass 11 # fail 22`. Every row's "said where" and "card down" tests fail, both settings, as does the edge test; the 10 "in the place" tests and the page-route test pass. waitHelpDraw.test.ts `SyntaxError: ... no export named 'WAIT_CUE'` | red-all-base-3a6b44868.txt, red-all-draw-base-3a6b44868.txt |
| (a) toys GREEN on ef5b7fc68, with the slit's | All 59 files (below) `# pass 616 # fail 0`, which includes waitHelp (33), waitHelpDraw (7), slitCue and slitCueDraw. Per row, both settings: engine said it at 2.0-2.1 s; on the card at 2.1 s (rows 1-2) or 2.5 s (rows 3-4); once; Dot out at 2.0-2.1 s (the tangle: out from the start, caught at her place); never said in the place; card down at done, or at the page's least time to read (GUIDE.minShowMs 1.5 s) when done comes sooner (row 3: done 0.43-0.60 s, down 1.50 s) | touched-tests-head-ef5b7fc68.txt |
| (b) stills, Normal, upright 412x915 and sideways 915x412, base and head | 4-5 first knot, 4-5 tangle, 4-3 first frond, 4-9 first ground knot: `<stage>-<piece>-<base\|head>-normal-<shape>-<a-off\|b-place>.jpg`; stories off: `4-5-knot45-head-storiesoff-*`. Every head a-off: the line on the card, Dot out at the place (dotOutAtOff true). Every head b-place: the piece done and no wait card. Base: never said. Side by side: `cmp-*.jpg` | stills/, trace-*.json |
| (b) the lead's edge item | 4-5 first knot, in the place, sideways: the ring's left edge is **45.5 px** in from the screen's edge on the head and 10 px on the base (measured off the 2x stills). RED-first toy: base `view left 960, him 900, ring 804` (both settings fail), head pass | cmp-knot45-place-sideways.jpg, red-all-base, touched-tests |
| (c) first-timer page trace, fresh save | 4-5 first knot: line on the card 2.37/2.2 s (Normal upright/sideways), 2.3/2.17 s (Easy); knot picked 0.6/0.57 s and 0.43/0.5 s after the place, our card down by then. 4-3 first frond (his way in past the level's own fern line at x 620): 2.8/2.63 s (Normal), 2.8/2.63 s (Easy); unrolled 4.37 s (Normal; the 3.4 s card ran out on its own at 4.0-4.1 s), 2.87/2.93 s (Easy; card down at 2.97/2.93 s, 0.1 s sampling) | trace-4-5-knot45-head-{normal,easy}.json, trace-4-3-frond43-head-{normal,easy}.json |
| (d) the lock vs 3a6b44868 | `lock: 102/102 stages unchanged`, EXIT 0 (lockall --layouts 16 --check vs the base's --out, 3264 builds). The "gen2 gained verdicts" line is also in the slit's own check | lockall-check-head-ef5b7fc68-vs-base-3a6b44868.txt, lockall-out-base-3a6b44868.txt |
| (d) castBots 4-5 seeds 1-40 both settings | **identical line for line to the base**. Every tier PASS 40/40: kid 160.5/149.7, adult 160.5/149.8, child 174.1/155.7, middle 166.9/150.4, expert 160.7 s | castBots-4-5-s1-40-{base-3a6b44868,head-ef5b7fc68}.txt |
| (d) castBots 4-3 seeds 1-40 both settings | Every tier PASS 40/40, and every line is identical but one: **child Easy, median 207.3 → 207.7 s, min 194.1 → 194.7 s**. That is 9 of 40 seeds 4-7 s slower (2, 9, 10, 21, 23, 31, 32, 38, 39). Cause CHECKED: with only the frond row's words blanked, all 9 seeds match the base to the 0.1 s. The child stands still just short of a frond's spot (x 4676 for spot 4700-4820; x 17905-17927 for spot 17980-18100) while it waits for a tip. Dot now says "Stand still right here, by the frond.", that card sits ahead of the tip the bot waits for, and the bot does not act on the new line | castBots-4-3-*.txt, castBots-4-3-child-easy-perseed-*.jsonl |
| (d) drawcheck 4-3, 4-5, 4-9 alone, both shapes | `✓` for all six, `played 6 of 6`, `PASS (157 s)`, EXIT 0. Its spots are fixed; I can't say one sat at a wait place | drawcheck-4-3-4-5-4-9-head-ef5b7fc68.txt |
| (d) tests whole, tsc, generality | 59 files, `# pass 616 # fail 0`: every test file importing w4Play/w4Net/w4Kit/dotLinesData, plus playerText, dotGuide*, queue*, slitCue*, netKnotTeach, ciTests and waitHelp*. tsc `EXIT 0`; generalitycheck `PASS`. Not run: the other test files that reach w4Play only through engine.ts (the release's full set) | touched-tests-head-ef5b7fc68.txt, tsc-head-ef5b7fc68.txt, generality-head-ef5b7fc68.txt |

Frame numbers are a software renderer's (headless Chromium), not a phone's.

## Polish check (the lead looks at every still)
- **4-5 first knot, a-off:**
  - Upright: the card is at the top; Dot is just over the glowing ring at the net's top right; Pokey is a few cells left.
  - Sideways: the card is at the top right, clear of all three.
  - FIXED on the way: first shot, Dot waited at head height on the net's top rope, under her own card sideways, because with Dot out the page puts the card in the top band. She now waits low, and the view aims 130 px over the place.
- **4-5 first knot, b-place:** the knot's own teach card is up, Dot is at the bundle, and there is no "Not there!". Sideways, Pokey's ring is now 45 px in, where on the base it was cut by the edge.
- **4-5 tangle, a-off:**
  - The mark is beside her (on the base it still glowed at the net's foot, the wrong place, while she was caught up top).
  - The card is clear in both shapes.
  - **Tight sideways:** her wing sits just under the card's bottom edge. He hangs 120 px below her, and the engine keeps his feet above the bottom tenth (engine.ts:7831), so the view cannot rise further. Clear, but close.
- **4-9 first ground knot:** the mark, Dot just over it, and the tied vine above. The card is clear in both shapes.
- **4-3 first frond, a-off:** a new mark on the spot beside the curled frond, with Dot over it; the card is clear in both shapes. b-place: unrolled, mark gone, no wait card.
- **Stories off (4-5 first knot):** no wait card, only the mark and Dot at the spot. The card up there is the stage's own petal tip, the same on the base.

## Not changed (the lead's ruling), and why
- **Buds:** the painted pad he stands on IS the place, and it lifts him, so there is no off-place to wait at that looks like the place.
- **Mist bands:** the settle glow is drawn on the ledge itself (drawSettleGlow), so the place is already shown where he stands.

## Found, not mine
- The W4 code treats `p.x` as his middle (`underKnot`, `onSpot`), but the engine's player x is his left edge (width 44, engine.ts:1522). A
  child standing with x 24 px short of a frond's spot is drawn on the mark's left rim and is not on the spot. That is why the castBots child
  waits there. It is the same for every knot and frond spot (not changed here).
- On 4-5, "Run through petals to pick them up." shows twice on the way in, the same on the base.
- ENG-SLITCUE's still tool (and mine at first) stops `npx` but not the vite under it, so each run leaves about 1 GB behind. Two memory
  kills in this job came from that. Mine now runs vite in its own process group (waitshoot.mjs).

## Learned
- With Dot out, the page puts her card in the top band over the middle (DotGuide.tsx planFor). Anything Dot does out in the stage must sit
  below the screen's middle sideways, or it sits under her own card.
- The tier bots read Dot through the page's queue, so a new help line can move castBots times without touching play. Blank the line's words
  to prove it is the line before calling it a play change.

## Hours and cost
3:02 PM to 4:07 PM ET, about 1.1 h of the 2 h budget. get_session reports no cost figure.
