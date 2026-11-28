# Release 0.10.5: The King’s Drum (2-9 The River King’s Court, the end of World 2)

**Candidate:** `release-0.10.5` @ `b926535f836f0518a8739d7a3a8bcbb08332a89c`: 97412bf96 (where every gate below ran) plus ONE commit, b926535f8, that changes only
`tools/inspect/riverRide.test.ts` (R-165.574, below). The carry proof below shows every gate run on 97412bf96 holds on b926535f8; the CI
tool line (which runs that file) and tierBots ran again on b926535f8 itself. Nothing else is on the branch; the integration notes are on
`t-int-r6`.

## What changed, in plain words
- **New stage: 2-9, The River King’s Court, World 2’s last stage.** The whole court keeps one beat you can hear: the king’s drum (a
  BOOM on ONE of every bar, a tok on the other beats). The river logs come one a bar, the snap stones bite on four, the lianas let go on
  ONE, and the water wheel up the terrace turns in time with it. In the twist the drum doubles. Pokey chases off the king’s
  snappers on the beat, then the King’s Barge carries him to the shrine steps, where the court bell hangs.
- The goal card says “chase off” for World 2’s snappers (nobody is hurt in World 2), not “beat”.
- The loading screen no longer throws if its title art finishes loading after the loading screen has gone (index.html null check).
- Engine pieces that came in with 2-9’s branch: the stage tempo (every court clock locked to the liana’s bar, kept after a flag
  resume), the drum on the audio clock (cut when a life is lost), and the flood clock built for 2-8 (ENG-28), which **no stage lays
  yet**: the lock below proves every stage but 2-9 builds exactly as on main.
- **2-1 and 2-4 are laid again from the same seeds in the same order, after the quiet-stretch fix** (a let-go and a log catch now count
  as moves; 2-1: 6 of its 100 layouts change, 2-4: 20); **2-5's decoration changed** (ENG-DECOR). Proof vs main: the lock row and the
  castBots table below (CASTTABLE).
- What’s New (top entry, 0.10.5, “The King’s Drum”): “New stage: The River King’s Court, the end of World 2.” / “The logs, the
  stones and the vines all move to the king’s drum.” / “I hop to the king’s drum and chase off the king’s snappers.” / “Then I ride
  his barge to the shrine.”

## Merged into this branch
- origin/main 49fdc8cb6 (0.10.4)
- t-build-29 @ 49059d8ee (2-9 landed), merged --no-ff at ab4ca0bb9; its code is identical to 725838998, gated earlier today
- 97412bf96: package.json 0.10.5 and the What’s New entry (the lead’s approved words)
- b926535f8: R-165.574, riverRide.test.ts’s 2-1 against-the-flow plant re-planted once at the same bar (the test file only)
- Not merged: t-eng-w3, t-eng-roar, anything World 3.

## The gate, on 97412bf96, carried to b926535f8 (the rows marked **on b926535f8** ran there)
| Gate | Result | Counts line / note |
|---|---|---|
| tsc | PASS | 6 s |
| `BASE_PATH=/Sloths-Adventure-/ npx vite build` + chunkcheck | PASS | "chunkcheck: PASS"; largest cast 1,799,243 B (2,195,061 spare), index 770,974 B |
| shipcheck (step 2, on source and on dist) | PASS | the tempo toy ('2-90', 'toy-court-stones') in no shipped file or JS; 0 new URL/hash reads; App.tsx = main's |
| npm run build:store | PASS | "dist has no tracking, ads, collector, service worker or outside addresses" |
| artcheck | PASS | largest thornbark-anim-2.webp 2048x6942 |
| knowncheck | PASS | 10 lists, none grew (clipknown 44, playerText.known 4, limits 14, generality 26, ciTests 16, coverage 6, paintcheck 383, depthSteps 0, heroBody 2, artUse.allow 210) |
| generalitycheck | PASS | 71 engine files, 26 literals, 26 known |
| coveragecheck | PASS | 18 built stages (2-9 included), 31 pieces, 5 known gaps |
| roadmapcheck (after --unshallow) | PASS | |
| timecheck | PASS | 49fdc8cb6..HEAD: 245 commits, 69 stamps |
| clipcheck | PASS | "PASS (83 known)", 545 s, 0 new; What's New upright/sideways looked at |
| kbdcheck (CI=1 FORCE_COLOR=1) | PASS | 123 s; the planted keep-in-view-off goes red |
| buildcheck | PASS | N p50 51 / p95 119 / max 190 ms; E p50 41 / p95 63 / max 73 ms (30 builds each, CPU x4; beside lane A: a PASS, so no re-runs) |
| drawcheck | PASS | 947 s; 22 scenes incl. 2-9 upright and sideways, 4 spots each |
| seedlist 1-1 --check | PASS | "refuse 0 of 161 listed seeds"; 250 s |
| shardplan / registrycheck | PASS | 17 stages registered everywhere; 5 seedlists jobs (shardplan-cand.txt) |
| funcheck | FAIL, ACCEPTED | "22 worse or new, 0 to lower or delete; 77 known"; fundiff "IDENTICAL 22/22" vs INT-14's ruled set: 2-9 adds none |
| lockall --layouts 4 vs main 49fdc8cb6's lock (recorded fresh, 816 builds / 102 stages), --intended 2-9 | IN SCOPE (the lead's ruling); re-check `--intended 2-9,2-1,2-4,2-5`: **PASS, exit 0** ("lock: 98/102 stages unchanged", the four moved all intended; 116 s) | "lock: 98/102 stages unchanged". Moved: 2-9 (intended); **2-1 and 2-4 the whole lay**; **2-5 proto.dress**. = BUILD-29's lock on a2d3a384b and ae5d22ce6 exactly. Cause: 74d88d236 ENG-QUIET-c rebuilt seeds-2-1/2-4 (2-1: 6 seeds' plans, 2-4: 20; same seeds, same order; "Ships with release 6"); 2-5's dress is ENG-DECOR's. 2-7's list (f589b979a) is byte-identical to main's |
| step 6 (a seed list WAS rebuilt): 41 test files pinning a seed or proven list, src + tools | PASS | 196 tests, 195 pass, 0 fail, 1 todo (R-165.312, on main: INT-R5 named it); 896 s; step6-files.txt |
| suite 1/6..6/6 (deploy.yml's 6 shards) | PASS | 768/768, 669/669, 659/659 (TAIL-R6-a, t-int-r6-tail-a 05d2f1683); 778 (777 + 1 todo), 733 (732 + 1 todo), 664 (663 + 1 todo) (TAIL-R6-b, ea6645528); 0 fail. They read src: carried |
| every seed list (17), split | PASS | World 1: 9/9, 0 of 1,011 refused (TAIL-R6-c, d3ad66dc6); World 2: 8/8, 0 of 800 (TAIL-R6-d, 3991070e8). src and non-test tools: carried |
| CI tool line (gates.yml `rolled`, its 49 test files whole, CI=1 FORCE_COLOR=1, pipefail), **on b926535f8** | PASS | 457 tests: 456 pass, 0 fail, 1 todo (the known chase-bot TODO, ENG-B4, as on 97412bf96); 540 s; riverRide.test.ts 28/28 inside it (b/rolled-toolline-b926535f8.txt). On 97412bf96 it was RED, 1 fail: riverRide.test.ts:278 (TAIL-R6-e 3730764da), fixed by R-165.574 |
| tierBots (`npx tsx --test tools/inspect/tierBots.test.ts`), **on b926535f8** | PASS | 9/9; 237 s (b/tierBots-b926535f8.txt) (on 97412bf96: 9/9, 287 s, TAIL-R6-e) |
| tipwalk --layouts 4, storyTipScan --check, teachFirstScan --check (full set) | PASS | `tipwalk: PASS`; 0 dropped over 17 stages, 158 laid lines; 0 misses over 3,622 rolls of 17 stages (TAIL-R6-e 3730764da / cf9eb7a13). They read src and non-test tools: carried |
| R-165.574: riverRide.test.ts's 2-1 against-the-flow plant, **on b926535f8** | RE-PLANTED, PASS; THE PLANT BITES | riverRide.test.ts alone 28/28, 0 fail (b/riverRide-b926535f8.txt); with the skill removed for the whole file the file goes RED, 24/28: the plant fails ('upstream off, 0 more lives (at least 5)', on child N 15: 11 -> 11), and so do the on-rows (child N 16 rescued, 8 lives) and the two SKILLS.reAim tests that need the skill (b/riverRide-skilloff-b926535f8.txt). Below |
| paintcheck, its 3 parts | PASS | 3/3, 383 known, 0 new (TAIL-R6-f, c51ab0759). src and non-test tools: carried |

### R-165.574: the 2-1 against-the-flow plant, re-planted once (b926535f8)
- The red: on 97412bf96 the child on Normal, seed 8, lost 2 lives without SKILLS.upstream and 1 with it (+1; the plant needs +5). Cause
  (R-165.574, proven 11-27): any branch holding both main's ENG-THUMB C14 re-plant and 74d88d236's rebuilt 2-1 proven list fails it; main
  is 28/28.
- The test's own method, on frozen 97412bf96: 2-1, the child and the middle on Normal, seeds 1-40, skill on and off, castRun as the test
  calls it (t-int-r6 `reference/qa-reports/INT-R6/b/up-r6b-2-1-childmiddle-normal.txt`, script `b/up.mts`; it reproduces the test's seed 8
  exactly: 1 -> 2). RESCUED off while clean on: child N 5, 7, **16**, 17, 19, 24, 26, 32, 35. 5+ MORE LIVES: 17 child N seeds, the widest
  6 (1 -> 13), 17 (0 -> 12), 15 (0 -> 11), 26 (0 -> 11, rescued off), 11, 39, 40 (+10). The middle: best +4, no rescue (as at C12 and C14).
- The plant now: rescue case child N 16 (kept); lives cases child N 15 (+11, kept), **39 (0 -> 10, clean both ways, new: replaces 8)**,
  6 (+12, kept). UPSTREAM_MORE stays 5; no check dropped or loosened (law 22). Seeds 11 and 40 (+10) were not taken: both are already
  KEPT_CLEAN rows.
- The plant bites: `b/off.mts` makes SKILLS.upstream read false for the whole file (writes ignored), so the skill is gone: the file goes RED, 24/28: the plant fails ('upstream off, 0 more lives (at least 5)', on child N 15: 11 -> 11), and so do the on-rows (child N 16 rescued, 8 lives) and the two SKILLS.reAim tests that need the skill (b/riverRide-skilloff-b926535f8.txt).

### The carry proof (97412bf96 -> b926535f8)
- `git diff --stat 97412bf96 b926535f8 -- src`: EMPTY. `git diff --name-only 97412bf96 b926535f8`: `tools/inspect/riverRide.test.ts`, the
  only file. `grep -rnE "(from|import\()\s*['\"][^'\"]*riverRide" src tools`: no importer (exit 1; `grep -rn riverRide.test` finds only
  comments in firsttimer.ts). deploy.yml's 6 shards run src tests only.
- So every gate run on 97412bf96 carries: the shards, the 17 seed lists, the lock, step 6, the builds, chunkcheck, build:store, artcheck,
  clipcheck, drawcheck, kbdcheck, buildcheck, paintcheck, tipwalk, storyTipScan and teachFirstScan read src and non-test tools; the fast
  gates (knowncheck, generality, roadmapcheck, timecheck) read no test file this commit changes. tsc ran again on frozen b926535f8:
  exit 0. The CI tool line (which runs riverRide.test.ts) and tierBots ran again on b926535f8 (rows above).

### castBots 2-1 and 2-4 vs main (CASTTABLE; TAIL-R6-g, t-int-r6-tail-g f122533d4, rows and REPORT in reference/qa-reports/INT-R6/tail-g/)
Seeds 1-40, both settings, all five bots, candidate 97412bf96 vs main 49fdc8cb6, 0 errors. On BOTH trees every bot clears every seed on
both settings: 40/40 shrine, 40/40 pass, 0 rescues, 0 hits, 0 gave up, 0 stranded. The lead's ruling: PASS.

| Water lives, Normal (main -> candidate) | kid | adult | child | middle | expert |
|---|---|---|---|---|---|
| 2-1 | 10 -> 8 | 0 -> 0 | 26 -> 27 | 14 -> 16 | 9 -> 8 |
| 2-4 | 39 -> 37 | 34 -> 33 | 143 -> 146 | 78 -> 85 | 99 -> 103 |

Easy: 0 on both trees. 31 rows moved, only on the seeds ENG-QUIET-c rebuilt (2-1 seeds 3, 9, 28; 2-4 seeds 2, 3, 8, 9, 19, 31), all class
(ii): water lives +-1 to 2 and time only; on every moved seed a Normal bot clears with 0-1 lives; the drownings fall on the same water
bands on both trees.

## Google Play: PLAY-STORE-RULES §6
| # | Item | Holds? | Proof (on 97412bf96 unless named; carried to b926535f8: no src change) |
|---|---|---|---|
| 1 | Nothing under the insets, both ways, foldable | holds | clipcheck (every menu screen and pop-up, 412x915 / 915x412, fresh/old/done saves, insets emulated): "PASS (83 known)", 0 new; kbdcheck PASS (123 s, CI=1 FORCE_COLOR=1). In play: the HUD and goal card are main's components (only goalInfo.ts's words change) |
| 2 | Back is sensible | holds | no new screen or route: src/components changes only hud/goalInfo.ts (the goal words); App.tsx identical to main (shipcheck) |
| 3 | Nothing new sent off the phone | holds | build:store: PASS; the diff adds 0 lines of fetch/XHR/sendBeacon/WebSocket/http(s) URL/localStorage write/indexedDB in shipped src |
| 4 | Works offline | holds | 0 web addresses added (same grep); the drum is synthesised on the audio clock (drum.ts, conductor.ts), no sound file fetched; buildcheck PASS |
| 5 | Sound stops in background; no wake lock | holds (code + test; not on a real phone) | the drum's hits go through the conductor's one AudioContext, which suspends on visibilitychange (conductor.ts:196, :247, unchanged from main); drumBus.test "the context not running: nothing scheduled"; a lost life cuts every unsounded hit (conductor.ts); 0 wakeLock lines added |
| 6 | Leave/return/rotate keeps the place | holds | no save/resume code changed; tempoResume.test (new): after a flag resume every liana is on the court's bar at the game's time (in the shards) |
| 7 | No dead ends or placeholders in the store build | holds | shipcheck: the tempo toy ('2-90') is in no shipped JS; dev fixtures (?fixture=chase/wheel/home) are main's, URL-only, unchanged; no new screen |
| 8 | Saves survive everything | not checked here | no save code changed (0 files matching save/storage/persist in the src diff but a test); the real-phone kill check is Matt's closed-test step |

## Rough spots, named
- **funcheck: 22 worse or new, the same 22 Matt accepted at INT-14** (fundiff IDENTICAL 22/22); 2-9 adds none. Named, not re-recorded.
- **The lock moves 2-1 and 2-4 (the whole lay) and 2-5 (dress only) besides 2-9** (the lead's ruling: IN SCOPE, they rode in on the 2-9 line Matt tested): 2-1's and 2-4's proven lists
  were rebuilt on the 2-9 branch under the quiet-line fix (ENG-QUIET-c 74d88d236: a let-go and a log catch count as moves; 2-1: 6 of
  100 layouts re-laid, 2-4: 20; same seeds, same order; their longest quiet stretch 4 s / 3.7 s); 2-5's dress is ENG-DECOR's.
- The flood clock for 2-8 (ENG-28) ships in the engine but no stage lays a flood yet.
- Item 8 of §6 (saves under a kill) is not checked here: no save code changed; the real-phone check is Matt's closed-test step.

## What to check after the merge (release.md "After the merge")
1. Three runs green on the merge commit: “Publish game to the gh-pages branch” (6 test shards + gates, incl. 5 seed-list jobs now:
   17 lists), “pages build and deployment”, “Build Sloths Adventure Android APK”.
2. The live title shows 0.10.5 and the live main JS hash equals the candidate’s dist; `?fresh=1#ctest` opens with script.google.com
   routed and blocked, a run upright and sideways, no page errors.
3. The APK “Sloths Adventure v0.10.5 (…)” is on the Releases page; Matt taps Refresh on his phone (the PWA keeps the old copy).
4. Rebuild Matt’s test link from the merge commit.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01FhBbYKYmvBDnq8tgWL5hSq
