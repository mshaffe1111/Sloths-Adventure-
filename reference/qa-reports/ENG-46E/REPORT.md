# ENG-46E: the time model counts his wait for her to come round (4-6 read 119 s; the kid takes 135.7 s)

Engine line, Opus 5.5 high. Base 5ba0b91c7 (origin/t-eng-46b's code head; f21f6b1ce after it is ENG-46B's report only, `src`/`tools`
unchanged). Branch t-eng-46e. Code head **9961c5989**. CHECKED by me unless marked.

## The cause (CHECKED, in the code and on a real run)
- The base already times her dives: `stageTime.ts` playedDiveSeconds = diveTime.ts `diveSeconds` (each ride's rise, once per column, and
  a great dive's forced tell and dive). 4-6 typical: route 87.8 s + dives 31.1 s = 118.9 s.
- What it leaves out, by design (diveTime.ts header: "a dive on a cycle forces no wait", written for the QUICK floor, diveFloor): the wait
  at a ride on her cycle for a usable blow. The typical model took that floor's rule.
- Measured (a scratch probe: RealPlay.frame wrapped, castRun kid Normal 4-6 seed 1, 135.7 s, shrine; kept as probe-kid-lip-waits.mts.txt, not code): he stands still 44 s
  in all; the stretches of 0.5 s or more sit about 270 px short of each ride column, at its lip: 3.3 s (column 5140), 7.3 (7120),
  7.4 (7900), 5.0 (8680), 4.0 (9460), 4.9 (11800), 5.7 (13320): **37.6 s at the seven cycling rides**; 3.0 s before the great dive (18240;
  diveSeconds already counts its forced wait); 2.2 s before the small non-ride dive at 6800 (not modelled; named below).

## What changed (file:line on 9961c5989)
- `src/game/diveTime.ts:54-93` `diveWaitSeconds(dives)`: per ride column on her cycle, the mean wait from an arrival anywhere in her
  cycle to a usable blow (in the wake with `wake.time - rideRise` still to blow), from the rows' own numbers: sum of gap^2 / 2 over a
  3600 s horizon, divided by it. One per column (a twist's two dives: either blow will do). Never a great dive (diveSeconds has it),
  never a wake that is no ride. The same for every player and setting (her clock).
- `src/game/stageTime.ts:408-409` `playedDiveSeconds = diveSeconds + diveWaitSeconds`: the one place every time model reads her dives
  (modelStage's played climb `:178`, its run branch `:240`, climbTime.ts modelPlayed). Separate seconds from the rise: never twice.
- Beside ENG-R5's patience term (3ed1927c2, not on this base): different names (`diveWaitSeconds` / `patienceSeconds`), different things,
  different lines (this one is inside playedDiveSeconds; R5's sits at modelStage :177/:221/:277 and modelPlayed). When they meet, keep both.
- `src/game/diveTime.test.ts` test 4: its last line pinned playedDiveSeconds to diveSeconds alone, the definition this job changes; it
  now pins diveSeconds + diveWaitSeconds (as tight, 1e-9) and asserts the cycling row is waited for. Named, not loosened.
- `src/game/stageTimeDives.test.ts` (new).

## Proof (logs in this folder)

| bar item | counts line / reading | log |
|---|---|---|
| RED on the base | stageQuality `# pass 24` `# fail 2`: test 1 '4-6@null / @371001 / @664213: typical 119 s'; test 8 '4-6@null: climbs in 119 s' (the 130 s climb floor) | stageQuality-base-5ba0b91c7.txt |
| 1. test 8 is 4-6's | yes: its only error line is 4-6 (above); green after with nothing else changed | same, and stageQuality-9961c5989.txt |
| 1. GREEN after | stageQuality `# pass 26` `# fail 0` | stageQuality-9961c5989.txt |
| 1. 4-6's readings | typical 118.9 -> **148.0 s** (+12.3 s, **+9.1%** over castBots kid N 135.7 s: inside the ~10% line, near it); quick 107.5 -> **136.6 s** (+0.7%) | times-base-5ba0b91c7.tsv, times-9961c5989.tsv |
| 2. every other stage | all 270 builds diffed: only 4-6's three rows moved; 4-2 (its toy dives) unchanged 130.7 / 111.8 | same two tsv |
| 3. the unit test | stageTimeDives.test.ts `# pass 2` `# fail 0`: toy 4-91 (one ride on her cycle) reads (T - w)^2 / 2T over the rise, by hand from the row's numbers, typical and quick; the rule (one per column, the twist shorter, none for a great dive or a non-ride) | stageTimeDives-9961c5989.txt |
| 3. plant: the wait dropped from playedDiveSeconds | stageTimeDives `# pass 1` `# fail 1`; stageQuality `# pass 24` `# fail 2` (both base reds back, 119 s) | plant-stageTimeDives.txt, plant-stageQuality.txt |
| related | diveTime.test.ts `# pass 4` `# fail 0`; climbTime `# pass 5`; stageTimeLaid `# pass 3` | diveTime-, climbTime-, stageTimeLaid-9961c5989.txt |
| 4. tsc | `# tsc on head 9961c5989...` `EXIT 0` | tsc-9961c5989.txt |
| generality | `PASS` | generality-9961c5989.txt |
| 4. touched | first line `# touched 9961c59898b292a77462e19ea357a0b0d0e9a891 base 5ba0b91c7`; `# 20 test files`; `# tests 216` `# pass 216` `# fail 0`. The base's inherited reds (validate 40-43, w4Puzzles pinwheel, walkUnderSlot 6, zones 7) are in none of the 20 files the change reaches, so not run here; not fixed | touched-9961c5989.txt |
| 4. lock | record on 5ba0b91c7 `lock: wrote 3264 builds of 102 stages`; check on 9961c5989 `lock: 102/102 stages unchanged` | lock-record-5ba0b91c7.txt, lock-check-9961c5989.txt |

## Found, not mine
- The model's typical now sits 9.1% over the kid: the wait is a mean over arrivals, while the walk at the model's typical pace (87.8 s
  route) is slower than the kid's. The kid itself waited 37.6 s at those lips against the model's 29.1 s mean. Near the ~10% line, not past it.
- The kid stood 2.2 s before the small dive at 6800 (a non-ride: her line across his path; he waits a tell out). Not modelled; small.
- The quick floor (diveTime.ts diveFloor, the roll guard) still counts no cycle wait, by design: a quick player can arrive as it blows.

## Learned
- A model's "no wait" rule written for a floor (the quickest run) is wrong for the typical reading; check which reading a rule was made for.

## Time
Brief read 3:45 PM ET; report 4:27 PM ET: about 42 min. Budget about 45 min, hard stop 5:00 PM.
