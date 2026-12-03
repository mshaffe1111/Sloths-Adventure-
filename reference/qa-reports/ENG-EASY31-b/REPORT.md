# ENG-EASY31-b: R-165.668 (+ .665) show-first stills, then the counts (box 1)

## EXACT NEXT STEP (stamped Thu Dec 3 14:57 EST 2026 by `TZ=America/New_York date`; branch t-eng-easy31-b)
1. STEP 1 DONE and ACCEPTED by the lead (12-03): GO on rule 4d's look; the box check accepted (the run-on's box lies on the painted
   top within a few px and ends at the side, x 1280; the dark band at the right is the camera past the stage edge). Nothing to redo.
2. Step 2: when ENG-EASY31-a's runs land on origin/t-eng-easy31 (its REPORT step 2: lock-base/lock-fix, r1e by-cause base/fix,
   readers-base/readers-fix, widen665-base.txt), `git merge origin/t-eng-easy31` (never force), read each and report each counts line:
   3-1 Easy by cause base vs fix ('R-165.668 cause' must be 0 on fix); lockall base vs fix (every moved stage named; a moved SHIPPED
   stage judged: seedlist <id> --check + castBots on its moved rolls, base vs fix, D170); tower.ts's 19 readers each alone base vs fix;
   R-165.665's widening counts (0 and 0 over 200 => back to the lead as NOT REPRODUCED in easyMode, with the line).
3. Then one line to the lead (its 12-03 message): would rule 4d reach ENG-WALL31-a's 3-1 layout 26 (seed 73, Easy) end 'a blind
   running walk-off off the piece at x 881-1123, y 2717' (within TOWER.catchW 180 px of the side it faces, going down)? Read seed 73's
   own side x on the base (NOT yet read: seed 2's right side is x 1280; if seed 73's is too, 1123 is 157 px from it, inside 180, but
   that is unchecked); do NOT merge t-eng-wall31.
   Scratch in this container while it lives: /tmp/claude-0/-home-user-Sloths-Adventure-/7584bc08-0fe3-52d5-be38-6fb9dc9b9855/scratchpad
   `kit` (base 708789804) and `kitfix` (merge 61e9db845), each with the ONE-seed 3-1 list (seed 2) planted: re-plant the real list
   (`git checkout src/game/gen2/proven/ src/game/gen2/provenIndex.ts`) before any count runs there. node_modules is installed in `kit`
   and symlinked into `kitfix`: run one vite at a time (Learned).
4. D168 text-readers (expected 224, LAND-1202-a p03) run before the FIRST push of any edit to src/game/gen2/*.ts or engine.ts (CI #126,
   the lead's correction). This box edited no source: its pushes carry stills, logs and scratch tools only.

## Step 1: the stills (show first)
How (scratch only, NEVER pushed as code): two worktrees in this container's scratchpad, `kit` = origin/t-kit-w3a 708789804 (the BASE)
and `kitfix` = 708789804 + origin/t-eng-easy31 e00d65c23 (clean merge 61e9db845, the FIX). In each, `tools/plant.mts` (copied to
tools/ here) builds 3-1 seed 2 on Normal, packs its plan (seedList.ts packPlan, as finishProbe plants it) and writes a ONE-seed 3-1
list (seedlistFile.ts writeSeedList: the list file and its provenIndex line), then replays the plan on Easy. Then `tools/shoot31.mjs`
starts vite dev in that worktree (window.__engine), sets the setting in localStorage before load, loads `?layout=0&lessons=off`,
`__play('3-1', 0)`, prints the loaded stage's pieces at y 2661 (the proof the right roll loaded), pins Pokey on the storey (shoot.mjs's
pin rule) and shoots sideways 844x390 and upright 390x844, dsf 1, fresh context each.

**The roll loaded, by the page's own pieces at y 2661** (logs/shoot-*.txt):
- BEFORE, base 708789804, **Normal 2**: `solid 677-887`, `solid 987-1182` (the bank), `solid 1182-1280` (rule 1's run-on, 98 px, into
  the right side at 1280).
- BEFORE, base, **Easy 2**: REFUSED, nothing to shoot. The refusal line (logs/plant-base.txt, EXIT 0 of the script; the throw caught):
  `gen2 3-1 (easy): Normal's plan refused on Easy: tower: unmendable miss: tower: a blind running walk-off off the piece at x 891-1134,
  y 2661: 511 px to its landing (in view: within 300)`; Normal 2's own gen2.errors carry the same line ('on Easy: ...').
- AFTER, fix, **Easy 2**: `solid 533-791`, `solid 891-1134` (the bank, Easy's landing pad +48 px puts its end 146 px from the side),
  `solid 1134-1280` (**rule 4d's run-on, 146 px, into the right side at 1280**). Easy 2 replays Normal's plan with `errors: []`;
  Normal 2 on the fix: `errors: []`, its pieces at y 2661 unchanged (677-887, 987-1182, 1182-1280).

| still | what it shows |
|---|---|
| stills/before-normal2-land-x1050.png, -port-x1050 | Normal 2, Pokey on the bank |
| stills/before-normal2-land-x1215.png, -port-x1215 | Normal 2, Pokey on rule 1's run-on against the right wall |
| stills/after-easy2-land-x1000.png, -port-x1000 | Easy 2 on the fix, Pokey on the bank |
| stills/after-easy2-land-x1190.png, -port-x1190 | Easy 2 on the fix, Pokey on rule 4d's run-on against the right wall |
| *-boxes.png (if pushed) | the same frames with each piece at y 2661 outlined (yellow, its x span) and Pokey's box (cyan) |

## Polish check (each still looked at the way Matt will on a phone)
- after-easy2-land-x1190 / -port-x1190: the run-on draws as the same painted mossy stump top that rule 1's run-on draws on Normal
  (before-normal2-land-x1215 / -port-x1215): a flat mossy top he stands on, roots running down, meeting the right side with no gap; level
  with the bank. To scale: the stump top is about two Pokey-widths, his feet on the moss. It reads as something to stand on.
- after-easy2-land-x1000: the bank and the stump read as one floor at his feet height; no floating piece, no seam visible at the join.
- Named plainly: 3-1 is the dark stage ('still dark'): outside Pokey's light the bank is hard to see on both settings, BEFORE and AFTER
  alike; that is the stage's look, not this change. Whether the 146 px box matches the painted stump's top edge to edge is what the
  -boxes stills prove (below).
- **The boxes (stills/*-boxes.png; logs/shoot-after2.txt, shoot-before2.txt: zoom 0.72 sideways, 0.88 upright):** horizontally the
  run-on's box lies on the painted stump's top edge to edge, both ways: AFTER sideways x1190, 1134-1280 boxed at screen 708-811 against
  the stump top at about 712-812; AFTER upright x1190, boxed 222-350 against about 232-350; BEFORE (Normal) sideways x1215, 1182-1280
  boxed 741-811 against about 745-825. Its right end is the right side (screen 811 sideways, the wall's dark beyond). So the wood he
  stands on is the wood drawn: no standing on air past the stump, no stump past the box. NAMED: the overlay sits a constant ~70-75 px
  LOW on every box, Pokey's own box included (my overlay reads camera.y before the render's snap/lead, not the game's), so the boxes
  prove the x spans only; the heights are proven by the page's own piece list (all three at y 2661, the bank's top = the run-on's).

## The box against the paint (the lead's owed check; per-column brightness over the stump-top rows of the CLEAN stills)
Columns read with PIL (max brightness over rows 140-175 sideways AFTER, 150-185 BEFORE, 245-275 upright AFTER; background reads
10-33, paint 60-200); world x = camera.x + screen x / zoom from logs/shoot-*2.txt (camera.x 155 / zoom 0.722 sideways; 884 / 0.886
upright). Zoomed gridded crops: stills/zoom-*.png.
- **Rule 4d, Easy 2, run-on box 1134-1280:** RIGHT end: paint ends at screen 812 sideways (813 = 24, background) = world ~1280.7;
  upright 350 (351 = 36) = world ~1279; **within 1 px of the box**. LEFT end: the stump's paint starts at screen 714 sideways = world
  ~1143.6, upright 230 = world ~1143.5; **the box starts 9-10 px (world; 6-7 screen px) before the stump's paint.** That strip sits at the
  seam with the bank (box 891-1134), whose paint ends at world ~1127 sideways / ~1134 upright: a dark gap 703-713 sideways (11 screen px,
  ~15 world px) and 224-229 upright (6 screen px, ~7 world px) shows between bank paint and stump paint while the floor is one surface.
  He cannot fall there (the two boxes meet at 1134); he walks over a thin dark seam. Over the lead's 8 px line by 1-2 px at that end:
  named for the lead to number; the seam is the bank's paint end meeting the stump's, not a run-on running out over air.
- **Rule 1, Normal 2, run-on box 1182-1280 (the same check):** RIGHT end: paint ends at screen 825 (826 = 24) = world ~1298.7, so the
  **paint runs ~18 px PAST the box** into the side (the last ~18 px of painted stump are not standable: he stops at 1280); LEFT end:
  the stump's paint starts at screen ~721 = world ~1153, ~29 px BEFORE the box (it overlaps the bank's end): no bare box.
- Past x 1280 neither setting lays any piece at that height (tools/side.mts on the fix: only the run-on itself touches x > 1250
  between y 2600 and 2700); the dark band at the screen's right (~31 px sideways on Easy, ~18 px on Normal) is the camera's margin past
  1280, the same on both rules.

## Learned
- Two vite dev servers sharing one node_modules (a symlink) clash on the dep-optimize cache: the second page never got window.__play.
  Shoot worktrees one at a time, or give each its own node_modules.
- A shoot script that spawns vite through npx must exit itself (process.exit): killing the npx parent leaves vite holding the pipe.
- `pkill -f <pattern>` inside a `bash -c` whose own command line holds that pattern kills the chain itself. Kill by PID (the brief's rule).

- **The overlay's boxes sat a constant 70-75 px LOW (Pokey's own box too)**: shoot31.mjs read e.camera.x/y and e.zoom in a
  page.evaluate AFTER the frame, not the values the render drew with (engine.ts:7704 translates by snapCam(camera) + shake, and the
  tower's lead moves camera.y inside the frame). x matched because the camera was clamped at the stage's side. Fix for the next shooter
  (NOT yet tried; prove it on Pokey's own box first): inside the patched render, after `R.call(this)`, store `{x: this.camera.x, y:
  this.camera.y, z: this.zoom}` on window and draw the boxes from that; a box is trusted for heights only once Pokey's box sits on his
  sprite's feet. Until then a box proves x spans only, and heights come from the page's piece list.
- A message to the lead carried a clock time ('at 14:55 ET read'): the brief says messages carry none. Countermeasure: say 'at my last
  read' in messages; times go only in the REPORT's stamp.

## Lessons applied
Show first (nothing built before the stills are judged); D151 (no roll number pinned in a test: none written); kill by PID; logs as .txt
ending EXIT n.
