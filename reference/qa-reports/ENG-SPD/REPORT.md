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
All CHECKED by me in a clean worktree at the head named. The speed test's own line is quoted as "ref / raw p90 / scaled p90".

| bar | result | counts line | log |
|---|---|---|---|
| a. the planted slowdown still fails | every run of the planted test passed (it saw the slowdown fail): 14/14 on 1198e9e8b, 10/10 on 68984eaae, and in the whole file | `# tests 2 # pass 2 # fail 0` each; whole file `ok 26 - the speed test fails on a planted slowdown` | `logs/final2-head-1198e9e8b.txt`, `logs/whole-stageQuality-1198e9e8b.txt` |
| b. quiet, alone (5 runs, 1198e9e8b) | ref 35.7-38.8 ms; raw p90 173-190; **scaled p90 279/280/281/288/292** | `# pass 2 # fail 0` x5 | `logs/final2-head-1198e9e8b.txt` |
| b. beside 8 busy processes (3) | raw 179-197; **scaled 278/290/302** | `# pass 2 # fail 0` x3 | same |
| b. 4 memory-thrash processes (2) | raw 178/201; **scaled 280/314** | `# pass 2 # fail 0` x2 | same |
| b. one shared core: taskset -c 0 + a busy loop (2) | raw 176/195; **scaled 274/292** | `# pass 2 # fail 0` x2 | same |
| b. SLOWED: V8 optimiser off (`node --no-opt`) | ref 236.7 ms; **raw 1095 (x6)**; **scaled 265** | `# pass 2 # fail 0` | same |
| b. SLOWED: interpreter only (`node --jitless`) | ref 284.9 ms; **raw 1298 (x7)**; **scaled 263** | `# pass 2 # fail 0` | same |
| b. summary | 14 runs: scaled 263-314 (quiet median 281: -6% to +12%); raw moved up to 7x and scaled held within 10% | | |
| c. tsc | `npx tsc --noEmit -p .` exit 0 on 1198e9e8b | `tsc 0` | (run inline) |
| c. the whole of stageQuality.test.ts (nothing imports a test file) | 1198e9e8b, run beside the lock record (loaded) | `# tests 26 # pass 26 # fail 0` | `logs/whole-stageQuality-1198e9e8b.txt` |
| c. the lock vs 717888b01 | recorded on 717888b01, checked on 1198e9e8b: **102/102 unchanged**. Cut to `--layouts 2` (408 builds: 102 stages x 2 layouts x both settings), not 16: at 16, one run took about 2 min a stage here (~3 h a run). The branch diff touches only `src/game/stageQuality.test.ts` and `reference/`, no code the builder runs | `lock: wrote 408 builds of 102 stages` / `lock: 102/102 stages unchanged` | `logs/lock-717888b01-vs-1198e9e8b-layouts2.txt` |
| d. gates.md | one bullet under GATE-FLAKE: what the speed test measures now | | `reference/methods/gates.md` |
| CI (68984eaae: the same reference and REF.ms; only the 15-run window is newer) | __CI__ | | Candidate run 48582926401 |

How the fix got here (each a run on this container, logs kept):
- v1, the built-in reference, one scale for the run (`logs/barb-v1.txt`): quiet scaled 315/317/328, but one beside-8-busy run read 396 (+23%).
- v2, each stage scaled by its own 3 reference runs (`logs/barb-v2.txt`, `logs/barb2.txt`): loads 261-323; `--jitless` moved the reference
  x2.6 and the builder x6.8 (scaled 823/837, FAILED). The reference was built-in-heavy where the builder is JIT code.
- v3, a hand-written sweep added (`logs/cal.txt`): with the optimiser off, ref x6.1 and builder x5.4; scaled held. But the per-stage window of 3 made
  scaled noisier than raw (quiet 249/290/339 on 68984eaae, `logs/final-68984eaae.txt`). Then the window went to 15 and the head is above.

Not proven here: a slower CPU. In this container, busy processes, a shared core and memory thrash do not move thread CPU at all (raw p90
stayed 173-218). Only V8 flags move it, and they change the code's speed, not the machine's. The CI line is the real cross-machine proof.

Open finding (CHECKED once, not yet explained): in the whole-file run, raw p90 was 234 ms against ~180 alone, while the reference read
38.6 (~36-39 alone), so scaled read 363. That run had the lock record running beside it, and it builds after 24 other tests have filled the heap.
If the whole file inflates raw by ~1.25x everywhere, REF.ms 58 (derived from isolated runs) makes the bar ~15% STRICTER than before on
the reference runner (39.8 x 296/234 = 50 would match it), never looser. The CI line settles it: compare its reference time with 58.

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
