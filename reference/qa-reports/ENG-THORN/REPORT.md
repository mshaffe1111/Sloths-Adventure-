# ENG-THORN (R-165.604 (b)): box 8 (ENG-THORN-h), at the line 11:06 AM Mon 11/30 by `date`; t-eng-thorn-read from 8c191a071 (src = 0acfb2df5 + this box's draw change)
**EXACT NEXT STEP:** (1) Step 1 (the shelf, 0acfb2df5): clipcheck and paintcheck parts 0/3, 1/3, 2/3 RUNNING at the line on 8c191a071 (src
identical to 0acfb2df5); their counts go to t-eng-thorn-read-late. With g's shards + CI line + drawcheck (t-eng-thorn-shelf-late, not
pushed at this box's start) and the lead's ruling on buildcheck below: FREEZE 0acfb2df5 -> '@parent'; land on 'your turn' only (MOON first).
(2) Step 2: the lead judges shots/box8-danger-read-lit-sheet.jpg and -dark-sheet.jpg. On a pass: the D168 set and drawcheck (RUNNING at the
line, counts to -late), then the lock pair (`lockall --layouts 16 --out` on 8c191a071, `--check` on this head), paintcheck x3, the CI tool line,
and a 1-5 pit still pixel-diffed base vs head (tools/art/kitaudit/shoot.mjs: hurtshoot shoots drafts only, 1-5 is listed) -> FREEZE -> land.
(box 7's report, ENG-THORN-g: 8c191a071:reference/qa-reports/ENG-THORN/REPORT.md, the shelf's mechanics, lock pair and gates.)
## Step 1: the shelf's owed gates (on 8c191a071; `git diff --stat 0acfb2df5 8c191a071 -- src` empty)
- **buildcheck ALONE (nothing else running), 8 runs: a coin-flip at 150 ms on BOTH trees.** Base 0060fbd26 Normal p95 145 PASS, 176 FAIL,
  127 PASS; candidate 201 FAIL (first run, cold vite cache), 162 FAIL, 109 PASS, 121 PASS, 153 FAIL. Easy p95 71-111 ms, all 8 PASS. p50 base
  64-72, candidate 61-89 (76, 70, 61 warm). The candidate's src on 1-1's build path: the shelf loop (empty on 1-1) and towerDescents (down
  towers only, pipeline.ts:4876). Named, not a pass: the gate is noise-bound at its budget on the base too (R-165.545's pattern); the lead rules.
- clipcheck: RUNNING at the line (its planted failures all caught so far). paintcheck 0/3, 1/3, 2/3: RUNNING (34 stages each; under load).
## Step 2: the danger read (t-eng-thorn-read)
- src/game/hurtBeds.ts only, all in the BAKE, never per frame (World 1's w1Pits.ts untouched; a World 1 pit names no floorArt, so this painter
  never draws one): (1) the wall-less thorn bed's brambles lifted with World 1's own THORN_LIFT (unlifted = box 7's dark tangle); (2) THORN_RIM:
  a pale rim on every top-facing edge of the brambles (the shape less itself moved 3 px down), strongest at the tips, fading down 80%: the
  spines catch the light as points; on the shelf AND the walled World 3 hollow (its own bakeThorns canvas, never World 1's); (3) MOSS_SHEEN:
  Easy's moss lifted to a fresh green (brightness 1.65, saturate 1.5) with a soft pale sheen on its top. The art is the painted art, kept.
- **Planted test** src/game/hurtBedsRead.test.ts (a recording canvas: each drawImage with its composite, alpha, filter): thorns lifted + rimmed;
  moss lifted + sheened, never rimmed; a 2nd frame makes NO canvas and draws ONE image a bed; a World 1 hollow (no floorArt) draws and bakes
  nothing. RED on the base's painter (8c191a071 hurtBeds.ts + the two constants): `# tests 2 # pass 0 # fail 2`; the World 1 guard RED with a
  fallback art planted (`# tests 3 # pass 2 # fail 1`); GREEN `# tests 3 # pass 3 # fail 0`.
- tsc EXIT 0; generalitycheck PASS. RUNNING at the line: the D168 set (the 9 hurtBeds/protoArt importers + hurtFloor, pieceHook, w3Thorns + the
  new file) and drawcheck on 0b4fdf79a's src: counts to t-eng-thorn-read-late. NOT RUN (owed, NEXT STEP 2): lock pair, paintcheck, CI line.
## Polish check (tools/engine/hurtshoot.mjs on scratch trees = 8c191a071 + the toy shelf on w3-drops' c (never committed), dsf 2, cropped to
the bed. NEW: HURTSHOOT_PIN=lip stands Pokey on the bed's own lip, so his World 3 glow (heroR 125) lights it = the LIT case; the default pin
(the storey above) = the DARK case. Bed-box mean luminance (0-255) from the crops)
1. Normal LIT, sideways + upright (lit sheet rows 1-2): BEFORE dull brown canes; AFTER lighter red-brown canes, every spine tip pale. 47.7 -> 55.0.
   Better at phone size; at a glance it reads as brambles with sharp pale points. Named: still a MODERATE read (the spines are small at
   upright size); stronger means a thicker rim or a warm danger accent: the lead's call.
2. Easy LIT, sideways + upright (rows 3-4): BEFORE a shade apart from the shelf's moss; AFTER a bright fresh-green cushion, clearly not the
   shelf's dull moss, soft-edged (no hard sides). 55.9 -> 61.2. PASS by eye.
3. DARK (dark sheet): the bed stays a dark shape between the pools (17.5 -> 19.1): revealing it is the light's job (kit's glow per shelf).
4. Only the half of the bed inside Pokey's 125 px glow reads; the far half is dark in both: the light's reach, not the bed.
5. v1 (rim 2 px, alpha .95; moss brightness 1.35) was too weak for Easy (the moss barely moved): raised to v2 (above) before the line.
## Pushback
1. The lead's message said 'wall-less beds only'; the brief says both. Done on both World 3 beds (the walled hollow's canvas is baked for this
   painter alone), World 1 untouched either way: one hazard, one look (law 15). Reversible: one line (hurtBeds.ts, the bakeThorns branch).
## Unresolved: the lock pair, paintcheck and the CI line on the change; the 1-5 pixel diff; stills of the walled World 3 hollow (the toy
lays the shelf only); g's -late counts were absent. The turnover note (handoffs/engine-core.md) is NOT rewritten this box: owed.
## Lessons applied: D15 (planted test first), D59 (gates started before the line, named RUNNING), D92, D151 (no roll re-pinned), D168 (the
importers + hurtFloor/pieceHook/w3Thorns), D170 (World 1's painter untouched; a guard test), CI #93 (each claim with its counts line).
## Learned: a timing gate at its budget is judged across alternating runs on BOTH trees, never one run (8 runs here: base 1 of 3 red). A
'lit' still needs a named light: Pokey on the bed's lip is the honest one. Judge Easy's soft read at v1 before tuning the hazard.
## LATE (after the line; gates that were running at it, nothing new started)
- paintcheck on 8c191a071 (src = 0acfb2df5): part 0/3 `1882 builds of 34 stages ... PASS, no new painted style falls through (170 known ids
  seen)`; 1/3 `2028 builds of 34 stages ... PASS (107 known ids seen)`; 2/3 `1928 builds of 34 stages ... PASS (106 known ids seen)`. All EXIT 0.
- **clipcheck: NOT A RESULT (my miss).** It prints nothing until it ends; I read 17 minutes of log silence plus an idle browser process
  (its renderers are other processes) as a hang after the memory kill of a headless Chrome, and stopped it. The walks it was in died: 46
  'Target page, context or browser has been closed' misses, so 'FAIL: 14 stale known entries (67 known) (1523 s)' is an artifact of screens
  never visited, not a finding. Owed on 0acfb2df5, run ALONE (it took 1523 s under 8-way load against 270 s alone).
- The D168 set on 6b7d6254b (hurtBedsRead + the 9 hurtBeds/protoArt importers + hurtFloor, pieceHook, w3Thorns): `# tests 91 # pass 90
  # fail 1`; the one red is src/game/mixer/stumps.test.ts:40 ('no log on a stump was laid: the test reads nothing'), run alone RED the same on
  0060fbd26, 8c191a071 and 6b7d6254b (`# tests 3 # pass 2 # fail 1` each): INHERITED, ciTests.known.json:21, ROADMAP R-165.139.
- The memory kill: three shooter vite servers outlived their shooters (hurtshoot.mjs kills npx, not vite: about 2.5 GB); killed by PID.
  Suggestion (tools/engine, a one-line packet): spawn vite with `detached: true` and kill its group, as buildcheck.mjs:22-26 does.
- drawcheck on 0b4fdf79a (hurtBeds.ts = 6b7d6254b's): `PASS (1352 s)` EXIT 0, upright and sideways, its 20 stages. Named: none of them lays a
  World 3 hurt bed, so it proves no shipped draw moved, not the new bake's frame (the bake is pinned by hurtBedsRead's 'one image a bed a frame').
