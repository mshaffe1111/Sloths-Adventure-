# REL-0109: the 0.10.9 candidate (3-4 The Humming Glowworms, 3-5 Sleeping Vines, Dot's help rung, the growth check as played)

**NEXT STEP (the lead):** the candidate is GREEN on its frozen head `bd07a3db5` (run 48453927816: success, 30 of 30 jobs). Matt has played it (your
test link republished 9:16 PM from bd07a3db5: "Both ate good"), which is not "push". On Matt's word "push": open the PR from `release-0.10.9`
to `main` with `reference/qa-reports/REL-0109/PR-BODY.md` (not a draft). If PR #84 (0.10.8) is still open, merge order matters: #84 first,
or this PR carries 0.10.8 too.

**FROZEN HEAD: `bd07a3db5171a5ae66c82fbb8e6a8afabb0a0f48`** on `release-0.10.9` (pushed 9:07:14 PM ET, from `date`), built on `release-0.10.8`
`6cfa973e8` (0.10.8 = main `bdd0b7720` + ENG-33V; PR #84 open; main was still `bdd0b7720` when I branched at 6:07 PM). Every commit after it on
the branch is report-only (`reference/qa-reports/REL-0109`, `[skip ci]`; CHECKED: no workflow run started for them).
Freezes in order (each refreeze on the lead's ruling): `634363850` 8:02 PM (run 48445060448: gates red on timecheck only, DIRECT-34's report
dated 12-10; cancelled by the next push) -> `aaa906c41` 8:19 PM (that date fixed; run 48447473319 cancelled) -> `50c78ed41` 8:25 PM (the medal clue, chosen by the lead with
Matt's permission; **run 48448210839 success 30/30**) -> **`bd07a3db5` 9:07 PM** (DIRECT-34's ending fix, the lead's ruling 8:42 PM).
Clock (all from `date`): started 6:05 PM; phase 1 merged 6:09 PM; first freeze 8:02 PM; last freeze 9:07 PM; this report 9:43 PM.

## What is in it (merges --no-ff by hash, never rebased; conflicts only list unions, both sides kept)
- `t-eng-help` `318f8c806` (ENG-HL1) -> `4901eef12`; `t-eng-grow` `39c9256e` (ENG-GROW) -> `61ebb307a`; `t-direct-34` `34833a217` -> `bcddfe1ce`,
  its petals `f880f81f8` -> `37fdc3d7f`, its ending `36f5f1036` (code `08107bf10`) -> `bd07a3db5`; `t-direct-35` `1c3746363` -> `624e7de21`, then
  `2413f4448` `c38d1a11a`, `369eb79d6` `b9ec0b2a3`, `64f660fe2` `3cdcaaa0b`, `6c561ccc9` `4592d9ad2`, **`627fbf902` FINAL** `0029c62a8`, each data only.
- Unions: `direct/registry.ts` (LEVEL_34 + LEVEL_35), `stageSheets.ts` (3-4's and 3-5's rows). `tools/inspect/firsttimer.ts` auto-merged each
  time: CHECKED (`git diff <other side> <merge> -- tools/inspect/firsttimer.ts`) = the other side plus exactly 0.10.8's one ENG-33V hunk.
- Fixed on the candidate at the root, one commit each, every one on the lead's ruling (PR-BODY's table): `f9b19f639` thread.test, `4564bafaf`
  realPlay.test, `1bb8f0e12` 3-4's preload row, `db8963488` the `rail` preload key, `1da030ebc` + `caadf0f8a` the fork population (0.10.7's 31
  ids), `1e3d3ab80` w3Puzzles, `9b79720d9` paintcheck.known, `13186c5aa` hushArt's font, `313ab41db` the coverage row, `bc559954f` `railTime.ts`,
  `2f842ed92` a direct-level find by its kind, `aaa906c41` DIRECT-34's report date; `634363850` version + What's New; `50c78ed41` the medal clue (chosen by the lead with Matt's permission).

## The check table (on bd07a3db5 unless a row names another head; "stands" rows carry their proof)
| Check | Counts line | Result |
|---|---|---|
| CI candidate run 48453927816 (head_sha bd07a3db5) | "conclusion success"; 30 jobs, 30 success (test 1-6, gates, drawcheck, paintcheck 0-2, rolledplan, rolled 1-10, seedplan, seedlists 1-7); created 02:07:17Z, done 02:42:24Z (9:07-9:42 PM ET); logs in `ci-48453927816/` | success, 30 of 30 jobs |
| CI test (1)-(6), the suite | "# tests" 824 / 916 / 841 / 996 / 852 / 740 = **5,169**; "# fail 0" in every shard; 3 todo (the committed three, as 0.10.8) | PASS |
| the suite by name vs 0.10.8 (run 48218200099) | 0.10.8 4,977 -> 5,169: + 194 names, - 2 (both renamed: ENG-GROW's "AS PLAYED" growth check, stageSheets' World 3 test naming 3-4's threads) (`final/suite-namediff-0.10.8-vs-bd07a3db5.txt`, the same diff as 50c78ed41's); vs 50c78ed41 (run 48448210839) identical by name | every added/removed name located in a test file a merged branch changed (`final/suite-names-located-50c78ed41.txt`; the 22 template-built names by their fixed words, `final/unlocated-tails-located-bd07a3db5.txt`) |
| CI gates / gates: tsc, artcheck, vite build, chunkcheck, knowncheck, generalitycheck, coveragecheck, roadmapcheck, timecheck, clipcheck, kbdcheck | tsc PASS; "art check: 1044 images" PASS (0.10.8: 1027, + the 17 new); "chunkcheck: PASS" (68 JS, 22 at the start); knowncheck PASS; "generality check: 92 engine files ... 26 literals, 26 known" PASS; "coveragecheck: PASS"; "roadmap: 507 open, 62 done" PASS; timecheck PASS; clipcheck "PASS (83 known) (491 s)"; kbdcheck "PASS (115 s)"; the job 14.8 of 30 min | success |
| CI drawcheck; paintcheck 0-2; rolled 1-10; seedplan + seedlists 1-7 | drawcheck "played 48 of 48 asked", "PASS (1096 s)", 20.6 of 45 min; paintcheck "2218 / 2196 / 2096 builds", PASS, 0 new; rolledplan + rolled 1-10: 572 tests, 571 pass, 0 fail, 1 todo (0.10.8: 564; + 8 named, none removed, all from t-direct-34's two new files: `final/rolled-namediff-0.10.8-vs-bd07a3db5.txt`; identical by name to 50c78ed41's run); seedplan + seedlists 1-7 PASS, the slowest 24.8 of 50 min | success, 23 of 23 jobs; no job within 20% of its limit |
| the same full set on 50c78ed41 (the freeze before; only level34.ts and its test differ) | run 48448210839: success, 30 of 30 jobs; suite 824/916/841/996/852/740 = 5,169, 0 fail, 3 todo | success |
| lock vs 0.10.8 (`lockall --layouts 16`, lockdiff) | "builds: 3264 vs 3264 ... stages unchanged: 100/102": 3-4 and 3-5 (32 builds each); vs 2f842ed92's lock "101/102", only 3-4 | as intended |
| registrycheck | "PASS (18 stages ...)" here on every trial head (151-196 s); on bd07a3db5 in CI's rolled job: "registrycheck: PASS (18 stages ... 147 s)" | PASS |
| What's New 0.10.9 (`final/whatsnew-checks-50c78ed41.txt`; whatsNew.test + playerText.test) | 7 lines + title, every claim at file:line (22 citations); "# tests 86 # pass 86"; dated 2026-12-09 from `date`; the lead's words (6:26 and 7:44 PM) | PASS |
| the medal clue (finds, findsPlaced, findHints, story32, fixaWords, w3Stages, playerText, whatsNew) | "# tests 114 # pass 114 # fail 0" on 50c78ed41 | PASS |
| drawcheck ALONE, full list (634363850; STANDS: the list holds neither 3-4 nor 3-5, and the hint is read only by the Satchel: `final/stands-proof-bd07a3db5.txt`, `final/hint-readers-proof-50c78ed41.txt`) | "played 48 of 48 asked"; "PASS (1039 s)" (0.10.8: 1016 s). During it a 1-second `timecheck` and git/gh calls ran (owned below) | EXIT 0 |
| drawcheck ALONE, 3-4 + 3-5 (`DRAWCHECK_SCENARIOS=3-4,3-5`; the gate's list has neither) | "played 4 of 4 asked"; "PASS (104 s)"; notes only (shrunkOver2_5x 1.00 / 3.00, reported, fails over 32) | EXIT 0 (bd07a3db5 and 50c78ed41) |
| BASE_PATH vite build + chunkcheck | "chunkcheck: PASS" (68 JS, 22 at the start; index 844,597 B, 0.10.8 803,837; cast 1,801,791 B); largest dist file 2,814,618 B | EXIT 0, EXIT 0 |
| npm run build:store | "Store build check passed: dist has no tracking, ads, collector, service worker or outside addresses." | EXIT 0 |
| gaitBare + gaitLearn + gaitBots (firsttimer.ts merged) | "# tests 23 # pass 23 # fail 0" (50c78ed41; bd07a3db5 changes only 3-4's data) | EXIT 0 |
| castBots 3-4 seeds 1-40, both settings, every tier | 9 of 9 lines PASS 40/40; hits 0, lives 0; under the floor 0 | EXIT 0 |
| castBots 3-5 seeds 1-40, both settings (50c78ed41; STANDS: 3-5 identical in the lock) | 8 lines PASS 40/40, middle Easy 39/40 (seed 32, rescued once: known, bot policy, not a stage fault, below); lives 0; tangle hits kid N 11, child N 37, middle N 5, expert N 8 | EXIT 0 |
| castBots 3-3 seeds 1-12, both settings (50c78ed41) | 9 of 9 PASS 12/12, hits 0 lives 0 (the snail stays in plain sight) | EXIT 0 |
| huntedBots (the toy) and `--pebbles` (50c78ed41) | every tier 3/3 to the door, 0 strands, 0 rescues; toy: child Normal catches 7, lives lost 1 (45/95/174 s), every other tier 0/0; pebbles: child Normal catches 3, middle Normal 1, lives 0 everywhere (ENG-35Z's shipped numbers, c6b0867b; the known "Normal race against the child tier" follow-up, ruled not a stop 6:11 PM) | EXIT 0 x 2 |
| validate.test + world1.test (the pinned-roll files CI does not run; release.md step 6: 236 pinned files = 0.10.8's 219 + 17 from the merged branches) | "# tests 50 # pass 38 # fail 12": the 12 failing names IDENTICAL to 0.10.8's (diff empty) | inherited |
| sayspage 3-4, 3-5, both `all` | each run "no engine, or the stage's last giant is no closing" | NOT APPLICABLE (no giant): sayspage.mjs:62-64 plays only a stage whose last giant is a closing (the lead's ruling 8:36 PM); its question answered by the pagebot SAID traces below |
| test page: `build.py "0.10.9 candidate: 3-4 and 3-5"` + smoke | 424 files (limit 480, 56 free; largest 7.2 MB); "smoke: OK" (title, 1-1, 2-5: 0 problems) | EXIT 0, EXIT 0; NOT published by me (the lead published his own at 9:16 PM) |
| pagebot 3-4 (vite dev), fresh save: adult N up / adult N side / kid E up / middle E side | all four to the SHRINE: 154.1 / 153.9 / 152.5 / 179.2 s; lives 0, hits 0, rescues 0, page errors 0, console errors 0 | EXIT 0 x 4 |
| pagebot 3-4 adult N upright, `PB_Q='&lessons=off'` (the real case) | SHRINE 154.0 s; lives 0 hits 0 rescues 0 errors 0; trace "BAR PASS" (Pokey x20523, x22171; Dot x23589 at 150.5 s) | EXIT 0 |
| 3-4 line trace (trace.py vs says34), fresh save (worst case) | adult N up/side: BAR FAIL (5): 2 teach lines and Pokey's two LATE, Dot's last MISSING; kid E up FAIL (3), middle E side FAIL (2): early teach lines LATE only | accepted (the lead, 9:30 PM): worst case only, below |
| pagebot 3-5 (50c78ed41; STANDS), fresh save, the 4 shapes | all four to the SHRINE: 236.9 / 229.3 / 227.8 / 271.9 s; lives 0, hits 0, rescues 0, errors 0 | EXIT 0 x 4 |
| 3-5 line trace (trace.py vs says35) | 6 of 7 ok on adult N up/side and kid E up (the border line LATE, lags 2335/2325/2139, before the moss line); middle E side: border LATE 6055 AFTER the moss line, "Don't. Move." 601 (1 px over) | accepted (the lead, 9:07 PM): his lessons-off middle E side has the border before the moss |
| Play Store §6 | the table in PR-BODY | items 1-7 by the diff and the checks above; airplane mode and the kill test NOT RUN (no phone) |

## Stills (`stills/`, from the pagebot plays on vite dev, 390x844 upright / 844x390 sideways, each looked at by me)
- `3-4-*-sheet-bd07a3db5.jpg` (every 15 s and the end), `3-4-*-end-bd07a3db5.jpg`; `3-4-adult-normal-upright-lessonsoff-sheet-bd07a3db5.jpg`:
  the hum ledges and threads, the lit caps, the drips, the swing, and the new ending whole: "I didn't hurry once." on the grotto floor, then
  Dot's "That was YOU? I thought it was them." at the shrine.
- `3-5-*-sheet-50c78ed41.jpg`, `3-5-*-end-50c78ed41.jpg`: the sleeping head on its rail with its eye-light, the moss curtains, the lanterns'
  glow at the screen's edges, the leaves, every line on Dot's card, the closing scene.
- `3-4-*-sheet-50c78ed41.jpg`: the ending before DIRECT-34's fix (its missing pair), kept as the before.

## Rough spots and follow-ups, named (each the lead's ruling)
- **Dot's queue (the first engine job after this release).** A line the level lays at a spot must outrank a wayside or tip line, and a tip
  about a thing he has passed must be dropped. Evidence: 3-5's border line comes late on every save (the hidden keepsake's fern lines at the
  start hold the card to ~22 s: wayside.ts fernLine, or dotLinesData.ts:15's fern tip when the search is untaught), and on a FRESH save, middle
  Easy sideways, after the moss line (x10005 vs x8245); 3-4's fresh-save Normal ending loses Dot's last line (way.3-4's line at the exit and
  the lesson backlog). The real case (lessons learned) shows 3-4's ending whole and 3-5's border before the moss.
- **The 3-5 bot rescue, middle Easy seed 32 (castBots 39/40): known, bot policy, not a stage fault.** Traced inside castBots
  (`logs/trace32-*.txt`): he creeps on the leaves under head 3 (loop 13200-13700, wholly over leaves), is seen before his reaction delay ends,
  hides in the curtain at 13000, comes out, is seen again; 20 s with no progress -> rescue. Follow-up for the engine line: railPlan waits until
  a sleeping head is past a creep's reach before stepping onto leaves under its loop, and does not move during its reaction delay in the light.
- **The hunted bots' "Normal race against the child tier"** (huntedBots child Normal catches 7, lives lost 1): ENG-35Z's known follow-up.
- **sayspage for stages without a giant** (it plays only a giant's closing).
- **The dead hand-built protos of the direct ids** (HAND_STAGES 3-2..3-5, the sinkhole branch, their pieces and their tests) go together.
- **The time model:** `railTime.ts` feeds eraRoll's quick route (rollGuard, era); `stageTime.ts` modelStage does not read it yet (as gaitFloor
  does), so stageQuality's model times for 3-5 still walk under the heads.
- Both stages read very dark upright, Pokey small in the grotto (the lead's 3-4 note, DIRECT-34's own rough spot).

## Owned
1. My 7:53 PM message to the lead said "8:00 PM": typed, not read from `date`. Every later time was read in the same step.
2. My 8:32 PM counts line misstated huntedBots ("lives 0", "1 catch"): I had read only the tail of the output. Corrected at 8:34 PM from the full files.
3. One commit's trailer carried the lead's session id; amended before any push (`9b79720d9`).
4. My first before-probe for the rail floor ran on the wrong tree (c38d1a11a, about to be switched): stopped, marked CUT, re-run on b9ec0b2a3.
5. The container restarted at about 7:04 PM: the lock and the 94-file run on 1e3d3ab80 were cut (`logs/*-CUT.txt`) and re-run on caadf0f8a.
6. The plan's sayspage step could not run on 3-4/3-5 (a giant's tool); the lead's 8:36 PM ruling.
7. During the full drawcheck (meant ALONE) a 1-second `node tools/timecheck.mjs` and git/gh calls ran in another tree (the refreeze at 8:19 PM).
8. Lessons for the level card (the lead's): a stamp's day comes from `TZ=America/New_York date`, like its time (DIRECT-34's "12-10"); a level
   that turns a stage into a direct file runs the whole suite, not an import-sized set (thread, realPlay, stageSheets, petals, finds,
   rollGuard, fonts, coveragecheck, paintcheck were all red from the levels' own changes and found here).
