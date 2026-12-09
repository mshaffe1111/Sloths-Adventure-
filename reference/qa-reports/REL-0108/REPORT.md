# REL-0108: the 0.10.8 candidate (3-3 for a quick player): GREEN on the frozen head 1dd2e361c

**NEXT STEP (the lead, written 10:58 PM ET Tue 12-08, from `date`):** play the built page of 1dd2e361c yourself, then publish Matt's test link
(EnK5) from `tools/testlink/dist` (built by `build.py "0.10.8 candidate: 3-3 quick player"`, 418 files; NOT published by me; this container
has no dist-published, so the map lists every file and removes none: list the artifact's files and null the stale ones first). The PR
body is `reference/qa-reports/REL-0108/PR-BODY.md`; the PR opens only on Matt's "push".

**FROZEN HEAD: `1dd2e361cdc66ea4e3939df3c08ff04f6932093f`** = main `bdd0b7720` + ONE merge, `--no-ff`, by hash: `origin/t-eng-33v` `e188e6801`
(merge `b9acccd60`; ENG-33V, last code commit `be48b34d0`, after it the report only) + one commit: package.json 0.10.8 and the What's New
entry, the lead's words word for word (9:56 PM). No conflicts. CHECKED: `git merge-base --is-ancestor bdd0b7720 e188e6801`; `git diff
--name-only b9acccd60 e188e6801` empty (the merged tree is e188e6801's exactly). Nothing else merged. Every later commit is report-only, `[skip ci]`.
**Candidate run 48218200099: success, 29 of 29 jobs, head_sha = 1dd2e361c** (`ci-48218200099/summary.txt`, every job's log beside it).
Clock: started 9:51 PM (`date` 21:51:18); step 1 green 9:55; lock clean and frozen 10:05 (pushed 10:05:30); CI done 10:45; this report 10:58 PM.
No foreground wait over 4 minutes.

## The check table (1dd2e361c)
| Check | Counts line | Result |
|---|---|---|
| 1: registrycheck; tsc (on the merge b9acccd60) | "registrycheck: PASS (18 stages ... 173 s)"; tsc no output (`logs/step1-*`) | EXIT 0, EXIT 0 |
| 2: lock vs main bdd0b7720 (`lockall --layouts 16` run on main in a worktree and on b9acccd60, side by side; REL-33B's lockdiff.py; `logs/lockdiff-main-bdd0b7720-vs-b9acccd60.txt`) | "builds: 3264 vs 3264; stages 102 vs 102; keys only in first: 0, only in second: 0 / stages unchanged: **102/102**"; the two files byte-identical (`cmp`; `locks/`); my main run byte-identical to REL-33C's pushed `locks/lock-merge-4550e917d.json` (main's code) | NOTHING MOVED, as ENG-33V said |
| 3: What's New 0.10.8 (`logs/whatsnew-checks.txt`, `logs/whatsnew-tests-1dd2e361c.txt`) | the lead's 3 lines + title, each claim at file:line on 1dd2e361c; whatsNew.test + playerText.test "# tests 86 # pass 86 # fail 0"; date 2026-12-08 = `date`'s day | EXIT 0; the lead's word 9:56 PM |
| 5a: CI test (1)-(6), the suite | tests 855/898/805/816/885/718 = **4,977**; fail 0 each; todo 1/1/1/0/0/0 | 6 x success |
| 5a: the suite by name vs 0.10.7's 4,975 (REL-33C run 48166726158; `logs/suite-namediff-0.10.7-vs-1dd2e361c.txt`) | 4,975 + 2 = 4,977. Added: `src/game/gait.test.ts:443` (ONE WHO OBEYS ... walking toward him) and `:472` (... the walk's last foot), both in shard 5; removed none | every name in a file ENG-33V changed, CHECKED by git grep |
| 5a: CI gates / gates | tsc; artcheck PASS (1027 images); vite build; chunkcheck PASS (68 JS, 22 at start); knowncheck PASS; generalitycheck PASS (26/26); coveragecheck PASS; roadmapcheck PASS (507 open, 62 done); timecheck PASS; clipcheck PASS (83 known, 786 s); kbdcheck PASS (139 s) | success, 20.6 of 30 min (69%) |
| 5a: CI gates / drawcheck; paintcheck 0-2 | PASS (1083 s, played 48 of 48); PASS 2218 / 2196 / 2096 builds | success: 19.6 of 45; 5.6 / 9.8 / 10.8 of 25 |
| 5a: CI rolledplan + rolled (1)-(9) | tests 15, 49+5, 60+5, 45+5, 122, 67, 75, 54, 62 = **564** = 0.10.7's 561 + 3 in `tools/inspect/gaitBare.test.ts` :166 (THE QUICK BARE PLAYER), :182 (A THUMB HELD DOWN), :200 (ONE WHO OBEYS, seeds 1-4); `gaitBots.test.ts:109` retitled to the new truth (`logs/rolled-namediff-*`); fail 0; todo 1; registrycheck, tipwalk, storyTipScan, teachFirstScan, buildcheck PASS | 10 x success; longest 10.1 of 30 |
| 5a: CI seedplan + seedlists (1)-(7) | every list PASS; slowest job 23.0 of 50 (46%); "jobs within 20% of the 50-min limit: none" | 8 x success |
| 5a: time caps (release.md 4b) | no job within 20% of its limit (gates 69%, drawcheck 44%, paintcheck 43%, seedlists 46%, rolled 34%); test shards have no cap, longest 39.5 min | none named |
| 5b | candidate.yml started at once (jobs in progress from 10:05:35 PM) | not needed |
| 5c: gaitBare / gaitBots + gaitLearn, here on 1dd2e361c (`final/gait*-1dd2e361c.txt`) | 8/8 ("3-3, bare: 320 runs, 320 clean ... longest stuck 0.0 s"; "3-3, bare, seeds 1-4: 80 runs; feet on him in all 1; on one who obeyed, from a giant walking toward him: 0"); 15/15 ("careful player, 3-3: 64 runs, 64 clean (the guard's bound 7.4 s)"; "new player: 224 runs, 224 clean, 0 put-backs") | EXIT 0 x 2 |
| 5c: pinned-roll list (release.md 6; `final/pinned-roll-files-1dd2e361c.txt`) | 219 files, the same list as 0.10.7; NOT in CI: validate + world1: tests 50, pass 38, fail 12, the 12 failing names identical to 0.10.7's (`final/validate-1dd2e361c.txt`) | inherited, identical |
| 5d: sayspage 3-3 (Normal+Easy x default + Skip tips) | "PASS: every story line the stage lays, and every must, came up on the card"; 4 runs, each walked to the end, wall broken, misses 0, feet on him 0 | EXIT 0 (re-run; first run CUT, below) |
| 5d: sayspage 3-3 `all` (Normal+Easy x default/Tips/Skip tips) | 6 runs, 5 of 5 lines on the card each (30 of 30); the rule (MUST) 0.0-0.1 s after it is said; every delay identical to 0.10.7's | PASS, EXIT 0 (re-run; first run CUT) |
| 5e: drawcheck ALONE here (`ps`: 0 other node/vite/chromium) | "played 48 of 48"; "PASS (1016 s)" (0.10.7: 1006 s). 3-3 both ways: the same 23 giant draw sites as 0.10.7 (159 land / 139 port in all), line numbers +2 (`final/drawcheck-giant-sites-1dd2e361c.txt`): the held-high foot is a pose in gaitLook (gaitDraw.ts:158-162), no new canvas call | EXIT 0 |
| 5f: BASE_PATH vite build + chunkcheck | PASS; index 803,837 B (0.10.7: 802,851); cast 1,801,484 B; largest dist file 2,814,618 B | EXIT 0, EXIT 0 |
| 5f: npm run build:store | "Store build check passed: dist has no tracking, ads, collector, service worker or outside addresses." | EXIT 0 |
| 5f: Play Store §6 (`final/playstore-diff-1dd2e361c.txt`) | diff vs main: gait.ts, gaitDraw.ts, pieces/gaitPiece.ts, whatsNew.ts, package.json, firsttimer.ts + 5 tests; 0 components; 0 hits for fetch/XHR/beacon/socket/URL/audio/wake/visibility/storage; no asset | items 1-7 by the diff and the checks above; airplane mode and the kill test NOT RUN (no phone) |
| 7: test link build.py "0.10.8 candidate: 3-3 quick player" + smoke | 418 files of 480 (62 free), largest 8.8 MB; "smoke: OK" (title, 1-1, 2-5: 0 problems) | EXIT 0, EXIT 0; NOT published |
| 7: bare33.mjs (NAIVE_S=300) on that built page | Normal upright / Normal sideways / Easy upright / Easy sideways: done true, x 15053 each, hits 0, deaths 0, knocks 0, trod 0, misses 0, pageErrors 0; 163.0 / 164.8 / 166.4 / 166.3 s (0.10.7: 88 s). **"[run 2]" and "[run 3]" walking in every trace**: run 2 first 'walk' t 72-79 s x 6554-6596 (8-10 'it walks: go' each), run 3 t 118-122 s x 9726 (3 each) (`logs/bare33-runs-walking-1dd2e361c.txt`) | EXIT 0 x 4 |
| 7: play33b.mjs (the lead's, unchanged) on that built page | Normal upright / Normal sideways / Easy upright / Easy sideways: done true, x 15056 / 15059 / 15057 / 15057, hits 0, deaths 0, knocks 0, trod 0, misses 0, pageErrors 0; 179.7 / 183.4 / 183.1 / 188.5 s (0.10.7: 181.6 / 185.2 / 185.0 / 188.6) | EXIT 0 x 4 (`timeout 420`) |
| funcheck (World 1; not in CI) | NOT RUN: no World 1 build moved (the lock), and ENG-33V touches only the giant | inherited |

**Stills** (`stills/`, from the bare33 runs on the built page, each looked at by me at phone size): `bare33-normal-{upright,sideways}-stopped-behind-its-back-foot.jpg`
and `bare33-easy-sideways-stopped-behind-its-back-foot.jpg` (it stops, the snowflake sign up, Pokey a pace behind its back foot, clear of its leg);
`bare33-normal-{upright,sideways}-behind-it-dot-line.jpg` (Dot: "It's bigger with my eyes open. I checked." over the same hold);
`bare33-easy-sideways-behind-it-as-it-walks.jpg`, `bare33-easy-upright-behind-its-hind-foot.jpg`; **`bare33-normal-sideways-under-it-walking-his-way.jpg`**
(the body that walks toward him: Pokey passes under it between its feet, untouched); `bare33-normal-upright-at-its-feet-sign-up.jpg`; the four exits.
`play33b-{normal,easy}-{upright,sideways}-*` (the careful player a pace behind its back foot as it stops or walks, and at the closing stand). Looked at: in `play33b-easy-upright-closing-stand.jpg` Dot's hummingbird sits on Pokey's head while he stands under its nose (the closing, which ENG-33V does not touch; 0.10.7's still of the same stand has her beside him: one moment of her flight).
**Named for the lead's eye:** upright, while Pokey follows behind it, only its back half is on the screen and its head is off to the right
(the stills); the snowflake sign is what he reads. Upright, the dark hollow is near-black until the glowworms wake (as on 0.10.7). Neither is
ENG-33V's to change (its brief: "Not in this job: Dot's wall card, the upright framing").
**Owned:** (1) my two step-2 lock runs shared one shell line, and the second subshell had no `$L`, so its log went to `/lockall-merge-b9acccd60.txt`;
the lock file itself went where named; I moved the log into `logs/` once it ended (EXIT 0). (2) My first freeze commit carried the lead's
session id in its trailer; I amended it before anything was pushed. (3) The container restarted at about 10:31 PM: sayspage x2 and bare33
Normal sideways were cut; their logs are kept as `final/*-CUT.txt` and all three were re-run from the start (logged every 30 s
through the re-runs: 0.4-6.1 GB used of 15, so not memory as far as I can tell; the cause is not known). (4) My 10:48 PM message to the lead carried a time I did not take from `date` (`date` said 10:47).
