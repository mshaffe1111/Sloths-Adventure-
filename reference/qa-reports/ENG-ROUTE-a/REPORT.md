# ENG-ROUTE-a: the pacing tool reads a DOWN stage and a root creep truly

Clock: started Fri 12-04 12:15 PM ET. Base origin/t-eng-dropair 8b9b7279a. Branch t-eng-route. Logs: `logs/` (each ends `EXIT n`; a run
with no EXIT line is CUT, not a result).

## EXACT NEXT STEP
1. RULED by the lead, 1:00 PM ET: the fix stays held to stages laid as a way DOWN and to gen2-laid darks (B below); no read-ahead is
   counted (A below). Nothing else moves. Merge this branch as it is.
2. On the release line (t-w3), once ENG-THORN makes 3-1 Normal build and this branch is merged:
   `npx tsx --test src/game/rollGuard.test.ts` whole. 3-1's row must be green with no KNOWN entry. It is green today on the READY-31 line
   (origin/t-ready-31 b14816cd with this branch's three tool files laid over it): `logs/r31-rollGuard-31only-fix.txt`.
3. NOT RUN here: darkBots.test.ts (40 tests) and the 6-shard suite; sporeBots.test.ts gave no result (below). The release's full set
   runs them.

## What was wrong (CHECKED: probe on 3-1 Easy roll 1, `logs/quick-base-31easy.txt`)
The route model (tools/inspect/route.ts; pacing.ts computes no time, it reads the beats) took every link of the level check's graph as a
move he can make. The check links two ledges on reach alone: a deeper drop only reaches further, and nothing asks what lies in the fall's
way (levelCheck.ts:752-784). So 3-1's route was 5 moves: a drop through the log he stands on, then `hop (143,1772)->(216,10641)`, 8,869 px
through 30 storeys, priced as a hop along a floor (0.54 s). Three misses, all in the tool:
1. A link down was a move wherever the check linked it, and a fall had no fall cap (a 'hop' down cost no fall time at all).
2. A roof root lies over one walkable floor (pipeline.ts:3003), so the route walked under it at a run where the bots hang and creep.
3. FOUND on the way: the whole glowworm dark was one 0.8 s beat. He stands at every dark rim whose landing's light sleeps.

## What changed (no levelCheck, no stage, no floor, no KNOWN list)
- `tools/inspect/route.ts:102` `fallSec`: the model's own fall, held to PHYS.maxFall (950 px/s).
- `route.ts:141` `fallZones`, `:178` `vineZones`, `:198` `sweep`: where a fall off a ledge, or a leap off a vine, LANDS. The set of x his
  middle can have is swept down through every top under him: widened by what the check's own reach gains over that depth, held at the
  stage's sides and at a tall block's face, each top taking out the x he would land on, for good (he never comes back under wood he has
  fallen past).
- `route.ts:295`: on a stage laid as a tower that travels DOWN (gen2.tower.flow 'down', the property the bots already switch on,
  firsttimer.ts:2188): a link down is kept only where the fall lands; the stage's own laid way (towerRoute.ts corners, the way the bots
  fly) is the order he comes down in (`:431`, each corner a stop; one he cannot come to is passed by, never presumed, `:466`); a fall is
  priced by fallSec; a fall onto wood under his own ledge takes off at the ledge's end (`:658`), never through it.
- `route.ts:489` `heldRoots`, `:505` `creepRoots`: a walk under a roof root whose floor an animal that leaps holds (the bots' rootTake
  rule, read from proto.cast and the stage's animals) is one 'creep' at the root's speed. New move kind 'creep'
  (`beats.ts:145`, `lookalike.ts:91`).
- `tools/inspect/beats.ts:330-349`: on a gen2-laid stage, a stop at each dark rim whose landing's light sleeps, as long as the light takes
  to wake (gen2/dark.ts litAfter); a light an earlier stop woke costs nothing.
- `tools/inspect/routeFalls.test.ts` (new, 9 tests, toys only, 0.8 s) and its place on CI's tool line (`.github/workflows/gates.yml:157`).

## The proof (every line CHECKED by me unless it says otherwise)
| Bar | Result | Counts line and log |
|---|---|---|
| RED first | base red, fix green | `basered.mts` on 8b9b7279a `# tests 4 # pass 0 # fail 4` (`logs/basered-base-8b9b7279a.txt`: 12-floor toy tower 5.8 s where its walking alone is 37.8 s; 30-floor tower 8.0 s; the root creep 9.8 s where walk and creep take 14.7; two dark stops read as 0.8 s); on the fix `# tests 4 # pass 4 # fail 0` (`logs/basered-fix-2e94435be.txt`) |
| 1. rollGuard green for 3-1, no KNOWN entry | GREEN on the READY-31 line; CANNOT RUN on my base | t-ready-31 b14816cd alone: `# tests 1 # pass 0 # fail 1` (`r31-rollGuard-31only-base.txt`); with this branch's route.ts, beats.ts, lookalike.ts laid over it: `# tests 1 # pass 1 # fail 0` EXIT 0 (`r31-rollGuard-31only-fix.txt`). Those files and towerRoute.ts, dark.ts, tower.ts, levelCheck.ts are byte-identical between the two lines (`git diff --stat 8b9b7279a origin/t-ready-31` on them: empty). On 8b9b7279a 3-1 Normal does not build: CUT at 424 s, no result (`rollGuard-31only-2e94435be.txt`) |
| 1. 3-1's quick seconds | 3-1 Normal (READY-31 line), rollGuard's ten rolls: 6.7-7.5 s -> 120.2-135.2 s; under the 100 s floor 10 -> 0; all 'check', 0 presumed. 3-1 Easy (my base), ten rolls: 6.5-7.5 s -> 124.0-146.6 s; under floor 10 -> 0 | `r31-quick-base-31normal.txt`, `r31-quick-fix-31normal.txt`; `before-after-31easy.txt` |
| 1. beside a real bot, within Worlds 1-2's spread | NOT MET. Worlds 1-2 (8 stages, seeds 1-3): model / expert on Normal 0.67 to 1.64; model / middle on Easy 0.74 to 1.52. 3-1 Normal, model / expert: 125.2 / 269.1 = 0.47, 128.4 / 212.2 = 0.61, 135.7 / 232.0 = 0.58. 3-1 Easy, model / middle, 12 seeds: 0.41 to 0.71 | `model-w12-normal.txt` + `expert-w12.jsonl`; `model-w12-easy.txt` + `middle-easy.jsonl`; `r31-model-31-normal.txt` + `r31-expert-31normal.txt`; `model-31-easy-12.txt` + `middle-31easy-4-12.txt`. See A below |
| 2. no other stage's reading moves | 35 stages x 10 rolls (350 rolls): route hash identical 350 of 350, quick seconds identical 350 of 350 | `before-after-table.txt`: `COUNTS: stages 35, moved by more than 1 s on some roll: 0`, every row `10/10` same route, `+0.00 s` |
| 2. rollGuard whole | 35 of its 36 rows GREEN on my base at 2e94435be, run by world: Worlds 1, 2, 4 `# tests 27 # pass 27 # fail 0` EXIT 0; 3-2 to 3-9 `# tests 8 # pass 8 # fail 0` EXIT 0. The 36th, 3-1, cannot run here (Normal does not build): green on the READY-31 line, above. A first try with one pattern for 'all but 3-1' was CUT at about 600 s, no result | `rollGuard-w124-2e94435be.txt`, `rollGuard-w3-but31-2e94435be.txt`, `rollGuard-but31-2e94435be.txt` (CUT) |
| 2. pacing.test.ts and the inspector's route tests | `# tests 38 # pass 38 # fail 0` EXIT 0 (routeFalls, routeWalls, routeHumps, letGoBeat, lookalike, pacing, analyze) | `tests-inspect-2e94435be.txt` |
| 3. PLANTED: a cut tower reads short | the 30-floor toy reads 100 s or more; the same tower cut to 6 floors reads under 100 s and under a quarter of the full one | routeFalls.test.ts test 4, in the 38 above; `basered` test 2 |
| 4. tsc | EXIT 0 | `tsc-ee54bb1de.txt` |
| also | generality `26 literals, 26 known PASS`; ciTests `# tests 4 # pass 4 # fail 0`; knowncheck PASS | `generality-`, `ciTests-`, `knowncheck-ee54bb1de.txt` |
| World 3's root row (rootHarness.ts, the real kit) | Normal: the 1,600 px root was walked under (quick 169.3 s) -> crept 14473->16063 in 19.9 s, 20 dark stops, quick 199.5 s. Easy: 162.8 -> 185.5 s, 11 dark stops. READY-31's first-timer made 19 stands on this row | `rootrow-base-8b9b7279a.txt`, `rootrow-fix-2e94435be.txt` |
| bots that walk root rows | rootBots.test.ts `# tests 3 # pass 2 # fail 1` on base AND fix, output identical but for durations (inherited: READY-31 row 5); lureBots.test.ts file throws 'draft: 3-1 has no draft row' on both (inherited: row 4) | `rootBots-*.txt`, `lureBots-*.txt` |
| tierBots.test.ts (the bots' calibration walks the route's line) | `# tests 9 # pass 9 # fail 0` EXIT 0 on 2e94435be: all 200 calibration runs replay exactly | `tierBots-fix-2e94435be.txt` |
| sporeBots.test.ts | NO RESULT, CUT: on base and on fix alike it hit its 1,200 s limit with no test line written (`EXIT 124`, 0 test lines, the two logs the same). It lays 3-1; READY-31 row 6 has it red 7 of 7 on 0721eec5e. Not caused here, not judged here | `sporeBots-base-8b9b7279a.txt`, `sporeBots-fix-2e94435be.txt` |
| tools/difficulty + tools/validate | `# tests 100 # pass 95 # fail 5`; the 5 are tools/validate/validate.test.ts:216, :537, :547, :555, :568, the same 5 red on 8b9b7279a alone (`# tests 43 # pass 38 # fail 5`): inherited (that file is on ciTests.known.json, CI does not run it) | `tests-difficulty-validate-2e94435be.txt`, `validate-base-8b9b7279a.txt` |

## A. Bar 1's spread: NOT MET on 3-1 Normal (0.47-0.61 against 0.67-1.64). RULED by the lead, 1:00 PM ET: no padding
In one line: the expert's 3-1 runs are not clean (pass false, 3-4 rescues, 'loop 10' at the rims), so they are no fair yardstick.
OPEN ITEM for the engine line, not this job: the expert bot's rescues and rim loops on 3-1 (`logs/r31-expert-31normal.txt`).
The model reads a quick player who is never rescued and stands at a dark rim only as long as its light takes to wake. Every bot run on 3-1
is a troubled run: the expert on Normal ends `pass false` with 3-4 rescues and 54-63 dark rims crossed in 'loop 10'
(`r31-expert-31normal.txt`); the middle bot on Easy has 1 to 9 rescues on every one of 12 seeds, and the ratio climbs as the rescues fall
(the five runs with 1-2 rescues: 0.59, 0.67, 0.59, 0.62, 0.71; the runs with 7-9: 0.41 to 0.49). No clean bot run of 3-1 exists on either
line to compare with. The bots also wait the stage rule's read-ahead at each rim (dark.ts DARK_AHEAD: 1 s Normal, 1.6 s Easy); the model
does not count it, and by the lead's ruling it stays uncounted (it would add about 20-35 s).

## B. Scope. RULED by the lead, 1:00 PM ET: not now. LATER ITEM: "sweep + fall cap on every stage"
The lead's checkpoint (a) ruling expected the sweep and the fall price on every stage, and many stages to move. I measured that and held
the fix to down towers instead, because the route's LINE changes too, and the bots walk that line. It waits for a re-run of the bots'
calibration:
- sweep + fall price on every stage (an early cut of the sweep, before its no-threading rule; `logs/sweep-everywhere/table.txt`):
  4 stages move by more than 1 s (1-2 +2.15 s, 1-5 -2.00 s, 2-7 +3.10 s, 4-2 +2.28 s); the route's line changes on some roll of 17
  of the 35 stages (1-1 on 1 roll of 10).
- the fall price alone on every stage (`logs/pricing-everywhere/table.txt`): 0 stages over 1 s (most 0.48 s), the line changes on 4.
- no stage newly read too short and no route disappeared in either (the lead's ruling 1): under the floor 0 -> 0 on all 35, 0 routes
  'failed' in 700 rolls.
- an old test of this very fault is red on the base: validate.test.ts:537 ('he walks off an open end, never through it', the lead's
  11-04 ruling on 1-2). The everywhere cut at commit 65e29f55 turns it green (`logs/sweep-everywhere/validate-65e29f55.txt`:
  `# tests 43 # pass 39 # fail 4`).
Turning it on everywhere is a few lines (the `laid` test at route.ts:295 and the `FALLS.has(stage)` price switches); its bar is
tierBots' calibration, the seed lists' quiet line (`seedlist --check`) and the meter, re-proven. A job of its own.

## Found, not mine
- tools/validate/validate.test.ts: 5 tests red on the base, on no CI line (ciTests.known.json).
- The first cut (sweep alone, no laid way) read 3-1 at 62-80 s: a leap off a vine's top 460 px over the far end of the next ledge, at the
  very end of the check's reach. No flight proves that move, so it is not credited. If a tester does it, 3-1 is shorter than it reads.
- `logs/fly-31-easy-*.txt`: a bot HANDED a traced route on a tower (RunOptions.route) cannot follow it (370-505 s, 10-19 rescues, even
  when the route is the laid way): with a handed route the bot's tower reading is off. Not a judge of any route; I did not use it as one.
- Easy bots on 3-1 on 8b9b7279a: every run `pass false`, 1-9 rescues (`bots-31easy.txt`, `middle-31easy-4-12.txt`).

## Learned
1. Run the fix on the line where the stage builds before saying it cannot be shown: the tool files were identical on the READY-31 line.
2. The check's graph says "can he get there", never "is this the move he makes". On a tower the stage's own laid way is the only map.

## Hours and cost
Clock 12:15 PM to 1:15 PM ET for the work: 1 hour (budget 2); then 8 minutes waiting out sporeBots' limit. get_session returns no dollar figure for this session (model claude-fable-5-2, effort
high): cost NOT KNOWN to me.
