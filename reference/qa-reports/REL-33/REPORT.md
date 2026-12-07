# REL-33: release 0.10.7 candidate (3-3 "Footprints in a Circle")

**NEXT STEP (9:50 AM ET Mon 12-07):** RE-FROZEN on the petal fix alone (the lead's NO-3: ENG-33N waits for the next release). The
full set runs on this freeze's head: its candidate.yml run, plus the local checks 3-3's data can reach. The 8:54 freeze (8d6bb7ddd) was RED:
petals.test 'spread out' (3-3: 2140 px from 11950), found by its candidate run 47835689309 and reproduced here; its checks were a
rehearsal only. DIRECT-33S2's 111-file list did not include petals.test; the full set caught it (the lead's note). DRAFT: this page
fills in as the steps finish.

| Merge | Branch, hash | Merge commit | Result |
|---|---|---|---|
| 2b | origin/t-direct-33s 22a53e4ba (DIRECT-33S3: the petal at 11950 moved to 12200; the only src change since 289a5417c) | beaeb78cd | clean. tsc EXIT 0; petals 3/3, levels 13/13, directLevel33 16/16 (each matches its file's test() count); registrycheck PASS (292 s); lock vs main 101/102, 3-3 only; vs merge 2: 3-3 `collectibles` only (`logs/checks-2b-beaeb78cd.txt`, `logs/lockdiff-*-2b-beaeb78cd.txt`) |

ENG-33N (t-eng-33k b1d4f26e8) was tried and NOT merged (NO-3). Its trial on the candidate: a clean merge, tsc EXIT 0, storyDoor + ciTests
6/6, lock identical to merge 2's (102/102) (`logs/eng-33n-trial/`).

Brief: `reference/handoffs/briefs-1207/rel-33.txt` on origin/ccr-30301e37-pzupmq. Branch `release-0.10.7`, cut from origin/main
2c2a49d65 (PR #82, release-0.10.6).

## Merges (each --no-ff, by hash, never rebased)
| # | Branch, hash | Merge commit | Result |
|---|---|---|---|
| 1 | origin/t-eng-split31 ab163dea3 (the CI split) | 3d6933013 | clean; its tree is byte-identical to ab163dea3 (`git diff --quiet`), since main is an ancestor of the split |
| 2 | origin/t-direct-33s 289a5417c (GO-2, the lead 8:38 AM; DIRECT-33S2 final) | 351ea3a8a | CHECKED `git merge-base --is-ancestor 89f81a1e3 289a5417c`: t-eng-33k 89f81a1e3 is in it. One conflict, `.github/workflows/gates.yml`, resolved as briefed (below) |

**gates.yml (merge 2):** the split's file is taken whole (`cmp` with HEAD: identical). t-direct-33s's only change to gates.yml was one
token added to the old tools line: `tools/inspect/gaitBots.test.ts` (CHECKED, token diff of 2c2a49d65 vs 99ba833f7). That file is one new
unit in `tools/engine/rolled.units.json`, placed after tempoToys where it sat on the old line: `"minutes": 0.5`. That is the sum of its 11 tests'
duration_ms in run 47820904473's **rolled** job (job 146635016976). On 89f81a1e3 the tools test line is under gates.yml's `rolled:` job,
not `gates:`. The 11 tests sum to 24,599 ms = 0.410 min, rounded up to 0.1 (`logs/gaitBots-minutes.txt`, `probes/unitminutes.py`, every title
matched once). The units file's "about" gains one clause naming that run. gaitBots.test.ts is the same on 289a5417c as on 89f81a1e3.
Before merge 2, merging this side's removals was checked against the split's files: the 5 changed export lines are all still defined,
and none is called from the split's files.

## Checks so far
| Check | On | Counts line | Result |
|---|---|---|---|
| registrycheck | 3d6933013 | PASS (18 stages each registered everywhere; 18 lists checked in CI; 247 s) | EXIT 0 (`logs/m1-reg-tsc-3d6933013.txt`) |
| tsc | 3d6933013 | no output | EXIT 0 |
| registrycheck | 351ea3a8a | PASS (18 stages; 18 lists; 268 s) | EXIT 0 (`logs/m2-reg-tsc.txt`) |
| tsc | 351ea3a8a, and 142a55a46 (with What's New) | no output | EXIT 0, EXIT 0 |
| `rolledplan.ts --shards --print` | 351ea3a8a | 9 shards; 64 units, each in the plan exactly once (libstage in its 3 parts); none missing or extra | EXIT 0 (`logs/rolledplan-print-351ea3a8a.txt`) |
| `tsx --test src/game/ciTests.test.ts tools/engine/rolledplan.test.ts` | 351ea3a8a | tests 10, pass 10, fail 0 (expected 10: 4 + 6) | EXIT 0 (`logs/ciTests-rolledplan-351ea3a8a.txt`). Plant on the rehearsal: without the unit, ciTests fails 1/4 naming gaitBots.test.ts |
| lockall --layouts 16 --out | 2c2a49d65 (main) | wrote 3264 builds of 102 stages | EXIT 0 (`locks/lock-main-2c2a49d65.json`) |
| lockall | 3d6933013 (merge 1) | 3264 builds; vs main: byte-identical (`cmp`), 102/102 unchanged | EXIT 0, PASS |
| lockall | 351ea3a8a (merge 2) | 3264 vs 3264 builds; keys on one side only 0/0; **101/102 unchanged; 3-3 only: 32 builds (16 normal, 16 easy)** | EXIT 0, PASS (expected 3-3 only) (`logs/lockdiff-main-vs-m2-351ea3a8a.txt`) |
| whatsNew.test.ts | 142a55a46 | tests 4, pass 4, fail 0 (expected 4) | EXIT 0 |

lockdiff is REL-31's `probes/lockdiff.py`, copied here. Unlike `lockall --check`, it also counts build keys found on only one side.

## What's New (step 3; the lead approved 8:09 AM with lines 2 and 3 joined)
0.10.7, 2026-12-07 (`date`), "Something huge in the dark". Each claim re-checked on 351ea3a8a:
1. "New stage: Footprints in a Circle. Something huge is walking in the dark." (73): stagePlan.ts:97, the name and blurb word for word.
2. "I follow its footprints. When it walks, I walk. When it stops to listen, I hold still." (86): level33.ts:52, :58 (his stretches behind
   body 1); gaitPiece.ts:419 (the prints drawn on the floor); gait.ts:2-3 (the rule), :15-18 (each stop listens; a move it hears is a miss).
3. "If it hears me, it stamps, and I land back on an old footprint. No hearts lost." (79): gaitPiece.ts:301-303 (the stamp knocks him to
   his last safe print), :375 host.setBack; engine.ts:802 -> :9062 lanternSetBack "nothing lost"; gait.ts:5 "Never a heart".
4. "Little cave frogs hop along in its footprints and freeze when it stops." (71): frogLine.ts:2, :5-6; laid in level33.ts:180.
5. "Its last big stamp breaks the mud wall, and the way out opens." (62): gait.ts:648-653 (the walk-off's 12th footfall is weight 2 and
   pushes 'break'; the 16 `out` footfalls after it are weight 1); gaitPiece.ts:310-315 (wall.broken, slam, crumble); level33.ts:70, :154, :235.
package-lock.json's own version still reads 0.10.4. 0.10.5 and 0.10.6 did not bump it either, and the brief names only package.json and
whatsNew.ts, so it is left as it is.
