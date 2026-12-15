# REL-1213: the 0.10.11 candidate (3-9 "Everyone Who Hurried", World 3's last level)

## STOPPED at the night stop (Matt 12:07 AM: "call it a night at 12:45"); the set ENDED 12:21 AM, before the stop
- **Done, on freeze 3 `d0d425734`, every check of the set (counts below):** drawcheck 48 ALONE, drawcheck 3-9, castBots 3-9 / 2-1 / 2-7,
  validate + world1, BASE_PATH build + chunkcheck, build:store, clipcheck, sayspage (CANNOT RUN, named), registrycheck, the lock, the test
  link + smoke, job 16's page measures, the 4 page plays + traces + stills, Play Store §6. All GREEN; nothing was stopped or cut.
- **Still running (not mine to touch; the lead reads it in the morning):** CI candidate run **49460573502** on `d0d425734`: at 12:22 AM
  **22 of 31 jobs success, 0 red**; the 6 test shards (5,577 tests, 0 fail), gates, drawcheck, slotcheck, paintcheck 0-2, rolledplan,
  seedplan done; the rest of rolled 1-10 and seedlists 1-7 queued/running on GitHub's runners.
- **The exact first step to resume:** `gh api repos/mshaffe1111/Sloths-Adventure-/actions/runs/49460573502 --jq '.status, .conclusion,
  .head_sha'` must read `completed`, `success`, `d0d425734efbf3cc346c3a031dcd0acef5b8f7d6`; then fetch its job logs
  (`tools/cifetch.sh 49460573502 <dir>`), confirm every rolled/seedlists job is success, add the run's line to the table below, and the
  candidate is ready for the lead's play and Matt's "push" (the PR with PR-BODY.md; I never open it). If any job is red: its log line
  to the lead, no re-freeze without the lead.

**NEXT STEP (the lead):** when CI 49460573502 ends green (above), publish Matt's test link from freeze 3 (built and smoke-tested here,
NOT published), let Matt play 3-9, and on his word "push" open the PR `release-0.10.11` -> `main` with
`reference/qa-reports/REL-1213/PR-BODY.md` (not a draft). REL-41 cuts 4-1's release from freeze 3.

## FREEZE 3: `d0d425734efbf3cc346c3a031dcd0acef5b8f7d6` (the pup fix), pushed 11:08:03 PM ET 12-14 (from `date`), no [skip ci]
**Why:** Matt played 3-9 at 10:14 PM and could not find the pangolin mum's pup for 10 minutes. ENG-CAM39 job 16 (`97199bd24`, t-eng-pup;
ACCEPTED by the lead's accept.ts: 55 touched files, # tests 359 # pass 359; lock 102/102): **the pup glows until Pokey picks it up, an
edge marker points at it while it is off screen, and it is drawn bigger (0.31 of Pokey's height, was 0.16).**
**How:** on bb9a3f011, `git merge --no-ff 97199bd24` (2 commits, 0 merges, no file over 1 MiB in either); tsc EXIT 0; the brief's check
`git diff e0b7ba89a HEAD -- . ':!reference'` == `git diff e0b7ba89a 97199bd24 -- . ':!reference'`: cmp IDENTICAL, 406 lines each
(edgeMarker.ts new, engine.ts, pangolinArt.ts, puzzlePlay.ts, w39Art.ts, wantThing.test.ts) (`logs/freeze3-merge.txt`).
Every commit after it is report-only ([skip ci]); the branch's runs list holds no run after 49460573502.

| Check on freeze 3 `d0d425734` | Counts line | Result |
|---|---|---|
| CI candidate 49460573502 | at 12:22 AM: 22 of 31 jobs success, 0 red; test (1)-(6) "# tests" 859 / 904 / 1087 / 796 / 913 / 1018 = **5,577**, 0 fail, 3 todo (the same three); by name vs freeze 2's 5,574: **+3, -0**, all three in the new `wantThing.test.ts` (`final/namediff-e0b7ba89a-vs-d0d425734.txt`); pupCarry ok 670-672; gates, drawcheck, slotcheck, paintcheck 0-2, rolledplan, seedplan success | RUNNING (see STOPPED) |
| lock vs main db2b3351a --intended 3-9 | "lock: 101/102 stages unchanged", only 3-9; and vs freeze 2's code lock (b2ffa2c67): **102/102 identical** (the pup fix moves no layout) | EXIT 0 |
| registrycheck | "PASS (18 stages ...; 8 hand-made levels' sheets: 3-2 ... 3-9)" | EXIT 0 |
| drawcheck ALONE, the gate's 24 scenarios | "played 48 of 48 asked", "PASS (1180 s)" | EXIT 0 |
| drawcheck 3-9 | "PASS (70 s)" | EXIT 0 |
| castBots 3-9 s1-40 both, every tier (the only game stage with a want's `gives` row; the other two rows are dev toy harnesses, friendsHarness.ts and pangolinHarness.ts, no stages) | 360/360 shrine, 0 rescues, 0 under 120 s, RED rows 0; **row for row identical to freeze 2** (0 of 360 differ) | EXIT 0 |
| castBots 2-1 + 2-7 s1-12 both | 216/216 shrine, 0 rescues, RED rows 0; row for row identical to freeze 2 | EXIT 0 |
| validate + world1 | "# tests 50 # pass 41 # fail 9", fails identical to freeze 2 (the known 9) | known |
| BASE_PATH vite build + chunkcheck; build:store | vite EXIT 0, "chunkcheck: PASS" (index 893,401 B); "Store build check passed" | EXIT 0 |
| clipcheck | "PASS (83 known) (510 s)" | EXIT 0 |
| sayspage 3-9 (+ all) | "no engine, or the stage's last giant is no closing" | CANNOT RUN, not a pass |
| test link build + smoke | "428 new/changed, 0 removed"; "smoke: OK" | EXIT 0 both; NOT published |
| job 16's page measures (ENG-CAM39/job16/m16.mjs, vite dev, layout 1 Normal) | upright and sideways, by the mum / on the bank / carried: marker true / glow true / pup on screen, **the SAME as job 16's GREEN in all 6 moments**, 0 page errors | EXIT 0 |
| page plays (fresh saves, DIRECT-39's taps-on pagebot) | adult N upright 174.2 s / adult N sideways 173.6 s / kid E upright 170.6 s / middle E sideways 200.5 s: all SHRINE, 0 lost, hits 2/2/1/0, 0 rescues, 0 page / 0 console errors; traces **BAR PASS x4** (10/10 lines; the collar reply lag 251-387) | EXIT 0 x4 |
| Play Store §6 | the pup fix adds draw code only (a glow, a marker, a bigger picture); no network, storage, audio, back or screen change (the 6 files above) | as freeze 2 |

Stills (looked at): `stills/measures-3-9-*-d0d425734.jpg`: by the mum (upright), an orange-ringed pup marker at the screen's right edge
points at the pup on the bank; on the bank (sideways), the pup lies glowing beside Pokey. `stills/3-9-*-d0d425734.jpg`: the four plays.
NOTE: kid E upright's end still caught the Stage Cleared card mid slide-in (blank, CARD_IN_MS 420): the shot's timing, not a fault.

---
# History: freeze 2 (`e0b7ba89a`, green 12-14 5:12 PM) and freeze 1, kept as they were

**FROZEN HEAD (freeze 2): `e0b7ba89a9dbdeaa596d97c8ff69077885fc23f2`** on `release-0.10.11`, pushed 4:16:34 PM ET 12-14 (from `date`),
no [skip ci]. Every commit after it is report-only ([skip ci]; CHECKED: the branch's runs list shows no run after 49394878716).
Its CI run **49394878716** (head_sha e0b7ba89a): **completed success, 31 of 31 jobs** (21:16:36Z-22:12:15Z = 4:16-5:12 PM ET).
Freeze 1 `7e4cb3b59` (2:01 PM; run 49367300156: 26 of 31 jobs green) found ten reds with the local set; each was fixed at its root by its
owner (below) and came in as M4/M5. Clock (all from `date`): GO 4:33 PM 12-13; M1+M2 4:37-4:42; steps 1-2 green 5:02; held overnight
(the lead, 9:34 PM); M3 hash 1:44 PM 12-14; M3 1:50; freeze 1 2:01; the ten reds 2:12-2:53; freeze 2 4:16; CI green 5:12; local set and
page plays done 5:06.

## What is in it (never rebased; each step by hash)
main `db2b3351a` (0.10.10) -> **M1** `--no-ff` ENG-CI `9649a7bfd` = `18184d814` -> **M2** `--no-ff` ENG-W4GRIT `4f2b1f74e` = `779ff101a`
-> **M3** t-direct-39 `7d034fe98` by squash = `d1c8a9ea3` -> What's New = freeze 1 `7e4cb3b59` -> **M4** DIRECT-39's change since M3,
`7d034fe98..303b8e1ed` = `974b23dfb` -> **M5** ENG-CAM39's change since M3, `7d034fe98..5f75e81d8` = freeze 2 `e0b7ba89a`.
- **Ruling A (the lead, 1:49 PM, extended 2:54 PM):** t-direct-39's TREE (not only its history) held 30 report stills over 1 MiB (41 MB:
  ENG-39B/pics 3-78-*, 3-79-* from `8c62fb354`; ENG-39A/pics FOUND-roof-inset-* from `2d8f12b76`). They are left out, each named with its
  size and source commit in that folder's `STILLS-OFF-MAIN.md`. Identity: `git diff --quiet 87b31440c d1c8a9ea3 -- . ':!.../ENG-39A/pics'
  ':!.../ENG-39B/pics'` EXIT 0 (`logs/m3A-identity-d1c8a9ea3.txt`). M4 and M5 left out 0 more (none over 1 MiB). Size scan on the freeze:
  no file over 1 MiB ADDED outside public/; the two already over on main are only modified (CATALOG-MASTER.csv, cast.json).
- **M4/M5 as deltas since M3** (`git diff --binary 7d034fe98 <hash> | git apply --index --3way`; the lead's approval 3:01 PM): a squash
  would 3-way from main and hit add/add on every file M3 added. One conflict, ruled (3:45 PM): `src/game/stageSheets.ts` '3-9' takes
  route39's side whole; a resolver asserts it is exactly that hunk; the result == `5f75e81d8`'s file byte for byte (`logs/m5-log.txt`).
- **The carry line (the lead's rule):** `git diff --stat b2ffa2c67 e0b7ba89a -- src tools scripts package.json package-lock.json` ->
  EMPTY (0 lines; `logs/freeze2-identity.txt`), so the quick sight, coveragecheck, registrycheck and the lock run on the scratch head
  `b2ffa2c67` (the same two deltas, built 3:50 PM) carry to the freeze.

## Freeze 1's reds (on `7e4cb3b59`), each read in its log and sent the minute it landed; each GREEN on freeze 2
| # | Where | The line | Owner (the lead) | Freeze 2 |
|---|---|---|---|---|
| 1 | CI test (2) groundwork.test.ts:71 | '3 stages checked' | DIRECT-39 `b0b5e3613` | ok 530 |
| 2 | CI test (2) rollGuard.test.ts:42 | 3-9 '97 s for a quick player (needs 120)' x10 rolls | ENG-CAM39 11 (wantTime.ts) | ok 714 |
| 3 | CI test (2) thread.test.ts:219 | '3-9 normal: what it lays' (eye pair) | DIRECT-39 `b0b5e3613` | ok 792 |
| 4 | CI gates coveragecheck | 'creature:pangolinMum ... no entry in meter-coverage.json' | ENG-CAM39 11b | "coveragecheck: PASS" |
| 5 | CI test (5) petals.test.ts:55 | '3-9: 6030 px from 7020' | DIRECT-39 job 5 (petals in level39.ts) | ok 583 |
| 6 | CI test (5) ringKillsCounted.test.ts:16 | '3-9 has its ring' (pinned to the OLD 3-9) | ENG-CAM39 11d (fixture from the ring plan) | ok 639 (renamed) |
| 7 | castBots 3-9 s1-40 | dark.unlit at the rim x19250: expert N s16, middle N s23 | DIRECT-39 job 5 (data) | 0 unlit rows |
| 8 | page traces 4/4 | Pokey "Meeca said be kind to them." LATE 768/972/768/768 px | DIRECT-39 job 5 (data) | BAR PASS x4, lag 195-388 |
| 9 | CI test (3) zones.test.ts:81 | '3-9: a zone of a kind its layout does not declare' ['spore','spore'] | ENG-CAM39 11c (reader) | ok 800 |
| 10 | CI test (6) stageSheets.test.ts:75 | 'foe:pangolinMum' (no SPRITES entry) | ENG-CAM39 11e ('w39', 'friends' keys) | ok 833 |

## The check table (on freeze 2 `e0b7ba89a` unless named; every log's first line names its head)
| Check | Counts line | Result |
|---|---|---|
| CI candidate 49394878716 | "completed success"; 31 jobs, 31 success (test 1-6, gates, drawcheck, slotcheck, paintcheck 0-2, rolledplan, rolled 1-10, seedplan, seedlists 1-7); every log in `ci-49394878716/` | success |
| CI suite, 6 shards | "# tests" 870 / 896 / 1080 / 822 / 914 / 992 = **5,574**; "# fail 0" in every shard; 3 todo (R-165.312 roost boa; the two boulder wall-check todos, as REL-1211) | PASS |
| Suite by name vs REL-1211's 5,374 | **+201 names, -1** (`final/namediff-rel1211-vs-e0b7ba89a.txt`); all 202 located (`final/namediff-located-e0b7ba89a.txt`), each in a test file a merge changed or one of the 14 files M1 put on CI's lines: wantRow 17, wantCamera 16, bands 12, wantLines 11, pacing 10, friendsRow 10, directLevel39 10, lead 9, wantTries 8, rulers 8, lookalike 8, wantTime 7, wantCore 7, friendsCamera 7, pangolinLane 6, dotTeach 6, propSupport 5, ... ; -1 = ringKillsCounted's old name (renamed by 11d) | every name located |
| pupCarry; riverRide | ok 670, 671, 672 (test (2)); riverRide's units in rolled 1-10, all success | GREEN |
| CI gates job | tsc; "art check: 1091 images"; "chunkcheck: PASS"; knowncheck PASS (artUse.allow 208, 2 fewer); "generality check: ... 26 literals, 26 known"; "coveragecheck: PASS"; "roadmap: 508 open, 62 done"; timecheck PASS; clipcheck "PASS (83 known) (569 s)"; kbdcheck PASS | success |
| tsc after every merge | M1, M2, M3, M4, M5 | EXIT 0 each |
| registrycheck (b2ffa2c67, carried) | "PASS (18 stages ...; 8 hand-made levels' sheets: 3-2 ... 3-9; 171 s)" | EXIT 0 |
| lock vs main db2b3351a --intended 3-9 (b2ffa2c67, carried) | "lock: 101/102 stages unchanged", only 3-9 (32 builds), 0 keys either side; main's lock recorded 12-13 and pushed (`locks/`) | EXIT 0 |
| quick sight (b2ffa2c67, carried): stageSheets, petals, zones, ringKillsCounted, directLevel39, groundwork, thread, rollGuard, wantTime + the 9 preload readers | "# tests 155 # pass 155 # fail 0" | EXIT 0 |
| seedlist 3-9 --check | "no listed stage 3-9" | CANNOT RUN (a hand-made level has no list; its sheet is registrycheck's), not a pass |
| drawcheck ALONE, the gate's 24 scenarios | "played 48 of 48 asked", "PASS (1071 s)" | EXIT 0 |
| drawcheck 3-9 | "played 2 of 2 asked", "PASS (59 s)" | EXIT 0 |
| castBots 3-9 s1-40, both settings, every tier | 360/360 to the shrine, 0 rescues, 0 under 120 s, 0 dark.unlit rows, RED rows 0; lives 3 rows (child E s10, middle E s2, s7: the pangolin mum's roll); vs freeze 1 only the two #7 rows differ | EXIT 0 |
| castBots 2-1 + 2-7 s1-12 both | 216/216 to the shrine, 0 rescues, 0 under 120, RED rows 0 (lives all water); row for row IDENTICAL to freeze 1 | EXIT 0 |
| validate + world1 (the files CI does not run) | "# tests 50 # pass 41 # fail 9", the 9 = ENG-CI's named 9 (ciTests.known.json), identical to freeze 1 | known |
| BASE_PATH vite build + chunkcheck | vite EXIT 0; "chunkcheck: PASS" (68 JS, 22 at the start; index 891,036 B, largest cast 1,809,274 B, 2,185,030 spare) | EXIT 0 |
| npm run build:store | "Store build check passed: dist has no tracking, ads, collector, service worker or outside addresses." | EXIT 0 |
| clipcheck | "PASS (83 known) (457 s)" | EXIT 0 |
| sayspage 3-9 (+ all) | "no engine, or the stage's last giant is no closing" | CANNOT RUN (no closing giant; as 3-6..3-8), not a pass; the page traces stand in |
| test link build + smoke | "428 new/changed, 0 removed"; "smoke: OK" | EXIT 0; NOT published |
| page plays (vite dev, fresh saves, DIRECT-39's taps-on pagebot) | adult N upright 173.3 s / adult N sideways 173.6 s / kid E upright 170.0 s / middle E sideways 199.3 s: all SHRINE, lost 0, hits 2/2/1/1, 0 rescues, 0 page errors, 0 console errors; lines traces **BAR PASS x4** (10 of 10 laid lines each) | EXIT 0 x4 |
| Play Store §6 | `final/playstore-scan-e0b7ba89a.txt` + PR-BODY's table | 1-7 by the diff and the checks; 4 and 8 NOT RUN (no phone) |

## Stills (`stills/*-e0b7ba89a.jpg`, the page plays at 390x844 / 844x390; each looked at)
Title card; Dot's and Pokey's cards readable upright and sideways (the bat, the spore puffs, the cub, "Pokey. He's wearing one. He's only
little." and the answer "Meeca said be kind to them."); the friends' chimney; the river; the Stage Cleared card fits with every button.
NOTE: an end still shot as the card starts its count-up reads TIME 0:00 / SCORE 0 with the stars unfilled (countUp.ts:3-18: the counts run
650-1450 ms after it opens): the shot's timing, not a fault.

## Owned (`logs/`)
- My first safe-keeping push (4:42 PM 12-13) had no [skip ci] in its head message (I trusted `git push -o ci.skip`, which GitHub ignores);
  it started run 49167752185, cancelled at once. Countermeasure in code: `tools/pushsafe.sh` refuses a head without [skip ci] until the freeze.
- One commit trailer carried the lead's session id; caught before its push; `tools/rcommit.sh` writes the trailer for every commit since.
- I told the lead test (1)'s two todos were "the boulder ones" before reading them; corrected 2 minutes later (R-165.312 + one boulder).
- My batch logs were written into the checkout as they ran, so every turn ended with uncommitted logs (many report-only commits). Next
  release: write each log in scratch and copy it in when its check ends.
Read: RULES.md, cards/release.md, methods/release.md, methods/gates.md (the brief's FETCH_HEAD); REL-1211's REPORT.md. LESSONS.md not
read (RULES.md retires it).
