# ENG-LINE31-b REPORT (t-eng-line31-w3): the World 3 reds the main merge brought. Stamped Wed Dec 2 11:09 AM ET (`TZ=America/New_York date`)

EXACT NEXT STEP (at the box line, NOT FROZEN):
0. DONE on the lead's delivery (11:03 AM ET): origin/t-eng-line31 2679bfadf (holds ENG-LINE31-a's tower fix 14a4230ca; no src/ or
   tools/ change 1fcd77a12..2679bfadf) merged BY HASH, clean: 3b6909a1e. On 3b6909a1e, each run alone: :359's re-pin '# tests 1
   # pass 1 # fail 0' (logs/dark-359-repin-MERGED-3b6909a1e.txt); :849's re-pin '# tests 2 # pass 2 # fail 0'
   (logs/darkBots-849-repin-MERGED-3b6909a1e.txt); tsc EXIT 0. NOT yet on 3b6909a1e: dark.test.ts whole (25 expected),
   darkBots.test.ts whole (38 expected), w3.test.ts (10 expected), moonBots.test.ts (1): run those first, then steps 1-4.
1. #14/#15 (darkBots.test.ts:382 and :391, roll 15's lip, noLipEnd) and #18 (darkBots.test.ts:434, roll 26's trunk, noLandAhead):
   NOT re-pinned (no time left in the box). Each needs its place found BY SHAPE, as ENG-BOTS31-b did for :602: #14/#15, the first
   expert Normal roll (1-40) with a down lip whose drop's first point lies within STAND_SIDE past his wood's end (the stood run at
   that lip: GREEN at most 3 s there unplanted, RED 8 s or more to and fro planted noLipEnd); #18, the first middle Normal roll
   with a run-off past a piece where the way drops onto a floor the way reaches further on (planted noLandAhead: climbs back up 2+
   times; unplanted 0 climbs, 0 rescues). The bar never moves.
2. moonBots.test.ts:80: the plant's live case is gone from the rolls (below); the re-pin is a hand-built shape toy in wokeToy's way
   (him on stone a step under a flower that is closed and stays closed past his reaction, the stage's ground set aside), and FIRST
   the trace of which of main's new `broken` reads in tools/inspect/firsttimer.ts turns the plant away from a closed flower (21 added
   vs 0cf2f2622). If none can be planted without changing a rule, the lead rules (law 22: no loosening).
3. The bough over the moon stair (below): a new number for the lead; the fix belongs in tower.ts rule 2's anchors (a moonflower is
   never wood to run on) with a planted toy, and a lock of every tower stage.
4. Then the whole darkBots.test.ts on this head (expected 38 tests; my full runs of it here and on 0cf2f2622 were killed by my own
   pkill before any result: logs/darkBots-*-*.txt say so, NOT runs) for the freeze.

## Branch
t-eng-line31-w3 = origin/t-eng-w3dark-b 5557440e3 (checked at start) + cc77802a5 (:849) + 67521e7f9 (:359) + this REPORT + the merge of origin/t-eng-line31 2679bfadf (3b6909a1e).
The pre-merge line for every 'here and on 0cf2f2622' run: a git worktree of 0cf2f2622, the same node_modules.

## Each red (each file run ALONE; '# tests / pass / fail'; the logs beside this file)
- **w3.test.ts:129** ('every roll of the draft is clean on both settings'): ALREADY FIXED AT ROOT on this head by R-165.648 (ENG-W3DARK-a's
  fix, in 5557440e3: the line row 16/16 clean, ENG-W3DARK-b REPORT §2). Run alone: HEAD 5557440e3 '# tests 10 # pass 10 # fail 0'
  (logs/w3-HEAD-5557440e3.txt), 0cf2f2622 '# tests 10 # pass 10 # fail 0' (logs/w3-BASE-0cf2f2622.txt). 10 expected (the same 10).
  Nothing changed by me.
- **dark.test.ts:359** ('a RUN off a rim with no stop is judged where it lands'): a PLANT PINNED TO A ROLL'S COORDINATES that moved.
  On this head roll 3's lay is still GREEN and the lights put back to sleep still give the RED for the same running step off (x 442,
  y 5351), but main's running walk-off rule (ENG-26g) laid wood under that run, so he now lands on the rim at x 207, y 5638, not x 214,
  y 5811 (logs/dark-359-HEAD.txt: '# tests 1 # pass 0 # fail 1', the message quoted there). RE-PINNED BY PROPERTY (dark.test.ts:358-392,
  runOffCase :365, the test :382): the first Normal roll of 1-40 whose lay woke a non-mouth light and whose red, asleep again, names a running step off; the
  bar unchanged (GREEN lay, a light woken, RED naming the running step off with the rim he leaves and the rim he lands on; no x pinned).
  Alone: '# tests 1 # pass 1 # fail 0' (logs/dark-359-repin-HEAD.txt, 1 expected). Whole file on this head after the re-pin:
  '# tests 25 # pass 25 # fail 0' (logs/dark-HEAD-repin-whole.txt; 25 expected, as 0cf2f2622's '# tests 25 # pass 25 # fail 0',
  logs/dark-BASE-0cf2f2622.txt); before it, on 5557440e3: '# tests 25 # pass 24 # fail 1', the one red :359 (logs/dark-HEAD-5557440e3.txt).
- **darkBots.test.ts:849** (#36, noWokeWait): RE-PINNED BY PROPERTY with ENG-BOTS31-b's own hunk, taken by hash (the second hunk of
  `git diff 665b47ea0 e8784c668 -- src/game/gen2/darkBots.test.ts`: the wokeToy rim toy, now darkBots.test.ts:878-964: wokeToy :887, the RED :943). Alone
  (pattern 'WOKEN light too|woken light is waited for'): '# tests 2 # pass 2 # fail 0' (2 expected: the RED and its GREEN;
  logs/darkBots-849-repin-HEAD.txt). Commit cc77802a5.
- **darkBots.test.ts #14/#15 (:382/:391, roll 15, noLipEnd) and #18 (:434, roll 26, noLandAhead)**: NOT RE-PINNED (EXACT NEXT STEP 1).
  Both pin exact places (367's lip at y 7063; the trunk at x 244, floor y 1599) on rolls that main's walk-off moved; ENG-W3DARK-b
  proved them red the same on 401f4fca2 (main merge, before W3's dark fix), so they are the merge's moved rolls, not a W3 defect.
- **moonBots.test.ts:80**: NOT a real stuck; the plant's case is GONE FROM THE ROLLS, so it is NOT re-pinned (EXACT NEXT STEP 2). Evidence
  on the real engine (probe/moon.mts, moonseed.mts, moonclear.mts):
  - alone: HEAD '# tests 1 # pass 0 # fail 1' (logs/moonBots-HEAD-5557440e3.txt); 0cf2f2622 '# tests 1 # pass 1 # fail 0'
    (logs/moonBots-BASE-0cf2f2622.txt).
  - the same roll (toy seed 1) through probe/moon.mts, steps into a closed flower counted as the test counts them: HEAD skill on 0, skill
    off 0 (logs/moonprobe-HEAD.txt); 0cf2f2622 skill on 0, skill off 1 (logs/moonprobe-BASE-0cf2f2622.txt).
  - with the skill (waitForLight) he waits 168 frames and never steps into a closed flower (on HEAD as on 0cf2f2622): the game plays.
  - the plant (skill off) steps into a closed flower 0 times on toy rolls 1, 2, 3 and 4 on HEAD (logs/moonseed-{2,3,4}-HEAD.txt; roll
    1 in the test's own log). On 0cf2f2622 roll 1 he stands on the first flower and falls through it when it closes (4.5-6.0 s).
  - (a) the bough: main's walk-off rule 2 (tower.ts:838 anchors take any `solid` piece; tower.ts knows no moonflower) runs the stair's
    TOP flower on as wood: on EVERY clean toy roll 1-40 a level piece lies over the stair's middle flower (seed 1: 380-610 y 9322, 100 px
    over the flower at 490-610 y 9422; logs/moonclear-HEAD.txt). But taking it out of the
    engine's own list (moon.mts clear, logs/moonprobe-clear-HEAD.txt) gives a frame-identical run: it is not what keeps the plant out of the flowers.
  - (b) main's bot reads a broken piece as no wood in 21 new places (`!q.broken`, firsttimer.ts, e.g. :4271 `ledge`); a closed flower
    is a broken piece, so the planted bot is turned away the way the skill would. Not proven which read (none of main's 10 SKILLS, per
    ENG-MAIN31-a). A bot that avoids a closed flower is not a stuck: no defect in the game.
  - FOUND (named, not fixed): the bough roofs the moon stair's middle flower on every roll (76 px clear under a 24 px bough for a 48 px
    Pokey: a jump from that flower is cut). No listed stage lays a moon zone yet (only pipeline.ts / types.ts know 'moon'), so nothing
    shipped or drafted is hit today; World 3's moon stage (3-4) will be. A new number for the lead (EXACT NEXT STEP 3).

## Gates run
- tsc (after both re-pins): EXIT 0 (logs/tsc-HEAD.txt). generalitycheck: PASS (26 literals, 26 known); knowncheck: PASS
  (logs/fastgates-HEAD.txt).
- NOT RUN (box): the suite shards, darkBots.test.ts whole on this head, tierBots, paintcheck, drawcheck (no src/ engine file changed:
  test files only).

## Polish check
No screen changed: test files only (darkBots.test.ts, dark.test.ts) and this folder. No stills taken; nothing draws differently.

## Learned
- My own `pkill -f <file>` matched every run of that file in the container, the base tree's too: kill by PID from the run's own log.
- A worktree made in a command that timed out to the background is not ready: the first base runs found missing files. Check
  `git -C <tree> status` and one known file before a run there.
- A plant whose bot got smarter elsewhere (main's broken-piece reads) loses its case on every roll; re-pinning by a roll search cannot
  find it: it needs a hand-built shape (wokeToy's way) or the lead's ruling.
Lessons applied: D151 (by property, no roll number or x), D168 (whole files of what changed), D171 (bots run on the head first), D15.
