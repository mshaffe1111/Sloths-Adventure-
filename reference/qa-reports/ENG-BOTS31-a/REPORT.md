# ENG-BOTS31-a: the bots on DOWN towers (3-1): the wall-band turn vine, and the lives in a thorn bed

EXACT NEXT STEP (stamped Mon 11/30 11:41 AM ET): NOT FROZEN. Two plant reds are MINE (green alone on 0060fbd26): src/game/gen2/darkBots.test.ts:602 (noLevelRead, child Normal roll 2's dip lip x 458 y 6602: 'stuck at the dip's lip ([])') and :849 (noWokeWait, child Easy toy roll 23, rim x 876 y 5509: gaveUp '[]'). Both pin a place on a drafted 3-1 roll; with this branch's bots the child's run no longer reaches that place the same way. Next: FT_FRAMES each plant run (roll 2 child Normal noLevelRead; roll 23 child Easy noWokeWait) on cef58fe2e vs 0060fbd26, find where the run now differs (the wall-band turn or the bed crossing, by y), and either re-pin each plant to a roll/shape where its skill still decides the outcome (RED with the skill off, GREEN on; D151: by property) or, if the new bots made the skill's place unreachable, say so to the lead before touching the test (law 22). Then the late counts below; FREEZE only on a head with every shard green. One fact for :849, head only: the plant's run (child Easy toy roll 23, noWokeWait, cap 130) is near the rim x 876 y 5509 for 1 frame, gives up nothing, and is next stuck at x 594 y 6520 'in a dip 217 px deep, a drop of 182 px ahead, the way on is 182 px down' (so he now passes that rim, and a NEW dip stall stands lower down: trace it too). My base side of that probe is NOT valid (it mixed the main tree's darkHarness with the base tree's bot); re-run it from inside the base worktree.

Branch t-eng-bots31 from t-eng-w3 0060fbd269270debbc506a39c517336cdb40d538 (by hash). 3-1 seen through a scratch tree of
b64e880403e53e113d0cccb08dd5770f9929e800 (3-1's head; 0060fbd26 is its ancestor) with this branch's two bot files applied, `cmp` equal.
Changed: tools/inspect/firsttimer.ts (downEnd), tools/inspect/towerRoute.ts (dropTo), tools/inspect/castBots.test.ts (two plants).
No game code, no stage data, no rule or test bar changed: `git diff --stat 0060fbd26 HEAD -- src` is empty.

## 1. The turn vine in the wall band (the top stuck reason on 3-1)

WHERE HE STOPPED, NAMED: not GRAB_REACH, not a wall. tools/inspect/firsttimer.ts `downEnd` (the seam rule, the `ledgeEnds` block
under 'a hop across is no way down'). Seed 12 child Normal, y 6421: his bough is platform 42 (x 70-532), joined FLUSH to the wall-band
piece 98 (x 0-70); the turn vine (x 44, 6421-6768) stands on 98. `downEnd` reads the route's point at the vine (44, 6444) as a point
"past his own piece's end but under that run" (own end 70, run end 0) and, by the seam rule, sends him to whichever END of the whole
run the way later comes out past: the far end (532). Traced (scratch-only debug line, not committed): t 269.97-270.03 dir -1 (to the
vine), t 270.07 at x 124 `end 1` (downEnd turns him right), he coasts to x 100 and stands, 56 px from the vine, until rescued.
The rule's own note says a climb vine down is the way off (its `downVines`); the seam branch never asked it.

FIX (the bot's skill, every down tower, no stage's numbers): a point at a climb vine down returns its direction before the seam rule
(`|| downVines.some((v) => Math.abs(v.x - at.x) <= 12)`). No reach widened.

PLANT (castBots.test.ts 'a way down: at a turn vine in the wall band, joined flush to his bough, ...'): every bot (kid, adult, child,
child Easy, middle, middle Easy, expert), thumbs 1-3. On 0060fbd26: RED 21/21 by the same stall ('never down the wall-band vine to the
storey (last on 9001 by x 117-159)'). After: GREEN.

ON THE REAL 3-1 (seed 12 child Normal, scratch tree, frames): t 256.87 he steps onto the band piece (98), walks to x 20, t 257.87
presses down and climbs down the vine at x 44 to 6768. Before: stood at x 100 from t 270.2 to a rescue.

THE LAY QUESTION (pipeline.ts:2335 tipOf; should the turn vine stay out of the wall band?): NO change asked on REACH. The band piece is
flush with his bough at the same height, so a walking player reaches x 20 (the frames above) and the vine at x 44 is within GRAB_REACH
54 from anywhere on x <= 98; the down press takes it. The stall was the bot's route reading, not the lay. NOT checked: how the vine
reads drawn over the band's wall art (no still taken: the CPU went to the x40). If it is hard to see, that is the lay's question.

## 2. The lives (Normal) at w3-31-shaft-drops / thorn-gaps

WHY THE ENGINE COUNTS A LIFE THERE, NAMED: it is NOT a 'soft' fall. The hollow under seed 31's gap x 411-501 (y 5757) is a THORN BED
by the kit's own data: src/game/gen2/worlds/w3.ts:445 (w3-31-shaft-drops, piece c: `place: { kind: 'jump', ..., gapPx: [88, 96],
hurt: true }`) -> src/game/gen2/pipeline.ts:3070 `fp.pit = 'hurt'` (platform 46, x 411 y 5919, 90x90) and :3082
`heartFalls.push({ x0, x1, y: floor })` with no `soft` on Normal. The engine (src/game/engine.ts:2961) fires `heartFall` when his feet
reach that line: ONE heart, set back to his take-off ledge (:8754-8773). Only when that heart is his last does :8768-8769 call
`loseLife('pit')`. So no single fall costs a life; the bot fell in again and again (seed 31 child Normal, frames on b64e88040: 9 landings
in the bed, t 165.2, 168.6, 172.0, 174.8, 179.5, 182.8, 188.2, 193.6, 196.1), and every third heart was booked as a 'pit' life.
The 'soft' in TAIL-31-c came from gen2.falls: src/game/gen2/pipeline.ts:4370 types every non-water gap `g.soft ? 'soft' : budget.pit`
and never reads the bed, so the list says 'soft' over a hurt bed. Reporting only (the engine never reads falls for harm); NOT changed
(it would move 3-1's data and every stage's lock). Owner question for the lead below.

WHY HE FELL IN, NAMED: the bot's tower route led him INTO the bed. tools/inspect/towerRoute.ts dropTo: at the end of the bank toward the
way on it took the first wood under (hi + 30), and the bed is wood (`wood` = every non-fragile, non-bouncy piece, :74). Seed 31's route
corners on b64e88040: (403,5757) -> (441,5919) (the bed) -> (878,5992). He creeps to the lip and walks off, no jump, every pass.
A person jumps the 90 px gap to the far bank (501-684) and drops off its end to the storey (696-878, 5992).

FIX (the bot's skill, down towers only: dropTo runs only on a down flow, towerRoute.ts:61 and :139): a thorn bed is no landing; and when
past the end toward the way on there is no landing or a bed is the first thing under it, with wood at his height across a gap a plain
jump spans (ACROSS 130 px), the way goes across first. Seed 31's corners after: (403,5757) -> (525,5757) -> (676,5757) -> (714,5992)
-> (870,5992).

PLANT (castBots.test.ts 'a way down: a gap at his height over a thorn bed is crossed (a jump), never dropped into'), 3-1's shape with
no stage numbers, a floor under the whole hollow. On 0060fbd26: RED ('a corner in the thorn bed's hollow: (403,500) -> (441,662)', the
real stage's exact drop). After: GREEN. castBots.test.ts whole file: 18/18.

## 3. castBots x40 on 3-1, both settings, the three bots

BEFORE: TAIL-31-b's run on the same head b64e88040 with the base bots (firsttimer.ts and towerRoute.ts are byte-identical between
0060fbd26 and b64e88040; the runs are seeded and replay exactly, tierBots.test's premise), origin/t-tail-31b
reference/qa-reports/TAIL-31-b/castbots-3-1-b64e88040.jsonl:

| bot setting | pass | rescued runs (rescues) | lives (cause) |
|---|---|---|---|
| child normal | 3/40 | 37 (163) | 55 (pit) |
| child easy | 0/40 | 40 (218) | 0 |
| middle normal | 0/40 | 40 (253) | 33 (pit) |
| middle easy | 0/40 | 40 (268) | 0 |
| expert normal | 0/40 | 40 (258) | 32 (pit) |

AFTER (this branch's bots on the scratch 3-1, `GEN2_DRAFT=3-1 npx tsx tools/inspect/castBots.ts --stage 3-1 --seeds 1-40 --bots
child,middle,expert --setting both --par 3 --rows after2.jsonl`; rows committed here as castbots-3-1-after.jsonl):

NOT IN at the line: the run (started 11:30 AM ET on 4 loaded CPUs) was still going. Its table goes to t-eng-bots31-late.

## Gates on the head cef58fe2e

On cef58fe2e (the two fixes and both plants):
- `npx tsc --noEmit -p .`: exit 0. `npx tsx tools/engine/generalitycheck.ts`: 'generality check: 68 engine files (227 exempt under the
  engine folders), 26 literals, 26 known' PASS.
- `npx tsx --test tools/inspect/castBots.test.ts`: tests 18, pass 18, fail 0 (the two plants among them).
- `npx tsx --test tools/inspect/tierBots.test.ts`: tests 9, pass 9, fail 0. The 200 calibration runs replay exactly as committed and the
  child/middle/expert still match the testers on 1-1: no recommit (BOTS.md:11-12). Expected: both changes run only on a down tower
  (downEnd returns 0 unless gen2.tower.flow is 'down'; dropTo is called only on a down flow, towerRoute.ts:61, :139), and the only
  down-travel stage is 3-1 (src/game/gen2/worlds/stageTable.ts:96).
- Every test file importing firsttimer.ts or towerRoute.ts (30 files, the pre-freeze set, D168), whole, concurrency 1: at the line 77
  top-level results, 2 'not ok', both in src/game/gen2/darkBots.test.ts: :602 and :849 (MINE, above: green alone on 0060fbd26,
  `--test-name-pattern` on a worktree of 0060fbd26: tests 2, pass 2). The run was still going at the line; its totals are late.
- STILL RUNNING at the line (started before it; counts go to t-eng-bots31-late): the castBots x40 AFTER (table above), the suite in 3
  shards (sequential, deploy.yml's file list with --test-shard=i/3), the CI tool line (gates.yml:157 verbatim), lockall --layouts 16
  (--out on a worktree of 0060fbd26, --check on this head; `git diff --stat 0060fbd26 HEAD -- src` is empty, so every stage is expected
  byte-identical), the 16 ciTests.known files on both trees (head, then 0060fbd26).
- NOT run: the 16 MiB build, chunk/art/draw/clip checks, paintcheck: no src, art or data changed.

## Owner questions for the lead
1. gen2.falls (pipeline.ts:4370) lists a thorn-bed gap as 'soft' (or the world's pit kind): every reader of `falls` (TAIL-31-c, the
   lead) was told a hurt bed was a soft fall. Fix in the pipeline would move stage data and the lock: the lead's call when.
2. A thorn bed's last heart is booked `loseLife('pit')` (engine.ts:8769): the bot tables then say 'pit' for a life that was hearts run
   out in a thorn bed. A cause 'hurt' (or 'bed') there would make the tables say what happened; a counter change, so the lead's call.
3. The design line 'no fall in 3-1 costs a life': a thorn bed costs a heart per landing, and the third is a life on Normal. That is
   the Designer's rule as the engine has it (World 8's 'hurt, then cost a life'); if 3-1 means never a life, it is a rule change, not mine.

## Polish check
No screen changed (bot tools only). What I looked at, as a player would see it: the real 3-1 frames on seed 12 (the turn) and seed 31
(the bed), above. One rough spot, named not fixed: at the wall-band turn he walks PAST the vine to the wall (x 20) and pushes against
it about 1 s (t 256.87-257.87) before pressing down. It takes the vine every time in the plant; a person would press down at the vine.

## Learned
- A stop named 'out of reach' was a steer that turned him back: trace the steer's own branch (dir, end) at the frame before guessing.
- A bed is laid as a solid piece; any route reader that takes 'the first wood under' must skip `pit: 'hurt'`. A list called `falls`
  is not the harm map: heartFalls and the piece's `pit` are.

## Lessons applied
D15/D59 (test first: both plants RED on the base by the stall itself before the fix), D92/D168 (every importer test file of the two
changed sources, run whole), D151 (no roll pinned: the plants are shapes; seed 31's and 12's numbers are only in this report), D170
(the bot fix judged on the real 3-1 by castBots, not by its toy), CI #93 (every claim carries its counts line or is marked NOT run).

## LATE COUNTS (gates started before the line, finished after it; on cef58fe2e, 3-1 on the scratch tree b64e88040 + the two bot files)

castBots x40 on 3-1, both settings, the three bots. BEFORE = TAIL-31-b's rows on b64e88040 (base bots); AFTER = this branch's bots,
rows `castbots-3-1-after-cef58fe2e.jsonl` (200). 'Wall-turn shape' = a stuck line 'the way on is 90-99 px down' at x < 200 or > 1080
with no dip named (TAIL-31-c's family 1 by shape).

| bot setting | pass B -> A | rescued runs B -> A | rescues B -> A | lives B -> A (cause) | stuck lines B -> A | wall-turn shape B -> A | dip lines B -> A |
|---|---|---|---|---|---|---|---|
| child normal | 3/40 -> 7/40 | 37 -> 33 | 163 -> 71 | 55 -> 4 (pit) | 203 -> 106 | 42 -> 0 | 99 -> 83 |
| child easy | 0/40 -> 12/40 | 40 -> 28 | 218 -> 68 | 0 -> 0 | 249 -> 92 | 51 -> 0 | 69 -> 50 |
| middle normal | 0/40 -> 8/40 | 40 -> 32 | 253 -> 62 | 33 -> 2 (pit) | 259 -> 84 | 111 -> 0 | 92 -> 63 |
| middle easy | 0/40 -> 8/40 | 40 -> 32 | 268 -> 81 | 0 -> 0 | 287 -> 131 | 116 -> 0 | 77 -> 73 |
| expert normal | 0/40 -> 4/40 | 40 -> 36 | 258 -> 73 | 32 -> 2 (pit) | 267 -> 94 | 104 -> 0 | 102 -> 67 |

Every fail is still 'shrine rescued' (none ends short of the shrine). Lives left (Normal): child seeds 1 (2), 17 (2); middle 3, 17; expert
1, 17 (one each): 8 lives on seeds 1, 3, 17, NOT traced. The top stuck places now are dips: 'in a dip N px deep, the way on is N px
down' at x 600-799 (46 lines), 200-399 (39), 800-999 (37), 400-599 (32), NOT traced (TAIL-31-c's family 2; with family 1 gone they are
the stall). 3-1 is far from the bar: 4-12/40.

Other late gates on cef58fe2e:
- Importer test files (all 30 + castBots.test): tests 318, pass 314, fail 2, todo 2. Fails: darkBots.test.ts:602 and :849 (MINE, the top
  of this report). Todos: w1Arc19.test.ts:191 (R-165.312) and the chase-bots todo (both `# TODO`, as on LANDER-e's line).
- CI tool line (gates.yml:157 verbatim): tests 357, pass 356, fail 0, todo 1 (chase bots).
- lockall --layouts 16: `--out` on 0060fbd26 'lock: wrote 3264 builds of 102 stages'; `--check` on cef58fe2e 'lock: 102/102 stages
  unchanged' (exit 0).
- The 16 ciTests.known files, each alone, on both trees: head 100 pass / 14 fail, base 0060fbd26 100 pass / 14 fail; the 14 'not ok'
  lines are identical (diff empty): stumps 1, support 1, validate 5, world1 7. Inherited, as LANDER-e's 'dark files 100/14'.
- Suite in 3 shards (deploy.yml's file list, `--test-shard=i/3`, concurrency 1, run one after another):
  - shard 1/3: tests 1403, pass 1401, fail 2, todo 0. The 2 fails are darkBots.test.ts:602 and :849 (MINE, above).
  - shard 2/3: tests 1497, pass 1495, fail 0, todo 2 (w1Arc19.test.ts:191 R-165.312; the 4-3 real-engine todo).
  - shard 3/3: NOT COMPLETE. The run was stopped at its 2-hour background limit (the longest allowed, so not restarted) with 884
    'ok' and 0 'not ok' so far; no totals line. LANDER-e had 1354/0 (1 todo) on its head. Shard 3 must be run again (in parallel or
    as its own task) before any freeze.
