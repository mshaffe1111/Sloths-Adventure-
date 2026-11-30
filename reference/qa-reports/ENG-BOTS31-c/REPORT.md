# ENG-BOTS31-c: the bots play 3-1's shape (R-165.643): the lives traced by piece, cause L fixed, castBots rows carry y/section/piece

EXACT NEXT STEP (stamped Mon 11/30 12:56 PM ET): read the late counts on t-eng-bots31-c-late (BEFORE/AFTER of the 24 life runs on Normal and
the importer tests on 66929f56e, both RUNNING at the line). If AFTER shows no new stall against BEFORE, the next box: (0) the SECOND shape of L (§4: walk-off carry onto a bank's last px over a
bed, 3 of child's 7 lives; the run-out look, its toy RED first, then the replay); (1) placeOf's
section from the tower leg when no section's pieces own the wood (section reads null on 3-1's real lay for every life: the beds are
laid outside every section's pieces and seam); (2) cause B, one frame trace of child Normal seed 17 at t 375-382 printing lastLand
and airFrom (the pause re-arms through lastLand, firsttimer.ts:5006, set on any landing after 0.12 s in the air; the pause at :3168);
(3) cause C (towerRoute seam entry); (4) castBots x40 both settings, every bot, on the kit head the lead names; (5) tierBots; (6) FREEZE.
NOT FROZEN. Steps 3-7 of the brief NOT done (see §5).

Branch t-eng-bots31 from a605804ff (by hash, as briefed). Commits: 7993d9032 (placeOf + rows; cause L first reading), 66929f56e (my own
red from the first reading fixed), and this report. Scratch trees (never pushed): `tree` = a406a4462 + a605804ff merged by hash
(2b2ee2aaf, the tree of TAIL-31-e's late table) with my castBots.ts only (the bot unchanged: BEFORE); `tree2` = the same merge with my
castBots.ts and firsttimer.ts (AFTER).

## 1. castBots rows now carry where (the brief's first step)

`placeOf(stage, x, y)` (tools/inspect/castBots.ts): the wood at or just under a spot ('#id x0-x1@y', ' hurt' on a thorn bed) and the
section whose pieces or seam laid it ('uid template'); nothing under: no piece, no section; never throws. Every row's `stuck` now
has `y`, `section`, `piece`; a new `lifeAt` lists every life with x, y, t, cause, section, piece. The stage is built after the run, and
only when a spot needs naming: the run itself is unchanged.
- Test: castBots.test.ts 'placeOf: a spot is named by the wood under it ...': two storeys at the same x told apart by y, a hurt bed,
  over nothing, wood no section laid, and a section with no pieces list. RED before the code ('placeOf is not a function'); the last
  case was added RED after my first real run threw on every 3-1 row ('Cannot read properties of undefined (reading 'some')': every row
  was an error row, PASS 0/24, lives 0: caught from the rows, never reported as counts), then guarded; GREEN.
- LIMIT (named, not hidden): on 3-1's real lay `section` reads null for every life: the thorn beds are not in any section's pieces or
  seam. The piece names them exactly (#20 / #21, the s5 thorn-gaps beds, matching TAIL-31-e's leg reading). Fix: fall back to the tower
  route leg covering y (next step 1).

## 2. The lives traced (BEFORE: tree, the bot as on a605804ff, Normal)

COUNTS (child, before-child.jsonl, 5 runs): lives 7, every one on `#20 ~585-677 hurt` at x 638-675: the s5 thorn bed past #18's
left lip, cause L (TAIL-31-e §2), on seeds 1 (2), 2 (1), 17 (1), 25 (2), 35 (1). castBots' own line: 'child normal PASS 1/5 ... lives 7
(pit 7)'.
COUNTS (middle, before-middle.jsonl, 6 runs; castBots: 'middle normal PASS 0/6 ... lives 8 (pit 8)'): lives 8: 7 on the same s5 bed
`#20 hurt` (x 649-658; seeds 2, 11, 25 (2), 27, 32 (2)), and 1 on another bed, seed 38 `#39 449-537@5612 hurt` (s11 by the tower leg:
an 88 px gap between #37 268-449 and #36 537-723 at 5454, the bed 158 px under). A plain jump a person reads: the bot, not the lay
(not traced to the frame). Expert (13 runs): RUNNING at the line (late).
So far 14 of 15 traced lives are the s5 thorn bed #20, 1 is s11's bed #39.
No life seen so far is a lay a person could not read (the bed is drawn, w3-thorn); nothing sent to '@parent' as a level defect.

## 3. Cause L fixed (firsttimer.ts downEnd / offEndHurts)

downEnd now answers downEndOf's end (the old function, renamed) unless that end's step-off comes down on a hurt piece and the other
end's does not; then the other end. offEndHurts reads every 8 px past the end, out to his carry (PHYS.maxRun for the fall to the first
wood under the end at PHYS.gravDown, capped at half a second), the first wood under each point. Both bad or both clear: as before
('or he hops' NOT built: no traced life needs it).
- Why on the answer, not on endOf: the first reading put it on endOf only, and the toy flipped: at x 712 the way's point was 'under him'
  (endOf, safe) and at 721 it was 11 px left (the dx read, no look), to and fro at the shelf's left end (DBG trace, removed).
- Toy (castBots.test.ts 'on a shelf over the way on, he never steps off an end that drops him on a thorn bed'), shapes from seed 1's s5
  (shelf 709-1111 at -124, bank 677-881, beds past both lips, the turn vine at 1202, the tower wall at 1280), 7 bots x 3 thumbs:
  RED on a605804ff: 12/21 on a thorn bed (every Normal bot). GREEN on 66929f56e: 21/21 (no bed, no life, down the vine to the storey).
  The wall at 1280 was added to the toy after a first green-less run showed KID easy and ADULT walking past x 1280: the lay's bank
  ends at the level's edge (near.ts on seed 1: #78 1176-1280, vine 1202 2602-3119). It matches the lay; no check was loosened.
- MY OWN RED (7993d9032, found by the replay, D170): the first reading also called 'nothing under at all' bad. On the real lay that is
  the wall band past a ledge's end and a turn vine's shaft: he was turned away from the turn vine and stood, child seed 2 on
  `#9 838-1210@1770` (7 stuck spots, 'the way on is 70-117 px down'), seed 17 on `#5 70-565@1018` and `#35 850-1210@4960`; child seed 2
  rescues 1 -> 12. Fixed in 66929f56e (only a hurt piece makes an end bad). Toy 'a turn vine at his ledge's end by the wall, nothing
  under the wall band': GREEN on a605804ff, RED 18/21 on 7993d9032 ('never down the vine'), GREEN 21/21 on 66929f56e.
- castBots.test.ts whole file on 7993d9032: '# tests 20 # pass 20 # fail 0' (before the wall-band toy). On 66929f56e: RUNNING at the line.

## 4. castBots BEFORE / AFTER (the 24 life runs, Normal)

Child Normal (the 5 life runs; BEFORE before-child.jsonl on the a605804ff bot, AFTER after-child.jsonl on 66929f56e, same tree else):

| seed | pass | rescues | lives | time s | stuck spots |
|---|---|---|---|---|---|
| 1 | no -> no | 4 -> 1 | 2 -> 0 | 586.5 -> 386.5 | 3 -> 1 |
| 2 | no -> no | 1 -> 1 | 1 -> 1 | 460 -> 460 | 4 -> 4 |
| 17 | no -> no | 2 -> 2 | 1 -> 1 | 465.4 -> 465.4 | 4 -> 4 |
| 25 | no -> no | 7 -> 6 | 2 -> 0 | 609.6 -> 493.1 | 5 -> 5 (2 new spots, #36 @4996, #38 @5474, 'nothing in the way': the run now goes on past the bed) |
| 35 | yes -> yes | 0 -> 0 | 1 -> 1 | 404.6 -> 397.2 | 0 -> 0 |
| total | 1 -> 1 | 14 -> 10 | 7 -> 3 | | 16 -> 14 |

castBots' lines: BEFORE 'child normal PASS 1/5 ... lives 7 (pit 7)'; AFTER 'child normal PASS 1/5 ... lives 3 (pit 3)'.
Middle and expert AFTER: RUNNING at the line (late, t-eng-bots31-c-late).

THE 3 LIVES LEFT (seeds 2, 17, 35) are a SECOND shape of L, untouched by the end choice (same t as before: 209.8, 178.1, 182.6).
Frame trace, child seed 17 on 66929f56e (scripts/frames.ts; shapes near-seed17-s5.txt): on shelf #75 309-489 @2426 he walks off its
RIGHT end at full run (vx 285), drops 178 px, lands on bank #17 377-599 @2604 at x 595 (4 px from its lip, still vx 285: the carry was
about 106 px, as offEndHurts reckons it) and runs straight on off the lip into bed #20 599-693 (t 178.13). The look under the end sees
only #17 (every point of the carry is over the bank), so the end reads clear. A person walking off there lets go of the stick and lands
mid-bank, or steps off the shelf's other end (309, onto #124 / #17) and walks to the lip to jump the bed.
Proposed (next box, test first): offEndHurts reads to the carry PLUS his landing run-out (PHYS.maxRun^2 / (2 * PHYS.groundDec), 12 px)
and half his body, so a landing within that of a lip over a bed counts as the bed; toy: shelf 309-489 at -178 over bank 377-599, bed
599-693, bank 693-902, the way on right across the bed: RED expected on 66929f56e (child into the bed), then GREEN; the replay on the
real 3-1 (D170) before it lands, since every widening of the look can flip more ends (my own red above).

## 5. What was NOT done (the box: 28 minutes)
- Cause C (pool-drop seam route), cause B (pad pause re-arm: read only, next step 2), cause A (the light's wake time), the dip label.
- castBots x40 both settings on the kit head (no hash named; my replays are the 24 life runs on Normal only, TAIL-31-e's tree).
- tierBots: NOT RUN. The change cannot reach 1-1 by code (downEnd returns 0 before anything else on a stage whose tower flow is not
  'down'; placeOf only adds row fields, and tierBots does not use castRun), but that is a reading, not the run.
- The suite shards, the CI tool line, the lock, ciTests.known: NOT RUN. NOT FROZEN.

## Polish check
- No screen changed (a bot and a tool's rows). No still taken: the bots' shapes are named by piece span and y in the rows.

## Learned
- A safety look belongs on a decision's ANSWER, not on one of the reads that make it: downEnd has two reads for the same end (endOf
  and dx), and a look on one made him flip at the 8 px line between them.
- 'Nothing under' is not 'a gap' on a down tower: the wall band and a turn vine's shaft have nothing under them by design. A rule about
  gaps must say what a gap is (a hurt piece or the kill line), never 'no wood found'.
- A row field that names things from the stage needs its plant to include the stage's odd shapes (a section with no pieces list):
  the toy passed and every real row threw. Run one real row before the x40.
Lessons applied: D170 (judged by the replay on the real 3-1, which found my own red), D168 (importer tests on the changed files, late),
D167 (checked the bot is identical on both trees with git diff before trusting the scratch tree), CI #93 (every number has its counts
line or says RUNNING), D15/D151 (no pin moved; no test or rule changed to pass: the toy wall matches the lay).

## LATE COUNTS (landed after the line; stamped Mon 11/30 1:01 PM ET)

Importer tests on 66929f56e (castBots.test.ts, src/game/gen2/darkBots.test.ts, tools/inspect/firsttimer.test.ts,
src/game/firstTimerBot.test.ts, one run, concurrency 1): '# tests 82 # pass 82 # fail 0', EXIT 0 (importers-66929f56e.txt).

The 24 life runs, Normal, BEFORE (a605804ff bot) -> AFTER (66929f56e), castBots' own lines:

| bot | PASS | lives (all 'pit') | lives by piece BEFORE -> AFTER | runs identical |
|---|---|---|---|---|
| child (5) | 1/5 -> 1/5 | 7 -> 3 | #20: 7 -> 3 | 0 of 5 |
| middle (6) | 0/6 -> 0/6 | 8 -> 8 | #20: 7 -> 7, #39 (s11, seed 38): 1 -> 1 | 3 of 6 (the other 3 differ only in time) |
| expert (13) | 1/13 -> 1/13 | 16 -> 16 | #20: 16 -> 16 | 7 of 13 (the other 6 differ only in time) |
| total | 2/24 -> 2/24 | 31 -> 27 | | |

So the end-choice fix (cause L as TAIL-31-e traced it) takes 4 of the 31 lives, all child's. THE MAIN CAUSE IS THE SECOND SHAPE (§4):
expert seed 1 (frame trace on 66929f56e, t 141.5-142.5): off the turn vine's catch shelf #73 291-471 @2424 (vine 379 2251-2424) he walks
off its RIGHT end at vx 268, drops 178 px, lands on bank #17 359-581 @2602 at x 577 (lip 581) still at vx 268 and runs on into #20
(t 142.47). The shelf's end is 110 px short of the bank's lip and his walk-off carry is about 106 px: a full-speed walk-off lands on
the lip. Child seed 17 the same (#75 -> #17 at 595, lip 599). Expected to be most of the 26 lives on #20 still standing; the 26 not
yet each traced to the frame (2 traced: child 17, expert 1).
It is the BOT (a person lets go of the stick off the shelf, or stops on the bank and jumps the bed); the lay is fair but tight (a
110 px bank under a shelf end over a drawn bed). NOT sent as a level defect.
NEXT BOX, first: the run-out look (§4, item 0): offEndHurts reads to his carry plus his landing run-out and half his body, so this
landing counts as the bed; or, closer to what a person does, in the air off a walk-off he lets go of the steer when the carry would
take him past the lip of the wood under him (PHYS.airStop). Toy from seed 1's s5 (#73 291-471 @-178 over #17 359-581, bed 581-677,
#18 677-881, the turn vine at 379 down to #73): RED on 66929f56e (every Normal bot into the bed, expected), GREEN, then these 24 runs
again (D170) before the x40.
