# ENG-R5: the time model counts his wait at the patience spots (4-3 read 123 s, floor 125)

Engine line, Opus 5.5 high. Base 233f706b3 (trial-0.10.14). Branch t-eng-r5. Code head **3ed1927c2**. CHECKED by me unless marked.

## The cause (CHECKED)
`src/game/stageTime.ts` modelStage summed walk + special + zone + fight + collect and had no patience term anywhere (no `patience` in the
file on 233f706b3). `playedRoute` crosses a lifting bud's pad as a hop (`hop2`), never its ride, so the rise was not counted either. 4-3 is
timed by its route (a direct level, `playedOnly`).

## What changed (file:line on 3ed1927c2)
- `stageTime.ts:399-411` `patienceSeconds(stage, through?)` and `patienceOnWay`: each spot on his way costs `PATIENCE.settle + fill`, a
  lifting bud also `rise / PATIENCE.lift` (patience.ts's own numbers; the same for every player and setting). On his way = the played route
  crosses what it makes: a frond's bridge or a bud's pad (`platformId`), a ledge its mist shows (`hides`); a great bud (`exit`) always; a bud
  that only opens (no `rise`, no `exit`) never. No route: every frond, mist, lifting bud and great bud.
- `stageTime.ts:307, 385` `playedRoute` also returns `through`, the platform ids its path crosses (no change to its seconds or px).
- `stageTime.ts:177` (played ascent), `:221` (every other stage, in `special`), `:277` (the chain model): the term, once each.
- `climbTime.ts` `modelPlayed`: a laid climb = route + the same term (from the same route) + fights, so it still equals modelStage.
- Never twice with ENG-45B's knots: this base has no knot model (ENG-45B's `playedKnotSeconds` is on t-eng-45b, not on trial-0.10.14 or
  t-direct-43). The two are different waits (a knot: Dot's ask/fly/pick; a spot: his settle/fill/rise). **When the lines meet, both terms
  sit at the same three lines of modelStage and in modelPlayed: a merge conflict to resolve by keeping both.**
- `src/game/stageTimePatience.test.ts` (new): see the proof.

## Proof (logs in this folder)

| bar item | counts line / reading | log |
|---|---|---|
| 1. stageQuality on t-eng-r5 | `# pass 26` `# fail 0` | stageQuality-3ed1927c2.txt |
| 1. 4-3 on t-eng-r5 (its trial data) | typical 122.8 -> **173.5 s**, quick 101.0 -> **151.6 s**, all three layouts | times-base-233f706b3.tsv, times-3ed1927c2.tsv |
| 1. with t-direct-43 b8f3408a9's 4-3 | stageQuality `# pass 26` `# fail 0`; 4-3 typical **177.3 s**, quick **155.5 s** (>= 125 / 95) | stageQuality-with-direct43-level43.txt, times-with-direct43-level43.tsv |
| 1. against castBots' kid N 143.5 s (REPORTED by the lead/DIRECT-43) | typical +33.8 s, quick +12.0 s above it (latest data) | |
| 2. every other stage unchanged | all 270 builds (90 stages x 3 layouts): only the three 4-3 rows differ; 4-3 is the only stage with patience spots in that population | times-base-233f706b3.tsv vs times-3ed1927c2.tsv |
| 3. the unit test | stageTimePatience.test.ts `# pass 3` `# fail 0`: 4-3 with one frond spot fewer (bridge left, same route) reads exactly 4.35 s less, typical and quick; the frond toy 4-34 (no route: chain model) 4.35 s more than without; the on-the-way rule | stageTimePatience-3ed1927c2.txt |
| 3. plant: the term dropped (its three places) | stageTimePatience `# pass 1` `# fail 2` ("the frond's wait: 0 vs 4.35"); stageQuality `# pass 25` `# fail 1`: '4-3@null / @371001 / @664213: typical 123 s' (the trial's red, exactly) | plant-stageTimePatience.txt, plant-stageQuality.txt |
| 4. tsc | `# tsc on head 3ed1927c2...`, `EXIT 0` | tsc-3ed1927c2.txt |
| generality | `26 literals, 26 known` `PASS` | generality-3ed1927c2.txt |
| 4. touched | first line `# touched 3ed1927c2a47cc4e60c8e036967ec38d61e01900 base 233f706b3`; `# 19 test files` (2 changed source files: climbTime, stageTime); `# tests 213` `# pass 213` `# fail 0` | touched-3ed1927c2.txt |
| 4. lock | record on 233f706b3 `lock: wrote 3264 builds of 102 stages`; check on 3ed1927c2 `lock: 102/102 stages unchanged` | lock-record-233f706b3.txt, lock-check-3ed1927c2.txt |

4-3's spots on its route (latest data): fronds r1 r2 r2b A r8f, bud r3 (rise 520), bud r7b (rise 260), mists r4 r8m, the great bud =
66.7 s of the special (the route skips bud B, and bud r5 only opens). On the trial data, frond r7 instead of bud r7b: 62.8 s.

## Found, not mine
- **The model now reads 4-3 ABOVE the bots**: typical 177 s, quick 155 s against a kid's 143.5 s. The wait is the spots' own clock (it
  cannot be faster), so the gap is the moving part: the typical model walks 4-3's 20,500 px route in 110.7 s, which the kid bot evidently
  beats. No check caps a stage's length, so nothing goes red; whether the model's walking pace on a direct level needs calibrating against
  the bots is a question for the lead, not this job.
- A true merge of t-eng-r5 with t-direct-43 conflicts in 30 files (the two lines diverged: engine.ts, lay.ts, levelCheck.ts, ...), and
  t-direct-43 is on an older engine (no playedRoute in stageTime.ts). So "the scratch merge" is my head plus t-direct-43's
  `src/game/direct/level43.ts` (the only 4-3 data file that differs: 13 lines, DIRECT-43's R6 and after). Named, not hidden.
- The frond toy 4-34 fails the level check as built here (`exit platform 2 is not reachable`: its graph has 2 platforms, no links). It is a
  runtime toy; the test says so and uses it only for the no-route path.

## Learned
- Ask what a scratch merge is for before merging two lines that diverged: here only 4-3's data mattered, one file.

## Time
Brief read 2:07 PM ET; this report 2:50 PM ET: about 43 min. Budget about 45 min, hard stop 3:22 PM.
