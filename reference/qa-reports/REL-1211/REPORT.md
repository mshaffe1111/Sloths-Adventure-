# REL-1211: the 0.10.10 candidate (3-6 "Grandma's Things", 3-7 "The Hidden Door", 3-8 "Throw the Light")

**NEXT STEP (the lead):** DRAFT, written 7:2x PM ET while the refreeze waits for three pieces (DIRECT-38's petals final, ENG-QUICK's
head, the R-165.698 row). This page is rewritten with the refreeze's hash, its CI run and the re-run 3-8 checks before it is final.

**FREEZE 1: `f059af149cf5e2236101ce04d4f024e79991cd4b`** (pushed 6:44:52 PM ET 12-11 from `date`, no [skip ci]; code =
`e211e23f77219cdba91bfa919637413b9b862780`; the freeze commit adds only `FREEZE.txt` + logs). CI run **48900395973** on it: RED (below).
Clock (all from `date`): started 3:04 PM; phase 1 merged 3:09 PM; phase 2a (new 3-7) 6:08 PM; phase 2b (3-8) 6:26 PM; freeze 1 6:44 PM.

## What is in it (merges --no-ff by hash, never rebased; FREEZE.txt has the list)
f55b1115b (REL-1210's frozen 3-6 `5d5c2a2e8` + reports) -> t-direct-37 `09c55760f` (8355a74fc) -> What's New 3-6 + 3-7 (f91fdcf0d) ->
t-eng-hush `41fc2065f` (3d1c7e466) -> t-eng-slot `d465c3eb7` (09f1db76f) -> t-eng-tests `2c04f866c` (a93ceb0c3) -> t-eng-slot `a00c1dd14`
(1721bef9f) -> t-eng-slot `49edfce34` (da43d41e1) -> t-direct-37 `57864a2e3` (0a859a102, the new 3-7 head) -> t-direct-38 `8c84a38fe`
(3b7bca69b; ENG-BEADLINE `afa851f02` inside) -> What's New 3-8 (e211e23f7). Conflicts only at 3-8: 17 files, resolved per the lead's
rulings (5:00 PM (a)-(f), 5:15 PM 3-7's sheet row): pre-solved on a scratch trial, recorded by rerere, replayed on the real merge; the
resolution diffs `logs/trial38-resolution-cc-*.txt`.

## Reds on freeze 1 (CI 48900395973), each sent to the lead the minute it landed
| Job | The line | Owner / fix |
|---|---|---|
| test (3) | `not ok 612 - spread out (Matt, 2026-10-30)...` petals.test.ts:55: `'3-8: 16780 px from 160'` | 3-8 lays petals (the lead: DIRECT-38, data) |
| gates (roadmapcheck) | `✗ src/game/walkUnderSlot.known.json still lists 32 known defects, but no open R-item cites it` | R-165.698 (the lead's row, size S; roadmapcheck PASS on it) |
| test (4) | rollGuard.test.ts:42 x4: 3-1 (1 roll), 4-1 (8), 4-6 (3) walk-under slots on sampled rolls outside 1-16; 3-8 "92 s for a quick player (needs 120)" x10 | ENG-QUICK (t-eng-quick): 3-8's quick clock learns the bead room; rollGuard judges as on main (slots:false), naming R-165.698 |

## The check table (PENDING rows fill at the refreeze)
| Check | Counts line | Result |
|---|---|---|
| registrycheck (after each phase) | p1 "6 hand-made levels' sheets ... 3-7; 140 s"; 2b "7 ... 3-2 ... 3-8; 140 s" | EXIT 0 |
| lock x2 vs main 717888b01, `--intended 3-6,3-7,3-8` (on 3b7bca69b) | "lock: 99/102 stages unchanged"; run1 == run2 byte-identical; lockdiff 3264 vs 3264, 0 keys either side, moved 3-6, 3-7, 3-8 only; vs REL-1210's frozen-3-6 lock: 3-7 + 3-8 only | EXIT 0 |
| step 3, touched set on 8355a74fc (450 files) | "# tests 3615 # pass 3601 # fail 10 # todo 4": 7 inherited (stumps, support, validate x5), 3 from the old 3-7 (levels, stageQuality, thread), cleared by ENG-TESTS + the new 3-7 (70/70 on 0a859a102) | read |
| the delta T3b..freeze (189 files incl. text-readers) on f059af149 | "# tests 1789 # pass 1788 # fail 0 # todo 1" | EXIT 0 |
| castBots 3-6 s1-40, both settings, every tier, rows read (f059af149) | 360 rows: 0 rescues, 0 lives, 0 unlit, 0 RED | EXIT 0 |
| castBots 3-7 s1-40 (f059af149) | 360 rows, all to the shrine, 0 lives, 0 unlit; 13 R2-miss rescues + kid N s35 x5122 + s36 x6022 (the lead 7:13 PM; = DIRECT-37's 15), 0 RED | EXIT 0 |
| castBots 3-8 s1-12 (e211e23f7) | 108 rows, all to the shrine, 0 rescues, 0 hits, 0 unlit; 2 water lives: kid N s8 pit F x15309, child E s4 pit E x13040 (the lead 6:44 PM: deadly pits doing their job; DIRECT-38's s1-40: kid N 5, child N 2, child E 4) | known |
| huntedBots / --pebbles (f059af149) | every tier 3/3, 0 strands / child Easy 1/3, 2 strands (= REL-1210's finding, filed on the engine line) | EXIT 0 / known |
| validate + world1 (f059af149) | "# tests 50 # pass 38 # fail 12", names IDENTICAL to REL-1210's 12 | inherited |
| gait trio; castBots.test (f059af149) | 23/23; 29/29 | EXIT 0 |
| BASE_PATH vite build + chunkcheck; build:store (f059af149) | vite EXIT 0, "chunkcheck: PASS" (68 JS, 22 at the start); "Store build check passed: dist has no tracking, ads, collector, service worker or outside addresses." | EXIT 0 |
| test page build + smoke (f059af149) | "427 new/changed, 0 removed against the last publish"; smoke | EXIT 0; NOT published |
| pagebot 3-6 x4 (f059af149) | all four to the SHRINE 154.6 / 154.8 / 157.7 / 195.0 s; 0 lives, 0 hits, 0 rescues, 0 page/console errors; lines trace BAR PASS x4 | EXIT 0 |
| pagebot 3-7 x4 (f059af149) | all four to the SHRINE 146.8 / 146.7 / 149.6 / 172.5 s; 0 lives, 0 hits, 0 rescues, 0 errors; trace: the 3 ruled MISSING (dead-end pair, Pokey's shrine line) | EXIT 0 |
| drawcheck alone; clipcheck; sayspage | PENDING (batch B) | |
| refreeze: petals, rollGuard, directLevel38, castBots 3-8, lock x2, registrycheck, roadmapcheck; CI | PENDING | |

## Owned (logs/owned.txt)
Five times typed in a message instead of read from `date` (each named there); my direct-import test sets missed rollGuard.test.ts and
the union run was cut before petals.test.ts: CI's full suite found both first.
