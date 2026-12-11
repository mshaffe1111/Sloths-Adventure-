# Release 0.10.10: a new World 3 stage, Grandma's Things (3-6), where Dot carries the light, and Dot's lines on time

**Candidate:** `release-0.10.10` @ `5d5c2a2e87c1e4755cef478c7fc0c925bb787a5c` (the frozen head). Commits after it on the branch are report-only
(`reference/qa-reports/REL-1210`, `[skip ci]`). Its full candidate run: **48829976904, success, 30 of 30 jobs**, with head_sha = that commit.
The freeze before it (`92313b3e0`) was cancelled on the lead's word after its paintcheck (1) found one fixed id still listed (below);
the refreeze differs from it only by that one line (`final/refreeze-diff-92313b3e0-5d5c2a2e8.txt`).

**Built on 0.10.9** (main `717888b01`, PR #85). It carries no other release.

## What's new for a player, in plain words
- **New stage 3-6, Grandma's Things.** Dot hid Grandma's things in the ferns, in a dark cave. A glowworm climbs onto Dot's back and she
  carries the light; her light goes where Pokey goes. Every fern looks the same: in her light the right one glints gold and stays lit,
  a wrong one only flashes its dew once, and a rude one sneezes when he crouches by it. He crouches beside a fern to search it. Two of
  the right ferns are doors: they part, and a hidden hollow opens behind them. Five of Grandma's things (a thimble, spectacles, a button
  tin, a brooch, a locket); the two behind the doors are the stage's goal (each door is the way on), and the end card counts all five (`stagePlan.ts:100-102`). Crumbling shelves over dips, a
  root bridge over soft water, a nook up a vine, and a glowworm grotto at the end. Dot's and Pokey's lines are Matt's, approved by him
  12-11 as written. The trail clue for the stage: "A Glinting Fern: One fern glints in the dark. The rest only look like it." (the lead's
  words, given the level words by Matt 12-11). (`src/game/direct/level36.ts`; Dot's light `dotLamp.ts`, `pieces/lampPiece.ts`,
  `lampCheck.ts`, `lightField.ts`, `lampArt.ts`; the ferns, doors and hollows `fernPiece.ts`, `fernArt.ts`, `thingArt.ts`; 17 painted
  pictures in `src/assets/w3-36/`.)
- **Dot's words come when they should, on every stage.** A line the level lays at its spot now goes before Dot's general tips and the
  wayside's lines, and a tip about something Pokey has already passed is dropped (`dotGuide.ts` ownLine, pastX; ENG-DQ). In 0.10.9 3-5's
  border line came late behind the fern tips, and 3-4's last line could be lost on a fresh save.
- **The sleeping thorn vine never jumps.** On 3-5, a head that fell asleep outside its loop now drifts back to it at its resting speed;
  before, it could jump up to 444 px in one frame (`predators/rail.ts`; ENG-DRIFT).
- **On Easy, the map card and the goal match the setting being played** (a direct level's Easy goal; the card redraws when the setting
  changes; ENG-36R).
- **What's New, 0.10.10, "Ferns in the dark"** (dated 2026-12-11 from `date`; the lead's approval 12-10 7:28 PM, word for word):
  "New stage: Grandma's Things. Dot hid them in the ferns, deep in the dark." / "A glowworm rides on Dot. In her light, the right fern
  glints, and I crouch to look." / "Dot says her words at the right spot now, not after I've walked past." Each line checked against
  the code by file:line on the frozen head (REPORT).
- **Nothing else in the game moves.** The lock builds every stage, 16 layouts on both settings, against 0.10.9: 3264 of 3264 builds,
  **101 of 102 stages identical**; only 3-6 changes.

## Merged into this branch (--no-ff, by hash, never rebased; no conflicts)
- origin/main `717888b01` (0.10.9): the base
- `t-direct-36` `d5b8b8a41` (3-6 on the frozen pieces: ENG-SPD, ENG-36L, ENG-36F, ENG-RAIL, ENG-DQ, ENG-36G, ENG-36H) -> `3bca5696d`
- `t-eng-headdrift` `6080db08e` (ENG-DRIFT) -> `8a56d1857`
- Version 0.10.10 and What's New (`f099e3625`)
- `t-direct-36` `28364721822e` (phase 2: ENG-36K `39708af4b`, DIRECT-36's petal fix, ENG-36R code-final `3aa4ebf5c` holding ENG-DRIFT,
  the clue `1b3d4dae2`) -> `92313b3e0`
- `5d5c2a2e8`: paintcheck.known.json loses the old hand-built 3-6's breach (below)

## Fixed on the candidate, at its root (the lead's ruling)
| Commit | What | Found by |
|---|---|---|
| `5d5c2a2e8` | `tools/engine/paintcheck.known.json` loses `3-6\|moss_stone\|h52\|pillar`: the old hand-built 3-6's breach, gone now 3-6 ships as its direct file (as 3-5 in 0.10.9). A fixed id off a shrink-only list tightens the check | candidate run 48825399288, gates / paintcheck (1): "FIXED, still listed" |

## The checks (on `5d5c2a2e8` unless a row names `92313b3e0`, which differs only by that one JSON line, read by paintcheck and knowncheck alone)
| Check | Counts line | Result |
|---|---|---|
| CI candidate run 48829976904 (head_sha 5d5c2a2e8) | "completed success"; 30 jobs, 30 success (test 1-6, gates, drawcheck, paintcheck 0-2, rolledplan, rolled 1-10, seedplan, seedlists 1-7); created 16:53:00Z, done 18:03:04Z (11:53 AM-1:03 PM ET; GitHub's runners held most jobs queued until about 12:10); logs in `ci-48829976904/` | success, 30 of 30 jobs |
| CI test (1)-(6), the suite | "# tests" 761 / 819 / 1003 / 879 / 902 / 896 = **5,260**; "# fail 0" in every shard; 3 todo, the same three names as 0.10.9 (R-165.312 w1Arc19 roost boa; the two boulder wall-check todos) | PASS |
| the suite by name vs 0.10.9 (run 48453927816) | 5,169 -> 5,260: **+101 names, -10** (`final/suite-namediff-0.10.9-vs-5d5c2a2e8.txt`); every one located in a test file a merged branch changed (`final/suite-names-located-5d5c2a2e8.txt`: 111 of 111). The 10 removed: helpRungFlight's six 3-6 liana cases (ENG-36R job 2 moved the flight to 3-8: six 3-8 names added) and four Dot-teach names reworded with ENG-DQ (dotTeach, dotTeachRank x2, storySeen) | every name located |
| CI gates: tsc, artcheck, vite build, chunkcheck, knowncheck, generalitycheck, coveragecheck, roadmapcheck, timecheck, clipcheck, kbdcheck | tsc PASS; "art check: 1061 images" PASS (0.10.9: 1044, + the 17 new); "chunkcheck: PASS"; knowncheck PASS ("paintcheck.known.json: 371 entries, 1 fewer than the base"); "generality check: 97 engine files ... 26 literals, 26 known"; "coveragecheck: PASS"; "roadmap: 507 open, 62 done"; timecheck PASS (209 commits, 55 stamps); clipcheck "PASS (83 known) (704 s)"; kbdcheck "PASS (138 s)"; the job 18.8 of 30 min | success |
| CI drawcheck; paintcheck 0-2; rolledplan + rolled 1-10; seedplan + seedlists 1-7 | drawcheck "played 48 of 48 asked", "PASS (1359 s)", 25.1 of 45 min; paintcheck "2218 / 2196 / 2096 builds", PASS, 168/101/102 known ids seen, 0 new; rolled: 573 tests, 572 pass, 0 fail, 1 todo (0.10.9: 572; + 1 name, none removed: castBots.test's re-founded ENG-RAIL plant, roll 26, `final/rolled-names-located-5d5c2a2e8.txt`); seedplan 6.5 of 10 min; seedlists 1-7 PASS, the slowest 24.6 of 50 min | success; no job within 20% of its limit (test shards have none) |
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

## Google Play: PLAY-STORE-RULES §6
What 0.10.10 changes in the app (`git diff 717888b01 5d5c2a2e8 -- src`, 100 files; `final/playstore-diff-5d5c2a2e8.txt`): one stage, its
pieces and 17 painted pictures (`src/assets/w3-36/`, bundled through `new URL(..., import.meta.url)` in fernArt.ts, lampArt.ts,
thingArt.ts), Dot's carried light, Dot's line order, the rail head's drift, and on screens only: the counter and the end card say "Grandma's
things" (the stage's own count words, fernPiece.ts e; `VineHud.tsx`, `StageCleared.tsx`, `ClrParts.tsx`) and a thing by its name, never its id (ENG-36R job 6), the map card's goal follows the setting. A grep of the
added lines for fetch, XHR, beacon, socket, http(s) address, AudioContext, wake lock, visibility, back/history handlers: 0 hits;
localStorage: 2 hits, both `localStorage.clear()` in a test's setup (`dotOnTimeEngine.test.ts`).
| # | Item | Proof / not checked, and why |
|---|---|---|
| 1 | Nothing under the bars, notch, camera hole or nav bar, both ways, foldable size | No new screen or menu; the counter and card text live in existing boxes. clipcheck PASS (83 known) here and in run 48829976904. The page plays' stills at 390x844 and 844x390 (no notch or inset simulated in them) |
| 2 | Back does something sensible on the new screen | No new screen; Back's code is unchanged (0 hits) |
| 3 | Nothing new sent off the phone | build:store "Store build check passed" EXIT 0; 0 hits in the diff |
| 4 | Nothing loads from the web; airplane mode | The new pictures are in the bundle; no new address. **Not checked:** airplane mode on a real phone (no phone here) |
| 5 | Sound stops in the background; nothing keeps the phone awake | No new AudioContext, wake lock or visibility code (0 hits) |
| 6 | Leaving and coming back (and rotating) keeps the place | No save code changed (the only storage lines are a test's setup); both orientations played to the shrine on the page |
| 7 | No dead ends or placeholder screens in the store build | No new screen. Every 3-6 bot run and page play reached the shrine with 0 rescues |
| 8 | Saves survive everything | **NOT RUN:** the "kill it at the worst moment" check on a real phone (it needs a phone) |

## Found, not shipped as a fault
- **`huntedBots.ts --pebbles`, child tier Easy: 1 of 3 to the door, 2 rescues** (stuck at "the puzzle pebbles", x1607 and x1704); 0.10.9 and
  main: 3 of 3. Bisected: it comes with ENG-RAIL (`t-eng-rail` 739b3ffd9), which changed only the bots' skill (`tools/inspect/`), nothing
  in the game. It is the rail toy with pebbles, not a stage; 3-5's castBots seeds 1-40 are clean on the frozen head. The lead's ruling:
  not a release blocker, filed on the engine line.

## Rough spots, named
- **3-5 and 3-6 read very dark upright**, Pokey small in the cave (by design: Dot's light is the light; 0.10.9's named rough spot for 3-5).
- **hint.3-6.search** (`dotLinesData.ts:175`) says "Slide down by a rustling fern to search." while 3-6's right fern glints: sent by the
  lead to DIRECT-36 and Matt; not changed in this release.
- **sayspage cannot play 3-5 or 3-6** (it plays only a stage whose last giant is a closing); the lead's page traces stand in for it, BAR PASS
  on all eight plays.
- **Play Store items 4 and 8** need a real phone (airplane mode; the kill-at-the-worst-moment save test): NOT RUN.

## After the merge
The three runs on the merge commit (publish, pages, APK); the live title shows 0.10.10; the testers' #ctest link opens it; the APK on
Releases. Matt's test link rebuilt from the merge commit.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01FhBbYJYxZ6DEwNe5tRmu7q
