# The 2-hour level: how it is done, what it takes, how it is always done (R-165.590; Matt 11-28)

Owner: the lead. Written 11-28 from MEASURE-1127 (5 levels, 219 boxes, 129.7 helper-hours, $1,425.56) and the 11-27 night's
evidence (CI #115-#119). Every level from 3-1 on is run and measured against this page; the page changes only by the retro rule (end).

## 1. What the numbers say a level's hours are spent on (MEASURE-1127)
| Where the hours went | Share | What it looked like |
|---|---|---|
| Pieces (engine/kit) built or fixed | 54% (33% ahead of the build, 21% found mid-build) | ENG-DARK 20 boxes for 3-1; 2-8's meter, bots, flood and follow gaps each found mid-build |
| Merging and re-gating after a base moved | 18% | INT-R5-c 170 min; LAND-26 a-g |
| Tracing reds | 12% | 2-6 lost 9 boxes to reds; LAND-26-e 110 min on stale rows |
| Building the level itself | 10% | the part people picture when they say "build a level" |
| Gates re-run as their own box | 5% | |
Every box also starts at about 89k of context before it reads anything, and is at 215-272k by minute 25.
CONCLUSION: a 2-hour level is not a faster builder. The 2 hours can only be the 10%, so the other 90% must be finished BEFORE the
clock starts, or engineered away.

## 2. The line: four stations, one level at each, all moving at once
1. KIT (lane 2): build and prove every piece the NEXT level needs (bricks, sections, creatures, words, art), from its node string.
2. READY (lane 2, its last step): the entry gate below. A level that is not READY does not start its clock. No exceptions.
3. CLOCK (lane 1): the level is laid and polished from proven pieces in 2:00 (section 4).
4. SHIP (lane 1's last 30 minutes, gates split across tails): land, Matt's test link, debrief.
Lane 3 (engine) fixes only what KIT or READY found, ahead of the clock. Never on the clock.
When the line is full, a level leaves SHIP every 2-3 hours of wall time while the next one is in KIT.

## 3. READY TO BUILD: the entry gate (all must be true, each checked by a tool, recorded with its hash)
- R1 The level's WHOLE node string rolls clean through the real pipeline: 8 seeds x both settings, every beat PROVEN, 0 refusals
  (rule 23, level.md:29; the roll file committed with the hash it rolled on).
  R1 is read from the pipeline's own refusal list (gen2.errors, the verdict lines), on the REAL stage row (its codeString = the
  design string), never from 'it did not throw' or a probe config (11-28: box l's probe printed throws only, '15 build' read as
  clean; the real row then refused 9 of 16 and carried no node string).
- R2 Every piece it uses is LANDED on the line it builds from (a hash on that branch, not a work branch).
- R3 Its words (Dot, Pokey, tips) are approved by the story keeper and in the data.
- R4 Its art is cut, catalogued (inventory, world fit, scale against Pokey) and in the build.
- R5 The base is frozen: the branch the clock starts from will not move during the clock (lanes 2-3 land elsewhere).
- R6 The meter prices every piece (coveragecheck PASS with the level listed) and the bots can play its shape (a toy per new shape:
  2-8 had none for out-and-back or left-running, and that cost about 15 boxes).
- R7 Its packet exists: the level's design row, the targets (meter slot, the bots' bar), the stills to shoot.
A KIT packet lists one step per R item, R1-R7, in this order, each with the tool that proves it (the lead's miss 11-28: KIT-W3a-i's
packet left out R3's wiring of 8 approved lines; caught by the lead one minute after dispatch and sent as an addendum).

## 4. The clock: 2:00:00, phase by phase (the build member writes `date` at each line into the clock sheet)
| Phase | Budget | Done when |
|---|---|---|
| 0 Start | 0:00 | `date`; the frozen base hash; the READY record cited |
| 1 Lay | 0:15 | the level listed from proven pieces; tsc, generality, its own tests green |
| 2 Bots FIRST | 0:20 | castBots x40, both settings, every bot, at or above the bar (D171); else fix the LAY (never a piece) |
| 3 Polish | 1:00 | stills at phone size, upright and sideways, Normal and Easy, judged by the member then the lead; words on the page |
| 4 Freeze + one gate run | 1:35 | pre-freeze vs the landing base (D168); the lock with the key-set diff; 6 shards SPLIT across 2-3 tails in parallel; perf gates |
| 5 Ship | 2:00 | land; Matt's test link rebuilt; the debrief and its LEVEL-LOG row |
STOPS: a missing or broken PIECE stops the clock (the stop is recorded with its cause). The piece goes back to KIT or engine,
and the level waits or swaps with the next READY one. Fixing a piece on the clock is how 2-8 took 25+ boxes.
BOXES: the clock spans about 4-5 boxes of 28 minutes. Each hand-over must cost under 5 minutes: the clock packet's READ is the level's
packet plus the clock sheet only, never the method library.

## 5. Measured on every level (the clock sheet = its LEVEL-LOG row)
start / end of the clock; minutes per phase; every stop with its cause and minutes; boxes; cost; context at each hand-over; the bot
table; the meter against its slot; reds found and where they were born. The lead reads the sheet the same hour.

## 6. What kills the clock (each seen on 11-26/27) and the standing fix
| Killer | Fix in force |
|---|---|
| A piece found mid-build (2-8: meter, bots, flood, follow) | READY R1, R6; KIT builds toys for every new shape |
| Bots run late (2-8: 19 boxes, none) | phase 2 at minute 20; build boxes run bots FIRST (D171) |
| The base moving under the build (merges, 18%) | READY R5; one landing per level |
| Partial pre-freeze (2-9's 5 reds found a box late) | pre-freeze vs the landing base (D168) |
| Serial gates (90 min on one machine) | shards split across tails: 2-9 on 11-28 |
| Early hand-overs (89k start-up each) | hand over AT the line; lean clock packet |
| A fix that moves a shipped stage, judged late (the tower seams) | castBots on that stage in the fix's first box (D170) |

## 7. The retro rule (after every level, 15 minutes)
Compare the clock sheet with this page. Change ONE thing, the biggest phase overrun, with its evidence and its check. Write it here
and in level.md. A rule stays only if the next level's sheet shows it saved time.

## 8. The first trial: 3-1 (BUILD-31)
READY by 11-28 9 PM ET (KIT-W3a-g: tower + drop merged, the six-config probe, the whole node string rolled clean; R-165.580 fixed).
The clock starts at Matt's go on 11-29. PASS = clock at or under 2:00, bots at the bar, every gate green, landed, on Matt's link.
While 3-1 is on the clock, lane 2 takes 3-2 through KIT to READY (KIT-W3b-c: the root brick, the refusal lines).
