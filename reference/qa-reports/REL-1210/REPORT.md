# REL-1210: the 0.10.10 candidate (3-6 "Grandma's Things", Dot's lines on time, the sleeping rail head that never jumps)

**NEXT STEP (the lead):** @@NEXT@@

**FROZEN HEAD: `5d5c2a2e87c1e4755cef478c7fc0c925bb787a5c`** on `release-0.10.10` (pushed 11:52:58 AM ET 12-11, from `date`). Every commit after
it on the branch is report-only (`reference/qa-reports/REL-1210`, `[skip ci]`; CHECKED: no workflow run started for them). Its run:
**48829976904** (head_sha 5d5c2a2e8).
Freezes in order: `92313b3e0` 11:28:42 AM (run 48825399288: its paintcheck (1) found one fixed id still listed; cancelled on the lead's
word 11:52 AM) -> **`5d5c2a2e8` 11:52:58 AM** (that one JSON line off; `final/refreeze-diff-92313b3e0-5d5c2a2e8.txt`: outside this report
folder the two heads differ ONLY by `tools/engine/paintcheck.known.json`, 1 deletion; its only readers are paintcheck.ts and knowncheck.mjs,
`git grep`). Checks finished on 92313b3e0 before 11:52 carry over on that diff (the lead accepted 11:57 AM); every check that had not
started ran on 5d5c2a2e8 (castBots.test had started for a second on the old head: killed, kept as `*-CUT-moved-to-new-head.txt`).
Clock (all from `date`): 12-10 started 6:57:55 PM, phase 1 merged 7:04 PM, paused 8:23 PM (about 1 h 30 used); 12-11 resumed 10:11 AM
(What's New), phase-2 GO read 11:13 AM, merged 11:13:51 AM, first freeze 11:28:42 AM, refreeze 11:52:58 AM, this report @@REPORT_TIME@@.

## What is in it (merges --no-ff by hash, never rebased; NO conflicts in any)
- origin/main `717888b01` (0.10.9) -> `t-direct-36` `d5b8b8a41` -> `3bca5696d`; `t-eng-headdrift` `6080db08e` -> `8a56d1857` (phase 1);
  `f099e3625` 0.10.10 + What's New (the lead's approval 12-10 7:28 PM, verbatim to his STATUS.md:132-134); `t-direct-36` `28364721822e`
  (phase 2: holds ENG-36K 39708af4b, the petal fix, ENG-36R code-final 3aa4ebf5c with 934e38803 and 6080db08e, the clue 1b3d4dae2;
  CHECKED by `git merge-base --is-ancestor`) -> `92313b3e0`; `5d5c2a2e8` the one-line paintcheck.known.json fix (the lead's ruling 11:52 AM).
- The phase-2 merge deleted only `reference/` stills (0 files elsewhere) and did not touch package.json or whatsNew.ts.

## The check table (on 5d5c2a2e8 unless the row names 92313b3e0; each log's first line names its head)
| Check | Counts line | Result |
|---|---|---|
@@CI_ROWS@@
| tsc (92313b3e0; and after each merge) | no output | EXIT 0 |
| registrycheck (92313b3e0) | "PASS (18 stages ... each registered everywhere; 5 hand-made levels' sheets: 3-2, 3-3, 3-4, 3-5, 3-6; 18 lists checked in CI; 175 s)" | EXIT 0 |
| lock vs main 717888b01 (`lockall --layouts 16 --check --intended 3-6`, lockdiff; 92313b3e0) | "101/102 stages unchanged"; lockdiff 3264 vs 3264, keys only in either 0, **3-6 only** (32 builds); vs phase-1 8a56d1857: 3-6 only (collectibles, kit, searchFerns, size) | EXIT 0, as intended |
| paintcheck `--stages 3-6 --known` after the fix | "PASS, no new painted style falls through to code terrain (0 known ids seen ...)" | EXIT 0 |
| drawcheck ALONE, the gate's list (92313b3e0; nothing else ran from 11:28:50 to 11:47:01) | "played 48 of 48 asked"; "PASS (1091 s)" (0.10.9: 1039 s) | EXIT 0 |
| drawcheck 3-6 + 3-5 alone (`DRAWCHECK_SCENARIOS=3-6,3-5`; 92313b3e0) | "played 4 of 4 asked"; "PASS (109 s)"; notes only (shrunkOver2_5x 1.00 / 3.00, fails over 32) | EXIT 0 |
| castBots 3-6 seeds 1-40, both settings, every tier, rows read (92313b3e0) | 9 of 9 lines PASS 40/40; 360 rows: dark.unlit empty on all, lives 0, rescues 0, hits 0 | EXIT 0 |
| castBots 3-5 seeds 1-40, both settings, every tier (92313b3e0) | 9 of 9 PASS 40/40; 360 rows: rescues 0, lives 0, unlit 0; tangle hits child N 16, middle N 8, expert N 1 (= ENG-DRIFT's fix-35) | EXIT 0 |
| huntedBots (the toy; 92313b3e0) | every tier 3/3 to the door, 0 strands; child N catches 5, lives lost 0 (= ENG-RAIL's fix3) | EXIT 0 |
| huntedBots `--pebbles` (92313b3e0, and bisected) | child Easy **1/3, 2 strands** (rescued at x1607, x1704 "the puzzle pebbles"); every other tier 3/3 | EXIT 0; **found, not shipped as a fault** (below) |
| validate.test + world1.test (the 2 pinned-roll files no workflow runs; 92313b3e0) | "# tests 50 # pass 38 # fail 12"; the 12 names IDENTICAL to 0.10.9's | inherited |
| gaitBare + gaitLearn + gaitBots (92313b3e0) | "# tests 23 # pass 23 # fail 0" | EXIT 0 |
| castBots.test.ts | "# tests 29 # pass 29 # fail 0" (ENG-36R's re-founded plant) | EXIT 0 |
| BASE_PATH vite build + chunkcheck | vite EXIT 0; "chunkcheck: PASS" (68 JS, 22 at the start; index 860,369 B, 3,133,935 spare; 0.10.9 844,597) | EXIT 0, EXIT 0 |
| npm run build:store | "Store build check passed: dist has no tracking, ads, collector, service worker or outside addresses." | EXIT 0 |
| clipcheck | "PASS (83 known) (536 s)" | EXIT 0 |
| sayspage 3-6, 3-5, and each `all` | each "no engine, or the stage's last giant is no closing" | EXIT 1 x 4: **CANNOT RUN these stages** (sayspage.mjs:64 plays only a stage whose last giant is a closing; neither has a giant), NOT a pass; as 0.10.9 (the lead's ruling 12-09); its question answered by the pagebot SAID traces below |
| test page: `build.py "0.10.10 candidate: 3-6"` + smoke | "425 new/changed, 0 removed against the last publish"; "smoke: OK" | EXIT 0, EXIT 0; NOT published (the lead does) |
| pagebot 3-6 (vite dev, fresh save): adult N up / adult N side / kid E up / middle E side | all four to the SHRINE: 154.6 / 154.5 / 157.6 / 195.1 s; lives 0, hits 0, rescues 0, page errors 0, console errors 0 | EXIT 0 x 4 |
| 3-6 lines trace (trace.py vs says36) | **BAR PASS x 4**: 7 of 7 laid lines on time on every shape (worst lag 439 px, bar 600) | PASS |
| pagebot 3-5 (vite dev, fresh save): adult N up / adult N side / kid E up / middle E side | all four to the SHRINE: 247.0 / 247.5 / 352.1 / 360.3 s; lives 0, hits 0, rescues 0, page errors 0, console errors 0 | EXIT 0 x 4 |
| 3-5 lines trace (trace.py vs says35) | **BAR PASS x 4**: 7 of 7 laid lines on time on every shape (worst lag 402 px); the border line now first (lag 106-133 px) on every fresh save, where 0.10.9 had it LATE (2139-6055 px): Dot's queue (ENG-DQ) as played | PASS |
| Play Store §6 | the table in PR-BODY | items 1-7 by the diff and the checks above; airplane mode and the kill test NOT RUN (no phone) |

## Stills (`stills/`, from the pagebot plays on vite dev, 390x844 upright / 844x390 sideways, each looked at by me)
- `3-6-*-sheet-5d5c2a2e8.jpg` (every 15 s and the end), `3-6-*-end-5d5c2a2e8.jpg`: the title card, Dot's lamp oval in the dark, Dot's and
  Pokey's cards on time ("I'm holding the light.", "It's a door.", "Hold it steady. I'll do the crouching."), the fern doors with the
  hollow behind, the root bridge, the crumbling shelves, the grotto mouth lit, Dot's last line at the shrine; the end card (middle Easy
  sideways): "Stage 3-6 · Grandma's Things", "GRANDMA'S THINGS 3/5" with the five icons, "Meeca's trail: A Glinting Fern".
- `3-5-*-sheet-5d5c2a2e8.jpg`, `3-5-*-end-5d5c2a2e8.jpg`: the sleeping heads, the moss curtains, the lanterns' glow at the edges, Dot's
  and Pokey's cards on time, the World 3 closing scene "All Ferns Look Alike". Still very dark upright (0.10.9's named rough spot).

## What's New 0.10.10 (in the code at f099e3625, src/game/whatsNew.ts:22-31; each claim re-checked on the frozen head)
"Ferns in the dark": "New stage: Grandma's Things. Dot hid them in the ferns, deep in the dark." (stagePlan.ts:102; level36.ts:134 the dark
from x1200; engine.ts:3682-3686) / "A glowworm rides on Dot. In her light, the right fern glints, and I crouch to look." (dotLamp.ts:2-3;
fernPiece.ts:6; engine.ts:3686) / "Dot says her words at the right spot now, not after I've walked past." (dotGuide.ts:299-305 ownLine;
:276 and :610 the old-news drop). whatsNew.test + playerText.test "# tests 86 # pass 86" on f099e3625. Two citations moved since the draft
(level36.ts:131 -> :134, engine.ts:3680-3684 -> :3682-3686); the words did not change.

## Found, not shipped as a fault (the lead's ruling 11:57 AM)
- **huntedBots `--pebbles`, child Easy 1/3 to the door, 2 rescues** (0.10.9 and main: 3/3). BISECTED (each tip run here,
  `final/huntedBots-pebbles-bisect-*.txt`): main 717888b01 3/3; t-eng-rail 739b3ffd9 1/3; t-direct-36 d5b8b8a41 1/3; t-eng-headdrift
  6080db08e 1/3; t-eng-36r 934e38803 1/3; 5d5c2a2e8 1/3. ENG-RAIL changed only `tools/inspect/` (the bots' skill), nothing in the game;
  its own proof ran huntedBots without `--pebbles`. The live 3-5's castBots s1-40 are clean. Filed on the engine line by the lead.
- **castBots.test #29 (12-10, phase 1):** ENG-DRIFT's own red; re-founded by ENG-36R job 5; 29/29 on the frozen head.
- **hint.3-6.search** (dotLinesData.ts:175) still says "Slide down by a rustling fern to search." while 3-6's right fern glints; flagged
  12-10, sent by the lead to DIRECT-36 and Matt; not changed here.

## Owned
1. 12-10: checkpoint 3 said "no workflow runs castBots.test.ts" (I had grepped only the yml; the rolled job runs it via rolled.units.json).
   Corrected to the lead at 7:33 PM.
2. 12-11: the report's step-4 time was first typed as "10:14 AM"; replaced by the commit's own time (10:12 AM, git log) before the push
   that mattered; timecheck PASS after.
3. 12-11: my 30-minute line to the lead said "12:34 PM"; `date` read 12:32 PM. Typed, not read.
4. The first freeze (92313b3e0) went out before paintcheck ran anywhere on it; CI found the stale known id. A release's freeze should run
   `paintcheck --known` for the stages it turns into direct files first (as 3-5 at 0.10.9): the same miss twice.
5. The two 12-10 lock files (1.8 MB each) went in uncompressed; the phase-2 lock is gzipped.
6. Rules read: RULES.md, cards/release.md, methods/release.md, methods/gates.md (the brief's FETCH_HEAD). LESSONS.md not read: RULES.md
   (12-03) retires it and wins over older files.
