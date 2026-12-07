# ENG-SPLIT31: a slow seed list's check runs in parts, no seed-list job over 40 min

**EXACT NEXT STEP (written 8:50 PM ET, Sun 12-06):** the lead reads the end of candidate run 47723775933 (head 6c49f80b1) himself (his word,
8:50 PM): its nine `rolled` jobs and every job but the seed lists were green at 8:47 PM (below); its seven seed-list jobs, the same code
as the proven run 47715722105, were still running or waiting for a runner, and I did NOT see them end. All green: both jobs are done
and the release session takes t-eng-split31 in (no PR from this lane). A seed-list job red: it is not from the rolled change (no line
of seedlist.ts, registrycheck.ts or the seedlists job differs from 50d22751b); read its log first. This session stopped here.
Every claim is CHECKED (by ENG-SPLIT31, how) or REPORTED. Base: main 2c2a49d65. Branch: t-eng-split31. No game file touched, no
list re-recorded, nothing a seed must pass changed.

## What changed
- `tools/engine/listParts.ts` (new): the ONE definition of a part. `partIndexes` :23 (part i of k = every k-th list index from
  i - 1), `checksWhole` :30 (no part, or part 1), `wholeListLines` :34, the plan line `id` / `id p/k`, `planBreaches` :58.
- `tools/engine/seedlist.ts` :53-104: `--check --part i/k` (and `--dry`: the part's seeds, unchecked). A bad `--part` exits 2; a part
  with no seed FAILS (:66).
- `tools/engine/registrycheck.ts`: `SHARD_MINUTES = 20` :193 with its reason; `listPartCount` :195, `planUnits` :198, `shardPlan`
  :212 (a list over 20 measured min becomes the fewest parts that fit; units placed as lists always were; one more shard while a shard
  of several lines is over 20). `--shards` and `--lists --shard i/n` exit 1 on a plan that does not check every seed once (:267).
  `CI_LIST_MINUTES` :147: 1-4 1.8 -> 3.0 and 2-4 6.8 -> 11.1, measured on run 1 (3-1 stays 73: its parts summed to 74.3).
- `.github/workflows/gates.yml`: seedplan stops on a plan that exits 1 (:122); seedlists `timeout-minutes: 50` (:138, was 180);
  the loop reads plan lines on descriptor 3 and passes `--part` (:155). `reference/methods/gates.md` row 8: one sentence.
- Why `--part i/k` and every k-th seed, not n/k in a row: a list keeps the order its seeds were kept in, so slow rolls in a row would
  land in one part. Why 20, not 25: a part's minutes are its share of the list's, not measured seed by seed; 20 leaves room (run 1:
  one part ran 24.1 min).

## k parts check what one whole check checks (CHECKED, by reading the code)
- Per seed, on the part's seeds `mine` (seedlist.ts :64): both settings and replay = search (:72, seedList.ts :273, a loop with no
  state from seed to seed, each seed beside its own packed plan); as played (:76, listRules.ts :171); the finish probe (:79); the
  verdict count line (:91). With no `--part`, `mine` is every seed: the same lines of code are the whole check.
- Once per list, under `whole` (:56): the length and a repeat on ALL seeds (:71), a plan for every seed and the index's count and
  version (:82-86), the fixed first run (:99). The list must load in every part (:60).
- Every index 0..n-1 is in exactly one part of k (listParts.ts :23); the plan gives each part one line (registrycheck.ts :198).

## Proof
| Bar | Result | Counts line / log |
|---|---|---|
| Tests RED on base 2c2a49d65 | CHECKED | registrycheck.test.ts on base: `# tests 1 # pass 0 # fail 1` (the file cannot load). seedlist's two quick new tests: `# tests 2 # pass 0 # fail 2` (`logs/red-on-base-seedlist.txt`; base ignores `--part` and exits 0, expected 2) |
| Tests GREEN after | CHECKED | clean worktree at 562f05d35: registrycheck.test (15), seedlist.test (16), ciTests (4), chunkGate (4): `# tests 39 # pass 39 # fail 0`, EXIT 0 (`logs/tests-562f05d35.txt`); the same four files at c402149c6 (the cap and the two minutes): `# tests 39 # pass 39 # fail 0`, EXIT 0 (`logs/tests-c402149c6.txt`) |
| Every seed of every listed stage exactly once across all shards | CHECKED | registrycheck.test.ts :164, on the 18 real lists' real seeds: union = the list, no overlap; whole-list checks in exactly one line a list; no shard over 20 min |
| PLANT: one part dropped goes red once | CHECKED | same test: `3-1: 25 of its 100 seeds are checked by no line`, 1 breach; a part run twice, part 1 dropped, a whole list beside its parts each red by name |
| PLANT on the real check | CHECKED | seedlist.test.ts :405: a listed seed swapped in a scratch tree fails ONLY its part (`seed <n> ... replay differs`); ONLY part 1 fails the index line |
| gates.yml's own line runs every plan line once | CHECKED | registrycheck.test.ts :236 runs the YAML line in bash on the real plan; planted: lines read from stdin are lost |
| 3-1's parts sum to its list | CHECKED | `3-1: 25 + 25 + 25 + 25 = 100 of 100 listed seeds, in 4 parts; whole-list checks in 1 part` (seedlist.test.ts :372) |
| A real part here | CHECKED | `seedlist 3-1 part 1/4: PASS (25 of 100 seeds, each clean on both settings; the whole-list checks ran here)`, 928 s (`logs/local-3-1-part1.txt`) |
| tsc, generalitycheck | CHECKED | tsc clean at c402149c6; `generality check: 75 engine files (309 exempt under the engine folders), 26 literals, 26 known` `PASS` (`logs/tests-c402149c6.txt`) |
| Run 1: candidate 47710567752 on 8fbcea52b | CHECKED (gh api) | the whole run green, 20 of 20 jobs. seedlists (1)-(7): 20.3, 25.7, 19.9, 14.8, 17.6, 22.2, 11.1 min. SLOWEST 25.7 (was 73-100). 3-1's parts: 18.4, 24.1, 18.4, 13.4 min, each `PASS (25 of 100 seeds ...)` (`logs/run1-47710567752.txt`) |
| The cap | CHECKED | seedlists `timeout-minutes: 50`. Slowest job of either run 26.4 min x 1.38 = 36.4 min = 73% of 50 (the bar: at most 80%; run 1's slowest, 25.7, is 71%) |
| Run 2: candidate 47715722105 on 50d22751b (the cap's head) | CHECKED (gh api) | the whole run green, 20 of 20 jobs. seedlists (1)-(7): 16.6, 19.2, 15.0, 26.4, 22.9, 14.5, 15.4 min. SLOWEST 26.4, under the 40-min bar. 3-1's parts: 14.6, 17.6, 13.7, 24.1 min (sum 70.0), each `PASS (25 of 100 seeds ...)`, the whole-list checks in part 1 only (`logs/run2-47715722105.txt`) |
| Run 47714825428 on f91f7b3c9 | CHECKED | CANCELLED by my own next push (a report line) while its jobs were still queued: no seed-list job had started. Not a result |

## ENG-SPLITROLLED (the lead, 7:23 PM): the rolled job as a planned matrix
`rolled` took 30.5 and 45.6 min of its 60-min cap on runs 1 and 2 (76%; at +38% it is cut). CHECKED from the two jobs' logs: its one
big test step was 20.3 / 30.8 min, and ONE file, `libstage.test.ts`, was 19.7 / 30.0 of it (most of that one slow stage's rolls).
- `tools/engine/rolled.units.json` (new): the job's work as units, 58 test files and 5 commands, each with its measured minutes (the
  slower of the two runs). CHECKED by script against base's gates.yml: 57 of 57 test files and 6 of 6 commands of the old job are
  units; the 58th is the new test file.
- `tools/engine/rolledplan.ts` (new): `ROLLED_SHARD_MINUTES = 12` :38 with its reason; `rolledPlan` :69 (heaviest line first onto the
  lightest shard; one more shard while a shard of several lines is over 12); `rolledBreaches` :90 (a unit dropped or run twice, an
  empty shard, a bad units file: by name; `--shards`, `--shard`, `--run` exit 1 on any); `shardCommands` :95 and `runCommands` :108
  (a shard's whole test files in one `tsx --test`, each part with its TEST_PART, then its commands; EVERY one runs even after a
  failure, exit 1 if any failed, as the job's `if: !cancelled()` steps did).
- `tools/engine/libstage.test.ts` :12-31: `TEST_PART=p/k`. Its work is one item a roll on both settings (a stage's i-th listed seed,
  108 items; a stage's seed 1-12, 216 items); a part takes every k-th item, so the slow stage's rolls spread over all parts. The
  assertions on a roll are the old ones (:40-66); the 12-seed set comparison is asked seed by seed (`rollMany` rolls each seed alone,
  libstage.ts :125). With no TEST_PART it rolls every item.
- `.github/workflows/gates.yml`: `rolledplan` :190 and the `rolled` matrix :204, `timeout-minutes: 30` :210 (was 60), one step :223.
  `src/game/ciTests.test.ts` :32-35 counts the units' test files while a workflow runs `rolledplan.ts --run`. gates.md 8b: one sentence.

| Bar | Result | Counts line / log |
|---|---|---|
| The plan test RED on base | CHECKED | rolledplan.test.ts on 2c2a49d65: `# tests 1 # pass 0` (the file cannot load; `logs/red-on-base-rolledplan.txt`) |
| GREEN after | CHECKED | clean worktree at 6c49f80b1: rolledplan.test 6 + ciTests 4 + chunkGate 4: `# tests 14 # pass 14 # fail 0`, EXIT 0; generalitycheck `26 literals, 26 known` `PASS`; tsc clean (`logs/tests-6c49f80b1.txt`) |
| Every unit once | CHECKED | `63 units (58 test files, 5 commands) in 65 lines over 9 shards`; the commands `--run` builds run every line exactly once (rolledplan.test.ts :16); 1..60 planted units (:60) |
| PLANT: a dropped unit or part is red once | CHECKED | rolledplan.test.ts :41: `<unit>: no line checks it`; a part dropped, a line twice, an empty shard, a bad units file each by name |
| `--run` runs everything after a failure | CHECKED | rolledplan.test.ts :72, and by hand on a scratch units file: a failing command, then `late ran`, then `rolledplan shard 1/1: FAIL`, exit 1 |
| libstage.test.ts, the whole file, in its 3 parts | CHECKED | here at 6c49f80b1: each part `# pass 5 # fail 0`, EXIT 0, after 357, 361 and 327 s (`logs/libstage-part*-of-3-6c49f80b1.txt`); `108 + 108 + 108 = 324 of 324 rolls, in 3 parts` (rolledplan.test.ts :101) |
| Candidate run 47723775933 on 6c49f80b1: the rolled jobs | CHECKED (gh api, each job's log) | rolledplan PASS 1.7 min; rolled (1)-(9): 10.8, 8.1, 8.2, 5.6, 5.1, 2.9, 5.9, 5.4, 5.8 min, each `rolledplan shard i/9: PASS`. SLOWEST 10.8 (the one job was 30.5 and 45.6). libstage's parts 6.9, 7.0 and 4.0 min (`logs/run3-47723775933.txt`) |
| Nothing dropped | CHECKED | the nine jobs' lines: 1 + 5 + 5 + 5 + 9 + 10 + 10 + 9 + 11 = 65 of 65. Tests: `# tests 541 # pass 540 # fail 0 # todo 1`; the one job on run 47715722105 ran 515 + 9 = 524 (pass 523, the same 1 todo), + 6 (rolledplan.test.ts) + 11 (libstage: 5 tests in each of 3 parts, was 4 once) = 541 |
| The cap | CHECKED | `timeout-minutes: 30` CONFIRMED by the bar: 10.8 x 1.38 = 14.9 min = 50% of 30 (at most 80%). 20 would pass too (75%); one run is not enough to cut it that close |
| The rest of that run | CHECKED at 8:47 PM | green: gates 14.6, drawcheck 19.4, paintcheck x3, seedplan, test shards 20.1-38.1 min. Seed-list jobs: 5 running, 2 queued (the lead gets the end by message) |

## Found, not mine
- `CI_LIST_MINUTES` carries each list's time from whichever runner its shard got, so entries are off by the runner's speed (run 1:
  one job ran its 4 lists at 0.65x the table, another ran 2 of its 4 at 1.6x). I fixed the two that put a shard over the line; a
  full re-measure from one run would be as noisy. A tool that reads a run's logs into the table (median of several runs) would end it.
- `tools/engine/libstage.test.ts`: NOT RUN to its end. I started it by mistake beside the four files in scope and STOPPED it by PID after
  18 min; it is not a fail and not a pass (it imports nothing I changed). Run 1's `rolled` job ran it on GitHub: green.
- I did not open a pull request: the lead's word (5:52 PM), the release session takes the branch in.
- `rolled` took 45.6 min on run 2 (30.5 on run 1) against its 60-min cap: now split (ENG-SPLITROLLED above).
- The six `test` shards ran 17.3-38.1 min on the three runs and have NO time cap (deploy.yml and candidate.yml): the slowest wait of a
  run is now a test shard, and a hung one would run to GitHub's 6 hours.
- Runners: the last run waited about an hour for runners with other lanes' runs (29 jobs a run now, was 20). The split shortens
  each job, not the queue; fewer, larger rolled shards (`ROLLED_SHARD_MINUTES`) is one number if the queue matters more.
- methods/release.md step 4b on the lead's branch sums a shard from `--lists --shard i/n`: its lines may now be `id p/k`. `--shards --print`
  prints each shard's lines and minutes.

## Learned
- candidate.yml cancels the running run on every push to the branch: hold words-only commits until the run you need has finished.
- A loop over lines that runs `npx` inside must not feed the lines on stdin: the child can swallow the rest and the job stays green.
- Measure inside the slow step before splitting it: the rolled job's 30 min was one test file, and that file's was one stage's rolls.
  Splitting by file, then by stage, would each have left a 20-min job.

## Hours and cost
Session started 5:09 PM ET (get_session created_at). Seed lists: code pushed 5:31 PM, run 1 green 6:04 PM, run 2 green 7:21 PM.
Rolled: asked 7:23 PM, code pushed 7:38 PM, its nine jobs green by 8:47 PM (the run waited about an hour for runners). About 3 h 40 min
on the clock, over half of it waiting on three runs. get_session shows no cost figure: REPORTED as unknown.
