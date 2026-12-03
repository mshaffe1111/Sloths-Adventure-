# ENG-PERCH-e: R-165.687 onto Matt's link: W1's ghost vine, the merge guard, the proofs (picked up from ENG-PERCH-d)

## EXACT NEXT STEP (stamped Thu Dec  3 17:13:51 EST 2026 by `TZ=America/New_York date`; branch t-eng-perch-e, code head 3bd5094be)
0. READ THE LEAD'S ANSWER on W1/W5 first (my message after bfba66bff: (1) take cba0e0656's read as is, (2) the lead's read (b) as written,
   or (3) back to 5bf012428 for tonight). It decides the final head. My recommendation: (1).
   - (1): the final head is 3bd5094be's code (t-eng-perch-e f8e9a5d18 + logs); go to step 1.
   - (2): in the climb loop (protoArt.ts ~2296-2330: the 'trunk' blits), the trunk pieces under a FRONT perch stop where the perch
     body's alpha passes 0.5. That needs the perch's geometry before the climb draws (drawPerchArt runs later, :2391). Plant first:
     perchVine.test.ts would need loosening for (2) (the vine shows at 50-100% under the half-faded body), so the lead must restate the
     rule before any test is touched (law 22: never loosen a test to fit a fix).
   - (3): revert cba0e0656's protoArt.ts hunk only (keep perchVine.test.ts OUT of tonight's branch, since it is RED there) and keep 3bd5094be's guard.
1. READ the proofs started at 5:12 PM on f8e9a5d18 (code = 3bd5094be) in this container (D59: UNRUN until each EXIT line):
   - logs/readers-f8e9a5d18.txt (each reader alone: d's 34 + perchVine + catalogMerge, tools/readers-list-e.txt) vs
     reference/qa-reports/ENG-PERCH-b/logs/readers-base-1451a3bfa.txt row by row; then logs/unit-full-f8e9a5d18.txt (the full suite once).
   - logs/lock-run-f8e9a5d18.txt (`--check` vs ENG-PERCH-d/logs/lock-1451a3bfa.txt, `--out` logs/lock-f8e9a5d18.txt): 0 moves
     expected (draw and tool only). A move on any stage STOPS you and goes to the lead.
   - logs/seedlist-1-4-f8e9a5d18.txt (PASS expected), logs/drawcheck-f8e9a5d18.txt (EXIT 0 expected: one mask canvas a front bake,
     baked once; no per-frame draw added), logs/paintcheck-f8e9a5d18.txt (EXIT 0 expected).
   If the container is gone, re-run each from tools/readers-e.sh, tools/lock-e.sh, tools/paint-e.sh (paths inside them are this
   container's scratchpad: point them at your own clean worktree).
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

### Step 3: the proofs: STARTED, UNRUN at this stamp (step 1 above)

## Function table (for the 12-04 6 PM batch; ENG-PERCH-b's, c's and d's rows stand; neighbours ENG-INTRO31-f, ENG-WALL31-g, KIT-W3a-au: none of their files touched)
| file | what changed |
|---|---|
| src/game/protoArt.ts | perchBody: a FRONT body's fade through a mask canvas (the gradient + the climb trunk's picture on its own pieces under the walk line), so it stays whole over the trunk; 'behind' unchanged |
| src/game/perchVine.test.ts | NEW: no partial-strength vine under a front body (replayed bake; vine laid over must sit on the climb's pieces) |
| tools/art/catalog_master.py | merge(): carries meets and a "lead's pick" scale from the master; writes the meets column |
| src/game/art/catalogMerge.test.ts | NEW: a re-merge keeps meets and the picked scales byte for byte |
| ENG-PERCH-d's rows | src/game/perchBody.test.ts (second test; meets), protoArt.ts drawPerchArt passes foot.meets / perchBody front, src/game/art/inventory.ts FrameFoot + meets (THE TYPE CHANGE: the lead accepts it), catalog_master.py emit carries meets, CATALOG-MASTER.csv + inventory/feet.json, w4.json, w9.json, w10.json |
| ENG-PERCH-c's and b's rows | as in ENG-PERCH-d/REPORT.md |

## Polish check (each still opened and looked at the way Matt will on a phone, upright and sideways)
- **W1 1-4 p30 upright** (crop-1-4-up-...): the ghost vine is gone; the stump reads whole down to its painted bottom over the trunk; its
  right flank still fades into the dark; he stands on the rim (dump). The joint (the stump's bottom over the climb piece's pale sawn top)
  is as on ENG-PERCH-b's BEFORE (the lead filed it; the inventory row already flags the sawn top as a made thing in W1). A faint leaf
  left of the stump in the AFTER is the ambient leaf drift (leaves are in the air in both side stills), not the perch.
- **W1 1-4 p30 sideways** (pair-1-4-side-...): the stump sits at the screen's foot in both; the same read as upright; nothing new.
- **W5 5-8 L1 p5 upright** (crop-5-8-up-...): ROUGH, NAMED: the ghost vine is gone, but over W5's own trunk (mossy, paler than the
  stump) the stump now ends in a hard, flat, darker bottom edge on the post where the BEFORE faded into the trunk: a block on a post.
  This is the trade the lead must judge (step 0).
- **W5 5-8 L1 p5 sideways** (pair-5-8-side-...): the block-on-a-post look is milder at this size; the BEFORE's ghost vine is visible
  there, the AFTER has none.

## Learned
- Before building on a helper's cut-out, measure what it keeps on THIS world's frame: trunkVine() was right for the pillar's grey
  stone and keeps 94% of W1's olive bark. Ten seconds of pixel counting saved a read that would have painted the trunk over the stump.
- A ghost under a cross-fade has only two clean ends: the overlay on top at full strength, or the body at 0 or 1 over the thing.
  Anything that keeps a partial body alpha over a picture with a feature (a vine) shows that feature at partial strength. Say which
  of the two a rule picks before mocking.
- The master catalog holds rows no part holds (209 today): any tool that rebuilds a file from parts must be proven on the REAL parts in
  a scratch copy, not only on a fixture, or the fixture proves the guard and hides the bigger loss.
- Dev stills need `NODE_ENV=development` on the vite build (the `__play` hook is `import.meta.env.DEV` only): `--mode development`
  alone builds without it.

## Lessons applied
D59 (runs named UNRUN until their EXIT line), D114 (base reader file named; the suite on the final head is in the proofs), D136 (the
look test reads what is DRAWN: the bake replayed, not the label), CI #93 / #124 (every claim with its counts line and its base file),
CI #127 / #131 (stills settled by physics, feet = p.y, judged by the dump), law 22 (no test loosened; option (2) needs the lead to
restate the rule first).
