# ENG-43A job 3: the time model times a laid stage by its played route (code head 243d75e68, base ac8e3fde7, branch t-eng-frond41)

Brief: `reference/handoffs/briefs-1214/eng-43a-j3.txt`. It rides 4-1's release with job 2, on the same branch.

## What changed (file:line on 243d75e68)
- `src/game/stageTime.ts`:
  - `modelStage` (:165) times a stage by `playedRoute` when `playedOnly` says so. A climb with no chain is timed by the route's seconds
    plus its fights, as climbTime.ts modelPlayed does. Any other laid direct level uses the route's walked px where the spawn-to-exit x
    span stood, the same way a gen2 tower's route stands there today.
  - Where the graph does not reach the exit, the old reading stands; the level check already fails such a stage.
  - `playedOnly` (end of file) is decided only by what the stage records, never by a stage id: a gen2 tower, then the chain, then
    `stage.direct`. The generators never build a direct level, and their climbs record a chain or a tower route.
  - `playedRoute` (end of file) is climbTime.ts's routeSeconds moved here, unchanged in what it costs. It now also returns the px walked
    along the route: from where he stands on each piece to where he leaves it, the gaps, and a vine's foot. A route that only runs forward
    walks exactly its x span, so a plain run level does not move.
- `src/game/climbTime.ts`: routeSeconds now reads `playedRoute`. Same numbers: ROUTE vs CHAIN n 15, mean -4.1%, worst 9.3%, on the old
  code and the new.
- `src/game/climbTime.test.ts:52`: the line that pinned the fault, `modelStage(laid climb) < 20` ("the chain model reads it as seconds"),
  now asserts that modelStage equals modelPlayed on every laid climb. It is stronger, not looser.
- `src/game/stageTimeLaid.test.ts` (new) has three tests on toys laid from rows, with no stage named:
  - a laid loop is timed by its route's px;
  - a laid climb is timed along its route;
  - the generators' stages are never timed this way.

## The proof (paths under reference/qa-reports/ENG-43A/ on t-eng-frond41)
| bar item | counts line | log |
|---|---|---|
| RED on ac8e3fde7 + t-direct-41 a6dadf329 | `'4-1@null: typical 1 s', '4-1@null: fast 1 s'` (and @371001, @664213); `'4-1@null: climbs in 1 s'`; `# tests 2 # pass 0 # fail 2` | time-redgreen.txt |
| GREEN with eb66d4189 merged in (clean; tsc EXIT 0) | `# tests 2 # pass 2 # fail 0` | time-redgreen.txt |
| 4-2 on a scratch with t-direct-42 1ea28b6ae | before: x span 13000 px, typical 114.7 s, fast 97.9 s. After: route 38952 px, typical 254.8 s, fast 211.7 s. castBots' quick median 147.9 s is DIRECT-42's figure; I did not measure it | time-42.txt |
| stageQuality.test.ts whole, on the head alone | `# tests 26 # pass 26 # fail 0` | time-checks.txt |
| every stage, base vs head | 6 of 102 moved, each a laid stage with no chain and no tower route: 3-7, 3-8 (direct), 4-1, 4-3, 4-6, 6-8 (laid climbs). Every other stage is the same to 0.1 s. 3-6 to 3-9 still pass | time-table.txt |
| plants | the x span again: `not ok 1 - a laid loop ...` (RED); the chain model again for a laid climb: `'4-1: the time model reads 1.2 s, as played 146.3 s'` (RED) | time-checks.txt |
| tsc, generality | `tsc EXIT 0`; `generality check: ... 26 literals, 26 known` `PASS` | time-checks.txt |
| lock vs ae51d398c's own record (one run on 243d75e68, --check lock-base-ae51d398c.json) | `lock: 102/102 stages unchanged` EXIT 0: the time model changes no stage's layout | lock-head-243d75e68.txt |
| touched set (18 files against ac8e3fde7, in 2 chunks, each appended when green) | `# tests 133 # pass 133 # fail 0`, `# tests 77 # pass 77 # fail 0`, each EXIT 0; 18 `# file` lines | touched-243d75e68.txt |

## Rough (named plainly; the lead 10:24 PM ET: not to be tuned tonight)
- The route timer reads laid levels HIGH against the bots:
  - 4-2: typical 254.8 s against castBots' quick median of 147.9 s;
  - 4-1: 146.3 s against the lines trace's 120.1 s;
  - 3-7: moved from 126.5 s to 214.5 s.
- Its calibration is ENG-ROUTE's (eng-route.txt item 5). The old reading was worse, because it was below what any player can do: 1 s for
  4-1, and 104 to 114 s for a loop the bots need 148 s for.

## Learned
- A model that two builders share (the generator's and the tests') must say which stages it cannot time, rather than read them as one
  second. Now playedOnly says it, and the route times them.

## Hours
GO at 10:05 PM ET. The RED/GREEN was in by 10:10 PM; the table, the 4-2 numbers and the checks were done at 10:24 PM.
