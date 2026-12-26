# For release 0.10.21 (12-23), kept here because REL-52 may push to this branch alone
- `version-0.10.21-on-b3ffceed2.patch`: package.json to 0.10.21 and What's New, the lead's eight lines (his yes, 12-23). Cut on the J9 candidate; `git am` it on the head that ships. For ENG-W5JOIN.
- `PR-0.10.21-DRAFT.md`: the pull request's text. No pull request is opened from it: only on Matt's word.
- `share-1-dry-b3ffceed2.tsv`: the dry run of share 1, 209 of 209 files, 208 green, artUse case 1 red (12:22 to 1:07 PM ET). The version patch: tsc clean, whatsNew.test.ts 4 of 4, playerText.test.ts 82 of 82.

**The pull request text of 0.10.21 is finished: `PR-0.10.21.md`**, for `t-eng-w5join` at `bdaed9ed4564bb327565a753442e2fab9ffb48d4` into main. CI 51469868033: 31 of 31 jobs green, 7,808 tests, 7,807 pass, 1 todo (R-165.312). The lead opens the pull request, on Matt's "push" only. (`PR-0.10.21-DRAFT.md` and `pr-fill.py` made it.)

# Kept safe on 12-25 (both were only in REL-52's container)
- `twelve-parts-on-281897ead.patch`: CI's tests in twelve parts and the two long test files cut by whole tests (local commit 129a294ed05636fa9d8cf5ecb11af9c8e106705d). `git am` it on 0.10.24's head 281897ead or on main 3de665660. For ENG-W6A, on the lead's word. The five cut files pass; `tools/team/shardproof.sh` passes (1,305 files, each in one part only). No full CI run of it yet: the next release's own run is the proof.
- `linkpack-on-d9f4d8650.patch`: Matt's test page packed, 438 files to 371 (local commit 89fc4060f). It waits for Matt's word on a branch of its own, `t-eng-linkpack`.

- `PR-0.10.25.md`: the text and the proof list of 0.10.25 (PR #102). Merged 12-25 at 2:39 PM ET as f4ea3b3b5d093c174d96db1c55388dc966ad3fb5; APK up 2:43 PM, website live 3:27 PM.
- `version-0.10.25-with-loading.patch`: package.json to 0.10.25, "Up and over, in one stroke", the four lines the lead said yes to (the second version, 12-25); `version-0.10.25-without-loading.patch`: the same without the last line, if joins 17 and 27 come out. `git apply` ONE of them on join 29 or later. whatsNew, version and playerText tests: 89 of 89 with either.
- The text of 0.10.26 is `reference/qa-reports/ENG-W6A/PR-0.10.26.md` on `t-eng-w6a`. `version-0.10.26-without-held-thumb.patch`: four lines; `version-0.10.26-with-held-thumb.patch`: the held thumb first and World 2's line out. Both have the lead's yes (3:57 PM ET). Text tests 89 of 89 with either.
- `held-thumb/`: 4-4 with a real thumb laid down and never lifted, the script and a still (12-25).
- `version-0.10.27-with-small-cures.patch` (12-26): package.json to 0.10.27, "Everybody to bed", four lines, the lead's yes 2:04 PM ET; cut on main b1670be5fa1bc4610ffd698127ad79426233b890; the LAST commit of the head, without [skip ci], on the lead's word. Text tests 89 of 89. ("branch" is a word the test refuses. Line 1's "I can't lose a heart there" is proven again on the last tree: tools/release/hearts27.mts.txt.)
- `dot-help-after-a-fall.patch` (12-26): the two changes of 0.10.27 that cancelled each other (8-8's fern rule and the help after two falls), cured, with a test; cut on 1bcb87737. Page check: `tools/release/help.mjs <port> <level> <slowdown> <times>` on a dev server.
- `w8game-list-without-8-8.patch` (12-26): the one red of run 51998918387, a test whose list still held 8-8; DIRECT-65's cure, cut on 4f4881911.
- `version-0.10.28.patch` (12-26): package.json to 0.10.28, "Up past bedtime", four lines, cut on 9433c005b (0.10.27 in it). Text tests 92 of 92. The lead's yes: 12-26, 4:20 PM ET (seven lights: counted).
- `two-stamps-0.10.28.patch` (12-26): two clock times in DIRECT-810/REPORT.md that ran ahead of their commits; `tools/timecheck.mjs` (in the full run) was red on cdd625b62. Cut on that.
- `calibration-0.10.28.patch` (12-26): the record of the test players on 1-1 made anew by its own command (BOTS.md) on 0.10.28: 7 of 320 runs moved, by the thin-floor cure alone (with the old floor rule all seven are as committed); expert on Normal 80 put-backs in 160, 0.50, as before, the bound untouched; with its lines for BOTS.md. Cut on a9dfbe5f9.
