# REL-42: the 0.10.13 candidate (4-2 "First Glide", World 4's second level on the new maker)

**NEXT STEP (REL-42, then the lead), as of 5:38 PM ET:** FREEZE 2 `6f4d441e9` is GREEN on GitHub (candidate 49652434550, 31 of 31 jobs) and
every local check below is run on it (or on freeze 1, which differs from it only in one tools test). OPEN by the lead's rulings: 4-2's
first gust and its warm air must each be TAUGHT on Dot's card on Tips (Normal's default). DIRECT-42 lays both as teach rows (the warm row
`teach: true`; a gust row in the lead's words "Hear the chimes? A gust is coming. Ride it!" before the first chime) and sends its code
head; REL-42 merges it by hash = FREEZE 3 (diff vs freeze 2 outside reference: level42.ts, dotLinesData.ts, directLevel42.test.ts only),
runs tsc, the tests naming '4-2' + dotLines + playerText + dotTips + w4Runtime, pushes it without [skip ci], then the rolled short units
and the four page plays on `reference/qa-reports/REL-42/tools/pagebot42.mjs` (cards tapped after their read time; kid Easy upright leaves
its story card untapped): the gust line AND the warm line on the card in every play, each with its x and frame. Then the lead plays the
built page to the shrine and, on Matt's word "push", opens the PR `release-0.10.13` -> `main` with `PR-BODY.md` (not a draft). A first
freeze 3 (`98536d360`, warm only) was committed and never pushed: set aside by the lead's ruling (warm and gust together).

**FROZEN HEAD (freeze 3): `c696fb36112b285c3f9e3e78298158fabbb5361f`** on `release-0.10.13` = `git merge --no-ff 0e53142d6` by hash (DIRECT-42's
warm + gust fix; the lead's pick (1), reports and all), pushed 5:46:44 PM ET 12-15 (from `date`), no [skip ci]. Its candidate run: **49666795489,
@@F3CI@@**. `git diff --stat 6f4d441e9 c696fb361 -- . ':!reference'` = src/game/direct/level42.ts, src/game/dotLinesData.ts,
src/game/directLevel42.test.ts ONLY (== 0e53142d6 outside reference). The lead's ruling: everything run on freeze 2 stands for freeze 3
except what reads those files (re-run on freeze 3: tsc, the tests naming '4-2' + dotLines/playerText/dotTips/w4Runtime, the rolled short
units, the four page plays).
**Freeze 2 `6f4d441e9e0bf1f0058bc5964bce5ac08dd597df`** (pushed 4:31:33 PM): candidate 49652434550, "completed success", 31 of 31 jobs
(head_sha 6f4d441e9, CHECKED via the runs API). **Freeze 1 `6341276d14190c68eb352b2d1ab0b46e0d6e983b`** (pushed 3:22:15 PM after main's publish
49619867974 completed success at 3:22:07 PM): candidate 49638616680, "completed failure", 30 of 31 jobs = one red, rolled (5), fixed in freeze 2
(`git diff --stat 6341276d1 6f4d441e9 -- . ':!reference'` = tools/difficulty/coveragecheck.test.ts ONLY). A first freeze 3 (`98536d360`, warm
only) was committed and never pushed (the lead: warm and gust together). Every commit after freeze 3 is report-only, [skip ci].

**Clock** (all from `date`): start 1:55 PM 12-15; M1 2:00 PM (sent 2:01); the lead's GO 2:05 (accepted M1); step 2 sent 2:37; castBots 2:38-2:52;
the lead's rulings (4-3/4-6 intended, 4-6 ships, the entry approved) reached me 3:07 PM; held for main's publish 3:10-3:22; freeze 1
pushed 3:22; the freeze batch 3:22-4:12; the red found 3:59, sent 4:00; the lead's ruling A reached me 4:03; freeze 2 committed 4:12,
pushed 4:31 (after 49638616680 ended); the warm line found 4:34, ruled 4:52; the gust STOP 5:31, ruled 5:37 (warm + gust together; my hard
stop moved to 8:45 PM); freeze 3 merged 5:43, pushed 5:46; its plays 5:51-6:03 and again (shown frames) from 6:05.

## Freeze 1's red (CI 49638616680 rolled (5); the same file locally in the rolled job's short units on 6341276d1)
| Where | The line | Cause (CHECKED) | Fix (the lead's ruling A) | On freeze 2 |
|---|---|---|---|---|
| tools/difficulty/coveragecheck.test.ts:71 (CI rolled (5): "# tests 105 # pass 104 # fail 1") | "on real stages: a stage with an unpriced piece is refused (4-2's wind) ...": "The validation function is expected to return "true". Received false" | line 72 pinned `scoreStage('4-2', ...)` to refuse on 'zone:wind', the OLD generated 4-2's wind. The hand-made 4-2 is still refused, but on its spray's lift first: a probe prints "4-2 UnpricedPiece move:draft" | the test finds its subject BY PROPERTY: every stage of the game in order, the first the meter refuses (Normal, layout 1); its refusal must name a piece that stage lays (the meter's own reading: scoreStage's build and route, beats.ts, piecesUsed) with no channel in the table and not on coverage.known.json. No stage id, no piece name. In-test plants: a priced piece, a piece it does not lay, a known piece never pass; a meter refusing nothing picks nothing; every stage before the one found is accepted and never picked | GREEN 1/1 (22 s); external plants P1-P6 each RED (logs/plants-coverage-2.txt); the rolled short units "# tests 428 # pass 427 # fail 0 # todo 1"; coveragecheck "PASS" |

**THE TRAP, plainly:** a tools test outside deploy's six test shards (gates.yml's `rolled` job runs it) held an OLD stage by its id: the second
this week (REL-41's rescueWait.test.ts held the old 4-1's knot-pulley room). DIRECT-42 and ENG-WIND ran the six shards and their touched
files; nobody ran the rolled job's units on the new 4-2 before the freeze. I ran them in my freeze batch (release.md 4c says the first wave),
not before the freeze: the CPU went to castBots and the lock first. Next release: grep the rolled job's tests for every stage id the
release re-lays (`git grep -n "'4-2'" -- tools/`) BEFORE the freeze, and run those units first.

## What is in it (never rebased; each step by hash)
main `a8cc5b746` (PR #89, 0.10.12) ->
- **M1** `3559110250916f58c39ff6e958cd9fac072f742e` (main its only parent): the tree of `git merge-tree --write-tree --merge-base=575099f29
  origin/main 5678caf35` (= `23518a420`; 575099f29 = merge-base(de0212a0e, 5678caf35), the base 4-1 was squashed at; CHECKED) with its
  two conflicts resolved by reading both sides: `src/game/direct/registry.ts` (LEVEL_41 and LEVEL_42); `src/game/w4Runtime.test.ts` (every
  test of both sides; the hint check = t-direct-42's route walk + main's inBand in `fires`; the stand-spot filter keeps t-direct-42's
  beforeX and judges the band at his feet, `feet(q)`, as engine.ts:3703 does). The four auto-merged both-sided files (lay.ts,
  dotLinesData.ts, engine.ts, threadFixtureStage.ts) carry base->main and base->5678caf35 exactly (CHECKED: their -U0 hunks equal both
  ways). Two report logs over 1 MiB left out, each named in its folder's `STILLS-OFF-MAIN.md` (ENG-W4 touched-...-KILLED.txt 1,199,158 B;
  ENG-WIND lock-base-0597afad6.json 1,798,410 B); reference/art/CATALOG-MASTER.csv is 7.48 MB but MODIFIED, not added (kept, the lead).
  `git diff --stat 5678caf35 355911025 -- . ':!reference'` = 27 files = exactly `git diff --name-only 575099f29 origin/main` outside
  reference (comm: 0 either way): 0.10.12's release (package.json, whatsNew.ts, rescueWait.test.ts); ENG-CAM39 job 16 (edgeMarker,
  engine, pangolinArt, puzzlePlay, w39Art, wantThing.test); 4-1 after the base (level41, directLevel41.test, registry, directLevel32.test,
  dotLinesData, stagePlan, stageSheets, w4Puzzles.test, w4RealReach.test, walkUnderSlot.test, w4Runtime.test, climbTime.test); ENG-43A
  (frondHarness, lay, registry, threadFixtureStage, climbTime, stageTime, stageTimeLaid.test, w4Runtime.test). The lead accepted it (2:05 PM).
- **FREEZE 1** `6341276d1`: package.json 0.10.13 and What's New (the lead's words, approved 3:07 PM by `date`).
- **FREEZE 2** `6f4d441e9`: the coveragecheck test by property (above).
- **FREEZE 3** `c696fb361`: `git merge --no-ff 0e53142d6` (DIRECT-42, t-direct-42-warm, on freeze 2): the warm row laid `teach: true`
  (9c211a6da) and a new row hint.4-2.gust in the lead's words "Hear the chimes? A gust is coming. Ride it!" laid `teach: true` on the low road
  from x 5500 to the first chime (beforeX 5950), both pinned in directLevel42.test.ts (plant-checked by DIRECT-42); its report commits (58
  files, 5,115,720 B under reference/qa-reports/DIRECT-42/, none over 1 MiB) come along (the lead's pick).

## The check table (on freeze 2 unless named; every log's first line names its head)
| Check | Counts line | Result |
|---|---|---|
| CI candidate 49666795489 (freeze 3) | @@F3CIROW@@ | @@F3CIR@@ |
| freeze 3's code (== 0e53142d6 outside reference): tsc; the tests naming '4-2' + directLevel42, dotLines, playerText, dotTips, w4Runtime (16 files) | tsc EXIT 0; "# tests 239 # pass 238 # fail 0 # todo 1" (`final/f3b-tests-0e53142d6.txt`) | EXIT 0 |
| the rolled job's 50 short units (freeze 3's code) | "# tests 428 # pass 427 # fail 0 # todo 1" | EXIT 0 |
| page plays on freeze 3 (vite dev in wt-main at c696fb361; `tools/pagebot42.mjs`: every Dot card tapped after its read time, the page's own matchMedia, a second frame 1.5 s after each new card; kid Easy leaves its story card UNTAPPED; fresh saves) | adult N upright SHRINE 144.7 s, adult N sideways 145.5 s, kid E upright 147.4 s, middle E sideways 182.4 s: 0 lost, 0 hits, 0 rescues, 0 page / 0 console errors each. THE GUST LINE and THE WARM LINE ON THE CARD IN EVERY PLAY, opacity 1, inside the view: gust said x 5554 / 5563 / 5581 / 5621, warm said x 8741 / 8741 / 8669 / 8700 (`final/plays-r2-cards-c696fb361.txt`, the frames `stills/*-r2-{gust,warm}-card-shown-*`, each looked at: the card reads cleanly and covers neither Pokey nor the way on). The first run of the same plays (5:51-6:03 PM) read the same lines (gust x 5526 / 5646 / 5516 / 5529, warm x 8677 / 8658 / 8669 / 8752) but its frames were taken as Dot flew in, the card not yet shown: re-run for the frames | SHRINE x4; gust + warm x4 |
| CI candidate 49652434550 (freeze 2) | "completed success", 31 of 31 jobs (test 1-6, gates, drawcheck, slotcheck, paintcheck 0-2, rolledplan, rolled 1-10, seedplan, seedlists 1-7), 4:31-5:23 PM ET; test shards 926 / 941 / 994 / 918 / 939 / 1016 = 5,734, "# fail 0" each; rolled (5) "# tests 105 # fail 0" (the coveragecheck test green); every job log in `ci-49652434550/` | success |
| CI candidate 49638616680 (freeze 1 `6341276d1`) | "completed failure", 30 of 31 jobs success (test 1-6, gates, drawcheck, slotcheck, paintcheck 0-2, rolledplan, rolled 1-4 and 6-10, seedplan, seedlists 1-7); rolled (5) "# tests 105 # pass 104 # fail 1" = the coveragecheck pin (fixed in freeze 2). Gates job: tsc; "art check: 1096 images"; "chunkcheck: PASS"; knowncheck; "generality check: ... 26 literals, 26 known"; "coveragecheck: PASS"; "roadmap: 508 open, 62 done"; timecheck "PASS" (a8cc5b746..HEAD, 20 commits, 35 stamps); clipcheck "PASS (83 known) (488 s)"; kbdcheck "PASS (117 s)". drawcheck "played 48 of 48", "PASS (1129 s)". paintcheck 0/1/2 "PASS" (2218/2196/2100 builds). slotcheck "3264 builds ... 0 slots". seedlists 1-7: every listed stage PASS (1-1 161 seeds, 1-5 150, 3-1 102 in 4 parts, the rest 100). Every job log in `ci-49638616680/` | 30/31; the 1 red fixed |
| CI suite by name (freeze 1's 6 test shards; freeze 2 changes no file they run) vs REL-41's 5,684 | "# tests" 926 / 941 / 994 / 918 / 939 / 1016 = **5,734**, "# fail 0" each, 3 todo (the boulder wall twice, R-165.312's, as REL-41). **+54 / -4**, all 58 located in a test file this release changed (`logs/namediff-located-6341276d1.txt`: directLevel42 18, stepToy 16, windLane 6, dotStoryPanel 4, restLanding 3, skills 3, featherArt 2, w4Stage46 2, w4Stages 2, wayside 2); the 4 removed are renames (skills, w4Stage46, w4Stages, wayside: each has its new name among the +) | every name located |
| tsc after M1; the freeze's tree | `355911025`; the tree of `6341276d1` before its commit | EXIT 0 x2 |
| registrycheck (M1) | "PASS (18 stages ...; 10 hand-made levels' sheets: 3-2 ... 3-9, 4-1, 4-2; 18 lists checked in CI; 223 s)" | EXIT 0 |
| M1's touched tests whole (42 files: M1's 20 changed tests, directLevel41, finds*, petals, playerText, whatsNew, meecaStage, the D168 text-readers incl. gen2/hurtFloor) | "# tests 482 # pass 481 # fail 0 # todo 1" (the boulder wall) | EXIT 0 |
| w4Runtime merge plants (the lead's ask; M1) | each side's hint condition planted RED (4-1's band; 4-2's beforeX, band, text); stand-spot only (an extra line that explains no piece): 4-1 band where no floor is, 4-2 beforeX 1 px past x, 4-2 band 3000 over the shelf, each "nowhere to stand" RED; baselines 1/1 before and after (`logs/plants*.txt`) | bites both sides |
| lock vs main `a8cc5b746`'s own record (built here, 3264 builds; byte-identical to REL-41's freeze-1 record, same md5), --intended 4-2,4-3,4-6 (the lead's ruling) | "lock: 99/102 stages unchanged"; 4-2 (the level), 4-3 platforms, 4-6 platforms, catches, dress, kitDecor; **3-9 and 4-1 IDENTICAL**. Cause probe: with ONLY skills.ts glide requiredFromStage back at '4-7', 4-3 and 4-6 lock identical to main ("2/2 stages unchanged") | EXIT 0 |
| seedlist 4-2, 4-3, 4-6 --check | 'seedlist: no listed stage "4-2"' / "4-3" / "4-6" | CANNOT RUN (no list), not a pass; no list rebuilt, so release.md step 6 is not triggered |
| What's New (whatsNew.test + playerText.test, the tree of freeze 1 before its commit) | "# tests 86 # pass 86 # fail 0" | EXIT 0 |
| castBots 4-2 s1-40 both, every tier (M1's code = the freeze's but whatsNew.ts/package.json: `final/freeze-vs-m1-6341276d1.txt`; the lead's (5)) | 360/360 SHRINE, 0 rescues, 0 lives, 0 strands, 0 under 2:00 (STAGE-RULES §1); least 143.4 s (adult); medians adult 144.4 / 144.4, kid 148.1 / 147.6, expert 168.3, middle 195.2 / 182.6, child 389.7 / 265.1 (= DIRECT-42's) | EXIT 0 (RED 0) |
| castBots 4-1 s1-12 both | IDENTICAL to REL-41's rows (end, rescues, lives, time: 0 of 108 differ) | match |
| castBots 4-3 s1-12 both, BESIDE main a8cc5b746 | shrine per tier the same or more (child Easy 9 -> 11); rescues fewer every tier (old 4-3: 300-480 a tier on both trees, its known way); child Normal out of time 12/12 on both; child Easy s8 shrine -> time (stuck pushing the boulder, x 2727) | even or better (ruled: ship) |
| castBots 4-6 s1-12 both, BESIDE main | shrine 51 -> 47, out of time 57 -> 61, rescues 429 -> 370, lives 21 -> 16 (seeds in "Found"); CAUSE CHECKED: the new bots on main's 4-6 layout = main exactly (0 of 108 differ) | ruled: ship (ENG-WIND job 6) |
| sayspage 4-2 | "no engine, or the stage's last giant is no closing" x4 (a hand-made level, as 4-1) | CANNOT RUN, not a pass; the page plays stand in |
| fast gates on freeze 1 | artcheck, knowncheck, generalitycheck "PASS"; "coveragecheck: PASS" | EXIT 0 |
| BASE_PATH vite build + chunkcheck (freeze 1) | "chunkcheck: PASS" (68 JS, 22 at the start; largest cast 1,809,786 B, 2,184,518 spare) | EXIT 0 |
| npm run build:store (freeze 1) | "Store build check passed: dist has no tracking, ads, collector, service worker or outside addresses." | EXIT 0 |
| clipcheck (freeze 1) | "PASS (83 known) (538 s)" | EXIT 0 |
| drawcheck ALONE, the gate's 24 scenarios (freeze 1; no 4-2 among them) | "played 48 of 48 asked", "PASS (1238 s)" | EXIT 0 |
| drawcheck 4-2 ALONE (DRAWCHECK_SCENARIOS=4-2, freeze 2) | "played 2 of 2 asked", "PASS (68 s)" (note: shrunk ground flora 3.00/frame, fails over 32; as DIRECT-42's) | EXIT 0 |
| the rolled job's 50 short units (<= 1 CI-min each; freeze 1 / freeze 2) | 6341276d1: "# tests 428 # pass 426 # fail 1 # todo 1" (the coveragecheck pin) / 6f4d441e9: "# tests 428 # pass 427 # fail 0 # todo 1" | RED -> EXIT 0 |
| coveragecheck gate (freeze 2) | "meter coverage: 19 built stages ..., 34 pieces used, 5 known gaps", "coveragecheck: PASS" | EXIT 0 |
| Play Store §6 diff scan a8cc5b746..6341276d1 -- src | 47 files, 1,852 lines added; fetch, XHR, beacon, socket, http(s), wake lock, visibility, back/history, indexedDB, localStorage, AudioContext, navigator: 0 hits each | 1-7 by the diff and the checks; 4 and 8 NOT RUN (no phone) |
| test link build + smoke (freeze 1; again on FREEZE 3 `c696fb361`, which changes the level's files) | "test link: 430 files (limit 480, 50 free; largest file 7.8 MB, limit 13)"; "no dist-published (a fresh machine): the map lists every file and removes none"; "smoke: OK" (both heads) | EXIT 0 x4; NOT published (the lead publishes, from freeze 3) |
| page plays (vite dev at freeze 1, REL-41's pagebot41.mjs; fresh saves: `?autostart=1&level=4-2&layout=1`, only sloth_difficulty and World 3's story flag stored; the help setting a new player gets: Tips on Normal, Help on Easy) | 4-2 adult N upright SHRINE 145.3 s (lost 0, hits 0, rescues 0); adult N sideways 145.4 s (0, 0, 0); kid E upright 146.1 s (0, 0, 0); middle E sideways 188.3 s (0, 0, 0); each 0 page errors, 0 console errors | SHRINE x4 |
| timecheck --range origin/main..HEAD (this report's commit) | "time-stamp check over origin/main..HEAD: 48 commits, 8 files, 672 lines they wrote, 49 stamps" / "PASS" (on `4526207e9`; `logs/timecheck-branch.txt`; re-run on the final commit) | EXIT 0 |

## Found, not shipped as a fault (the lead's rulings, reached me 3:07 PM by `date`)
- **FIXED IN FREEZE 3: 4-2's warm-air line never reached Dot's card on the real page** (on freeze 1: 0 of 4 plays). On Normal's Tips the
  guide read it (dotLines.ts:199, its row kind 'info') as information chatter (dotGuideHelp.ts helpAllows line 142) because level42.ts laid
  it without `teach: true`; on Easy my first harness never tapped the untagged story card, and the queued warm line was gone once he passed
  (DIRECT-42's trace). The lead's ruling (b): the row laid `teach: true` (9c211a6da). On freeze 3 it is on the card in all 4 plays (above).
- **FIXED IN FREEZE 3: 4-2's first gust was untaught on the page with Dot's cards tapped** (the lead's STOP rule). The kit's chime tip
  (w4Play.ts:425, row w4.chime kind 'info') is dropped on Tips as chatter, and the zone's fallback gust line (dotTips.ts:215 ZONE_LINE.wind)
  did not show when cards were tapped. The lead's ruling: a gust teach row in 4-2 in his words, "Hear the chimes? A gust is coming. Ride it!"
  (hint.4-2.gust, `teach: true`, the low road x 5500 to the first chime; 0e53142d6). On freeze 3 it is on the card in all 4 plays.
- **WITHDRAWN (my harness, not the game): "sideways, after a real clear, the Stage Cleared card's buttons start below the screen."** I
  reported it at 4:33 PM as pre-existing and live; the lead and ENG-CARD found the cause (the lead CHECKED it in the code, and so did I):
  tools/inspect/firsttimer.ts:360-363 replaces `window.matchMedia` so only pointer:coarse answers true, and the page player imports
  firsttimer.ts into the live page, so StageCleared.tsx's useShortScreen and useUpright read false. Without the bot's import the card is the
  short one with its buttons on screen (ENG-CARD's probe: 293-339). Players never saw it. The harness is fixed (pagebot42.mjs keeps the
  page's own matchMedia and puts it back after the import with only pointer:coarse forced); `found-card/` is kept as the record of the
  artifact, not a finding. My page plays on freeze 1 and REL-41's ran with the broken media queries (layout only: the bot plays the engine).
- **CARRIED ENGINE ITEM: the World 4 kit's chime tip never reaches the card on Tips.** w4Play.ts:425 says "Hear the chimes? The wind is
  coming, and they swing the way it blows" (row w4.chime, dotLinesData.ts:317, kind 'info') in a gust's warn phase; on Tips an info line
  that is no stage teach line is chatter (dotGuideHelp.ts helpAllows line 142). It showed in none of my 6 plays. With cards tapped, the
  zone's fallback gust line (dotTips.ts:215 ZONE_LINE.wind) did not show either, so 4-2's first gust was untaught on the page: the lead's
  STOP rule; fixed for 4-2 in freeze 3 by a gust teach row; the kit's chime tip stays an engine item (the lead).
- **4-6 re-laid by the glide move; its bot rows are read again when ENG-WIND job 6 lands** (the lead). castBots s1-12 beside main: shrine
  51 -> 47, out of time 57 -> 61 (its 1200 s cap), rescues 429 -> 370, lives 21 -> 16. Shrine -> out of time on the candidate: child Easy s3
  (the mist still spot x 2344, the way on 830 up; fall-backs x 2592, 810), s8 (the pinwheel-lift puzzle x 2230, way on 860 up; fall-backs x
  2662), s10 (fall-backs x 2324; a vine with no way on x 2551), s11 (fall-backs x 1149, 2454; pinwheel-lift x 1472); expert Normal s7
  (fall-backs x 1912, 1817, 1675); kid Easy s2 (fall-backs x 2037; pinwheel-lift x 2591); kid Normal s9 (fall-backs x 1000; pinwheel-lift x
  2560); middle Easy s8 (pinwheel-lift x 1944, way on 860 up). CHECKED: the new bots on main's 4-6 layout give main's rows exactly. The lead:
  the bots' own fault (still spots read by x alone), fixed by ENG-WIND job 6 after this release; not a player regression.
- **4-3** (castBots s1-12 beside main): even or better; ships (the lead).
- **Seed lists 4-2, 4-3, 4-6:** no list exists: CANNOT RUN. No list rebuilt; release.md step 6 not triggered.
- **sayspage 4-2:** CANNOT RUN (a hand-made level has no closing giant), not a pass; the page plays stand in.

## Stills (`stills/`, the page plays at 390x844 / 844x390; each looked at)
`pagebot-4-2-<shape>-sheet-6341276d1.jpg` (a frame every 15 s) and `-end-` for the four shapes (390x844 upright, 844x390 sideways), each
looked at: the World 4 stage card, the leaf lesson on Dot's card ("Flick up, keep your thumb on the glass."), the feather and the falls
panel, "I've got you." as he steps off, the gust line and chimes, the flags, the way back's doors and the spray, the top, the shrine; the end
card upright (Next stage 4-3 and the buttons on screen) and sideways (its buttons below the screen in these freeze-1 stills: my harness's
broken media queries, see Found). `found-card/` (the artifact's record) and `found-warm/`.

## Owned
- I wrote "4:02 PM" in my red message without reading the clock (it was 4:00 PM); corrected in the next message. Every time here is from `date`.
- I started the unit suite here at 2:56 PM as a hedge and KILLED it at 3:08 PM (434 results, 0 not ok): 6 shards would take ~2 h of the CPU the
  freeze checks needed; CI carried the suite. The partial log is kept as -KILLED, not a result.
- The rolled job's short units ran in my freeze batch, not before the freeze; the coveragecheck red was found 37 minutes after freeze 1.
- My step-2 lock log's header named its output file wrongly (`lock-<sha>.json`; the run wrote `lock-cand.json`): corrected in the log's line.
- The first CI-log download split job names at spaces (bad file names); deleted and fetched again.
- I reported the sideways clear card as a live defect (4:33 PM) when it was my page player's doing (firsttimer.ts replaces matchMedia in the
  page). I compared main and the freeze through the SAME broken harness, so the "identical on main" proof proved nothing about the game; I
  did not ask why the page's own short-screen query read false at 390 px tall. Fixed in pagebot42.mjs; the lead's word.
- I typed "4:40 PM" into the report draft at 4:36 (read from `date` since).
Read: RULES.md, cards/release.md, methods/release.md (Before the PR 0-6b), methods/gates.md, STAGE-RULES.md (§1), REL-41's REPORT.md and
PR-BODY.md, DIRECT-42's REPORT.md, the brief briefs-1215/rel-42.txt.
