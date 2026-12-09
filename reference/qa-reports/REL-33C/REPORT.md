# REL-33C: release 0.10.7 freeze 6 (3-3: freeze 5 + the giant that never waits for good): GREEN on the frozen head 4550e917d

**NEXT STEP (the lead, 5:13 PM ET Tue 12-08, from `date`):** play the built page of 4550e917d yourself, then publish Matt's test link
(EnK5) from `tools/testlink/dist` (built by `build.py "0.10.7 candidate 6: 3-3"`, 418 files; NOT published by me; this container has no
dist-published, so the map lists every file and removes none: list the artifact's files and null the stale ones first). The PR
(`reference/qa-reports/REL-33/PR-BODY.md`, updated for freeze 6) opens only on Matt's "push".

**FROZEN HEAD (freeze 6): `4550e917d792c3753391ea67c08fb480625ec95d`** = release-0.10.7 a4c7b96f9 (freeze 5 e7924ecf8 + report-only
commits) + ONE merge, `--no-ff`, by hash: `origin/t-eng-33u` 9c9594092 (ENG-33U; engine head 2d61079d6, after it the report only). No
conflicts. CHECKED: `git merge-base --is-ancestor` e7924ecf8 and 2d61079d6 both in 9c9594092; the merge-base of the two sides is e7924ecf8;
outside `reference/qa-reports/` the merged tree equals 9c9594092's (`git diff --name-only` empty). Nothing changed after the merge (What's
New stands), so the merge commit is the frozen head. Nothing else merged.
**Candidate run 48166726158: success, 29 of 29 jobs, head_sha = 4550e917d** (`ci-48166726158/summary.txt`, every job's log beside it).
Clock: started 4:21 PM; frozen and pushed 4:34 PM; CI done 5:11 PM; this report 5:13 PM. No foreground wait over 4 minutes.

## The check table (4550e917d)
| Check | Counts line | Result |
|---|---|---|
| 1: registrycheck; tsc (on the merge) | "registrycheck: PASS (18 stages ... 150 s)"; tsc no output (`logs/`) | EXIT 0, EXIT 0 |
| 2: lock vs main 2c2a49d65 (`lockall --layouts 16`; REL-33B's lockdiff.py; `logs/lockdiff-main-*`) | 3264 vs 3264 builds, keys one side 0/0; **101/102 unchanged, 3-3 only** (32 builds) | PASS |
| 2: lock vs freeze 5's merge lock a021fa6db | 102/102 unchanged; the two files byte-identical (`cmp`) | nothing moved in 3-3 (ENG-33U is runtime and drawing) |
| 3: What's New 0.10.7 (`logs/whatsnew-checks.txt`) | 5 lines re-checked by file:line on 4550e917d; date 2026-12-08 = `date`'s day | no change; did not wait (the brief) |
| 5a: CI test (1)-(6), 759 files | tests 855/898/805/816/883/718 = **4,975**; fail 0 each; todo 1/1/1/0/0/0 | 6 x success |
| 5a: the suite by name vs freeze 5's 4,969 (`logs/suite-namediff-freeze5-vs-freeze6.txt`) | 4,969 + 8 added - 2 rewritten = 4,975. Added: gaitKeep 3 (no-ground foot, still step, set down under), gaitNose 3 (behind its nose, never stands for good, the hold), gaitDraw 2 (one head, reads at its feet); removed: the old gaitKeep and gaitNose titles of the two rewritten | every name in a file ENG-33U changed, CHECKED by git grep |
| 5a: CI gates / gates | tsc; artcheck PASS (1027 images); vite build; chunkcheck PASS (68 JS, 22 at start); knowncheck PASS; generalitycheck PASS (26/26); coveragecheck PASS; roadmapcheck PASS (507 open, 62 done); timecheck PASS; clipcheck PASS (83 known, 766 s); kbdcheck PASS (138 s) | success, 23.8 of 30 min (79%) |
| 5a: time caps (release.md 4b) | **gates / gates 23.8 of 30 min (79%): 0.2 min short of the 20% line.** Its full-history checkout (`fetch-depth: 0`) took 5.8 min (21:34:33 to 21:40:19 UTC; freeze 5's: 1.7 min); tsc to kbdcheck took 18.0 min as before (clipcheck 766 s). Every other job well clear | **named for the lead**: a slow checkout in deploy.yml's gates job could time it out and hold the publish; gates.yml is not mine to change on a frozen head |
| 5a: CI gates / drawcheck; paintcheck 0-2 | PASS (1019 s); PASS 2218 / 2196 / 2096 builds | success: 18.6 of 45; 6.2 / 8.0 / 12.2 of 25 |
| 5a: CI rolledplan + rolled (1)-(9) | tests 15, 49+5, 60+5, 45+5, 122, 64, 75, 54, 62 = **561** = 560 + 1: THE CAREFUL PLAYER on 3-3 (gaitBots, rolled 9; `logs/rolled-namediff-*`); fail 0; todo 1; registrycheck, tipwalk, storyTipScan, teachFirstScan, buildcheck PASS | 10 x success; longest 10.5 of 30 |
| 5a: CI seedplan + seedlists (1)-(7) | every list PASS; slowest job 26.8 of 50 (54%); "jobs within 20% of the 50-min limit: none" | 8 x success |
| 5b | candidate.yml started at once (queued 4:34 PM) | not needed |
| 5c: gaitBots + gaitLearn / gaitBare, here (`final/gait*-4550e917d.txt`) | 15/15 ("careful player, 3-3: 64 runs, 64 clean (the guard's bound 7.4 s)"; "new player: 224 runs, 224 clean, 0 put-backs"); 5/5 ("3-3, bare: 320 runs, 320 clean ... longest stuck 0.0 s") | EXIT 0 x 2 |
| 5c: pinned-roll list (release.md 6; `final/pinned-roll-files-*`) | 219 files, the same list as freeze 5; NOT in CI: validate + world1: tests 50, pass 38, fail 12, the same 12 names as freeze 5 (= main) | inherited, identical |
| 5d: sayspage 3-3 (Normal+Easy x default + Skip tips) | "PASS: every story line the stage lays, and every must, came up on the card"; wall broken, misses 0, feet on him 0, 4 runs | EXIT 0 |
| 5d: sayspage 3-3 `all` (Normal+Easy x default/Tips/Skip tips) | 6 runs, 5 of 5 lines on the card each (30 of 30); Dot's rule 0.0-0.1 s after it is said | PASS, EXIT 0 |
| 5e: drawcheck ALONE here (`ps`: 0 other node/vite/chromium) | "played 48 of 48"; "PASS (1006 s)" (freeze 5: 1142 s). 3-3 both ways measured drawLeg `gaitDraw.ts:288-295` and the one body frame `:366` (`final/drawcheck-giant-sites-*`); the see-through is `:290`, an alpha multiply, no new canvas call | EXIT 0 |
| 5f: BASE_PATH vite build + chunkcheck | PASS; index 802,851 B (freeze 5: 802,847); cast 1,801,484 B; largest dist file 2,814,618 B | EXIT 0, EXIT 0 |
| 5f: npm run build:store | "Store build check passed: dist has no tracking, ads, collector, service worker or outside addresses." | EXIT 0 |
| 5f: Play Store §6 (`final/playstore-diff-*`) | freeze 6 diff: gait.ts, gaitDraw.ts, gaitPiece.ts + 3 tests; no component, asset or sound; 0 hits for fetch/XHR/beacon/socket/URL/audio/wake/visibility/storage | items 1-7 by the diff and the checks above; airplane mode and the kill test NOT RUN (no phone) |
| 7: test link build.py "0.10.7 candidate 6: 3-3" + smoke | 418 files of 480 (62 free), largest 8.8 MB; "smoke: OK" (title, 1-1, 2-5: 0 problems) | EXIT 0, EXIT 0; NOT published |
| 7: play33b.mjs (the lead's, unchanged) on that built page | Normal upright / Normal sideways / Easy upright / Easy sideways: done true, x 15058 / 15054 / 15058 / 15058, hits 0, deaths 0, knocks 0, trod 0, misses 0, pageErrors 0; 181.6 / 185.2 / 185.0 / 188.6 s | EXIT 0 x 4 |
| funcheck (World 1; not in CI) | NOT RUN on freeze 6: freeze 5's FAIL was identical to main line for line; the lock shows no World 1 build moved | inherited |

**Stills** (`stills/`, from the four play33b runs on the built page, each looked at by me): `3-3-{normal,easy}-{upright,sideways}-closing-stand.jpg`
(it stands over him at the end, the snowflake sign up, Pokey clear at its front claws); `3-3-normal-sideways-its-stop-one-head.jpg` (one head,
lifted, Pokey a pace behind with the sign); `3-3-normal-sideways-walks-on-over-him.jpg`; `3-3-normal-upright-stage-cleared.jpg` (2:57, 27/27,
0 hits); `3-3-normal-upright-first-screen.jpg`. At its heel and mid head-lift: ENG-33U's own stills of 2d61079d6 (the same game code),
`ENG-33U/stills/heads-and-heel/after/`, looked at by me: one head, and Pokey reads in front of the see-through hind leg.
**Named for the lead's eye:** sideways, Dot's wall card ("It's packed solid...") covers the giant's head while it stands over him and walks on
(the closing stills); upright, the first screen is ~40% dark ground (as on freeze 5); the head lift is now a one-frame cut by design.
**Owned:** my first step-1 command backgrounded the folder's `mkdir` with the registry run, so tsc's log had no folder; I re-ran tsc alone
(EXIT 0). I ran the gait bots, validate, build, store and test page on 4550e917d before its push (the same commit, nothing changed after it).
