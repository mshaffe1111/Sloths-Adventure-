# ENG-31FIX: 3-1's lay fixed in the engine, the release line's reds (branch t-eng-31fix, base origin/t-eng-reds eeab43867)

## EXACT NEXT STEP
**STOPPED AT THE LOCK, waiting for the lead's word.** Then: ONE re-prove of 3-1's list (`tools/engine/seedlist.ts`: 100 seeds, `--check`
100/100 both settings, finish probe refused 0, the stand-in re-picked by the list's own rule), then re-run w3.test.ts (4 of its tests
read listed rolls the new lay refuses, below) and the listed layouts' draw check. Three rulings are open with the lead:
**D** (below), **stageQuality :180** (8:38 AM message), and whether the 12 refused list entries are replaced by the re-prove (my call: yes).
Everything in this file is CHECKED by me (ENG-31FIX) unless it says REPORTED; logs are in `logs/`, probes in `probes/`.

## What changed in the engine (file:line on the head)
| job | change | where |
|---|---|---|
| C | HEAD ROOM: no catch lies closer than his body under a tall piece's underside (the engine walls him on a block 50 px+, physics.ts blockBeside) | `src/game/gen2/tower.ts:808` (`under`, read by `cramped`) |
| C | A SEAM IS NO JUMP to wood that passes over it: a gap of 21 px or less (SLOT.walk), wood above its lip | `tower.ts:830` (`overGap`) |
| E | A section's DROP COLUMN is kept clear: under his step off a drop's lip, from the lip's level down to a landing in view, as a hurt bed's column is | `tower.ts:565` (`dropColumns`), `:500` (into `keepOut`) |
| F | the trunk top's hollow glow is baked once (two pictures, added at 1-k and k): no gradient in a frame | `src/game/w3CapsArt.ts:107-158` |
| B | a plant switch on the bot, `noGlowJump` (as its other dark plants are) | `tools/inspect/firsttimer.ts` (FirstTimer; the one read of glowJump) |
| D | `tools/engine/starved.ts` (new): each listed stage's bricks and how many of its list's rolls lay each | counts only; D lands no engine change |

## The lock (the brief's step; engine code d2f285f59, unchanged since)
`lock: wrote 816 builds of 102 stages` on eeab43867 and TWICE on d2f285f59, the two runs byte-identical (cmp).
`lockdiff: 816 builds of 102 stages: identical 808, threw-on-base-builds-now 0, threw-on-both 0, built-on-base-throws-now 0, CHANGED 8, missing 0`.
Every changed build: **3-1 normal 1, 2, 3, 4 and 3-1 easy 1, 2, 3, 4**. Nothing else moved. (logs/lockdiff-eeab43867-vs-d2f285f59-run1.txt, -run2.txt)

## Each job
**A. The rulings.** (1) zones.test: where a listed or direct stage's own data declares its world's kind, 1+ zone of it is laid:
`# tests 20 # pass 20 # fail 0`, `ZONES counts: 1 ... 3-1 spore 3`; planted (3-1's spore zones taken out): fails by name. (2) w3Teach32
lays every layout of DIRECT_LEVELS['3-2'] with layDirect: `TEACH32 counts: 1 layout(s) x 2 settings = 2 builds ... 0 misses`, 2/2.
(3) stageQuality :85: a builder holding 1-2 stages of a world is a fragment, the world read WHOLE; the 6 s line and every old planted
assertion unchanged, one planted test added; both reads printed (`GROWTH World 3 -> 4 ... whole 173.0 -> 174.3 JUDGED; old 180.5 (8) ->
174.3 (9)`). It also moves World 1->2 and 4->5 to the whole read: both printed. Whole file `# tests 25 # pass 24 # fail 1`.
(4) **:180 STOPPED, still RED:** gen2 and direct stages carry NO `lanes` field (41 + 1 stages, ABSENT), so they cannot be counted; and
every stage counted with the strict '>' is `ordinary 35 reversed 36` (logs/forks-eeab43867.txt). Not touched.

**B. NOT one cause, and not all thorn.**
- lureBots x6: DIRECT-32, not thorn. 3-2 is a direct level, so the toy's runs played the hand-made 3-2. OLD-FACT: 3-2 is taken out of
  the registry for the file (as w3Lure/w3Noise do) and every run asserts it played the roll. `# tests 7 # pass 7 # fail 0`.
- w1Chain :171: thorn 411f3f598 keys the walled hollow on WorldManifest.pitPainter; the toy named World 1's thorn row and no painter.
  OLD-FACT: the toy copies w1World()'s painter. `# tests 7 # pass 7 # fail 0`, assertions unchanged.
- darkBots: see "Tests I edited" (four pinned places, found by shape). Whole file: PENDING, logs/darkBots-<head>.txt.

**C. Red 11.** towerWallOn `# tests 10 # pass 10 # fail 0`: BOTH fixtures (the kit's Easy 2 and list entry 79), the two direct
head-room tests kept and run on both. The cost, measured on 3-1's 200 listed builds (probes/build31.mts): the base lay answers 3-7
ends PER BUILD with wood 11-58 px under a 90 px bank's underside (probes/illegal.mts); with the bare rule 15 builds refuse. The seam
rule recovers 6, the lead's Easy 3 among them (towerCrack.test `# tests 4 # pass 4 # fail 0`, RED 2/4 without it). Two mend remedies
I tried (a run-on inside the mend, a joined run re-heighted) recovered nothing more and are NOT on the line.

**D. NEITHER the pick nor the kit's number: STOPPED for a ruling, nothing landed.** `STARVED counts: 18 listed stages, 307 bricks, 26 laid
on 2% of their stage's rolls or fewer`: 16 kits none; 1-1 22 (none is a candidate on its raw rolls: not the pick); 3-1 4. The pick's
nearest-first sort starves ONE brick in 18 kits, w3-root-down (candidate 26, drawn 20, picked 2, lost to a nearer difficulty 18:
logs/pickTrace-3-1.txt). But laid, it is refused every time: seeds 1-40, on 8 seeds, kept 0 ('the first climb-down is not an
introduce'); with the stone-bank foot its twin got and a pick that draws one fewer, still refused and the 12-seed yield fell 5 -> 3
(logs/rollSeeds-D-trial.txt). w3-cap-down is not starved by the pick (picked 9 of 24): every Normal roll that lays it is refused by the
tower, 12 of 12 forced replays, same on the base ('a blind running walk-off ... 463 px': the run back off its lip is thrown by its own
cap; logs/swap-capdown*.txt). So w3Tower tests 4 and 5 stay RED: logs/w3Tower-d2f285f59.txt (PENDING).

**E. The drop column.** The dead ends are ONE shape: the lay's wood under his step off a brick's drop lip (level with it and joined:
seed 225 Easy; 6 px under it, 15 px off: seeds 12 and 6 Normal; 113 px under: seed 9 Normal). towerDrop.test `# tests 7 # pass 7 #
fail 0` on two real lays + a plant; RED 4/7 on the old lay, by name (logs/towerDrop-RED-6a1ad84fa.txt). As the list judges raw seeds
(probes/rollSeeds.mts): 1-12 with C alone kept 7, 3 'no way to the exit'; with the column `ROLLSEEDS counts: 14 seeds, 9 kept` (1-12,
225, 200), **0 'no way'**, 225 KEPT; all 5 refusals are the introduce rule. My first form (the lip only, 90a079d19) made a new dead
end on seed 9 and is replaced.

**F. The gradient.** Listed layout 9, `PERF_LAYOUT=9 DRAWCHECK_SCENARIOS=3-1,3-1-sky`: BEFORE `✗ 3-1-sky port gradients 3.00 > limit 2,
FAIL: 1 breach(es)`; AFTER `gradients 0.00` x4, `PASS (209 s)` EXIT 0. Pictures: stills/trunktop-{BEFORE,AFTER}-{up,side}-{weak,strong}.png
and the 4x sheet trunktop-hollow-before-after-4x.png (opened). On base + only this change the upright screen differs ONLY inside the
hollow's 64 px box, by 3 of 255 at most; sideways the whole frame carries a run-to-run tint (9 of 255 in the crop), not the glow.

## What the re-prove will meet
`BUILD31 counts: 200 builds, built 188, threw 12` on the head: list entries Normal 28 61 69 94 96 and Easy 11 44 50 73 76 91 99 are
refused BY NAME (5 are one shape: Easy's thorn storey, a bridge whose running walk-off overshoots the last bank down the turn vine's
column, the only height for wood squeezed between the 300 px view and the bank's underside). They are the lay's guarantee working; the
re-prove replaces them. Closing them is its own engine box.

## Tests I edited (old | new | why not weaker)
| test | old | new | why not weaker |
|---|---|---|---|
| zones.test :76 | zones >= the recipe's count, every zone of a declared kind | the same, AND where the data declares the world's kind, 1+ zone of it | added |
| w3Teach32 test 2 | generateStage (layout 1), both settings | every layout of DIRECT_LEVELS['3-2'] by layDirect, and the loader's stage is layout 1 | all layouts, same bar |
| stageQuality growthBreaks | two worlds of different kinds: each builder's stages where both hold 3+ | a builder with 1-2 stages is a fragment: that world is its other builder's, read whole | the 6 s line and all 9 old planted assertions unchanged; 6 planted added. PLAINLY: World 1->2 and 4->5 are now judged whole (both reads in the log) |
| towerWallOn | one fixture, 3 tests | two fixtures x (3 + 2 direct head-room tests) | added |
| towerWallNormal | fixture: the kit's 3-1 Normal 15 (the old walled storey, 248 px banks), 'Normal and Easy lay it clean' | fixture: list entry 3's Normal build (found by this file's own shape), the same 3 tests; the OLD fixture: refused by name on both settings, the miss a bank's end | PLAINLY: the old fixture can no longer be laid (its bank end's only catch was 39 px under the bank); it is asserted as that |
| towerMend 'clean' | the first lay pinned, piece for piece | the same pin with one piece moved, [581,1300,180] -> [579,1344,172] (the seam rule) | FIRST == OUT shown by a no-mend run (logs/towerMend-clean-first-eq-out.txt) |
| towerBeds (2) | every solid above the bed whose edge lines up is a lip; exactly 2 | the nearest such solid on each side; both must exist | the three rule assertions unchanged; a seam in the lay's run 126 px over the lips no longer counts as a lip |
| w1Chain :171 | toy: World 1's thorn row | + World 1's pit painter (asserted equal to w1World()'s) | assertions unchanged |
| lureBots | plays LURE_TOY through the loader | 3-2 out of the direct registry for the file; each run asserts it played the roll | added |
| darkBots hop rim | Normal roll 4's rim at (808, 5980) | the first hop rim (light asleep, 160 px run-up) of roll 4, then 1-12, where the planted bot (noGlowJump) goes over dark; there the bot as he is goes over none | the plant is run by the test itself now |
| darkBots :611 finder | a run with exactly one end walled | the same, and its other end is not at the tower's side (offEnd null) | the left-out runs are printed; the kid test still walks them |
| darkBots :680 | roll 22's end at (699, 5658) | the first end that is two rims with two lights, the met one asleep (roll 22, then 1-40); same scenario, same assertion | by shape |
| darkBots :706 | roll 19's dip at y 8689 | the first child Normal dip the shape finder (lipShape) finds; the same two assertions | by shape; the planted half is the next test's |

## Found, not mine
- 3-1's kit holds two bricks that can never be listed as built: w3-root-down (the introduce rule) and w3-cap-down (Normal). See D.
- drawImageScreens on 3-1-sky upright, layout 9: 7.23 (base) -> 7.43 on my head (limit 7.5). The lay moved that layout (C); the two
  small glow pictures add about 0.02. The sky's own cost is ENG-SKY's lane; the layouts' sweep after the re-prove will say.
- The 'first climb-down is not an introduce' rule refuses 5 of 14 raw seeds on its own: the largest single cost in 3-1's yield.
- timecheck: not run (it refuses a shallow clone).

## Learned
- Measure a lay rule on the 200 listed builds AND on raw seeds as the list judges them before believing it: my first drop rule fixed
  its fixture and made a new dead end two seeds away.
- A found-by-shape place must be one where the plant bites. The first rim that fit the shape was green with and without the skill.

## Clock and cost
Started 8:34 AM ET Sat 12-05. Checkpoints to the lead: 8:38 (the :180 stop), 9:12, 10:32, 10:42 (the lock). Cost: see the end of the file.
