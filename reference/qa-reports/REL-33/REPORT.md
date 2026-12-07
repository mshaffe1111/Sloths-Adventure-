# REL-33: release 0.10.7 candidate (3-3 "Footprints in a Circle"): GREEN on the frozen head 7618745fe

**NEXT STEP (3:09 PM ET Mon 12-07, from `date`):** FREEZE 4 is pushed (this commit). 0.10.7 was held at 12:59 PM: Matt could
not get past the start of 3-3. Freeze 4 = freeze 3 + ENG-33Q (`t-eng-33q` 29b63409f, merge 6dfabdca6), the fix. The full candidate run on
this head and the local checks 33Q's game change can reach (sayspage, builds, store, test link, stills) follow in `refreeze4/`. Freeze 3
below is SUPERSEDED.
Before the freeze, on 6dfabdca6: tsc EXIT 0; registrycheck PASS (221 s); directLevel33 16/16; gaitKeep 9/9; gaitLearn 3/3; gaitBots 11/11;
tierBots 9/9 (all EXIT 0). Lock vs main: 3264/3264 builds, 101/102, 3-3 only. Vs freeze 2/3 (beaeb78cd): 3-3 `gaits`, `proto.hints` only,
the same as 33Q's own lock read. What's New unchanged: no line is wrong on the new 3-3 (the lead's ruling).

**Freeze 3 (SUPERSEDED by freeze 4): `7618745fec69aea98b027a6e6e42f370a1110199`.** Candidate run **47860755712: success**: head_sha = this head,
29/29 jobs success (`ci-47860755712/summary.txt` and every job's log). It is freeze 2 plus ONE change, the lead's ruling at 10:58:
gates.yml drawcheck `timeout-minutes: 30` -> 45, and the header comment with today's times. `git diff --name-only` vs 06e936dac and vs
beaeb78cd outside this folder: only `.github/workflows/gates.yml` (CHECKED). So the lock (on beaeb78cd) and every local check on
06e936dac stand: no game byte changed. Checks the change can reach, run before the commit: YAML parse (drawcheck 45), ciTests +
rolledplan.test 10/10 (expected 10), rolledplan --shards --print EXIT 0, tsc EXIT 0 (`refreeze2/checks.txt`).
Run 47860755712: suite 844/824/862/877/710/835 = 4,952 tests, 0 fail, todo 1/1/0/0/0/1, the same totals as freeze 2. Every gates step
PASS. paintcheck 0-2 PASS. Rolled 1-9 PASS (tests 15, 32+5, 19+5, 37+5, 93, 94, 77, 96 with 1 todo, 74). Seedlists 1-7 PASS.
**Time caps on it:** drawcheck **17.0 of 45 min (38%)**: not within 20%. Gates job 20.9 of 30 (70%, clipcheck 763 s against 585 on
freeze 2), now the closest to its cap; under the 80% line. Paintcheck max 12.5 of 25 (50%). Rolled max 12.9 of 30 (43%). Seedlists max
26.1 of 50 (52%; per list in `ci-47860755712/summary.txt`). Rolledplan and seedplan 1.4 and 1.5 of 10. None within 20%.

**Freeze 2 (superseded only by the cap change): `06e936dac3bd7f12ff45756a4d424981346e78f0`.** Candidate run **47846639307: success**: head_sha = the frozen head, all 29 jobs
success (`ci-47846639307/summary.txt`, every job's log beside it). Cut from main 2c2a49d65 (PR #82, 0.10.6). Brief:
`reference/handoffs/briefs-1207/rel-33.txt`.

## What is in it (each merge --no-ff, by hash, never rebased)
| # | Branch, hash | Merge | Note |
|---|---|---|---|
| 1 | t-eng-split31 ab163dea3 (the CI split) | 3d6933013 | clean; tree = ab163dea3; lock byte-identical to main (102/102) |
| 2 | t-direct-33s 289a5417c (3-3; holds t-eng-33k 89f81a1e3, CHECKED merge-base) | 351ea3a8a | one conflict, gates.yml: the split's file taken whole; `tools/inspect/gaitBots.test.ts` added as one rolled unit, 0.5 min (11/11 tests, 24,599 ms in run 47820904473's **rolled** job, the job that holds the tools line on 89f81a1e3; `logs/gaitBots-minutes.txt`) |
| 2b | t-direct-33s 22a53e4ba (DIRECT-33S3: the petal at 11950 moved to 12200, data only) | beaeb78cd | fixes the red below |
| - | version 0.10.7 + What's New (the lead's 5 lines, 8:09 AM; each claim checked by file and line, `logs/whatsnew-checks.txt`) | 142a55a46 | package-lock.json's own version stays 0.10.4, as in 0.10.5 and 0.10.6 (the lead: leave it) |

NOT merged: ENG-33N (t-eng-33k b1d4f26e8), the lead's NO-3. Its trial: a clean merge, tsc EXIT 0, storyDoor + ciTests 6/6, lock identical
to merge 2's (`logs/eng-33n-trial/`).
**The red the full set caught:** the first freeze, 8d6bb7ddd (8:54), went red in run 47835689309, test (3): petals.test "spread out",
'3-3: 2140 px from 11950' (862 tests, 861 pass, 1 fail; reproduced here, `logs/petals-8d6bb7ddd.txt`). DIRECT-33S2's 111-file list did
not include petals.test; the full set caught it (the lead's note). Fixed by 2b and re-frozen at 9:50.

## The check table (freeze 2, 06e936dac, unless named; the game bytes of freeze 3 are the same)
| Check | Counts line | Result |
|---|---|---|
| candidate.yml test (1)-(6), deploy.yml's suite | tests 844/824/862/877/710/835 = 4,952; fail 0 each; todo 1/1/0/0/0/1 (R-165.312, 4-3 wall check: committed TODOs) | 6 x success |
| gates / gates | tsc; artcheck PASS (1014 images); vite build; chunkcheck PASS (68 JS, 22 at start); knowncheck PASS; generalitycheck PASS (26 literals, 26 known); coveragecheck PASS; roadmapcheck PASS; timecheck PASS; clipcheck PASS (83 known, 585 s); kbdcheck PASS | success, 15.8 of 30 min |
| gates / drawcheck | PASS (1359 s; 24 scenes incl. 3-3, upright and sideways) | success, **23.9 of 30 min = 79.7%**: on the 80% line (the 8:54 run took 16.9 on the same code). The lead raised the cap to 45 (freeze 3: 17.0 of 45) |
| gates / paintcheck 0-2 | PASS each (2218 / 2196 / 2096 builds of 34 stages) | success, 7.3 / 8.2 / 8.9 of 25 min |
| gates / rolledplan + rolled (1)-(9) | 9 shards, each names its units; tests 15, 32+5, 19+5, 37+5, 93, 94, 77, 96 (1 todo), 74; fail 0; buildcheck, storyTipScan, tipwalk, teachFirstScan, registrycheck PASS | 10 x success; longest 9.7 of 30 min |
| gates / seedplan + seedlists (1)-(7) | every list PASS. Per list (min): 1-8 0.6, 3-1 parts 9.9 / 18.6 / 25.5 / 18.0, 2-7 0.5, 2-2 0.5, 2-3 0.3, 2-5 0.3, 1-3 0.7, 1-4 3.0, 1-6 17.9, 2-6 0.7, 1-1 4.0, 1-2 1.2, 2-4 10.9, 2-9 1.2, 1-5 1.5, 1-7 2.7, 1-9 2.0, 2-1 3.8 | 8 x success; longest shard 27.7 of 50 min (55%); none within 20% (`probes/seedtimes.py`) |
| lock vs main (lockall --layouts 16, REL-31's lockdiff.py) | 3264/3264 builds; keys on one side 0/0; **101/102 unchanged: 3-3 only** (on beaeb78cd = the frozen head's code) | PASS (`logs/lockdiff-main-vs-2b-beaeb78cd.txt`) |
| registrycheck; tsc (beaeb78cd) | PASS (18 stages, 292 s); no output | EXIT 0, EXIT 0 |
| petals / levels / directLevel33 tests (beaeb78cd, each whole and alone) | 3/3, 13/13, 16/16 (each = its file's test() count) | EXIT 0 x 3 |
| `rolledplan.ts --shards --print`; ciTests + rolledplan.test | 64 units, each exactly once; tests 10, pass 10 (expected 10) | EXIT 0, EXIT 0 |
| sayspage 3-3, default and `all` | Normal + Easy, Tips + Skip tips: 6 lines said, all 4 story lines on the card each time | PASS, EXIT 0 x 2 (`final/sayspage-*`) |
| BASE_PATH vite build + chunkcheck | PASS; cast 1,799,243 B, index 801,616 B (budget 3,994,304); largest dist file 2,814,618 B | EXIT 0, EXIT 0 |
| npm run build:store | "no tracking, ads, collector, service worker or outside addresses" | EXIT 0 |
| test link build.py "0.10.7 candidate: 3-3" + smoke | 417 files of 480 (63 free), largest 10.5 MB; smoke OK (title, 1-1, 2-5: 0 problems) | EXIT 0, EXIT 0; NOT published |
| stills, built page, 3-3 x Normal/Easy x 390x844/844x390 @2x | 0 page errors, 0 console errors, 0 failed requests; setting read back; stage name on the page | EXIT 0 (`stills/`, `probes/stills33.mjs`) |
| pinned-roll list (release.md 6) | 216 files; CI runs 214 (194 in the suite glob of 758, 20 rolled units). NOT in CI: tools/validate/validate.test.ts, world1.test.ts (ciTests.known.json debt) | those two: 50 tests, 38 pass, 12 fail, the SAME 12 as main 2c2a49d65 |
| funcheck (release.md 4; not in CI) | FAIL (22 worse or new; 77 known) on BOTH main 2c2a49d65 and 06e936dac, the same lines (`diff`: identical). Inherited debt ("FAIL as before", VAR-19); this release moves no World 1 build | FAIL, inherited; for the PR body (release.md 7) |

**Play Store §6** (from `git diff 2c2a49d65 06e936dac`): 1 insets: no new screen or menu (App.tsx adds the dev-only `?fixture=` thread
route; DotGuide.tsx passes `laid`); clipcheck PASS. 2 Back: no new screen. 3 nothing sent: no new fetch, XHR, beacon or URL; build:store
check passed. 4 offline: no new remote load. 5 sound and wake: no new AudioContext, wake lock or visibility code; sounds reuse playBossSlam /
playCrumble / playRockWarn / playLand. 6 place kept: no save or storage write added. 7 no placeholder: the fixture route is dev-only, as the
chase/wheel/home ones. 8 saves: no save code touched; the real-phone kill test is NOT RUN (it needs a phone).

**Stills** (`stills/`, looked at by me): the dark first chamber, Pokey, Dot, a glowworm, Dot's World 3 card. Easy has its heart by the flag.
Named for the lead's eye: upright, the lower ~40% of the screen is dark ground below the floor (3-3's upright framing, not a broken draw).
**Owned:** two message times were typed instead of read from `date` (7:52, 8:12); both corrected to the lead the same minute.
**Noted (the lead, 11:04 AM):** the engine lanes moved to Opus (Fable ran out); nothing on release-0.10.7 changed because of it.
