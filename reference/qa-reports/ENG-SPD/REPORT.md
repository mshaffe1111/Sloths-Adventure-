# ENG-SPD: the stage speed test measures the code, not the runner (12-10)

**NEXT STEP:** __NEXT__

Head: __HEAD__ on `t-eng-spd` (base main 717888b01). One push without [skip ci] (68984eaae, Candidate run 48582926401, at the lead's word);
every other commit [skip ci].

## Why it failed (CHECKED: me, `gh api` job logs of test (4) in each run; `logs/ci-machine-index.txt`, `logs/ci-machine-index.py`)
The same code gave very different speed-test p90s. Each run's machine index below is the median, over the shard's 256 tests that took
over 200 ms (the same names in every run), of each test's time divided by its time in run 48453927816:

| run | speed test p90 (vs first) | machine index (median / total) |
|---|---|---|
| 48453927816 a1 | 296 ms (1.00) | 1.00 / 1.00 |
| 48448210839 a1 | 456 ms (1.54) | 1.54 / 1.66 |
| 48462639832 a1 | 507 ms (1.71) **FAILED** | 1.65 / 1.73 |
| 48462639832 a2 | 319 ms (1.08) | 1.05 / 1.18 |

The speed test's ratio tracks the whole shard's within about 5%. Every test in those jobs ran 1.5-1.7x slower, so the cause is the
machine (a slower or shared-core runner), not GC or JIT inside the thread: that would move the speed test alone. The runner's CPU model was
**not in any log** (the header shows only image ubuntu-26.04), so the test now prints it. Thread CPU time also cannot see the other
~3 test files that `node --test` runs at once on a 4-core runner, which share the cores and caches.

## What changed
- `src/game/stageQuality.test.ts:7` imports `os` (to print the CPU).
- `:494-501` the why, and `REF` = { ms 58 on the reference machine = the runner of run 48453927816 (raw p90 296 ms, where the bar is unchanged) }.
  58 is DERIVED, not measured there: this container (Xeon @ 2.30GHz x4) measured the reference at 39.8 ms (median of 5 runs' medians,
  37.3-40.7, `logs/cal.txt`) with raw p90 202 ms (188-213), and 39.8 x 296/202 = 58. Every run prints its own reference time.
- `:503-` `refWork()`: a fixed workload with no stage-builder code. Part one is objects and arrays, string-keyed Map, sort, filter/map/spread
  and JSON (built-ins). Part two is a hand-written insertion order and a pair-by-pair overlap sweep (JIT code), so the whole slows like the
  builder: with V8's optimiser off it moves x6.1 against the builder's x5.4. Part one alone moved x2.6, so scaled moved +250%.
- `buildCpu()`: ref, build, ref, build, ref per stage, interleaved so both see the same load at the same moment. Each stage is scaled by
  REF.ms / (the median of the 15 reference runs around its own builds and its two neighbours' on each side).
- The speed test prints the machine, the reference (median/min/max), the scale, and raw and scaled p90/max. It judges **scaled** against the
  unchanged bar (p90 500, max 1500). A new sanity line fails a reference more than 8x off REF.ms, which is a changed workload or a broken
  clock, not a machine.
- The planted-slowdown test is unchanged; it judges the scaled times (`.scaled`).
- `reference/methods/gates.md` (the GATE-FLAKE entry): one bullet on what the speed test measures now.

## Proof (logs in `reference/qa-reports/ENG-SPD/logs/`)
__PROOF__

## Found, not mine (the same fault: a wall-clock bar that moves with the machine)
- `src/audio/meecaMusic.test.ts:25`: `performance.now()` with a bar of 50 ms on the main thread. This is the tightest one.
- `src/game/gen2/darkHarness.test.ts:47`: wall clock under 60 s, against a 6 s tip (wide margin).
- `src/game/stageSheets.test.ts:187` and `src/game/gen2/seedListLoad.test.ts:~176`: wall clock under 1000 ms after a timeout (wide margin).

## Learned
- Thread CPU time is not machine-independent: the runners differ by 1.7x for the same code. Judge against a reference measured in the same
  run, and compare the speed test's ratio with the rest of the shard's tests before blaming the code.
- In a container, busy processes, one shared core and memory thrash do not move thread CPU at all. Only V8 flags (`--no-opt`,
  `--jitless`) slow it, so use them to check that a reference slows like the code it stands for.

## Time and cost
Start 10:02 AM (session created), __END__. Budget 1 h, hard stop 2 h. Cost: get_session does not report it.
