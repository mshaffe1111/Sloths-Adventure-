# ENG-SPD: the stage speed test measures the code, not the runner (12-10)

**NEXT STEP (its own job, later):** a reference workload with the stage builder's memory profile (a working set of tens of MB, pointer
chasing, retained heap), fitted to the (CPU, reference, raw) pairs that every CI run now prints. Until then:

**THE LEAD'S DECISION (11:05 AM): ship the scaling (C) and collect A's data.** REF.ms stays 58 and the print stays. In plain words: the scaled
verdict narrows the runner spread from ~2.9x (raw p90 175-507 across the runners seen) to ~1.5x (scaled 260-387 across the CPU types seen).
**It is not machine-independent.** The reference tracks the builder on one CPU type (within 10% under every load and slowdown tried) but not
across CPU types: AMD EPYC (CI) builder/ref 4.1, Intel Xeon (container) 6.3-6.7. The EPYC runner's reference read 43.0 ms, 26% off REF.ms 58,
NOT adjusted. With 58, scaled reads above raw on every machine seen, so it is never easier than before where the runner is fast. It gives way
only where the reference itself measured a slow machine. The worst scaled number seen (387) has room under 500. The planted slowdown fails in
every run.

**Final head 177ee3955** (CHECKED by me, 11:06-11:09 AM, `logs/final-head-177ee3955.txt`): tsc `exit 0`; the whole of
stageQuality.test.ts `# tests 26 # pass 26 # fail 0`, with `ok 26 - the speed test fails on a planted slowdown` (`speed: ... reference 39.1 ms ...
raw thread CPU p90 228 ms ... scaled p90 339 ms`); the lock vs 717888b01 `lock: 102/102 stages unchanged` (2 layouts x both settings).
The code of 177ee3955 differs from 1198e9e8b (where the bar runs below were made) only in comments. Branch on `t-eng-spd` (base main 717888b01). One push without [skip ci] (68984eaae, Candidate run 48582926401, at the lead's word);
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
- `:492-507` the why, what it is not (machine-independent), and `REF` = { ms 58 on the reference machine = the runner of run 48453927816 (raw p90 296 ms, where the bar is unchanged) }.
  58 is DERIVED, not measured there: this container (Xeon @ 2.30GHz x4) measured the reference at 39.8 ms (median of 5 runs' medians,
  37.3-40.7, `logs/cal.txt`) with raw p90 202 ms (188-213), and 39.8 x 296/202 = 58. Every run prints its own reference time.
- `:510-` `refWork()`: a fixed workload with no stage-builder code. Part one is objects and arrays, string-keyed Map, sort, filter/map/spread
  and JSON (built-ins). Part two is a hand-written insertion order and a pair-by-pair overlap sweep (JIT code), so the whole slows like the
  builder: with V8's optimiser off it moves x6.1 against the builder's x5.4. Part one alone moved x2.6, so scaled moved +250%.
- `:574` `buildCpu()`: ref, build, ref, build, ref per stage, interleaved so both see the same load at the same moment. Each stage is scaled by
  REF.ms / (the median of the 15 reference runs around its own builds and its two neighbours' on each side).
- `:605` the speed test prints the machine, the reference (median/min/max), the scale, and raw and scaled p90/max. It judges **scaled** against the
  unchanged bar (p90 500, max 1500). A new sanity line fails a reference more than 8x off REF.ms, which is a changed workload or a broken
  clock, not a machine.
- `:624` the planted-slowdown test is unchanged; it judges the scaled times (`.scaled`).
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
| CI (68984eaae: the same reference and REF.ms; only the 15-run window is newer) `logs/ci-48582926401-test4.txt` | **job 149281344013 test (4)**: `speed: machine AMD EPYC 9V45 96-Core Processor x4; reference 43.0 ms median of 75 (min 27, max 71; ...), scale 1.35; raw thread CPU p90 175 ms, max 623 ms; scaled p90 260 ms, max 771 ms`. The reference is **26% off REF.ms 58** (not adjusted). Passed: `ok 840`, `ok 841` (the planted slowdown failed), `# tests 996 # pass 995 # fail 0 # todo 1` | | Candidate run 48582926401 |

How the fix got here (each a run on this container, logs kept):
- v1, the built-in reference, one scale for the run (`logs/barb-v1.txt`): quiet scaled 315/317/328, but one beside-8-busy run read 396 (+23%).
- v2, each stage scaled by its own 3 reference runs (`logs/barb-v2.txt`, `logs/barb2.txt`): loads 261-323; `--jitless` moved the reference
  x2.6 and the builder x6.8 (scaled 823/837, FAILED). The reference was built-in-heavy where the builder is JIT code.
- v3, a hand-written sweep added (`logs/cal.txt`): with the optimiser off, ref x6.1 and builder x5.4; scaled held. But the per-stage window of 3 made
  scaled noisier than raw (quiet 249/290/339 on 68984eaae, `logs/final-68984eaae.txt`). Then the window went to 15 and the head is above.

Not proven here: a slower CPU. In this container, busy processes, a shared core and memory thrash do not move thread CPU at all (raw p90
stayed 173-218). Only V8 flags move it, and they change the code's speed, not the machine's. The CI line is the real cross-machine proof.

**Across CPU types it does NOT hold (CHECKED: the CI line, plus the whole file run ALONE twice on 1198e9e8b at 11:04,
`logs/whole-alone-*.txt`, `# pass 26 # fail 0` each):**

| machine | context | ref median | raw p90 | raw / ref | scaled p90 |
|---|---|---|---|---|---|
| AMD EPYC 9V45 x4 (CI, 68984eaae) | the whole shard | 43.0 ms | 175 ms | 4.1 | 260 ms |
| Intel Xeon @ 2.30GHz x4 (this container) | the whole file, alone | 35.9 / 38.9 ms | 225 / 259 ms | 6.3 / 6.7 | 366 / 387 ms |

On the same CPU type, scaled holds within 10% under every load and slowdown I could make. Between these two CPU types it differs 1.45x, close
to the 1.7x it was meant to remove. My read (REPORTED, not proven): the builder's large heap and working set gain more from the EPYC's large
caches than the small reference does. Also: the whole file alone gives raw 225/259 against ~180 for the two tests alone, so the file's heap
and context, not the lock beside it, explain the earlier 234. And the runners range wider than we knew: raw p90 175 (this EPYC) to 507 (2.9x).

## Found, not mine (the same fault: a wall-clock bar that moves with the machine)
- `src/audio/meecaMusic.test.ts:25`: `performance.now()` with a bar of 50 ms on the main thread. This is the tightest one.
- `src/game/gen2/darkHarness.test.ts:47`: wall clock under 60 s, against a 6 s tip (wide margin).
- `src/game/stageSheets.test.ts:187` and `src/game/gen2/seedListLoad.test.ts:~176`: wall clock under 1000 ms after a timeout (wide margin).

## Learned
- Thread CPU time is not machine-independent: the runners differ by 1.7x for the same code. Judge against a reference measured in the same
  run, and compare the speed test's ratio with the rest of the shard's tests before blaming the code.
- A reference is only proven by a second CPU type. One machine, however loaded or slowed, cannot show that it tracks the code
  across caches and microarchitectures. Ask for one CI run early, not at the end.
- In a container, busy processes, one shared core and memory thrash do not move thread CPU at all. Only V8 flags (`--no-opt`,
  `--jitless`) slow it, so use them to check that a reference slows like the code it stands for.

## Time and cost
Start 10:02 AM (session created), finished at 11:10 AM (about 67 min against 1 h: over the hour because of the CI run and the cross-CPU finding, inside the 2 h stop). Budget 1 h, hard stop 2 h. Cost: get_session does not report it.
