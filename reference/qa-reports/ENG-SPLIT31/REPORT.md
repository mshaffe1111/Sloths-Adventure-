# ENG-SPLIT31: a slow seed list's check runs in parts, no seed-list job over 40 min

**EXACT NEXT STEP (written 7:22 PM ET, Sun 12-06):** nothing is open on this job. The release session takes t-eng-split31 in (the lead's
word, 5:52 PM: no PR from this lane). The proven head is 50d22751b: candidate run 47715722105 on it is green, 20 of 20 jobs, the slowest
seed-list job 26.4 min under a 50-min cap. The commit after it adds only this page's lines and that run's log.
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

## Found, not mine
- `CI_LIST_MINUTES` carries each list's time from whichever runner its shard got, so entries are off by the runner's speed (run 1:
  one job ran its 4 lists at 0.65x the table, another ran 2 of its 4 at 1.6x). I fixed the two that put a shard over the line; a
  full re-measure from one run would be as noisy. A tool that reads a run's logs into the table (median of several runs) would end it.
- `tools/engine/libstage.test.ts`: NOT RUN to its end. I started it by mistake beside the four files in scope and STOPPED it by PID after
  18 min; it is not a fail and not a pass (it imports nothing I changed). Run 1's `rolled` job ran it on GitHub: green.
- I did not open a pull request: the lead's word (5:52 PM), the release session takes the branch in.
- `rolled` took 45.6 min on run 2 (30.5 on run 1) against its 60-min cap: 76%, and at +38% it would be cut. My tests add about 1 min to
  it (seedlist.test.ts's real check in thirds). It needs the same cap review as seedlists, or a split; test shards ran 22-37 min with no cap.
- methods/release.md step 4b on the lead's branch sums a shard from `--lists --shard i/n`: its lines may now be `id p/k`. `--shards --print`
  prints each shard's lines and minutes.

## Learned
- candidate.yml cancels the running run on every push to the branch: hold words-only commits until the run you need has finished.
- A loop over lines that runs `npx` inside must not feed the lines on stdin: the child can swallow the rest and the job stays green.

## Hours and cost
Session started 5:09 PM ET (get_session created_at); code and tests pushed 5:31 PM; run 1 green 6:04 PM; run 2 green 7:21 PM (it waited
about 25 min for runners). About 2 h 15 min on the clock, most of it the two runs. get_session shows no cost figure: REPORTED as unknown.
