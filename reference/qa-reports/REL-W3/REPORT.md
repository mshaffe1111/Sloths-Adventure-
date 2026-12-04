# REL-W3: one line = 3-1's release line + t-ready-31 + direct 3-2 + the stump fix (branch t-w3)

## EXACT NEXT STEP (stamped STAMP by `TZ=America/New_York date`)
NEXT

## The line (each merge pushed; never rebased, never force-pushed)
| step | head | what | CHECKED |
|---|---|---|---|
| base | 8b9b7279a | origin/t-eng-dropair (= release-0.10.6 + the world scope + the jump-down fix) | |
| 1 | 36c138bd9 | merge origin/t-ready-31 b14816cd2: 0 conflicts | tsc EXIT 0 |
| 2 | 37ec4d761 | merge origin/t-direct-32 a15fc4993: ONE conflict, src/game/gen2/listed.ts's import line: ours added `import type { W3Decor }` (withStartDecor), theirs added `kitLib32`; kept both. Every other hunk (KITS/WORLD 'w3-32') merged by itself | tsc EXIT 0; 3-2's test `# tests 22 # pass 22 # fail 0` EXIT 0 (logs/step2-directLevel32-37ec4d761.txt, a clean worktree at 37ec4d761); the affected list: STEP2LIST |
| 3 | 49e81fbf2 | the stump fix, t-eng-perch-e code 6b0455673 (R-165.687), by the lead's ruling A (12:25 PM ET) | below |

**Step 2's affected list:** DIRECT-32's `affected-tests-final-head.txt` is TAP output with no file names. I mapped its 344 test titles back to
their files (`affected-files-d32.txt`): 29 files (a superset of the 28; rollGuard and puzzleGateWall found by their template titles).

**Step 3, how it landed (not the branch: its 321 report files stay out).** Code: the 8 files of `git diff 1451a3bfa 6b0455673`
(protoArt.ts, inventory.ts, catalog_master.py, climbTop/perchVine/perchBody/perchFooting/catalogMerge tests) applied 3-way, clean
(`tools/code.patch`); protoArt.ts = the fix + t-w3's own 8 cap lines, CHECKED by diff. Catalog: a cell-level 3-way of CATALOG-MASTER.csv
(base 1451a3bfa; ours changed 0 cells and added 9 rows, w3-cap and w3-trunktop; theirs changed 9 cells + the meets column; overlap 0):
carry-picks.py, then the 4 cells it drops (`tools/threeway-cells.py`), then `catalog_master.py --emit`.
**THE RECIPE IN ENG-PERCH-e's REPORT STEP 3 DROPS CELLS: do not use it again as written.** carry-picks.py carries only `meets` and the
"lead's pick" scales; it loses ENG-PERCH-b's ruling-a walk spans (props-atlas#perch walk_x1 149 and footing text; game/kits/w8#perch
walk_x1 169 and footing text), so W1's and W8's stumps would ship on the OLD spans (426, 348). ENG-PERCH-e's own trial merge lost them too
(its w1/w8 JSONs "0 lines vs t-kit-w3a"). A merge of the master is a cell-level 3-way against the fix's base, never "ours + picks".
Proofs on 49e81fbf2:
- (1) w1.json, w8.json, feet.json perch rows = t-eng-perch-e's (walk_x1 149 / 169, meets 'front'); feet.json byte-identical; the inventory is
  the fix's rows + t-w3's 9 W3 rows, row for row (logs/step3-perchrows-proof.txt).
- (2) the fix's tests, each alone: climbTop 1/1, perchVine 1/1, perchBody 2/2, perchFooting 1/1, catalogMerge 1/1, all EXIT 0
  (logs/step3-49e81fbf2-*.txt); inventory 10/10 and tsc EXIT 0 on the identical tree (logs/step3-A-*.txt). They pass on the recipe-only data
  too (logs/step3-B-*.txt): no test holds the walk span.
- (3) W1: 1-4 layout 1 piece 30 on a dev build of 49e81fbf2, Pokey settled by physics: grounded, his feet on the piece top 5891, frame 291 5849
  260x216, k 0.586, feet x 327 inside the walk span 292..378, the same numbers as ENG-PERCH-e's accepted still
  (stills/stump-w1-1-4-L1-p30-{up,side}.png, 390x844 and 844x390; logs/step3-stump-w1-*.txt EXIT 0). Opened: he stands on the stump's
  top, no ghost vine, no block behind him. W8: W8SCAN

## Step 4: the build for Matt's link (head 49e81fbf2)
STEP4

## Step 5: the whole suite
STEP5

## Not mine, named
- 3-1 Normal's seed walk (ENG-THORN, ENG-ROUTE-a): see step 4.

## Slips (mine)
- Started step 3's edits in the tree while step 2's tests ran on it: that run was CUT (logs/*-CUT-mixed-tree.txt) and re-run in a clean
  worktree. Every run since is in a worktree or on a tree nothing edits.
- My 12:38 PM message to the lead was stamped "12:50 PM": a typed time, not `date`'s.
