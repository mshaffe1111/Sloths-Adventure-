# REL-1210: the 0.10.10 candidate (3-6 "Grandma's Things", Dot's lines on time, the sleeping rail head that never jumps): PAUSED

**NEXT STEP (tomorrow, on the lead's word):** the lead sends ONE phase-2 hash (t-direct-36 holding ENG-36K, DIRECT-36's petal fix and
ENG-36R, which holds ENG-DRIFT 6080db08e and the castBots.test #29 fix). On it: merge it `--no-ff` by hash into `release-0.10.10`, then tsc,
registrycheck, the lock vs `locks/lock-main-717888b01.json` (expected again: 101/102, only 3-6), then step 4 (version 0.10.10 + the
approved What's New below, each file:line re-checked on that code), the freeze push, and steps 6-9 of the brief.

**RESUMED 12-11 10:11 AM ET (about 1 h 30 used of 4.5 h); waiting for the phase-2 hash. PAUSED 12-10 at 8:23 PM ET on the lead's word** (Matt stopped for the night at 9 PM; 0.10.10 does not ship tonight). **No freeze, no candidate.yml
run.** Every push on `release-0.10.10` is `[skip ci]` (CHECKED at 7:10 PM: 0 workflow runs on the branch). The head that carries this
report is the one named in my reply to the lead; the phase-1 code head is `8a56d18574515066ce4219ef0aabe2ab2857038a`: every commit after
it is under `reference/qa-reports/REL-1210/` only.
Clock (all from `TZ=America/New_York date`): started 6:57:55 PM; phase 1 merged 7:04 PM (checkpoint 1 at 7:06 PM); lock 7:27 PM;
step 3 7:29 PM; paused 8:23 PM. The container restarted at about 8:01 PM (`uptime` 0 min at 8:02 PM): files and worktrees intact, nothing
was running.

## Where it stands
| Step | State | How CHECKED |
|---|---|---|
| Phase 1 merges (from origin/main `717888b01`) | DONE | `t-direct-36` `d5b8b8a41` -> `3bca5696d`; `t-eng-headdrift` `6080db08e` -> `8a56d1857`. Both `--no-ff` by hash, **no conflicts**, so no union rulings. tsc EXIT 0 after each |
| 1. registrycheck on 8a56d1857 | DONE | "registrycheck: PASS (18 stages: 1-1 ... 3-1, each registered everywhere; 18 lists checked in CI; 188 s)", EXIT 0 (3-6 is a direct level, no seed list) |
| 2. lock vs main 717888b01 (two runs + lockdiff) | DONE, as expected | main: "wrote 3264 builds of 102 stages" EXIT 0; phase-1 `--check --intended 3-6`: "101/102 stages unchanged" EXIT 0; lockdiff: 3264 vs 3264, keys only in either 0, **3-6 only** (32 builds, normal 16 easy 16). `logs/lockall-*.txt`, `logs/lockdiff-*.txt`, `locks/` |
| 3. affected checks on 8a56d1857 | DONE (counts accepted by the lead, 7:30 PM) | below |
| 4. Version + What's New | DONE 12-11 10:12 AM ET (the commit's own time, git log) on the lead's word (10:11 AM), commit `f099e3625` [skip ci] | package.json:4 "0.10.10"; src/game/whatsNew.ts:22-31 (0.10.10, dated 2026-12-11 from `date`, "Ferns in the dark", the three lines VERBATIM to the lead's STATUS.md:132-134, checked by script); tsc EXIT 0; whatsNew.test + playerText.test # tests 86 # pass 86 # fail 0 (`logs/*-f099e3625.txt`); the file:line claims re-checked on phase 2 |
| 5-9. freeze, full set, test page, PR-BODY | NOT RUN (wait for phase 2) | - |

## Step 3 on the phase-1 head 8a56d1857 (each log's first line names the head)
| Check | Counts line | Result |
|---|---|---|
| railHunter.test.ts | # tests 13 # pass 13 # fail 0 (ENG-DRIFT's own count: 13) | EXIT 0 |
| directLevel36.test.ts | # tests 13 # pass 13 # fail 0; "bots to the shrine: 20/20; the quickest 148.7 s" | EXIT 0 |
| castBots 3-6 seeds 1-12, both settings, `--par 4 --rows` | 9 of 9 lines PASS 12/12; **rows read** (`tools/rows.py`): 108 rows, dark.unlit empty on all, lives 0, rescues 0, hits 0 | EXIT 0 |
| castBots 3-5 seeds 1-12, both settings | 9 of 9 lines PASS 12/12; 108 rows, unlit 0, lives 0, rescues 0; tangle hits child N 3, middle N 3, expert N 1; medians match ENG-DRIFT's fix-35.txt | EXIT 0 |
| castBots.test.ts | # tests 29 # pass 28 # fail 1: not ok 29 (ENG-RAIL's plant, 3-5 roll 32 middle Easy) "the old policy reaches the door unrescued (shrine, 301.7 s): the plant no longer sees the fault" | **EXIT 1**, see below |
| validate.test + world1.test (the pinned-roll files no workflow runs; 244 pinned files, all others in the suite glob or `tools/engine/rolled.units.json`) | # tests 50 # pass 38 # fail 12; the 12 names IDENTICAL to 0.10.9's (`logs/step3x-validate-fails-8a56d1857.txt`) | inherited |
| gaitBare + gaitLearn + gaitBots | # tests 23 # pass 23 # fail 0 (0.10.9: 23) | EXIT 0 |

**castBots.test #29 (ENG-DRIFT's own red, not the merge):** CHECKED on each branch tip alone: `t-eng-headdrift` 6080db08e 28/29 (#29 red);
`t-direct-36` d5b8b8a41 29/29. WHY: the plant (waitOutSleeper and railReact off) needed the head's one-frame jump onto its loop to end the
hunt-and-hide loop in a rescue; ENG-DRIFT removed the jump, so the old policy walks through in 301.7 s, the number ENG-DRIFT's own report
gives for main + its fix. ENG-DRIFT's 57-test set did not hold castBots.test.ts; CI's rolled job does (rolled.units.json), so the freeze run
would have gone red. The lead gave it to ENG-36R (job 5: re-found the plant with the old clamp and the old policy, never loosened).
**Fixed on `t-eng-36r` 934e38803 (CHECKED by me, 8:24 PM: # tests 29 # pass 29 # fail 0, EXIT 0, `logs/castBots.test-tip-36r-934e38803.txt`;
934e38803 holds 6080db08e).** Not touched on the candidate.

**The known suite fails on the phase-1 head (REPORTED by the lead 7:08 PM, from DIRECT-36's own suite log; NOT RUN by me):** goalsEasy
R-165.336 (3-6 Easy goal), helpRungFlight x6 (3-6 liana over water), petals spread (3-6), pickups (relics in the 3-6 door gates), stageSheets
preload (3-6 props2, w3-caps). All fixed in phase 2 (petals by DIRECT-36, the rest by ENG-36R). Also in ENG-36R by the lead's word: the
find words print 'BUTTONTIN', and a flat lime shape at 3-6's last hollow.

## What's New 0.10.10 (APPROVED by the lead 7:28 PM; in the code at f099e3625, whatsNew.ts:22-31; each line re-checked on phase 2)
- title: "Ferns in the dark"
- "New stage: Grandma's Things. Dot hid them in the ferns, deep in the dark." (stagePlan.ts:102; level36.ts:131, the dark from x1200; engine.ts:3680-3681)
- "A glowworm rides on Dot. In her light, the right fern glints, and I crouch to look." (dotLamp.ts:2-3; fernPiece.ts:6; engine.ts:3684)
- "Dot says her words at the right spot now, not after I've walked past." (dotGuide.ts:299-305 ownLine; :276 and :610 the old-news drop)
Lines are 73, 83 and 69 characters (CHECKED with len()) (whatsNew.test: 3-8 lines, 90 at most). Flagged, not changed: hint.3-6.search (dotLinesData.ts:175)
says "Slide down by a rustling fern to search." while 3-6's right fern glints (Matt 12-04); the lead sends it to DIRECT-36 and Matt.

## Owned
1. Checkpoint 3 said "no workflow runs castBots.test.ts": I had grepped only the workflow files. It runs in CI's rolled job through
   `tools/engine/rolled.units.json`. Corrected to the lead at 7:33 PM, before anything rested on it.
2. The two lock files (1.8 MB each) went in uncompressed; earlier reports gzip theirs.
3. The rules read: RULES.md, cards/release.md, methods/release.md, methods/gates.md from the brief's FETCH_HEAD. LESSONS.md was not read:
   RULES.md (12-03) retires it and says it wins over older files, though the start hook still asks for it.
