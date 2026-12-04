# ENG-PERCH-e: R-165.687 onto Matt's link: W1's ghost vine, the merge guard, the proofs (picked up from ENG-PERCH-d)

## EXACT NEXT STEP (stamped Thu Dec  3 17:56:42 EST 2026 by `TZ=America/New_York date`; branch t-eng-perch-e, code head 6b0455673)
0. FROZEN. EXACT NEXT STEP: LAND ON THE ENGINE LINE t-eng-w3 IN THE 12-04 MORNING BATCH (the lead, 6:00 PM ET: no merge onto
   t-kit-w3a-perch tonight; it lands once, on the engine line, tomorrow; no extra branch while the release runs). Frozen code head
   6b0455673; the frozen branch head and every proof's counts line: "FROZEN" below. The lead ACCEPTED the climb-top sheet (40d620c11);
   filed by the lead, NOT this lane: 4-2's flat blue pillar strip left of the branch rim (what is left of R-165.692) and 10-1's boxy post
   (W10 frame art). The local merges 38960e4a7 and the sheet's 3-1 merge were never pushed: redo the merge on the engine line by step 3's
   data recipe (tools/carry-picks.py, then --emit).
A. THE NEW LEAD's GO (session_01FhBbYNaMzqjyr4Y3Ldjhke, 5:53 PM ET): the block behind Pokey is the climb trunk's 30 px tuck; fix it at
   the root in the climb loop (MY lane), test first. DONE in 6b0455673: `perchable(p)` + `perchOver(v, p)` (protoArt.ts, before
   drawProtoScene) are the branch loop's own perch match, shared by both loops; the climb loop ends a climb whose top carries a perch at
   the perch's walk line (`top`: the clip, the pieces, the cull, the foot bake and drawFallsPillar's top), every other climb keeps
   `v.topY - 30`; fungus shelves and roost boughs keep the tuck. R-165.692 (W4 4-2's pillar top) is the SAME ROOT, fixed by the same line.
   climbTop.test.ts (NEW): RED on 82fd17510 `# tests 1 # pass 0 # fail 1` EXIT 1 (9 worlds' perch climbs 32 px over the walk line);
   GREEN on 6b0455673 `# tests 1 # pass 1 # fail 0` EXIT 0; perchVine 1/1, perchBody 2/2, perchFooting 1/1, tsc EXIT 0 (logs/*-6b0455673.txt).
B. OWED TO THE LEAD, in order: (1) the proofs on the FINAL head 6b0455673 (or later), each alone in a clean worktree: the lock vs
   ENG-PERCH-d/logs/lock-1451a3bfa.txt (IDENTICAL; a move stops you), readers (tools/readers-list-e.txt + climbTop) vs
   ENG-PERCH-b/logs/readers-base-1451a3bfa.txt, the full suite, seedlist 1-4 --check, drawcheck, paintcheck (tools/lock-e.sh,
   readers-e.sh, paint-e.sh: `<commit> <worktree> <logdir>`). (2) ONE before/after sheet at phone size: 1-4 (L1 p30), 5-8 (L1 p5),
   3-1 (L2 p80: only on a LOCAL merge with t-kit-w3a, never pushed: the recipe in step 3; BEFORE = merge 38960e4a7), 4-2 (L1 p8, frame
   1029 0 340 425 144 101 251), 9-1 (L1 p54, 1020 0 304 380 10 76 233), 10-1 (L1 p51, 403 0 241 530 97 1 240), plus a climb that tucks
   under a bough (1-4's side still: the tall trunk at the left into the long mossy bough). BEFORE = 82fd17510's dev build. (3) Send the
   lead the head hash, the sheet's path and every counts line copied from its log; the merge stays HELD until the lead has opened the sheet.
   Superseded and STOPPED (UNRUN, not passes): the 1fe7ab638 full suite and paintcheck (logs/*-1fe7ab638-STOPPED.txt); its lock
   (102/102 unchanged), readers (32 same + 4 new green), seedlist 1-4 (PASS) and drawcheck (PASS) were on 82fd17510's code.
0. THE LEAD'S RULING (its message after f8e9a5d18; it stands): TAKE read (1), with two rough spots fixed in this job: (a) W5's hard flat
   stump bottom gets a short soft edge into the trunk; (b) W1's purple-pink smudge named and removed. BOTH DONE in 82fd17510 (below, "The
   lead's two rough spots"); pairs sent to the lead (1fe7ab638). FINISH TIME (the lead): the proofs done and t-kit-w3a-perch pushed by
   8:30 PM ET; over that, send what passed and stop. The 9,364-vs-9,573 merge hazard is the lead's (filed); do not touch it.
   THE NEW LEAD (its message 12-03 5:48 PM ET; it stands): reports go to session_01FhBbYNaMzqjyr4Y3Ldjhke. Finish the proofs on 82fd17510;
   KEEP HOLDING the t-kit-w3a-perch merge (the lead is opening the stills on 1fe7ab638 and will rule on them and on the W5 tone step).
   The stump fix does NOT ride tonight's 3-1 release (0.10.6 is frozen on its three inputs): nothing may touch t-kit-w3a or the release
   branch. When the proofs finish: send the head hash and each counts line copied from its log, then stop and wait for the word.
   THE NEW LEAD'S RULING ON THE STILLS (its message 5:49 PM ET): ACCEPTED (ghost gone, smudge gone, the edge eases in; the W5 tone step
   ships). One more rough spot asked: the flat block on the stump's top behind Pokey. ANSWERED (1), STOPPED THERE (my message after
   c5e8b8b38): it is the CLIMB TRUNK's 30 px overshoot, protoArt.ts:2330 (the clip from `v.topY - 30`) and :2335 (pieces up to it),
   not the perch's draw; proven by a scratch build with the clip from `v.topY + 2` (block gone on 1-4 and 5-8, nothing else moves:
   stills/proof-climb-overshoot-1-4-5-8.png); it shows on every short-topped perch in every world (W1, W5, W3, W4 = R-165.692's root,
   W9, W10). The root fix proposed (a climb whose top carries a perch ends at its top) waits on the lead's go and its lane call
   (ENG-INTRO31-f owns any risen-top draw).
   HANDOVER (the outgoing lead's message after 2f1ec536a, NOT A STOP): a new lead is starting. Until it messages: run the proofs (step 1),
   push each log, and do NOT push t-kit-w3a-perch until the new lead has looked at the stills and says go; start nothing else. From its
   first message, reports go to the new lead's session. TONIGHT'S MERGE IS PREPARED, NOT PUSHED: 38960e4a7 (parents t-kit-w3a 498acd501
   + t-eng-perch-e 448c246b9; local branch t-kit-w3a-perch in this container's repo; the scratch worktree wt-m), data resolved by the
   recipe in step 3. On it, each alone: perchBody `# tests 2 # pass 2 # fail 0` EXIT 0; perchFooting `# tests 1 # pass 1 # fail 0` EXIT 0;
   perchVine `# tests 1 # pass 1 # fail 0` EXIT 0; catalogMerge `# tests 1 # pass 1 # fail 0` EXIT 0; inventory `# tests 10 # pass 10
   # fail 0` EXIT 0; tsc EXIT 0 (logs/m-*-38960e4a7.txt); the 3-1 perch still (L2 p80, W3 behind, k 1): p.y 2696 = piece top 2696,
   grounded, perchDrawn via its bake (logs/m-dump-w3-3-1-{up,side}.txt EXIT 0; stills/m-sheet-3-1.png). `seedlist 3-1 --check` and drawcheck
   on it: STOPPED at the new lead's word (the merge is held and will be redone on another head after the release; they are not in the
   owed list): UNRUN (logs/m-seedlist-3-1-38960e4a7-STOPPED.txt; drawcheck never started). If the container is gone: redo the merge from 448c246b9 (or the final head) by step 3's recipe; tools/merge-e.sh runs its checks.
1. READ the proofs started at 5:24 PM on 1fe7ab638 (code 82fd17510) in this container (D59: UNRUN until each EXIT line):
   - logs/readers-1fe7ab638.txt (each reader alone: d's 34 + perchVine + catalogMerge, tools/readers-list-e.txt) vs
     reference/qa-reports/ENG-PERCH-b/logs/readers-base-1451a3bfa.txt row by row (perchVine and catalogMerge are new: no base row;
     their counts are in the RED/GREEN lines below); then logs/unit-full-1fe7ab638.txt (the full suite once).
   - logs/lock-run-1fe7ab638.txt (`--check` vs ENG-PERCH-d/logs/lock-1451a3bfa.txt, `--out` logs/lock-1fe7ab638.txt): 0 moves
     expected (draw and tool only). A move on any stage STOPS you and goes to the lead.
   - logs/seedlist-1-4-1fe7ab638.txt (PASS expected), logs/drawcheck-1fe7ab638.txt (EXIT 0 expected: one mask canvas a front bake,
     baked once; no per-frame draw added), logs/paintcheck-1fe7ab638.txt (EXIT 0 expected).
   Re-run: tools/readers-e.sh <commit> <clean worktree> <logdir> tools/readers-list-e.txt; tools/lock-e.sh <commit> <worktree> <logdir>;
   tools/paint-e.sh <commit> <worktree> <logdir>. The runs started at 5:12 PM on f8e9a5d18 were STOPPED by me (superseded by the
   ruling's code change): logs/*-f8e9a5d18-STOPPED.txt and readers-f8e9a5d18-PARTIAL-stopped.txt are UNRUN, not passes.
   timecheck and roadmapcheck could not run in this container (a shallow clone; they need fetch-depth 0, as CI checks out): UNRUN here.
2. One World 5 stage BEFORE/AFTER is done (5-8 L1 p5, below). W8's front row is in no stage on this base (the perch scan,
   ENG-PERCH-a/logs/perchscan-1451a3bfa-part*.txt, has no 8-x row: W8's stages use the fungus and roost brackets), so W8 is held by
   perchVine.test.ts only.
3. TONIGHT'S BRANCH (step 4 of the brief) once 0-1 pass: `git fetch origin t-kit-w3a`, name its head, merge the final head into it on a NEW
   branch t-kit-w3a-perch (never onto t-kit-w3a), push it. DRY-RUN DONE (scratch worktree, never pushed, then reset): onto t-kit-w3a
   498acd501 (contains 61cb9e1fb) the merge of 9eaba663b conflicts ONLY in data: reference/art/CATALOG-MASTER.csv and
   src/game/art/inventory/w1.json, w6.json, w8.json; protoArt.ts, catalog_master.py and the tests merge clean. THE RESOLUTION (proven):
   (i) `git checkout --ours` those four (t-kit-w3a's); (ii) `python3 -I reference/qa-reports/ENG-PERCH-e/tools/carry-picks.py <the perch
   branch's master, e.g. git show <final head>:reference/art/CATALOG-MASTER.csv > /tmp/m.csv> reference/art/CATALOG-MASTER.csv` (the guard's
   own rule, \n line ends); (iii) `python3 tools/art/catalog_master.py --emit` (EXIT 0); (iv) `git add` the master and
   src/game/art/inventory/. Result vs t-kit-w3a (logs/carry-onto-498acd501.txt): 9,582 rows both sides; +1 column (meets, 9 cells); old
   cells changed on exactly 4 rows (props-atlas#perch, w4#perch, game/kits/w10#perch scale_basis; game/kits/w9#perch pokey_scale +
   scale_basis); the JSONs: w1, w2, w5, w6, w7, w8 0 lines vs t-kit-w3a, w4/w9/w10 2 lines each (W9's 4.27), feet.json 1 line (meets).
   Then on that merge, each alone: tsc, perchBody, perchFooting, perchVine,
   catalogMerge, `npx tsx tools/engine/seedlist.ts 3-1 --check` (PASS expected, the list unchanged), drawcheck, and the 3-1 perch still
   up and side (ENG-PERCH-d's after-d.sh W3 args "3-1 2 80 1617 0 260 366 3 67 177" were NOT a perch on 5bf012428; on the t-kit-w3a
   merge ENG-PERCH-b's 3-1 perch had piece top 2696: find its piece id with ENG-PERCH-a/tools/perchscan.mts on the merge). Message
   '@parent' the hash with every count line. Deadline for the lead: about 8:15 PM ET.

## FROZEN (code head 6b0455673; proofs on branch head 8c34e999c = that code + report/logs; each alone, in a clean worktree)
- lock vs ENG-PERCH-d/logs/lock-1451a3bfa.txt: `lock: 102/102 stages unchanged` EXIT 0 (logs/lock-run-8c34e999c.txt). IDENTICAL.
- readers (tools/readers-list-e.txt, + climbTop) vs ENG-PERCH-b/logs/readers-base-1451a3bfa.txt: 37 files; 32 the same as the base row for
  row; 0 differ; 5 new with no base row, all green (perchFooting 1/1, perchBody 2/2, perchVine 1/1, catalogMerge 1/1, climbTop 1/1); EXIT 0
  (logs/readers-8c34e999c.txt, readers-8c34e999c-vs-base.txt). The one red row is pre-existing and the same on the base:
  src/game/mixer/stumps.test.ts `tests 3 pass 2 fail 1 (exit 1)` (in no workflow).
- seedlist 1-4 --check: `seedlist 1-4: PASS (100 seeds, each clean on both settings)` EXIT 0 (logs/seedlist-1-4-8c34e999c.txt).
- drawcheck: `PASS (918 s; ...)` EXIT 0 (logs/drawcheck-8c34e999c.txt).
- paintcheck: `paintcheck: PASS, no new painted style falls through to code terrain (383 known ids seen, R-165.292; 0 known depth steps
  seen, R-165.487)` EXIT 0 (logs/paintcheck-8c34e999c.txt).
- climbTop RED on 82fd17510 `# tests 1 # pass 0 # fail 1` EXIT 1; GREEN on 6b0455673 `# tests 1 # pass 1 # fail 0` EXIT 0; perchVine 1/1,
  perchBody 2/2, perchFooting 1/1, tsc EXIT 0 (logs/*-6b0455673.txt).
- the full unit suite (CLAUDE.md's list, 712 files, once, tools/suite-e.sh): `# tests 4595 # suites 0 # pass 4592 # fail 0 # cancelled 0
  # skipped 0 # todo 3` EXIT 0 (logs/unit-full-8c34e999c.txt). Its `not ok` lines are TODO marks, not failures (R-165.312's roost boa
  flag placer; 4-3's boulder wall check). The first run was CUT by the container's restart (logs/unit-full-8c34e999c-CUT-by-restart.txt:
  UNRUN, not a pass).
- ALL PROOFS ON THE FINAL HEAD GREEN. Frozen: code head 6b0455673; branch head = the commit carrying this line on t-eng-perch-e.
- NOT RUN here: timecheck and roadmapcheck (a shallow clone; CI runs them with fetch-depth 0).

## What was done (each with its counts line; every run alone, in a clean worktree, never the edit tree)
### Step 1: W1's ghost vine (code cba0e0656)
- **Read (a) is not buildable cleanly.** trunkVine() (protoArt.ts:1635, made for the falls pillar) keeps 94% of W1's trunk picture
  (65,147 of 69,121 opaque px): the bark's middle is the same olive as the vine (hue ~53, saturation ~0.4 on both), so (a) through it
  would paint the whole trunk over the stump, and no colour key separates the vine from the bark on this frame. Measured on the
  props-atlas trunk frame (737,0 173x590); the picture of what it keeps was looked at.
- **Built: the body whole over the climb trunk's own picture, faded only where it ends in open air** (rule (c)'s own words). In
  perchBody, a FRONT body's fade is applied through a mask canvas: the fade's gradient, plus the climb trunk's own picture (by its
  alpha, on the climb's own pieces, `phase`, under the walk line) at full strength. So over the trunk the stump stays whole and hides the
  trunk and its vine; beside the trunk it fades into the air as before; under the stump's painted bottom the trunk is whole. 'behind'
  rows are untouched (the same gradient fill as before). One more offscreen canvas per front bake (baked once, cached with the bake);
  no per-frame draw added; the trunk loop unchanged.
- **This changes the fade over the trunk** (ENG-PERCH-d's step 0 said not to change the fade; the lead's (b) kept it). Named to the lead
  with the W5 pair; the lead decides (step 0 above).
- **Planted, by behaviour: src/game/perchVine.test.ts.** Each front bake (W1's row, W8's row; W5 draws W1's row) is replayed on three
  trunk columns (its centre and a quarter of its width either side): the body's alpha A per row (the frame, any mask canvas replayed in
  turn, the gradient, any cut) and the strength V of a vine picture laid over it after the fade; the climb's trunk under the perch
  carries its vine whole, so the vine reads at A*V + (1 - A); a row under the walk line between 0.02 and 0.98 is a ghost. It also holds
  any vine laid over to the climb's own pieces.
  - **RED on 5bf012428** (the final test file copied into a clean worktree at 67a2a8aea, code = 5bf012428): `# tests 1 # pass 0 # fail 1`
    EXIT 1; 4 ghosts: W1 510 rows on each box, W8 579 rows on each box (logs/test-perchVine-RED-final-5bf012428.txt).
  - **GREEN on cba0e0656:** `# tests 1 # pass 1 # fail 0` EXIT 0 (logs/test-perchVine-cba0e0656.txt).
  - perchBody `# tests 2 # pass 2 # fail 0` EXIT 0; perchFooting `# tests 1 # pass 1 # fail 0` EXIT 0; tsc EXIT 0
    (logs/test-perchBody-cba0e0656.txt, test-perchFooting-cba0e0656.txt, tsc-cba0e0656.txt).
  - Not owed: D168 text-readers (protoArt.ts is src/game/, not gen2/ nor engine.ts).
- **Stills** (fresh dev builds: `NODE_ENV=development npx vite build --mode development`, logs/devbuild-cba0e0656.txt EXIT 0,
  logs/devbuild-5bf012428.txt EXIT 0; ENG-PERCH-d's perchshot-d.mjs, Pokey dropped over the piece and SETTLED by physics):
  | still | build | p.y (his feet) | piece top | grounded | frame (x y w h) | k | dump |
  |---|---|---|---|---|---|---|---|
  | after-e-w1 up / side | cba0e0656 | 5891 | 5891 | yes | 291 5849 260 216 | 0.586 | logs/dump-after-e-w1-{up,side}.txt EXIT 0 |
  | before-w5 up / side (5-8 L1 p5) | 5bf012428 | 7093.4 | 7093.4 | yes | 1011 7051 260 216 | 0.586 | logs/dump-before-w5-{up,side}.txt EXIT 0 |
  | after-e-w5 up / side (5-8 L1 p5) | cba0e0656 | 7093.4 | 7093.4 | yes | 1011 7051 260 216 | 0.586 | logs/dump-after-e-w5-{up,side}.txt EXIT 0 |
  W1's BEFORE is ENG-PERCH-d's after-w1-{up,side}.jpg (5bf012428). Pairs: stills/crop-1-4-up-5bf012428-vs-cba0e0656.png (the close
  read), stills/pair-1-4-{up,side}-5bf012428-vs-cba0e0656.png, stills/crop-5-8-up-5bf012428-vs-cba0e0656.png,
  stills/pair-5-8-side-5bf012428-vs-cba0e0656.png.

### The lead's two rough spots on read (1) (code 82fd17510; the lead's ruling after f8e9a5d18)
- **(b) The smudge, named: my own mask in cba0e0656.** It cut the front body by the climb trunk PICTURE's alpha; W1's trunk picture has
  its vine loop sticking out past its bark at the lower left, so inside the loop's outline the stump went solid while the margin beside
  it stayed faded (G), and the frame's own purple-pink shade on the stump's left showed in a loop shape (where the BEFORE's ghost loop
  ran; stills/zoom-1-4-up-bottom.png, middle). Removed: the front body is whole across the trunk's drawn BOX (its pieces' 84-wide width,
  tx +- tw/2) under the walk line, not its picture.
- **(a) The soft edge:** over that box the mask is the frame's own alpha, laid back in PERCH_FRONT_STEPS = 15 steps (`lighter`, each at
  1/15: 255/15 = 17 exactly, so the steps sum to whole with no 8-bit shortfall) raised by up to PERCH_FRONT_EDGE = 8 world px, so the
  stump's real painted bottom eases into the post over 8 px and follows its sawn shape; the gradient is filled only outside the box
  (above the walk line, left and right of it). Nothing is cut for a front row.
- **The test, perchVine.test.ts, gains the ruling's two rules** (EDGE: the body's end over the trunk eases over at least 3 rows, at most
  RAMP = 10 world px, never rising again; OUTLINE: above the edge the body's alpha is the same on 5 columns across the trunk's width,
  the trunk picture stubbed see-through in its outer fifths). A partial vine is allowed ONLY inside that <= 10 px edge (the vine comes
  out from under it): the lead's ruling written into the test, named to the lead; above the edge the ghost rule is as strict as before.
  - **RED on 5bf012428:** `# tests 1 # pass 0 # fail 1` EXIT 1 (GHOST 4, EDGE 4) (logs/test-perchVine-final-RED-5bf012428.txt).
  - **RED on cba0e0656:** `# tests 1 # pass 0 # fail 1` EXIT 1 (EDGE 4, OUTLINE 4) (logs/test-perchVine-final-RED-cba0e0656.txt).
  - **GREEN on 82fd17510:** `# tests 1 # pass 1 # fail 0` EXIT 0; perchBody `# tests 2 # pass 2 # fail 0` EXIT 0; perchFooting
    `# tests 1 # pass 1 # fail 0` EXIT 0; tsc EXIT 0 (logs/test-*-82fd17510.txt, tsc-82fd17510.txt).
  - The middle commit aeaff2596 cleared the box with destination-out; perchBody's see-through guard (test 2) reads the first
    destination-out draw in any canvas as the climb cut, and went `# pass 1 # fail 1`. 82fd17510 builds the same mask without any cut
    (a front row has none). No test was changed for it.
- **Stills** (fresh dev build of 82fd17510, logs/devbuild-82fd17510.txt EXIT 0; settled by physics):
  | still | p.y | piece top | grounded | frame | k | dump |
  |---|---|---|---|---|---|---|
  | after-f-w1 up / side (1-4 L1 p30) | 5891 | 5891 | yes | 291 5849 260 216 | 0.586 | logs/dump-after-f-w1-{up,side}.txt EXIT 0 |
  | after-f-w5 up / side (5-8 L1 p5) | 7093.4 | 7093.4 | yes | 1011 7051 260 216 | 0.586 | logs/dump-after-f-w5-{up,side}.txt EXIT 0 |
  Sheets: stills/trio-1-4-up.png and trio-5-8-up.png (5bf012428 | cba0e0656 | 82fd17510), zoom-1-4-up-bottom.png and
  zoom-5-8-up-bottom.png (the edge close), pair-1-4-side-5bf012428-vs-82fd17510.png, pair-5-8-side-5bf012428-vs-82fd17510.png.

### Step 2: the merge guard (code 3bd5094be)
- **Root fix, tools/art/catalog_master.py merge():** before writing, it reads the master as it stands and carries each row's `meets` and,
  on a row whose scale_basis starts "lead's pick", its pokey_scale, scale_ok and scale_basis whole (a picked scale is never recomputed);
  `meets` joins the written columns (the header order the master has today: ...,scale_basis,meets).
- **Planted, src/game/art/catalogMerge.test.ts** (CI runs src/game/art/*.test.ts; no python test runs in CI, so the test drives the tool
  from TS): a scratch root holds the tool, heroSprite.ts (Pokey's height) and parts made of the real master's perch rows (each in the
  part its `part` cell names); the master there is those rows as they stand; after --merge every meets cell and every picked row's
  three scale cells must match byte for byte.
  - **RED on 5bf012428's tool** (clean worktree): `# tests 1 # pass 0 # fail 1` EXIT 1: the merged master has no meets column (9 rows);
    game/kits/w9#perch pokey_scale "4.27" -> "1.80"; 4 picked bases -> "drawn" (logs/test-catalogMerge-RED-5bf012428.txt).
  - **GREEN on 3bd5094be:** `# tests 1 # pass 1 # fail 0` EXIT 0 (logs/test-catalogMerge-3bd5094be.txt).
  - inventory.test.ts `# tests 10 # pass 10 # fail 0` EXIT 0; ciTests.test.ts `# tests 4 # pass 4 # fail 0` EXIT 0 (the two new test
    files are inside the workflow's globs) (logs/test-inventory-3bd5094be.txt, test-ciTests-3bd5094be.txt).
- **The real parts, in a clean worktree (then restored, nothing committed):** `python3 tools/art/catalog_master.py --merge` from
  origin/t-art-catalog-b1..b4 on 3bd5094be keeps all 9 meets cells, W9's 4.27 and the 4 picked bases (logs/merge-real-3bd5094be-picks.txt).
  **A WIDER HAZARD, named to the lead, not fixed (outside this brief):** that merge writes 9,364 rows where the committed master holds
  9,573. It drops the 209 rows the master holds outside the five parts (parts H13 33, H678 26, W2A 19, NEXT2 14, W1T 14, HMATT 14,
  H22P 13, ENG-ROCK 11, H18 8, ENG-27c 7, W2B 5 and 7 single rows) and 39 B4 rows, and it reorders the rest (exit 1: images under
  src/assets with no row; logs/merge-real-3bd5094be.txt). No one may re-merge the master today without losing them.

### Step 3: the proofs on 1fe7ab638 (code 82fd17510), each alone in a clean worktree
- **The lock** vs ENG-PERCH-d/logs/lock-1451a3bfa.txt: `lock: wrote 3264 builds of 102 stages`, `lock: 102/102 stages unchanged`, EXIT 0
  (logs/lock-run-1fe7ab638.txt, --out logs/lock-1fe7ab638.txt). 0 moves.
- **The readers**, each alone (tools/readers-list-e.txt: d's 34 + perchVine + catalogMerge) vs ENG-PERCH-b/logs/readers-base-1451a3bfa.txt:
  36 files; 32 the same as the base row for row; 0 differ; 4 new with no base row, all green (perchFooting 1/1, perchBody 2/2,
  perchVine 1/1, catalogMerge 1/1); EXIT 0 (logs/readers-1fe7ab638.txt, readers-1fe7ab638-vs-base.txt). ONE RED, PRE-EXISTING, NAMED:
  src/game/mixer/stumps.test.ts `tests 3 pass 2 fail 1 (exit 1)`, the same on the base ("a log on a stump is thin...": 'no log on a
  stump was laid: the test reads nothing'); src/game/mixer/ is in no workflow's globs (deploy.yml, gates.yml: 0 hits), so CI never runs it.
- **seedlist 1-4 --check:** `seedlist 1-4: PASS (100 seeds, each clean on both settings)` EXIT 0 (logs/seedlist-1-4-1fe7ab638.txt).
- **drawcheck:** `PASS (991 s ...)` EXIT 0 (logs/drawcheck-1fe7ab638.txt).
- STILL RUNNING at this stamp (UNRUN until EXIT): the full unit suite (logs/unit-full-1fe7ab638.txt), paintcheck
  (logs/paintcheck-1fe7ab638.txt).

## Function table (for the 12-04 6 PM batch; ENG-PERCH-b's, c's and d's rows stand; neighbours ENG-INTRO31-f, ENG-WALL31-g, KIT-W3a-au: none of their files touched)
| file | what changed |
|---|---|
| src/game/protoArt.ts | perchBody: a FRONT body's fade through a mask canvas: the gradient outside the climb trunk's box under the walk line; in the box the frame's own alpha eased over its last PERCH_FRONT_EDGE (NEW consts PERCH_FRONT_EDGE = 8, PERCH_FRONT_STEPS = 15); 'behind' unchanged |
| src/game/perchVine.test.ts | NEW: no partial-strength vine under a front body above its soft edge (GHOST), a short soft edge over the trunk (EDGE), not the trunk picture's outline (OUTLINE); replayed bakes |
| src/game/protoArt.ts (2) | NEW perchable(p), perchOver(v, p) (the branch loop's perch match, shared); drawProtoScene's climb loop: `top` (a climb carrying a perch ends at its walk line; R-165.692 the same root); the branch loop uses the two helpers |
| src/game/climbTop.test.ts | NEW: no climb trunk above a perch's walk line; a wide bough and a creaky limb keep the 30 px tuck; every world with a perch frame |
| tools/art/catalog_master.py | merge(): carries meets and a "lead's pick" scale from the master; writes the meets column |
| src/game/art/catalogMerge.test.ts | NEW: a re-merge keeps meets and the picked scales byte for byte |
| ENG-PERCH-d's rows | src/game/perchBody.test.ts (second test; meets), protoArt.ts drawPerchArt passes foot.meets / perchBody front, src/game/art/inventory.ts FrameFoot + meets (THE TYPE CHANGE: the lead accepts it), catalog_master.py emit carries meets, CATALOG-MASTER.csv + inventory/feet.json, w4.json, w9.json, w10.json |
| ENG-PERCH-c's and b's rows | as in ENG-PERCH-d/REPORT.md |

## Polish check (each still opened and looked at the way Matt will on a phone, upright and sideways; final code 82fd17510)
- **W1 1-4 p30 upright** (trio-1-4-up, zoom-1-4-up-bottom): no ghost vine; no loop-shaped smudge; the stump whole over the trunk with
  only the frame's own even shading down its left side (as ENG-PERCH-b's BEFORE drew the frame whole); its bottom eases over 8 px into
  the climb piece's pale sawn top (that joint is ENG-PERCH-b's BEFORE's too, the lead's filed item). He stands on the rim (dump).
- **W1 1-4 p30 sideways** (pair-1-4-side-...-82fd17510): the stump at the screen's foot, the same read as the BEFORE; nothing new.
- **W5 5-8 L1 p5 upright** (trio-5-8-up, zoom-5-8-up-bottom): no ghost; the hard flat dark cut of cba0e0656 is gone: the stump's
  bottom eases into the mossy post and the post's vine comes out from under that short edge. MILD, NAMED: a faint tone step where the
  solid stump over the trunk's width meets the faded flank at the branch junction (right of the trunk; on cba0e0656 too).
- **W5 5-8 L1 p5 sideways** (pair-5-8-side-...-82fd17510): the stump eases into its post; no block-on-a-post look at this size.

## Polish check, the climb top (stills/sheet-climb-top-82fd17510-vs-6b0455673.png, zoom-climb-top-3-1-4-2-10-1.png; upright, phone size)
- 1-4, 5-8, 9-1: the slab or stub behind him is gone. 3-1 (local merge, never pushed): the dark slab is gone; the broken stump is W3's
  frame art. 4-2 (R-165.692): the pillar no longer rises above the perch; MILD, NAMED: its top ends flat at the walk line, a thin strip
  under the branch's rim. 10-1: the iron bits over the post are gone; the boxy post stays (in the W10 frame's painted area above its
  walk line, not the climb). The tuck under a long bough (1-4 side): unchanged.

## Learned
- Before building on a helper's cut-out, measure what it keeps on THIS world's frame: trunkVine() was right for the pillar's grey
  stone and keeps 94% of W1's olive bark. Ten seconds of pixel counting saved a read that would have painted the trunk over the stump.
- A ghost under a cross-fade has only two clean ends: the overlay on top at full strength, or the body at 0 or 1 over the thing.
  Anything that keeps a partial body alpha over a picture with a feature (a vine) shows that feature at partial strength. Say which
  of the two a rule picks before mocking.
- The master catalog holds rows no part holds (209 today): any tool that rebuilds a file from parts must be proven on the REAL parts in
  a scratch copy, not only on a fixture, or the fixture proves the guard and hides the bigger loss.
- A mask built from a climb's PICTURE carries every outline of that picture (here a vine loop past the bark) into the body; where the
  rule means "over the trunk", use the trunk's drawn box. Look at the edges of a new mask's region at 2x before calling it done.
- A test that finds "the cut" as the first destination-out draw in any canvas will read any clear as a cut: building a mask without a
  clear kept that guard honest rather than changing it.
- Dev stills need `NODE_ENV=development` on the vite build (the `__play` hook is `import.meta.env.DEV` only): `--mode development`
  alone builds without it.

## Lessons applied
D59 (runs named UNRUN until their EXIT line), D114 (base reader file named; the suite on the final head is in the proofs), D136 (the
look test reads what is DRAWN: the bake replayed, not the label), CI #93 / #124 (every claim with its counts line and its base file),
CI #127 / #131 (stills settled by physics, feet = p.y, judged by the dump), law 22 (no test loosened; option (2) needs the lead to
restate the rule first).
