# REL-1211: the 0.10.10 candidate (3-6 "Grandma's Things", 3-7 "The Hidden Door", 3-8 "Throw the Light")

**NEXT STEP (the lead):** the candidate is GREEN on its frozen head `4a0c214f0` (CI run 48911206870: success, 31 of 31 jobs) and every
local check below is run. Publish Matt's test link (your own pre-built one, same code `ce4e06fc5`; I built and smoke-tested one on the frozen
head and did NOT publish it), and on Matt's word "push" open the PR `release-0.10.10` -> `main` with `reference/qa-reports/REL-1211/PR-BODY.md`
(not a draft). Nothing else is open against main.

**FROZEN HEAD (freeze 2, the refreeze): `4a0c214f02c04599b7a5bcd6bebd784e855402b6`** on `release-0.10.10`, pushed 8:12:11 PM ET 12-11 (from
`date`), no [skip ci]; code = `ce4e06fc55f4704ba717f67485e6f191caac8486` (`git diff --quiet` outside this folder). Every commit after it is
report-only (`[skip ci]`; CHECKED: the branch's runs list shows no run after 48911206870). Its CI run: **48911206870** (head_sha 4a0c214f0):
**completed success, 31 of 31 jobs** (01:12:13Z-01:48:23Z = 8:12-8:48 PM ET). Freeze 1 `f059af149` (6:44:52 PM; run 48900395973: 28 of 31 jobs green) found three reds; each fixed at its root (below).
Clock (all from `date`): started 3:04 PM; phase 1 3:09; step 3 3:29-4:45; ENG-HUSH 4:56; ENG-SLOT 5:01; ENG-TESTS 5:16; SLOT f-ups 5:23 and
5:37; new 3-7 6:08; 3-8 6:26; freeze 1 6:44; refreeze pieces 7:23 / 7:28 / 7:42; container restart ~7:58 (only the lock's run 2 lost,
re-run); freeze 2 8:12. The lead extended my stop to 10:00 PM.

## What is in it (merges --no-ff by hash, never rebased; FREEZE.txt)
f55b1115b (REL-1210's frozen 3-6 `5d5c2a2e8` + reports) -> t-direct-37 `09c55760f` -> What's New 3-6+3-7 -> t-eng-hush `41fc2065f` ->
t-eng-slot `d465c3eb7` -> t-eng-tests `2c04f866c` -> t-eng-slot `a00c1dd14` -> t-eng-slot `49edfce34` -> t-direct-37 `57864a2e3` (3-7 final)
-> t-direct-38 `8c84a38fe` (3-8, ENG-BEADLINE inside) -> What's New 3-8 = freeze 1 -> t-direct-38 `37e5ba40a` (petals) -> ROADMAP R-165.698
(the lead's a9be04287 row) -> t-eng-quick `7a36c9c95` = freeze 2. Conflicts only at 3-8 (17 files), pre-solved on a scratch trial per the
lead's rulings (5:00 PM (a)-(f); 5:15 PM 3-7's sheet row `['hum-thread']`), recorded by rerere, replayed on the real merge
(`logs/trial38-resolution-cc-*.txt`); the inventory replay == `catalog_master.py --emit` byte for byte.

## Freeze 1's reds (CI 48900395973), each sent to the lead the minute it landed, each fixed before freeze 2
| Job | The line | Fix (the lead's ruling) |
|---|---|---|
| test (3) | `not ok 612 - spread out (Matt, 2026-10-30)...` petals.test.ts:55: `'3-8: 16780 px from 160'` | DIRECT-38 `37e5ba40a`: 40 petals in 3-8's data |
| gates | roadmapcheck: `✗ src/game/walkUnderSlot.known.json still lists 32 known defects, but no open R-item cites it` | R-165.698 (R-165.488 was taken on the lead's branch: caught, renumbered) |
| test (4) | rollGuard.test.ts:42 x4: 3-1 (1 roll) / 4-1 (8) / 4-6 (3) walk-under slots on sampled rolls; 3-8 "92 s for a quick player (needs 120)" x10 | ENG-QUICK `7a36c9c95` (3-8's route clock counts the bead room: 92 -> 139 s; the guard judges as on main, naming R-165.698) |

## The check table (each log's first line names its head; "f059af149" rows carry to freeze 2 on the diff below)
The refreeze diff vs freeze 1 outside reports (`final/refreeze-diff-f059af149-ce4e06fc5.txt`): `reference/ROADMAP.md` (1 row),
`src/game/direct/level38.ts` (+6, petals), `src/game/stageTime.ts` (a pure extraction), `tools/inspect/eraRoll.ts`: nothing of 3-6/3-7 moves
(the lock: byte-identical builds before and after ENG-QUICK). 3-8's own checks ran again on freeze 2.
| Check | Counts line | Result |
|---|---|---|
| CI candidate run 48911206870 (head_sha 4a0c214f0) | "completed success"; 31 jobs, 31 success (test 1-6, gates, drawcheck, slotcheck, paintcheck 0-2, rolledplan, rolled 1-10, seedplan, seedlists 1-7); logs `ci-48911206870/` | success, 31 of 31 |
| CI test (1)-(6), the suite | "# tests" 946 / 825 / 834 / 1089 / 795 / 885 = **5,374**; "# fail 0" in every shard; 3 todo, the same three as REL-1210 (R-165.312 roost boa; the two boulder wall-check todos) | PASS |
| CI gates job | tsc PASS; "art check: 1072 images" (REL-1210 1061, + 3-7's 6 + 3-8's 5); "chunkcheck: PASS"; knowncheck PASS ("paintcheck.known.json: 361 entries, 11 fewer than the base"); "generality check: 97 engine files ... 26 literals, 26 known"; "coveragecheck: PASS"; "roadmap: 508 open, 62 done" (R-165.698 added); timecheck PASS; clipcheck "PASS (83 known) (509 s)"; kbdcheck "PASS (116 s)" | success |
| CI drawcheck; slotcheck; paintcheck 0-2; rolled 1-10; seedlists 1-7 | "played 48 of 48 asked", "PASS (982 s)"; "slotcheck: 3264 builds ... 32 slots found, 32 listed; 0 new, 0 fixed-still-listed"; paintcheck "PASS ... (159 / 101 / 101 known ids seen ...)", 0 new; rolled 573 tests, 572 pass, 0 fail, 1 todo, names IDENTICAL to REL-1210's (`final/rolled-namediff-rel1210-vs-4a0c214f0.txt`); seedlists 1-7 success | success |
| tsc (after every merge) | no output | EXIT 0 |
| registrycheck | "PASS (18 stages ...; 7 hand-made levels' sheets: 3-2, 3-3, 3-4, 3-5, 3-6, 3-7, 3-8; 18 lists checked in CI; 144 s)" (0a7c09082) | EXIT 0 |
| roadmapcheck with R-165.698 | "PASS" | EXIT 0 |
| lock x2 vs main 717888b01, `--intended 3-6,3-7,3-8` (ce4e06fc5) | "lock: 99/102 stages unchanged", only 3-6/3-7/3-8; run1 == run2 byte-identical, and byte-identical to the pre-ENG-QUICK lock (775b3d97f); lockdiff 3264 vs 3264, 0 keys either side; vs phase 2b: only 3-8 `collectibles` (the petals); vs REL-1210's frozen-3-6 lock: 3-7 + 3-8 only | EXIT 0 |
| rollGuard.test whole + petals.test + directLevel38.test (ce4e06fc5) | "# tests 51 # pass 51 # fail 0 # todo 0" | EXIT 0 |
| step 3, touched set on 8355a74fc (450 files) | "# tests 3615 # pass 3601 # fail 10 # todo 4": 7 inherited (fail on the base too), 3 from the old 3-7, cleared on the final 3-7 (70/70, 0a859a102) | read |
| the delta T3b..freeze 1 (189 files incl. text-readers), f059af149 | "# tests 1789 # pass 1788 # fail 0 # todo 1" | EXIT 0 |
| castBots 3-6 s1-40, both settings, every tier, rows read (f059af149) | 360 rows: 0 rescues, 0 lives, 0 unlit, 0 RED | EXIT 0 |
| castBots 3-7 s1-40 (f059af149) | 360 rows to the shrine, 0 lives, 0 unlit; 13 R2-miss rescues + kid N s35 x5122 + s36 x6022 (= DIRECT-37's 6:02 PM 15), 0 RED | EXIT 0 |
| castBots 3-8 s1-40 (4a0c214f0) | 360 rows to the shrine; 1 rescue child N s35 (the shaft, DIRECT-38's named one; known); 11 water lives in 9 rows: kid N 5, child N 2, child E 4 (= DIRECT-38's s1-40 exactly; deadly pits, known); 0 hits, 0 unlit, 0 RED | EXIT 0 |
| huntedBots / --pebbles (f059af149) | every tier 3/3, 0 strands / child Easy 1/3, 2 strands (= REL-1210's finding, filed) | EXIT 0 / known |
| validate + world1 (f059af149) | "# tests 50 # pass 38 # fail 12", names IDENTICAL to REL-1210's 12 | inherited |
| gait trio; castBots.test (f059af149) | 23/23; 29/29 | EXIT 0 |
| drawcheck, the gate's list (f059af149) | "played 48 of 48 asked", "PASS (911 s)" (alone 7:13-7:23 PM, then beside three short refreeze tests for its last ~5 min) | EXIT 0 |
| drawcheck 3-6+3-7 (f059af149) / 3-8 (4a0c214f0) | "played 4 of 4", "PASS (92 s)" / "played 2 of 2", "PASS (63 s)" | EXIT 0 |
| clipcheck (f059af149) | "PASS (83 known) (511 s)" | EXIT 0 |
| BASE_PATH vite build + chunkcheck; build:store (f059af149) | vite EXIT 0, "chunkcheck: PASS" (68 JS, 22 at the start); "Store build check passed: dist has no tracking, ads, collector, service worker or outside addresses." | EXIT 0 |
| sayspage 3-6, 3-7 (+ each all) (f059af149) | "no engine, or the stage's last giant is no closing" | EXIT 1: **CANNOT RUN** these stages (no closing giant; as REL-1210), NOT a pass; the page traces stand in |
| test page build + smoke (4a0c214f0) | "427 new/changed, 0 removed against the last publish"; "smoke: OK" | EXIT 0; NOT published (the lead publishes his own) |
| pagebot 3-6 x4 (f059af149) | SHRINE 154.6 / 154.8 / 157.7 / 195.0 s; 0 lives, 0 hits, 0 rescues, 0 page/console errors; lines trace BAR PASS x4 | EXIT 0 |
| pagebot 3-7 x4 (f059af149) | SHRINE 146.8 / 146.7 / 149.6 / 172.5 s; 0 lives/hits/rescues/errors; trace: the 3 ruled MISSING (dead-end pair; Pokey's shrine line) | EXIT 0 |
| pagebot 3-8 x4 (4a0c214f0; REL-1211's pagebot copy, taps on) | SHRINE 149.9 / 149.7 / 164.9 / 193.9 s; 0 lives/hits/rescues/errors; beads fetch 42, toss 21, throw 20, cradle 3 each; trace BAR PASS x3, middle Easy sideways "BAR FAIL (1)": Pokey's last line said at the shrine (on the end still), KNOWN | EXIT 0 |
| CI suite by name vs REL-1210's 5,260 (run 48829976904) | 5,260 -> 5,374: **+120 names, -7** (`final/suite-namediff-rel1210-5d5c2a2e8-vs-4a0c214f0.txt`); every one located in a test file a merged branch changed (`final/suite-names-located-4a0c214f0.txt`: 127 of 127): + loopToy 23, beadHall 15, shaftHall 14, directLevel38 9, directLevel37 8 (+6 named in both), walkUnderSlot 7, helpRungFlight 6, humPoint 5, beadCheck 5, riverDoor 4, lostWatch 4, beadLine 4, dotGuideRoom 3, loopSay 2, beadCamera 2, w3Puzzles 1, stageSheets 1, levels 1; - helpRungFlight's six OLD 3-8 liana cases (3-8 is no liana stage now; six new names took their place) and w3Puzzles' old 3-7 fern case (3-7 is no fern stage now) | every name located |
| Play Store §6 | PR-BODY's table | 1-7 by the diff and the checks; 4 (airplane) and 8 (kill test) NOT RUN (no phone) |

## Known, named (the lead's rulings)
- 3-7: 13 R2-miss rescues (castBots' route never holds a let-down root) + kid N s35 x5122, s36 x6022 crawl-root set-downs (DIRECT-37 6:02 PM).
- 3-8: child N s35's one shaft rescue (x13329, the youngest tier's 117 px step; DIRECT-38's REPORT; the lead's Next list); 11 water lives in
  deadly pits (DIRECT-38's s1-40 counts exactly).
- 3-8 middle Easy sideways: Pokey's last line said late, at the shrine, after Dot's Easy finish-help took the slot at x16622 (like 3-7's
  Pokey line). ENGINE ITEM FOR TOMORROW (the lead): Dot's Easy finish-help should not take the slot when a laid line is within reach of the exit.
- R-165.698: 32 live walk-under slots (layouts 1-16) + 3-1's on one sampled roll (sent to ENG-FALL); live before 12-11, fixed next release.
- huntedBots --pebbles child Easy 1/3 (REL-1210's, filed).

## Stills (`stills/`, the page plays, 390x844 / 844x390; each looked at)
`3-6-*-sheet/end-f059af149.jpg`, `3-7-*-sheet/end-f059af149.jpg`, `3-8-*-sheet/end-4a0c214f0.jpg`: 3-7: the hub knot, Dot's cards, the dark
threads and glints, the glowing river at the end; 3-8: the bead glowing where it lands, the pink petals, Dot's cards readable sideways,
Pokey's last card at the shrine. All three are dark caves by design (Dot's light and the glints are the light).

## Owned (`logs/owned.txt`)
Five times a time typed instead of read from `date`; a 7:42 PM report commit's trailer carries the lead's session id; two raw 1.8 MB lock
files committed (replaced by one .gz); my direct-import test sets missed rollGuard.test.ts and the union run was cut before petals.test.ts:
CI's full suite found both on freeze 1. Read: RULES.md, cards/release.md, methods/release.md, methods/gates.md (the brief's FETCH_HEAD);
LESSONS.md not read (RULES.md retires it).
