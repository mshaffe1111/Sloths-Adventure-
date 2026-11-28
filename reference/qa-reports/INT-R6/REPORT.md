# INT-R6 REPORT: release 6 (0.10.5) candidate, release-0.10.5

## EXACT NEXT STEP (see the stamped line at the bottom of this file for when it was written)
**INT-R6-b (R-165.574), DONE, written 3:59 PM ET 11/28: THE PR HEAD IS b926535f836f0518a8739d7a3a8bcbb08332a89c** (release-0.10.5,
pushed, ls-remote equal): 97412bf96 + one commit changing only tools/inspect/riverRide.test.ts (the 2-1 upstream plant re-planted at the
same bar: lives rows 15, 39, 6; rescue 16; UPSTREAM_MORE 5; the plant bites). On frozen b926535f8: the CI tool line 457 tests, 456 pass,
0 fail, 1 todo (540 s); tierBots 9/9 (237 s); riverRide.test.ts 28/28; tsc exit 0. Every 97412bf96 gate carries (PR.md's carry proof).
Evidence in b/. Nothing of INT-R6-b is running. NEXT: the lead opens the PR from PR.md (base main, head release-0.10.5 = b926535f8, draft
false). Where '97412bf96' below says the PR head, read b926535f8.

**THE FROZEN HEAD is 97412bf96a79f8570d139578e0ba98afbcaae82c** (release-0.10.5; pushed, ls-remote equal). The PR head must be exactly
this hash: this report, the tools and PR.md live on `t-int-r6` (notes), never on release-0.10.5.
0. MY LANES ARE ALL IN on 97412bf96 (table): every named gate PASS, funcheck the accepted 22/22, the lock re-check with all four
   intended PASS (exit 0), step 6 PASS. Nothing of mine is running. OPEN, the lead's: the 6 suite shards, the 17 seed lists,
   TAIL-R6-e (CI tool line, tierBots, tipwalk, storyTipScan, teachFirstScan full), TAIL-R6-f (paintcheck x3), TAIL-R6-g (castBots
   2-1/2-4 vs main: its table goes into PR.md at CASTTABLE). Lane A was stopped after build:store by the lead ('tail').
1. Lanes A and B ran on /home/user/wt/f6 (detached 97412bf96, `chattr -R +i src tools .github`, src/game/gen2/proven writable; main base
   /home/user/wt/main 49fdc8cb6; logs /home/user/wt/out6/g-*.log, summary out6/fullset.txt). Gate table below: PENDING rows are running.
2. The lead's tails: the 6 suite shards and the seed lists (split) on 97412bf96. Their counts go in PR.md's table.
3. When every row is PASS (or a named accepted red): the lead opens the PR from PR.md (base main, head release-0.10.5, draft false).
   Nothing more for integration unless a red appears; a fix is a new head and a new full set.

## Done-items
| # | Item | Evidence |
|---|---|---|
| 1 | release-0.10.5 cut from origin/main 49fdc8cb6, t-build-29 49059d8ee MERGED --no-ff (ab4ca0bb9), never rebased | `git diff --stat 725838998 HEAD -- src tools`: empty; everything outside reference/ identical to 725838998 |
| 2 | Nothing test-only rides in | tools/shipcheck.sh: PASS x4 on source (the tempo toy w2TempoToy.ts / '2-90' imported by no shipped file; 0 new URL/hash reads; 0 new DEV/__play/ForTest lines; App.tsx = main's) + PASS on dist (no '2-90' or 'toy-court-stones' in any shipped JS) |
| 3 | package.json 0.10.5 + What's New top entry, the lead's words | 97412bf96. The lead's first words failed whatsNew.test (2 lines, 118/95 chars; needs 3-8 lines, <= 90): caught before commit, split into 4 lines and the BOOM fact fixed ("I hop to the king’s drum": drum.ts BOOMs on ONE only), the lead approved OK-exact. whatsNew.test 4/4, playerText.test 75/75 |
| 4 | Freeze, hash to the lead at once | sent; lanes started on the frozen tree in the same step |
| 5 | §6 table | below |
| 6 | PR body draft | reference/qa-reports/INT-R6/PR.md |

## Gate table on 97412bf96 (my lanes; the lead's tails add the shards and the seed lists)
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
| lockall --layouts 4 vs main 49fdc8cb6's lock (recorded fresh, 816 builds / 102 stages), --intended 2-9 | exit 1: LEAD'S RULING | "lock: 98/102 stages unchanged". Moved: 2-9 (intended); **2-1 and 2-4 the whole lay**; **2-5 proto.dress**. = BUILD-29's lock on a2d3a384b and ae5d22ce6 exactly. Cause: 74d88d236 ENG-QUIET-c rebuilt seeds-2-1/2-4 (2-1: 6 seeds' plans, 2-4: 20; same seeds, same order; "Ships with release 6"); 2-5's dress is ENG-DECOR's. 2-7's list (f589b979a) is byte-identical to main's |
| step 6 (a seed list WAS rebuilt): 41 test files pinning a seed or proven list, src + tools | PASS | 196 tests, 195 pass, 0 fail, 1 todo (R-165.312, on main: INT-R5 named it); 896 s; step6-files.txt |
| suite 1/6..6/6 | the lead's tails | |
| every seed list (17), split | the lead's tails | |
| CI tool line, tierBots, tipwalk, storyTipScan, teachFirstScan full | TAIL-R6-e | the lead's 'tail' ruling |
| paintcheck 0/3, 1/3, 2/3 | TAIL-R6-f | the lead's 'tail' ruling |

## PLAY-STORE §6 on 97412bf96
| # | Item | Holds? | Proof (on 97412bf96 unless named) |
|---|---|---|---|
| 1 | Nothing under the insets, both ways, foldable | holds | clipcheck (every menu screen and pop-up, 412x915 / 915x412, fresh/old/done saves, insets emulated): "PASS (83 known)", 0 new; kbdcheck PASS (123 s, CI=1 FORCE_COLOR=1). In play: the HUD and goal card are main's components (only goalInfo.ts's words change) |
| 2 | Back is sensible | holds | no new screen or route: src/components changes only hud/goalInfo.ts (the goal words); App.tsx identical to main (shipcheck) |
| 3 | Nothing new sent off the phone | holds | build:store: PASS; the diff adds 0 lines of fetch/XHR/sendBeacon/WebSocket/http(s) URL/localStorage write/indexedDB in shipped src |
| 4 | Works offline | holds | 0 web addresses added (same grep); the drum is synthesised on the audio clock (drum.ts, conductor.ts), no sound file fetched; buildcheck PASS |
| 5 | Sound stops in background; no wake lock | holds (code + test; not on a real phone) | the drum's hits go through the conductor's one AudioContext, which suspends on visibilitychange (conductor.ts:196, :247, unchanged from main); drumBus.test "the context not running: nothing scheduled"; a lost life cuts every unsounded hit (conductor.ts); 0 wakeLock lines added |
| 6 | Leave/return/rotate keeps the place | holds | no save/resume code changed; tempoResume.test (new): after a flag resume every liana is on the court's bar at the game's time (in the shards) |
| 7 | No dead ends or placeholders in the store build | holds | shipcheck: the tempo toy ('2-90') is in no shipped JS; dev fixtures (?fixture=chase/wheel/home) are main's, URL-only, unchanged; no new screen |
| 8 | Saves survive everything | not checked here | no save code changed (0 files matching save/storage/persist in the src diff but a test); the real-phone kill check is Matt's closed-test step |

## Step 4b: CI time limits (seedlists jobs: timeout-minutes 45, gates.yml:113)
| CI job (gates.yml) | Limit | Main 49fdc8cb6 (run 46054332116) | Candidate (its own plan, main's per-list times) |
|---|---|---|---|
| seedlists (now 5 jobs, 17 lists; main 4 jobs, 16) | 45 min | longest job 21.9 min (shard 4: 1-3 1-6 2-1 2-5) | longest job 16.7 min + ~1 min setup (shard 3/5: 1-2 0.85 + 1-6 14.86 + 2-2 0.37 + 2-7 0.59); 1/5 10.3, 2/5 4.5, 4/5 5.6 (2-9 0.97: BUILD-29 tail-f 58 s here, and here = CI for 2-6 33/36 s, 2-7 35/35 s), 5/5 10.4. PASS, ~27 min spare |
| rolled | 60 min | 14.7 min | + tempoToys.test on the tool line and 2-9 in the scans: TAIL-R6-e's times |
| paintcheck x3 | 25 min | max 8.7 min | TAIL-R6-f's times |
| gates | 25 min | 13.5 min | my clipcheck/kbdcheck times below |
| drawcheck | 30 min | 18.4 min | here 15.8 min (947 s, beside step 6) |
| test shards (deploy.yml) | none set | max 15.8 min | the lead's shard times |
Per-list CI minutes from the last deploy's logs (seedlists jobs 140693380039/-79951/-80014/-80068): 1-1 3.73, 1-2 0.85, 1-3 0.64, 1-4 1.79,
1-5 2.08, 1-6 14.86, 1-7 3.72, 1-8 0.91, 1-9 2.03, 2-1 5.98, 2-2 0.37, 2-3 0.31, 2-4 7.74, 2-5 0.39, 2-6 0.60, 2-7 0.59. Plan: shardplan-cand.txt.

## Polish check
The What's New card (Settings > About > What's New) with the 0.10.5 entry: clipcheck's still, upright fresh looked at, upright and sideways (clipcheck's contact sheet, fresh save): the four lines wrap cleanly, the New chip and title read; the marked boxes are the About screen's known rows behind the pop-up (clipknown). Sideways "drum." wraps alone on its line: natural wrap, not cut..

## Pushback
- The approved words broke whatsNew.test's own rule (3-8 lines, 90 chars): fixed before commit, the lead re-approved.
- "I hop when the drum goes BOOM": the code says the BOOM is ONE only (drum.ts), the rows ask a hop on every beat; the lead took the exact line.

## Lessons applied
D29 (no PR until every gate is green on the exact head: notes go on t-int-r6 so the PR head is the gated hash), D33, D36 (own worktrees,
ls-remote = HEAD), D42/D30 (times from `date` only), D45 (the deploy's BASE_PATH build), D57 (ReadNotifications at every step and
push), D59 (no stop with a lane running), D67 (no shell wait loops; lanes notify on exit), D78 (the box).

## Method update (release.md, proposed)
- Step 3: run `npx tsx --test src/game/whatsNew.test.ts src/game/playerText.test.ts` on the proposed words BEFORE sending them to the
  lead (the rule is 3-8 lines, each <= 90 chars); it would have saved one round trip today.
- Step 4: put the integration report on a `-notes` branch from the start so the PR head is the frozen, gated hash (INT-R5's later
  docs commits sat on the release branch itself).

## Unresolved
- THE LOCK: 2-1 and 2-4 (whole lay) and 2-5 (dress) move besides 2-9: sent to the lead for a ruling (the packet said only 2-9).
- drawcheck and step 6 were running at the line (started in the box; results land here and go to the lead).
- The suite shards, the 17 seed lists, TAIL-R6-e and TAIL-R6-f are the lead's tails.

## Turnover note
reference/handoffs/: none rewritten by this task (INT-R6 is a one-release packet; the lead's lead.md carries the release state).

(EXACT NEXT STEP written 3:41 PM ET 11/28 by `date`; INT-R6 box 1: my lanes all in, nothing running)
