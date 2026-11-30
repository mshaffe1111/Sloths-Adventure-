# TAIL-31-e: why the bots still stall in 3-1's dips after the turn-vine fix (R-165.643), and the 8 lives (trace, measure only)

EXACT NEXT STEP (stamped Mon 11/30 12:33 PM ET): castBots x40 on 3-1's CURRENT head (a406a4462 + a605804ff merged by hash, scratch
only) was STILL RUNNING at the line (started 12:17 PM ET, `--par 3`, rows to castbots-3-1-a406.jsonl); its table goes to '@parent'
and to t-tail-31e as a late commit when it lands. The next box (engine, ENG-BOTS31-c): (1) the thorn-bed life fix (cause L below),
(2) one more frame trace for stall C's return path (pool-drop; not among the 10 idle returns I marked), (3) stall B's re-armed pad pause.

Branch t-tail-31e from a605804ff (ENG-BOTS31-b's head, by hash). NO game or bot code changed: this branch adds only this folder.
Scratch tree: origin/t-kit-w3a a406a4462 + a605804ff merged by hash (merge 00f3a1636, local only, never pushed). Two scratch-only
debug lines were put in the scratch tree's firsttimer.ts to name return paths (stderr only, no behaviour), then removed (`cp` of
the original back; `git status` clean). Every trace below is on that tree, `GEN2_DRAFT=3-1`, through firstTimer() exactly as castRun
calls it (cap 1200, dotSetting true). Scripts: scripts/trace.ts (every stuck spot and life with y, section, pieces, vines),
corners.ts (the bot's route corners, towerCorners), legs.ts (the lay's route legs).

## 0. What "in a dip N px deep" means on 3-1 (read this first)

`dipHere()` (tools/inspect/firsttimer.ts:1821-1831) = "wood within 420 px above him on BOTH sides, 110 px out". On a down tower that
is true on almost every storey: the storey above. 'in a dip 173/174 px deep' (134 of the 204 dip lines in ENG-BOTS31-a's rows,
counted by depth bucket from castbots-3-1-after-cef58fe2e.jsonl) is the storey spacing, NOT a hollow. The label misleads: the stall
is "he stands still on a storey with the way on below him", and the dip word is noise. (A describe() fix: the dip reading should
skip wood over a tower storey; 0.5 h, label only.)

## 1. The stall spots (traced runs, current head; counts are of THESE 7 runs, NOT of 200: the x40 rows carry no y)

Traced: child Normal seeds 1, 17, 12; middle Normal 3, 17, 6; expert Normal 1, 17 (trace-child.txt, trace-mid.txt, trace-exp.txt;
middle 6 and child 12 had not printed at the line). Stuck spots by section:

| section (template) | runs stalled there | what the bot says |
|---|---|---|
| s8 w3-31-puff-shelves | 3 (child 1, child 17, middle 3) | 'a drop of 238 px ahead, the way on is 130 px down' / 'the way on is 108 px down' / 'nothing in the way' |
| s17 w3-31-sig-fungus-steps | 3 (child 17, middle 17, expert 17) | 'in a dip 127 px deep' / 'the way on is 66-87 px down' |
| s18 w3-31-sig-pool-drop | 3 (child 17, middle 17, expert 17) | 'in a dip 174 px deep, the way on is 99-111 px down' |
| s15 w3-31-sig-lip-fall | 2 (child 17, expert 17) | 'a drop of 48/145 px ahead, the way on is 126 px down' |
| s18 w3-31-sig-spray-drop (seed 1) | 2 (child 1, expert 1) | 'in a dip 104 px deep' (20 s, rescued) |
| middle 3 only: s7 root-down, s9 ledge, s10 cap-steps, s11 shaft-drops | 1 each | 'nothing in the way the bot can see' |

### Stall A: s8 w3-31-puff-shelves (child seed 17, x 738 y 3872, 11 s, then on by itself)
- Shape: his wood #26 534-798 @3872; the way on drops off its right end to #27 813-1064 @4110 (238 px down), on to the turn vine
  at x 1090. Route corners (548,3872) (790,3872) (828,4110) (1056,4110).
- What the bot does: stands at 738, 60 px from the rim, pad {} (frames-stalls-child-seed17.txt, t 260.5-262).
- WHY, to the line: the dark's glow stop. DEBUG line after `glowWait` shows `gw {}` every frame (firsttimer.ts:2691 `const gw =
  this.glowWait(dir); if (gw) return gw;`; inside glowWait, the held stop `return {}` at :3726 and :3736, waiting for the rim's light).
- Which it is: the BOT waiting for light by design (the dark rule: never a blind drop). It ends on its own (not rescued in this run).
  Whether the light at this rim wakes late is the lay's question (a light placed so a person waits 11 s at a 238 px drop is slow,
  not unfair). NOT a defect proven either way: needs the rim's light id and wake time (next box, 0.5 h, a read of glowRimsOf).

### Stall B: s17 w3-31-sig-fungus-steps (child seed 17, x 335 y 8806, 20 s, rescued)
- Shape: his wood #58 239-419 @8806 (180 px wide), alone; #107 125-430 @8937 and #59 430-595 @8937 are 131 px under it. The way on
  walks off #58's right end to #59 (corners (260,8806) (411,8806) (449,8937) (587,8937)). A person walks right and steps down.
- What the bot does: stands at 335, pad {}, dir -1 while the target is (424, 8850) to his RIGHT.
- WHY, to the line: the pad pause. Every frame in t 381.0-381.5 returns at firsttimer.ts:3137 (the marker printed "RET 3138": the scratch file was one line longer above it) (`else if (t < this.padPause.until)
  return {}`); the pause is armed at :3131 for any floor under 220 px wide (#58 is 180) right after a landing (`t - this.lastLand <
  0.1`, :3124). A pause is 0.25-0.5 s; he stood 20 s, so it is RE-ARMED: not yet shown which landing refreshes lastLand (one more
  frame trace with lastLand printed, 0.25 h). Separately dir -1 against a target on his right is wrong-way: downEnd's (:1929)
  answer is overwritten later (pitWayBack :2678 or the hunt :2682); not yet named.
- Which it is: the BOT (a person on a 180 px ledge with the way on 89 px to the right walks on). The lay is fair.

### Stall C: s18 w3-31-sig-pool-drop (child, middle, expert seed 17, x 739-746 y 9419, 20 s each, rescued)
- Shape: wall-to-wall wood at 9419 (#61 630-833, #145 833-1015, #184 1015-1197, #186 1197-1280, flush); the way off is #61's LEFT
  end (630) to #111/#62 @9626 (207 down), off #62's left end (421) down to #164 @9705 / #63 @9876, left to the turn vine x 65.
- THE ROUTE IS WRONG: the lay's leg for s18 is entry (833,9419) exit (91,9876) (legs.ts), and towerCorners (tools/inspect/towerRoute.ts:32)
  returns (691,9419) (833,9419) (91,9876): ONE straight slant from a SEAM in the middle of the wood (833 is #61|#145, not an end) 457 px
  down and 742 px left, through #111, #62, #144, #164. No inner corner: the route never walks to 630 nor down the two drops.
- What the bot does: target (833, 9419) at his own height, dir +1, pad {}: he stands. The return is NOT one of the 10 idle returns
  I marked (:2734-:3164 of the original); not named at the line (next box: mark the remaining returns, 0.25 h).
- Which it is: the BOT's route reader (towerRoute.ts dropTo/towerCorners gives no way through a section whose leg entry is a seam).
  The lay asks nothing unfair: the way (left end, two drops) is plain to see. BUT the leg's entry at a seam (833) is a lay oddity worth
  naming: section s18's entry point sits on flush wood, so 'the end of his wood' is not where the leg says (brick: w3-31-sig-pool-drop's
  entry socket; a lay check, not a defect proven).

## 2. The lives (cause L): the thorn bed in s5 w3-31-thorn-gaps, every one

Traced lives on the current head (trace-*.txt): child 1 (2: t 180.1, t 323.3), child 17 (1), expert 1 (1), expert 17 (2); middle 3
and middle 17: 0 on this head. EVERY life is at x 638-674, y 2765-2766: piece #20 581-677 @2766 (seed 1) = `pit: 'hurt'`,
`floorArt: 'w3-thorn'`, the thorn bed in the 96 px hollow between #17 359-581 @2602 and #18 677-881 @2602. Booked 'pit' (the
R-165.641 mislabel, engine.ts:8768-8769; gen2.falls calls this hollow 'soft').

Frame by frame (child seed 1, frames-life-child-seed1.txt): t 177.5 at #17's lip (590,2602); t 178.4 jumps right across the 96 px
gap (target (664,2602) on #18); the arc lands him UP on #76 709-931 @2478 (124 px above #18) at x 710, t 179.03. Now the way on
(710, 2602) is straight under him; dir -1 (DBG t179.07); he walks off #76's LEFT end (709), and the step-off carries him past #18's
left lip (677, only 32 px out) into the bed: t 180.03 (632, 2693), t 180.13 on #20, the heart lost.
- WHY, to the line: downEnd's `endOf` (firsttimer.ts:1949) picks the end of his wood NEAREST the way's first point under him
  (710 vs his wood 709-1111 (#76+#74 flush) -> the left end), with no look at what lies under that end. Under the left end, 32 px
  out, is the thorn bed; the right end (1111) drops onto #19 978-1176 safely.
- Which it is: the BOT. A person on #76 sees the thorns under its left end and walks right. (The lay is fair: the bed is drawn,
  w3-thorn; the shelf #76 hanging 32 px short of the lip is tight but visible.)

## 3. Proposed fixes (NO code), each with its toy

| cause | fix (where) | toy: red then green | hours |
|---|---|---|---|
| L (lives) | downEnd/endOf (firsttimer.ts:1929-1975): an end whose step-off lands (his walk-off carry, ~45 px) on a hurt piece (`pit: 'hurt'`) or into a gap is not taken; the other end is, or he hops | castBots.test: a shelf 124 px over a bank whose near end is 32 px short of a thorn bed's lip, the way on under it; RED: life lost; GREEN: off the far end, no hurt; every bot, both settings | 1.5 |
| C (pool-drop) | towerRoute.ts towerCorners/dropTo: a leg whose entry is a seam of flush wood walks to the wood's real end and down each drop (no slant through wood); plus name the idle return | a toy storey wall-to-wall with a seam entry and two drops to a vine; RED: the corners slant through wood (the castBots.test :224 assertion shape 'the way runs under the wood'); GREEN: corners at 630, the drops | 2 |
| B (fungus-steps) | padPause (firsttimer.ts:3124-3137): armed once per landing on a piece, never re-armed while standing; and the wrong-way dir after downEnd named and fixed | a 180 px ledge with the way on stepping off its far end 131 px; RED: stands > 2 s; GREEN: walks off | 1 |
| A (puff-shelves) | none until the light is read: glowRimsOf's rim at #26 798 and its light's wake time | (measure first) | 0.5 |
| label | dipHere (firsttimer.ts:1821): not a 'dip' under a tower storey | a storey 174 px under the next; RED: 'in a dip 174'; GREEN: no dip word | 0.5 |

## 4. castBots x40 on the CURRENT head

RUNNING at the line (`GEN2_DRAFT=3-1 npx tsx tools/inspect/castBots.ts --stage 3-1 --seeds 1-40 --bots child,middle,expert
--setting both --par 3 --rows castbots-3-1-a406.jsonl`, started 12:17 PM ET on the scratch tree). NOT RUN to its counts by the
line: the table goes late. Until then the only counts are ENG-BOTS31-a's on b64e88040 (child N 7/40, child E 12/40, middle N 8/40,
middle E 8/40, expert N 4/40).

## Polish check / stills
NOT DONE: no still of any spot (cut for the box; the trace text names every piece's x-span and y so the lead can draw it, and
tools/art/kitaudit/shoot.mjs needs a served build). Next box: one still per spot upright at Pokey's scale.

## Learned
- castBots rows carry x only; on a down tower x alone names nothing (every storey spans the same x). A row's stuck spot should carry
  y and the section uid (castBots.ts:65 drops them): 0.25 h, and every future tower trace starts from the rows.
- 'in a dip' on a tower is the storey above, not a hollow: read the reason words against dipHere before ranking by them.
- A script that runs firstTimer outside castBots must import tools/engine/draft.ts first, or GEN2_DRAFT is ignored and '3-1' is a
  different stage (my first trace was of the wrong stage; caught by x 20000+ and water on a tower).
Lessons applied: D167 (checked paths with git on both revs), D170 (the fix is judged by castBots on the real 3-1, not its toy),
CI #93 (every number above carries where it was counted; castBots NOT RUN to counts is said so), D15/D151 (no pin moved: no code).

## LATE COUNTS: castBots x40 on 3-1's CURRENT head (landed 12:34 PM ET, EXIT 0, 200 rows: castbots-3-1-a406a4462.jsonl)

Tree a406a4462 + a605804ff (scratch). BEFORE = ENG-BOTS31-a's rows on b64e88040 + the same bots (castbots-3-1-after-cef58fe2e.jsonl).
Counted from the rows (pass, runs rescued, rescues, lives, stuck lines); castBots' own PASS lines in castbots-3-1-a406a4462.out agree.

| bot setting | pass b64e -> a406 | rescued runs | rescues | lives (all booked 'pit') | stuck lines |
|---|---|---|---|---|---|
| child normal | 7/40 -> 4/40 | 33 -> 36 | 71 -> 93 | 4 -> 7 | 106 -> 143 |
| child easy | 12/40 -> 12/40 | 28 -> 28 | 68 -> 48 | 0 -> 0 | 92 -> 82 |
| middle normal | 8/40 -> 7/40 | 32 -> 33 | 62 -> 87 | 2 -> 8 | 84 -> 105 |
| middle easy | 8/40 -> 9/40 | 32 -> 31 | 81 -> 58 | 0 -> 0 | 131 -> 93 |
| expert normal | 4/40 -> 6/40 | 36 -> 34 | 73 -> 97 | 2 -> 16 | 94 -> 105 |

Every fail is still 'shrine rescued'. LIVES ROSE on the current head: 8 -> 31 on Normal only, on seeds child {1,2,17,25,35},
middle {2,11,25,27,32,38}, expert {1,4,5,9,12,15,17,20,24,25,26,27,34}. The 6 I traced are all the s5 thorn bed (cause L); the other
25 are NOT traced: whether they are the same bed is the next box's first check (trace.ts on those seeds, 2 min each).
