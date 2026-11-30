# ENG-DARKW (R-165.597, R-165.601; for 3-1 READY R6): box 7, branch t-eng-dark597b-wip (R-165.597) from 535f304d; 601 on t-eng-dark597

## EXACT NEXT STEP (stamped Sat 11-28 5:13 PM ET by `TZ=America/New_York date`; box 7 at the line)
STEP 1 (R-165.601 to land) NOT STARTED: no landed hash from the lead in my queue (t-eng-w3 at 47b7953e, the dark words only; 603 not on
it yet). When it comes: merge it into t-eng-dark597 535f304d BY HASH (no rebase); tsc; generalitycheck; the D168 set vs that hash
(changed src/tools either side since the merge base + every test that is or imports one, transitively: scratchpad tool d168.cjs, rebuilt
from this text if lost); frozen; shards; 0 fail (R-165.576's mixer/support.test.ts:27 the one named inherited red); FREEZE (chattr, one
hash) -> '@parent'. Then t-eng-dark597b = that frozen head + merge t-eng-dark597b-wip by hash; re-run the toy, the dark set and
castBots x40 base (frozen 601 head) vs fix on that tree; FREEZE as its own head -> '@parent'.
Fast gates on the wip (5:16 PM ET): timecheck PASS 445 commits 91 stamps; roadmapcheck PASS; knowncheck PASS (box7/time-597.txt, road-597.txt).
R-165.597 DONE on 535f304d's tree (below): toy RED, fix GREEN, planted; dark set 82/82; castBots x40 360/360 rows identical.

## Done-items (box 7, R-165.597; t-eng-dark597b-wip)
- Toy (darkBots.test.ts:785 doubleToy, tests :842 GREEN and :850 the plant): box 3's shape hand-built (lipToy's way): a floor 446 px,
  its LEFT end a dark rim over a landing 281 px below; the rim's light asleep (an id no stage light has), woken when a grounded stop at
  it is taken; the middle on Easy stood 208 px in (past GLOW_JUMP 200), running at it, his thumb given a double (bot.pending: the press
  through startJump and all his own draws, never a stub). The plant asserts the press it planted: out 208, kind double, second press made.
- RED on 535f304d (box7/t597-red-535f304d.txt; pass 1 fail 1 EXIT 1): darkBots.test.ts:845, no stop at the press; unlit "went over the
  rim at x 20.68, y 580 (left end of 21-467) at 1.30 s with its landing dark (needs 1.6 s)".
- FIX firsttimer.ts:4634 (startJump, AFTER every draw incl. the jump literal's dblAt: a jump it does not hold is bit for bit as before)
  -> :3780 jumpOver: glowJump's rims (not runOff, his way, not given up, on his piece, any distance) not lit DARK_AHEAD; the planned
  flight flown on the engine's own numbers (-PHYS.jumpV x drowsyJump x dragJump, takeOffStep then airStep on his steer, upOnly unsteered,
  toX steered, the cut PHYS.cutV past the hold; the second press at d2, or past hold + DT and vy > dblAt, at secondJumpV(doubleV x (1 +
  ASSIST.doubleJump x assistNow) x drowsy x drag), its hold flown at BOTH ends of flickHold's draw); over = RimWatch's (past the end, then
  below its height + 4 before landing on it or higher ground). Over: his state put back (climbJump .. jump, as at entry), glowStop set
  as glowJump's, the press not made. Plant noJumpFlight (:404). GREEN pass 2 fail 0 EXIT 0 (box7/t597-fix.txt).
- Dark set on the fix (dark, darkBots, darkHarness, sporeBots, w3HazardAsks, rootLay, rootRow): tests 82, pass 82, fail 0, EXIT 0
  (box7/tdark-597.txt; box 6's 80 + the 2 new). tsc EXIT 0 (tsc-597.txt); generalitycheck PASS 68 files, 26 literals, 26 known (gen-597.txt).
- castBots 3-1 1-40 both settings all five bots (GEN2_DRAFT=3-1, --par 3; box7/cast-597.txt EXIT 0, rows-597.jsonl): rows 360, pass 58,
  shrine 360, rescues 737, unlit 0, gaveUp 0. vs box 6's rows-fix.jsonl (the 601 head: `git diff df66ff94 535f304d -- src tools` empty):
  same 360, moved 0 (box7/rowcmp-597.txt). Rule 28: no row moved, nothing to class; R-165.597 has no live case in 3-1 x40 (the lead's read).
- NOT done in box 7: Step 1 (no hash); 597's re-run on the frozen 601 head (needs Step 1); lock (firsttimer.ts is a bot tool, no stage
  build reads it: lockall unaffected; tierBots runs on firsttimer and is the lead's tail).

## Learned (box 7)
- Box 6's toy lesson held: the plant asserts the press it planted (x from the rim, kind, second press), so a RED cannot come from
  another press. First run showed why: an AIR stop (overStop) is taken after he is over, and a toy that woke the light on ANY stop would
  have lit his crossing; the toy wakes only a grounded stop.
- A bot change that holds a press must be checked after every draw and must undo every field the press cleared (one `was` object).
- Lessons: D15/D19 (generality PASS), D40 (597 on the 601 tree, not the frozen head), D59 (castBots and the dark set waited for),
  D168 (pending the hash), rule 28 (x40 table, 0 moved).

## Box 6 (full text at 535f304d on t-eng-dark597): R-165.601 both halves RED on 329b1672, GREEN, planted; lock 102/102; dark set 80/80;
   castBots x40 358/360 identical, the 2 moved the base give-ups (child Easy 23, 24) waited out; gaveUp 2 -> 0.
