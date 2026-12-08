# ENG-33T: the painted giant goes into 3-3 (REPORT)

Branch t-eng-33t, base a9eba451b (ENG-33R). Started 12:07 PM ET. STATUS: DONE. Code head dc8c9ec6 (every gate below ran on it; later
commits are this report, its logs and stills, and the stageSheets test's list order, re-run 8/8).

## What changed (file:line at the final head)
- `src/assets/w3-33/` (13 webp, 0.5 MB): the lead's cut set (reference/art/hf33g/cut at f33672b46), unchanged.
- `src/game/giantArtData.ts`: where each picture is and the places on it (canvas px): body frames + noses, the four hinged legs
  (pivot, sole, join on the body), the lying picture, wall whole/broken (`column`, `face`), ring, print; `GIANT_UNDER`/`underAt`
  (the body's real underside, every 10 px) and `GIANT_COVER` (where the body covers a leg's join).
- `src/game/giantArt.ts`: loads them with trackAtlas (decoded first, retried, let go with the world); nothing is drawn until loaded.
- `src/game/gaitDraw.ts`: the stand-in shapes are GONE (`leg()`, every ellipse/bezier body, head, snout, ear, tell arcs, the
  stand-in wall, ring and print). `drawGait` draws the body frame by head state (`frameWeights`: walk / up / turn / sniff, a tie
  goes to the turn, a short cross-fade), the four legs (`drawLeg`), lying (`GIANT_LIE`, breath). `drawMark`, `drawWall`,
  `drawPrint` draw their pictures. Kept code-drawn touches (Matt's rule): the stamp's dust, the rumble lines, the falling foot's
  shadow, the cave light on a held print and a lit ring, drawHush. `GaitLook.lean` records each leg's drawn lean.
  gaitLook (the pose) and everything in gait.ts are UNTOUCHED (git diff a9eba451b -- src/game/gait.ts: empty).
- `src/game/stageSheets.ts` ('3-3': ['giant'], the key documented), `stagePreload.ts` (the 'giant' key loads them),
  `sheetWarm.ts` (any built stage with a giant warms them: the toy rows too).
- Catalog: 13 rows, part ENG-33T, in `reference/art/CATALOG-MASTER.csv`; `python3 tools/art/catalog_master.py --emit`
  (src/game/art/inventory/w3.json, cast.json).

## Decisions (with the lead's rulings)
1. SIZE 5.0 -> 5.4 of him (the lead's OK, 12:44 PM ET). The gait stands its feet from a stride and a half behind its hips to a
   stride and a half ahead of its shoulders (672 px in 3-3); at the briefed 0.912 (back at 445 = 5.0 of him) the painted body
   covers leg joins only from rump to chest, so planted soles came 50-90 px off the floor at the ends of a stride (front feet at
   LANDING: the thud before the paw). `giantScale` (gaitDraw.ts): 1.08 x its height at 3-3's spread of feet for its height,
   bigger for a wider spread, never smaller; its body rides 0.1 x tall ahead of mid shoulders-hips. 3-3: back at 481.
2. LEGS (ruling 4): the join follows its sole 70% (`LEG_FOLLOW`) along the underside, inside the body's cover, always tucked up
   under the real underside (no gap), and the leg turns and gives along itself (0.86-1.42) to stand its sole exactly on its print.
3. NOSE (ruling 5): through the hold its painted nose tip is right over the mark (head raised, listening); in its sniff its nose
   comes to the floor 76 px short of the mark, never on him (`NOSE_PAINT`); the lean is its body over planted feet only.
4. WALL (ruling 6): column 72 px over the 56 piece, its painted edge (canvas x 73) ON the face he walks up to, the rest past the
   far side; flat top under the roof; its mud bands repeated between (whole rows, squeezed <= 15% to fit), no stretch.

## Proof table (CHECKED by me; counts lines copied from the logs in logs/)
| Bar item | Evidence (counts line) | Log |
|---|---|---|
| 1 no stand-in shape in the draw path; pieces in src/assets/w3-33 and the catalog | gaitDraw.test "the giant is ITS PAINTED PICTURES": the body layer paints 0 paths on every frame, both ways; props test: pictures only (glow when held/lit). RED on a9eba451b `# pass 0 # fail 2`, GREEN here. Catalog: 13 rows part ENG-33T, `--emit` w3.json/cast.json; art tests `# pass 17 # fail 0` | logs/red-on-base-a9eba451b.txt, tests-affected-dc8c9ec6.txt |
| 2 one animal at every moment, no sliding foot, no seam | every planted sole within 3 px of its print (far hind within 8), both ways, 1,200 frames (gaitDraw.test); joins tucked under the real underside; strips: stills/strip/ (one step, 4 steps with each leg's widest lean marked: -22/-29/-29/-33 deg, the lead ACCEPTED 12:58 PM); getting up swaps quickly (no two animals) | stills/strip/, stills/before-after/ |
| 3 him under it, readable; nose never on him | gaitNose `# pass 28 # fail 0` (hold: painted nose within 1 px of its place over the mark, >= 150 px over his head; sniff: nose <= 40 px over the floor, >= 30 px behind his middle); stills 8, 9, 10, 11 (stamp at the wall, him beside the near front leg: the lead ACCEPTED) | tests-gaitDraw-gaitDark-gaitNose.txt |
| 4 nothing else moves | `git diff a9eba451b -- src/game/gait.ts`: 0 lines; gait.ts, gaitTime.ts, pieces/, direct/ untouched. LOCK, two runs: base a9eba451b `lock: wrote 3264 builds of 102 stages`, then the final code dc8c9ec6 against it `lock: 102/102 stages unchanged` (EXIT 0; its 'gen2 gained verdicts and drops (not hashed)' note is printed on every check, the same at a817dd1a). Affected test files, whole: `# tests 298 # pass 297 # fail 1` on dc8c9ec6 (the 1: my own rewritten stageSheets assertion had 'giant' in the wrong place in the list; fixed, `# tests 8 # pass 8 # fail 0`). tsc clean. generalitycheck `PASS`. the gait bot tests (tools/inspect gaitBare, gaitBots, gaitLearn: they import the piece) `# tests 19 # pass 19 # fail 0`. drawcheck ALONE on dc8c9ec6: `played 48 of 48 asked` / `PASS (921 s)`, `✓ 3-3 port` `✓ 3-3 land`; 3-3's worst spot 5.75 screens of pictures (limit 7.5), at most 171 drawImage (400), 9 shrunk (32) | tests-affected-dc8c9ec6.txt, tests-stageSheets-fixed.txt, lock-base-a9eba451b.txt, lock-final-dc8c9ec6-vs-base.txt, lock-a817dd1a-vs-base.txt, generalitycheck.txt, drawcheck-dc8c9ec6.txt, tests-gait-bots-tools-inspect.txt |
| 5 stills, phone size 2x, upright and sideways, before and after, Normal and Easy | Normal 26/26 + 10/10 HELD, Easy 26/26 + 10/10 HELD, before (a9eba451b) 30/30 HELD; walk up to the wall 2/2 | stills/before-after/ (30), stills/after-easy/ (30), stills/wall/, stills/props/, logs/shoot-*.txt |

## Tests rewritten to the painted truth (old -> new, why)
- gaitNose.test.ts `headOf` (the stand-in's head/snout ellipses) -> `noseOf`: the painted nose tip, measured through the drawer's
  transforms (gaitPaintRecorder.ts). Hold: "snout's middle <= 20 px off him" -> "painted nose tip within 1 px of its place, right
  over the mark, on every frame one body picture shows alone (>60)"; "nose a hand (19 +-1 px) over his height" -> "painted nose
  >= 150 px over his measured height (never on him)"; sniff "a touch (-6 +-1)" -> "nose <= 40 px over the floor and >= 30 px
  behind his middle (never on him)"; view check: head ellipse extents -> the painted nose tip in view. Why: the head is part of
  the painted body; the lead's ruling 5.
- gaitDark.test.ts: its path-only recorder -> the shared transform-aware recorder (paths AND pictures); added: the painted body
  is drawn on every frame (so the box test can't pass by painting nothing). Assertions otherwise unchanged.
- stageSheets.test.ts: 3-3's list now has 'giant' (was: "no creature sheet: its giant ... drawn in code"); the preload test counts
  'giant' for any stage that lays a giant.
- New, RED on a9eba451b and GREEN here (logs/red-on-base-a9eba451b.txt): gaitDraw.test.ts "the giant is ITS PAINTED PICTURES ...
  every planted sole stands on its print" and "its prints, its ring and its wall are their painted pictures ... the face he walks
  up to".

## Answers to the lead (12:58 PM ET)
- THE BLINK in the first strip: Pokey's hurt-grace flicker (heroBlink.ts:15-18, alpha off every 2nd frame while invincibleTimer > 0),
  caused by MY SHOOTER: its under-belly pin was the middle of the four feet, exactly where a hind foot lands every other step, so feet
  came down on him and put him back. Fixed in shoot33t.mjs (the pin sits midway between two prints and holds still through a strip;
  each strip frame logs blink/trod/knocks); the strip was re-shot clean.
- THE PALE RECTANGLE behind the wall's top: World 3's painted parallax backdrop (scenery.ts drawStrip :1853 -> drawFitted :2035,
  the strips at :2288/:2296/:2297), traced on the real page at the held wall frame; the same on the base. Not the wall piece; not touched.

## Found, not mine
- tools/engine/gaitshoot.mjs (and the old shoot33.mjs) end with `vite.kill()`, which kills npx and leaves vite running: a few shoots
  in one session ran the container out of memory here (a test run was killed). Mine spawns vite in its own process group and kills
  the group (shoot33t.mjs stopVite).
- The level's dark hollow (5550-6250) hides most of the sleeping giant in the upright view (level lighting; sideways shows it).

## Learned
- Measure painted art against the gait BEFORE drawing: the stride's foot spread vs the body's leg cover decides the size, not the
  height. A probe through a transform-aware recorder (gaitPaintRecorder.ts) answers it in seconds.
- Shoot from a snapshot worktree (an edit under a running vite reloads the page), one or two browsers at a time, and kill vite's
  whole process group when done.

## Stills (phone size, 2x JPEG; upright 390x844, sideways 844x390)
- before-after/ (30): Normal, every moment upright and sideways, BEFORE (a9eba451b, the stand-in) beside AFTER: 1 walking with him under
  it, 2 it lifts its head, 3 the turn to him with the sign, 4 its stamp, 5 lying asleep, 6 getting up, 6b up and walking on, 7 out of
  the dark, 7b it comes on to him, 8 the hold over him on the ring, 9 its sniff, 10 it walks over him, 11 the stamp at the wall with
  him under it, 12 the broken wall after, 13 prints on the floor.
- after-easy/ (30): the same moments on Easy. strip/: the one-step strip (clean: no blink, no foot on him), the 4-step cycle with
  each leg's widest lean marked. wall/: he walks up to the whole wall and stops at its face (and before/after). props/: prints, ring.
- Polish check (looked at each): the giant reads as one animal in every moment shot; the near legs over him leave him readable (orange
  on dark fur); the nose is never on him; no seam at a leg's join on the cave background; the wall's bands show no seam; lying and
  getting up show one animal (fixed: a long cross-fade showed two). Named, not fixed (not this job's): Dot's wall card stays up through
  the closing in the shots (the shooter never taps it); the dark hollow hides most of the sleeping giant upright (level lighting).

## Hours and cost
Started 12:07 PM ET; the time each part finished is in the commit log of t-eng-33t. Cost: get_session shows none for a running
session; the lead reads it from the finished turn.
