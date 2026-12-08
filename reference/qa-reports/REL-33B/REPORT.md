**FREEZE 5: SUPERSEDED 2:26 PM by the lead (the half-step freeze, reference/handoffs/briefs-1208/eng-33u/). Every check below is GREEN and true for e7924ecf8; it will not ship. Next: freeze 6 = release-0.10.7 + t-eng-33u, a new release job.**

# REL-33B: release 0.10.7 freeze 5 (3-3 with the ending fix and the painted giant): GREEN on the frozen head e7924ecf8

**NEXT STEP (2:42 PM ET Tue 12-08, from `date`):** freeze 5 will not ship (superseded by the lead at 2:26 PM: the careful-player bot
freezes the giant for good on Normal at run 2's half-step, GaitState.stay; ENG-33U fixes it on t-eng-33u). Next: freeze 6 =
release-0.10.7 + t-eng-33u, a new release job. The lead's 2:26 PM message did not reach this session; the ruling came in his 2:42 PM message.

**FROZEN HEAD (freeze 5): `e7924ecf825727b36fb18b67dbad934bdcc05824`.** = freeze 4's branch head 115ed27b1 + ONE merge, `--no-ff`, by hash:
`origin/t-eng-33t` a460fa682 (merge **a021fa6db**, no conflicts; its tree = a460fa682's, `git diff` empty), which holds `t-eng-33r` a9eba451b
(ENG-33R, the ending fix) and 115ed27b1 (CHECKED: `git merge-base --is-ancestor`, both). Then one commit: What's New dated 2026-12-08 (the
lead's word A, 1:42 PM; the five lines and the title unchanged, each re-checked by file:line, `logs/whatsnew-checks.txt`). The only game
file it changes vs a021fa6db is `src/game/whatsNew.ts` (CHECKED `git diff --name-only`). Nothing else merged.
**Candidate run 48135360811: success, 29 of 29 jobs, head_sha = e7924ecf8** (`ci-48135360811/summary.txt`, every job's log beside it).
Clock: started 1:37 PM; frozen and pushed 1:52 PM; this report 2:40 PM.

## The check table (e7924ecf8 unless named)
| Check | Counts line | Result |
|---|---|---|
| registrycheck; tsc (a021fa6db, after the merge) | "registrycheck: PASS (18 stages ... 185 s)"; tsc no output | EXIT 0, EXIT 0 |
| lock vs main (lockall --layouts 16 on a021fa6db; `logs/lockdiff-main-2c2a49d65-vs-a021fa6db.txt`) | 3264 vs 3264 builds, keys one side 0/0; **101/102 unchanged, 3-3 only** (32 builds) | PASS |
| lock vs freeze 4's code (REL-33 lock-m3-6dfabdca6) | 101/102; 3-3 moved in `gaits` ONLY | as expected (the ending fix) |
| whatsNew.test (the dated entry) | tests 4, pass 4 (expected 4) | EXIT 0 |
| CI test (1)-(6), deploy.yml's suite, 759 files | tests 855/896/805/816/881/716 = **4,969**; fail 0 each; todo 1/1/1/0/0/0 (the 3 committed TODOs of freeze 4) | 6 x success |
| the suite's count against freeze 4 (`logs/suite-namediff-freeze4-vs-freeze5.txt`, by test name) | 4,961 + 22 added - 14 replaced = 4,969. Every one is in a file the two jobs changed: gaitNose +17/-12, gaitDraw +2, gaitKeep +1, directLevel33 +1/-1, stageSheets +1/-1 | the count is explained. **Owned:** my static guess beforehand was 4,966: it missed tests made 4 at a time in loops |
| CI gates / gates | tsc; artcheck PASS (1027 images = 1014 + the 13 new); vite build; chunkcheck PASS (68 JS, 22 at start); knowncheck PASS; generalitycheck PASS (26 literals, 26 known); coveragecheck PASS; roadmapcheck PASS (507 open, 62 done); timecheck PASS; clipcheck PASS (83 known, 770 s); kbdcheck PASS | success, 19.6 of 30 min (65%) |
| CI gates / drawcheck | PASS (954 s; 24 scenes incl. 3-3, upright and sideways) | success, 17.8 of 45 min |
| CI gates / paintcheck 0-2 | PASS each, 2218 / 2196 / 2096 builds of 34 stages | success, 9.1 / 10.4 / 11.7 of 25 min |
| CI gates / rolledplan + rolled (1)-(9) | tests 15, 49+5, 60+5, 45+5, 122, 64, 75, 54, 61 = **560** (555 + gaitBare's 5: the expected count; gaitBare ran in rolled (6)); fail 0; todo 1; tipwalk, storyTipScan, registrycheck, teachFirstScan, buildcheck PASS | 10 x success; longest 9.2 of 30 min |
| CI gates / seedplan + seedlists (1)-(7) | every list PASS; 1-8 0.6, 3-1 parts 13.6/24.1/19.5/24.6, 2-7 0.6, 2-2 0.4, 2-3 0.3, 2-5 0.4, 1-3 0.7, 1-4 3.0, 1-6 17.6, 2-6 0.7, 1-1 2.6, 1-2 0.7, 2-4 6.9, 2-9 0.7, 1-5 1.5, 1-7 3.0, 1-9 2.1, 2-1 3.9 | 8 x success; longest 26.5 of 50 (53%); "jobs within 20% of the 50-min limit: none" |
| time caps (release.md 4b) | none within 20%. test (3) took 43.5 min (freeze 4: 32.2): the SAME 3-1 tests ~35% slower on that runner (none 3-3's); deploy.yml's test job has no timeout-minutes (GitHub's 360) | no change needed |
| 5c: gaitBots / gaitLearn / gaitBare, here (`final/*-e7924ecf8.txt`) | 11/11; 3/3 ("new player: 224 runs, 224 clean, 0 put-backs"); 5/5 ("3-3, bare: 320 runs, 320 clean; at the closing put back 0 times; longest stuck 0.0 s"; the old-closing plant fails as it must) | EXIT 0 x 3 |
| 5c: pinned-roll list (release.md 6; `final/pinned-roll-files-e7924ecf8.txt`) | 219 files; CI runs 217 (195 suite + 22 rolled). NOT in CI: validate.test, world1.test: tests 50, pass 38, fail 12, the SAME 12 names as main 2c2a49d65 | inherited, identical |
| 5d: sayspage 3-3 (default: Normal+Easy x default help+Skip tips) | "PASS: every story line the stage lays, and every must, came up on the card"; wall broken, misses 0, feet on him 0 | EXIT 0 |
| 5d: sayspage 3-3 `all` (Normal+Easy x default/Tips/Skip tips) | 5 of 5 story lines and musts on the card each run; the rule 0.0 s after it is said | PASS, EXIT 0 |
| 5e: drawcheck ALONE here (ps: no other node/vite/chromium) | "played 48 of 48"; "PASS (1142 s)"; the painted giant's own draws measured on 3-3 both ways: body `gaitDraw.ts:341`, legs `:273`, prints `:455`, wall `:436-438` (`final/drawcheck-giant-sites-e7924ecf8.txt`). Not reached by a spot: the ring | EXIT 0 |
| 5f: BASE_PATH vite build + chunkcheck | PASS; cast 1,801,484 B, index 802,847 B (budget 3,994,304); largest dist file 2,814,618 B; the 13 pictures: 12 files in dist/assets + the 3,918 B hind leg inlined (base64, CHECKED byte for byte) | EXIT 0, EXIT 0 |
| 5f: npm run build:store | "Store build check passed: dist has no tracking, ads, collector, service worker or outside addresses." | EXIT 0 |
| 7: test link build.py "0.10.7 candidate 5: 3-3" + smoke | 418 files of 480 (62 free), largest 8.8 MB; "smoke: OK" (title, 1-1, 2-5: 0 problems) | EXIT 0, EXIT 0; NOT published |
| 7: stills, built page, 3-3 x Normal/Easy x 390x844/844x390 @2x, plus a 20 s walk right | 0 page errors, 0 console errors, 0 failed requests in all four; setting read back; stage name on the page | "stills: OK, 0 page errors", EXIT 0 |
| funcheck (World 1; not in CI) | FAIL (22 worse or new; 77 known): every line IDENTICAL to main 2c2a49d65's (`final/funcheck-vs-main.txt`) | inherited (VAR-19); no World 1 build moved |

**Play Store §6:** the freeze-5 diff (`git diff 115ed27b1 e7924ecf8 -- src`) touches no component or App.tsx; its added lines hold no fetch,
XHR, beacon, socket, URL, AudioContext, wake lock, visibility, localStorage, sessionStorage or IndexedDB (0 hits) and no new sound call. The
13 pictures ship inside the app (`new URL(..., import.meta.url)`), 407,008 B, the largest 811x532 (artcheck PASS). build:store PASS. NOT RUN:
airplane mode and the kill test on a real phone. The full table is in PR-BODY.md.

**Stills** (`stills/`, looked at by me): the painted giant on screen, sideways: `3-3-normal-sideways-walk08s.jpg` .. `-walk18s.jpg` (walking,
then the snowflake sign as it stops) and `3-3-easy-sideways-walk08s.jpg` ..; upright it is part in view beside him
(`3-3-easy-upright-walk10s.jpg`: its head and body). `*-walk20s.jpg` (Normal) is the put-back fade: I held right through its listening
stop, so it stamped and set him back (the rule working, not a draw fault). Named for the lead's eye: the painted giant reads plainly as a
big sloth the first time it is lit, while the level's surprise is Dot's line at the end; Dot's wall card stays up about 31 s at the wall
(sayspage); upright the lower ~40% of the first screen is dark ground (as on freeze 4).
**Owned:** my expected suite count (4,966) was a static count of `test(` lines and missed loop-made tests; the name-by-name diff accounts
for all 4,969. My first lock-log commit caught the log mid-write; I amended that local, unpushed commit before the push. I first typed this report's time (2:43) ahead of the clock; replaced with `date`'s before the commit.
