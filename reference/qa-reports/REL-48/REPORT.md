# REL-48: the 0.10.16 candidate (4-8 "Her Cliff, Floor by Floor" + ENG-DOTQ, Dot's queue)

**12-20: FREEZE 2 `311950c38` is the head that ships. Its full set is DONE and GREEN; this line 3:54 PM ET 12-20 (from `date`).**
The lead's GO came at 2:58 PM by this clock (his message stamped 3:03). Merge, lift and re-freeze by 3:00:43 PM; the set 3:02-3:53 PM.

What FREEZE 2 holds over FREEZE 1 `afe3ef320` (logs in logs/fz2/, CI result lines in ci-50673011713/):
- `3838f5a26` merges main `da950469e` (0.10.15 as merged, PR #92) as a merge commit. Its tree is EXACTLY 7f1839c39's (28a822068):
  main's tree is 15964ab45's (be3ae94f3), so `git diff da950469e 3838f5a26` = `git diff 15964ab45 7f1839c39` (1107 files, the
  release's own changes) and nothing else.
- S `ad0936804`: ENG-SLITCUE, 4-5's tear. 78d5e4a57, 7ae59b41e and 3a6b44868 cherry-picked in order, each CLEAN; its src equals the
  lane's 3a6b44868 exactly (6 files: w4Net.ts, w4Play.ts, engine.ts, dotLinesData.ts, slitCue.test.ts, slitCueDraw.test.ts).
- FREEZE 2 `311950c38` adds FREEZE.md only. Its message has no skip word; candidate run 50673011713 started 2 s after the push.

**PASSED on FREEZE 2 `311950c38`** (each log's head on its first line):
| Check | Counts line | Result |
|---|---|---|
| CI candidate 50673011713 | "completed success", **31 of 31 jobs** (3:00:45-3:53:14 PM ET); test shards 949 / 968 / 1056 / 1145 / 1015 / 1022 = **6,155**, "# fail 0" each, 1 todo (as before); gates: art 1148 images, chunkcheck PASS, generality 26/26, coveragecheck, roadmap 508/62, timecheck (26 commits, 107 stamps), clipcheck "PASS (83 known)", kbdcheck PASS, drawcheck "played 50 of 50" PASS, paintcheck 0-2 PASS, slotcheck "0 slots found", rolled 1-10 PASS, seedlists 1-7 every list PASS | **success** |
| the suite by NAME vs FREEZE 1's run 50563798450 (6,139) | **+16 / -0**: all 16 are ENG-SLITCUE's new tests (slitCue.test.ts, slitCueDraw.test.ts); new fails 0 | 0 unexplained |
| drawcheck ALONE | "played 50 of 50 asked (scenario x orientation)", "PASS (1159 s)" | EXIT 0 |
| buildcheck ALONE | "PASS"; normal p95 123 ms, easy p95 93 ms (budget 150) | EXIT 0 |
| castBots 4-5 s1-40 both, every tier | every tier PASS 40/40; 360/360 shrine, 0 rescues, 0 lives, quickest 148.9 s; every tier line IDENTICAL to castBots 4-5 on 7f1839c39 (FREEZE 1's tree; ENG-SLITCUE's base log) | EXIT 0 |
| castBots 4-8 s1-40 both, every tier | every tier PASS 40/40; 360/360 shrine, 0 rescues; **360 of 360 runs identical** to FREEZE 1's tree (97a44a072), run by run | EXIT 0 |
| live 4-1..4-6 s1-12 both, every tier | every line PASS 12/12; **648 of 648 runs identical** to FREEZE 1's tree (which matched 0.10.15's game) | EXIT 0 x6 |
| lock vs 0.10.15's own record (fdf87b203), 16 layouts x both, --intended 4-8 | "lock: 101/102 stages unchanged", only 4-8 | EXIT 0 |
| registrycheck | "registrycheck: PASS (18 stages ... 15 hand-made levels' sheets ... 4-8 ...)" | EXIT 0 |
| clipcheck | "PASS (83 known) (1267 s)" | EXIT 0 |
| BASE_PATH build + chunkcheck; build:store | vite build EXIT 0, "chunkcheck: PASS"; "Store build check passed: dist has no tracking, ads, collector, service worker or outside addresses." | EXIT 0 x3 |
| tsc, artcheck, knowncheck, generality, roadmapcheck, timecheck, coveragecheck | tsc 0; PASS each | EXIT 0 x7 |
| **4-5's tear on the real page** (ENG-SLITCUE's slitshoot.mjs; fresh save, stories on; Pokey held where Matt stood, then on the hold place) | Normal: the line "Not there! Hang still here, by the tear." on Dot's card **2.13 s** upright / **2.17 s** sideways (bar: within 3 s); n8 free **4.07 / 4.0 s** after he hangs on the mark; no card once n8 is free; 0 off-screen samples. Easy: **2.2 / 2.2 s**; n8 free **2.77 / 2.73 s**; the same. Stills looked at: Dot at the tear, the glowing mark at the hold place (wider on Easy), the card clear of all three; then he is on the mark, the far net unrolled, no card | PASS x4 |
| 4-8 page plays (fresh, taps, a still every 0.3 s) | upright SHRINE 139.1 s, sideways SHRINE 139.2 s: 0 hits, 0 lives, 0 rescues, 0 page / 0 console errors; **all 455 stills looked at** (10 sheets, stills/fz2/) | SHRINE x2 |
| test page, built from the PUSHED head 311950c38 (main's guard passed) | "test link: 433 files (limit 480, 47 free; largest file 7.8 MB, limit 13)"; "smoke: OK". In this container at scratchpad/wt/u4/tools/testlink/dist (map: filesmap.json beside it); NOT published | EXIT 0 x2 |
| Play Store §6 scan afe3ef320..311950c38 -- src (S's 6 files) | 0 hits; the whole release 15964ab45..311950c38: 1 hit, in a test (as on FREEZE 1) | 0 in game |

**Seen on the stills, named (carried, not new):** on the upright 4-8 play, Dot's "Slide your thumb down to climb down." is up about
5 s on floor IV's flat (x 13,450-14,225) after he drops a lip, where he can't act on it. It's readable, and not over him. It's the
carried lessons.ts climb-down item, more visible on this run than on FREEZE 1's. Nothing else rough.

**STILL TO RUN: nothing.** Next: the lead's play of the test page, then Matt's link, then the PR on Matt's word with PR-BODY.md.

---
## 12-19, FREEZE 1 (kept as it was written that night)
**STOPPED for the night, this line 8:58 PM ET 12-19 (from `date`), inside the lead's hard stop (stop by 9:25 PM). Head: see the last line of
this section.**

**PASSED on FREEZE `afe3ef320`** (pushed 8:14:44 PM ET; every counts line in "THE FULL SET" below):
- CI candidate 50563798450: "completed success", 31 of 31 jobs; 6,139 tests, 0 fail, 1 todo; by name vs 0.10.15's run 50535780640:
  +110 / -21, every name in a test file this release changed.
- drawcheck ALONE "played 50 of 50 asked", "PASS (951 s)"; buildcheck ALONE PASS (normal p95 105 ms, easy p95 64 ms).
- clipcheck "PASS (83 known)"; build:store "Store build check passed"; BASE_PATH build + chunkcheck PASS; tsc, artcheck, knowncheck,
  generality, roadmapcheck, timecheck, coveragecheck PASS.
- On 97a44a072 (the same tree outside reference/): darkBots alone 42/42; castBots 4-8 s1-40 both 360/360, 0 rescues; live 4-1..4-6
  every line 12/12, the game unchanged against 0.10.15's rows; lock 101/102 (only 4-8); registrycheck PASS; Play Store scan 0 in game.
- 4-8 page plays both shapes: SHRINE, 0 hits, 0 rescues, 0 errors, all 491 stills looked at; queue-spy traces both shapes LAID PASS,
  FLICKER 0.

**STILL TO RUN:** nothing of the set on afe3ef320. Owed: the CI run of the head that will SHIP (the merge below), the test page
built from that pushed head (tonight's was a scratch merge, never pushed or published), the lead's play.

**THE EXACT NEXT STEP (the lead's ruling, 8:41 PM ET; tomorrow, first thing; no merge pushed tonight):**
1. `git fetch origin main release-0.10.16`; on release-0.10.16: `git merge --no-ff da950469ed74c898906859883865c5769ef075a2` (a
   merge commit, no squash; main = 0.10.15's merge, PR #92).
2. Prove the tree: `git diff --quiet afe3ef320 HEAD -- . ':!reference'` (empty; main's tree is 15964ab45's, already inside the
   release). Write in FREEZE.md: every local check run on afe3ef320 stands for this head, because the tree is the same.
3. Push it with NO skip word anywhere in the message (`git log -1 --format=%B | grep -ci skip` = 0); check that the runs API lists a
   candidate run for its head_sha within 2 minutes; that run is the CI of the exact head that ships. Diff its suite by name against
   50563798450 (it should be identical).
4. Build the test page from that pushed head (`python3 tools/testlink/build.py "0.10.16 candidate: 4-8"`, then
   `node tools/testlink/smoke.mjs`); do NOT publish it (the lead does, after his play).
5. The PR opens only after the lead's play and Matt's word, with PR-BODY.md (update its candidate line to the merge head's run).

**THE CLOCK:** the lead's 5:36 PM message read this container as about 15 minutes fast. It is not: at 8:58:20 PM ET `date -u` and
GitHub's own `Date:` header read the same second (01:58:20 GMT), and the freeze pushed at 8:14:44 PM by `date` started its run at
01:14:45Z. The "5:51 PM" on my 5:35 message was a time I typed by hand, owned under "Owned slips". Every time in this report is
from `date`, the same clock as GitHub's.

Earlier status line: FINAL, written 8:46 PM ET 12-19 (from `date`). FREEZE `afe3ef320` (pushed 8:14:44 PM ET); its candidate run
50563798450 (the CI section below). Phase 1, phase 2, the lead's rulings, the three named finals and the full set on the freeze are done.

Brief: `reference/handoffs/briefs-1219/rel-48.txt` (ccr-30301e37-pzupmq). Start 4:15 PM ET (date). Base: release-0.10.15 `15964ab45`
(0.10.15 freeze 2 `fdf87b203` + report-only commits). Matt merged 0.10.15 at 8:30 PM ET (main `da950469e`, PR #92, a merge commit
whose tree is exactly `15964ab45`'s): nothing in this release changes; release-0.10.16 holds all of it. The test page's main guard
(D174) refuses a tree without main's merge commit, so the test page was built from a LOCAL merge in scratch (`8c8733f14` =
afe3ef320 + da950469e, tree identical to afe3ef320's), not pushed. The lead ruled at 8:41 PM ET: no merge pushed tonight; tomorrow
main's merge goes into release-0.10.16 as a merge commit, the test page is rebuilt from that pushed head (the next step above).

## The union (each line ONE commit whose only parent is the head before it; no line history, no report picture)
`15964ab45` -> M1 `8bf7f7b4a` -> M2 `f58aa94ad` (pushed [skip ci] 4:29 PM; ls-remote equal; the runs API lists 0 runs for it).
- **M1** ENG-DOTQ: t-eng-dotq report tip `7148a2036` (code `ec1c74a37`), base `60e9d8e5a` (REL-45's M3), 0 conflicts. The change
  outside reference/ has the same patch-id as the lane's own `60e9d8e5a..ec1c74a37`. tsc 0; registrycheck PASS (14 sheets, 187 s).
- **M2** 4-8: t-direct-48 code `76da216d5` + its report tip `389ce333e` (reference/ only), base **`da6d54f1d`**, 21 files in conflict.
  Why that base: da6d54f1d is ENG-48A's "base B" = 5008aae64 + ENG-44A 3d07379e7 (its two parents). 5008aae64 reached the release in
  4-3's squash (REL-44 M1, from ae51d398c; 4-3's line 290a39468 holds it) and 3d07379e7 in 4-4's (REL-44 M2, from 2d383f4c4; 4-4's
  line 96fdb6156 holds it). So da6d54f1d..76da216d5 is 4-8's own work (ENG-48A..H, DIRECT-48). From the plain merge base e0b7ba89a the
  same merge had 49 files in conflict; from 5008aae64, 32. tsc 0; registrycheck PASS (15 sheets, 4-8 among them, 199 s).
  506 report pictures and 3 files over 1 MiB left off (STILLS-OFF-MAIN.md in DIRECT-48, ENG-48A, ENG-48C, ENG-48F).

M2's 21, both sides kept unless said:
1. CATALOG-MASTER.csv: both sides' rows (4-5/4-6's + 4-8's nine w4-48 rows). 2. inventory re-emitted (`catalog_master.py --emit`, EXIT 0).
3. direct/lookoutHarness.ts, ADDED by both for two different toys: 4-8's collared lookout (4-60) keeps it; the release's veiled lookout
   (4-56) moved to direct/veiledLookoutHarness.ts (VEILED_LOOKOUT_*), its importers moved (threadFixtureStage, w4Runtime.test, lay.ts comment).
4. threadFixtureStage.ts: both import sets; TOYS keeps `veiledLookout` (4-56) and `lookout` (4-60).
5. direct/lay.ts: the stage line keeps sprays/updrafts/dives AND notches/views/winchGates. 6. registry.ts: LEVEL_41..46 and LEVEL_48.
7. dotLinesData.ts: 4-2/4-5/4-6's rows and 4-8's rocks/collar/spire.
8. engine.ts camera: ENG-MISTREST's `over` rule with 4-8's `look(p.x, p.y, vw)`.
9. engine.ts + w4Play.ts W4Host.tip: one options bag `TipOpts` (thing/at/who/teach/story) gains 4-8's `must` (GuideOpts.warn); 4-8's five
   `tip(..., true)` calls are `{ must: true }` (keeper x2, hornlook, hornHit, guard).
10. w4Play.ts: imports (eaglet retired; collar/keep/capuchin/sound); dotOut/drawOverNets + `look(px, feetY, vw): MistLook`.
11. finds.ts: w4_note/w4_keepsake (the release's) + w4_book (4-8's).
12. gorgeArt.ts / pieces/gorgePiece.ts: PROVISIONAL, the release's ENG-CAM39 job 13b soft ends kept; ENG-48G's open-air fade and its two
    tests in gorgeArt.test.ts left out (they cannot both stay: each side's tests fail under the other's draws). The lead's ruling pending.
13. pieces/index.ts: DIVE/NOOK + NOTCH/VIEW/GATE. 14. realReach.ts: both import sets.
15. stageTime.ts: playedDiveSeconds AND hornSeconds. 16. eraRoll.ts: patience (less the beats' fills) AND diveFloor AND horn (less its beats).
17. storyStage.ts: BLOOM/HANDS/TOGETHER/MIDDIVE + CLIFF. 18. storyNoTwice.test: the panel list ends 'dive.rest', 'cliff.rest'.
19. w4Runtime.test.ts: neither retired module imported (eaglet's NEST, w4Nests' NEST_WIND); rideToKnot + W4_STAGES/MEET_FOR/kitSays; 'Dot
    explains' = the release's route/rider/Tips body over 4-8's every-World-4-stage loop, 4-8's kitSays added as an OR; duplicate imports out.
20. w4Stage48.test.ts (modify/delete): deleted as 4-8's line retired it (the old 4-8's pins). 21. firsttimer.test.ts: 4-8's one added
    test is word for word the release's: kept once.

## After the union (each its own commit; the lead's rulings in STATUS on ccr-30301e37-pzupmq)
- `8f1557d5c`: the true day (12-17) beside four undated times in DIRECT-48's squashed report (timecheck).
- K `4a0d61ed1`: the vine-knot tests find their knot by property over every shipped stage (4:38 PM).
- N `977f3bde9`: paintcheck.known.json drops `4-8|moss_stone|h87|ground` (fixed by 4-8's line; the list only shrinks).
- E `15c7a2958`: the eaglets' road card retires whole: journal.ts entry, journalMet ROAD_STAGES, journalCardsData frame,
  w4PropsData eagletFly/nestEaglet, frames.mts, dotLinesData's hint row, creatureLore, three catalog rows, inventory re-emitted.
  badges.test: the Naturalist medal counts 18 cards; a save from before (holding 'eaglet') still loads, 17/18 + eaglet is not the
  medal, 18/18 is, an earned medal stays. 160/160 on 11 files; knowncheck PASS.
- VERSION `388604286`: 0.10.16, What's New "Five floors up her cliff" (approved 4:35 PM).
- W1 `a31f9fea6` (collar say x 3200), then W2 `f0aef5788` (5:43 PM ruling): the collar say at x 3960 = STAIR.I - 370, where the
  second collared lookout (x 4290) first shows whole upright (the engine's own camera, tools/firstshow48.mts); directLevel48.test
  pins it between the first stair and the second's watch, within one upright screen.
- B `ec9c0bfc7`: ENG-BOTS1 final `ffac882c8` (report tip `c23f1ec7f`), base `f0aef5788`, 0 conflicts, code patch-id equal
  (e4c860daa544); pushed on the lead's 7:34 darkBots word.
- C `78d078115`: ENG-CARDLIFE final `39c14ac83` (report tip `7d24f2618`), base `f0aef5788`, 0 conflicts, patch-id equal
  (7755e6e39f8d); 8 report pictures off main.
- D1 `10633baa7`: ENG-47DRAW job 1, nine named commits in order, each clean (the lead 7:32; 567bffc3f/a8b776310 not taken, 7:34);
  report folder from its last report tip `8375096a2`, 18 pictures off main. limits.json ADDS the 4-5-falls scenario; no limit moved.
- D4 `97a44a072`: ENG-47DRAW job 4 `9dc6eafdf` (the knot toy 4-39), 3 files in conflict: threadFixtureStage imports both;
  dotOutKnot.test the toy's version (the lead 6:47); w4Runtime.test both imports, Dot's knot test through onW4With (the toy
  fallback) with K's walk-through property kept.
- `26f20bee8`: ENG-CARDLIFE's REPORT line 95 budget end "(7:48 PM)" written "(to 7:48 PM)", the plan time it is (timecheck found
  it on my first freeze try, never pushed).
- FREEZE `afe3ef320` (reference/ only; tree outside reference/ = 97a44a072's, `git diff` empty), on the lead's 7:41 PM word with two
  conditions, both met: ENG-CARDLIFE's darkBots 42/42 (STATUS 7:52 PM) and darkBots alone on the combined head 97a44a072 42/42
  (7:40-8:09 PM). Its message: no skip word (grep -ci = 0); the runs API listed run 50563798450 for its head_sha within 1 minute.

## Phase 2 on the union (logs/, each log's head on its first line)
| Check | Counts line | Result |
|---|---|---|
| lock: union vs 0.10.15's OWN record (built at fdf87b203 first, 3264 builds of 102 stages, 16 layouts x both), --intended 4-8 | "lock: 101/102 stages unchanged"; only 4-8 moved | EXIT 0 |
| castBots 4-8 s1-40 both, every tier | 360/360 shrine, 357 PASS, 0 strands, none under 2:00 (quickest 131.9 s), 1 life (child N s25); 3 bot rescues on floor V's veils: kid E s39 x17153, child N s7 x16316, child N s22 x15131 | fixed by B: 0 rescues on the freeze's tree |
| why 4-8's medians are ~28 s quicker than DIRECT-48's | kid/adult N s1-3: union 139.0 s; 76da216d5 153-202 s; the union's game with 4-8's own firsttimer.ts 153-167 s; not the queue (dotGuide.ts change out: 139.0), not the taught-before moves (knows []: 139.0) | the bot tool |
| live 4-1..4-6 s1-12 both, every tier, beside 0.10.15's own rows (REL-45 fdf87b203) | 648 of 648 runs identical; every line PASS 12/12 | EXIT 0 x6 |
| 4-8 page traces, ENG-DOTQ's queue spy, fresh, lessons on | adult N upright and kid E sideways: shrine, 0 rescues, 0 errors, LAID PASS; collar on the card before the lookout (x3033 / x3106), cut by the keeper's must (0.5 s / 0.23 s, kid: 1 flicker), back after it read in full; the spire line NOT on the card before the end (its spot 85 px short of the door, under Dot's 0.6 s flight) | ruled: W1, W2; spire on the end card |
| 4-8 door plays both shapes (taps), a still every 0.3 s from x17400 | shrine 139.3 / 138.9 s, 0 rescues, 0 errors; "Touch the door!" whole, Dot's card never over it (stills/) | item CLOSED (5:18 PM) |
| registrycheck (union) | PASS, 15 sheets | EXIT 0 |
| timecheck | squash artifact (four 12-17 times) fixed by `8f1557d5c`; PASS (32 commits, 99 stamps) | PASS |
| generality, knowncheck, artcheck, roadmapcheck | PASS each | PASS |
| Play Store §6 scan 15964ab45..f58aa94ad -- src | 1 hit, in a test (w4Runtime.test kitSays restores its own storage); game code 0 | 0 in game |
| paintcheck --part 2/3 (union) | "FIXED, still listed: 4-8\|moss_stone\|h87\|ground", FAIL | fixed by N |
| 200 test files on f58aa94ad | 1805 tests, 1798 pass, 6 fail (all the old 4-8's pins: fixed by K and E), 1 todo | fixed |
| floor V page plays (a31f9fea6): kid E s39 and child N s7, both shapes, the castBots rescue seeds | all SHRINE (139.3/132.0 s; 262.3/272.4 s), 0 rescues, 0 errors | the bot tool, fixed by B |
| W2 re-trace (f0aef5788) | adult upright collar +143 LAID PASS; kid E sideways +697 (a rock hit's must cut the rocks teach, back at x 3300) | ruled (a): CARDLIFE job 3 |
| pre-freeze on ed4141ada | clipcheck PASS (83 known); paintcheck 0/3 1/3 2/3 PASS; slotcheck 0 slots; seedlist 1-1 PASS (161); kbdcheck PASS; coverage, tsc, timecheck, knowncheck, generality, roadmap, artcheck, build + chunkcheck, build:store PASS; buildcheck FAIL p95 152 ms under full load (the suite beside it): re-run ALONE on the freeze, PASS; the whole suite stopped at 3,276 ok, 1 known TODO, 0 fails (head moved) | see the freeze |

## THE FULL SET on the freeze `afe3ef320` (logs/fz/; game checks on `97a44a072` count for it: the same tree outside reference/)
| Check | Counts line | Result |
|---|---|---|
| CI candidate 50563798450 | "completed success", **31 of 31 jobs** (head_sha afe3ef320, 8:14:45-8:54:11 PM ET): test shards 913 / 989 / 1113 / 1187 / 983 / 954 = **6,139**, "# fail 0" each, 1 todo (as before). Gates: tsc; art "1148 images"; chunkcheck PASS; knowncheck; generality 26/26; coveragecheck; roadmap 508 open / 62 done; timecheck PASS (50 commits, 126 stamps); clipcheck "PASS (83 known)"; kbdcheck PASS; drawcheck "played 50 of 50", PASS; paintcheck 0-2 PASS (157 / 97 / 100 known ids); slotcheck "3264 builds ... 0 slots found"; rolled 1-10 PASS; seedlists 1-7 every listed stage PASS. Result lines in ci-50563798450/ | **success** |
| the unit suite by NAME vs 0.10.15's run 50535780640 | 6,050 -> 6,139 names, new fails 0: **+110 / -21, every name located in a test file this release changed** (logs/fz/locate-50563798450.txt; the 21: 15 pins of the OLD 4-8 (10 in w4Stage48.test.ts, which M2 deleted; w4Puzzles, w4Runtime's freed chick, dotOutKnot and netKnotTeach x2, re-found by property), 4 queue tests ENG-DOTQ reworded (dotOnTime x2, storySeen, dotTeach), the eaglet card's 2 (journalMet; badges 19 -> 18)) | 0 unexplained |
| drawcheck ALONE (nothing else on the machine), the gate's scenarios incl. 4-5-falls | "played 50 of 50 asked (scenario x orientation)", "PASS (951 s)" | EXIT 0 |
| buildcheck ALONE | "buildcheck (1-1, budget p95 <= 150 ms at CPU x4): PASS"; normal p95 105 ms, easy p95 64 ms | EXIT 0 |
| darkBots.test alone on 97a44a072 (B + C + D1 + D4 in) | "# tests 42 # pass 42 # fail 0" | EXIT 0 |
| castBots 4-8 s1-40 both, every tier (97a44a072) | 360/360 shrine, every line PASS 40/40, 0 rescues, 0 strands (4 short waits, 8-11.5 s; the union had 71), none under 2:00 (quickest 131.7 s), 1 life (child N) | EXIT 0 |
| live 4-1..4-6 s1-12 both, every tier, beside 0.10.15's own rows (97a44a072) | every line PASS 12/12; 4-3, 4-4, 4-5, 4-6 identical row for row (108/108 each); 4-1 differs in 2 runs, 4-2 in 7 (time and hits only); with f0aef5788's firsttimer.ts (before ENG-BOTS1) put back on the same game, 4-1 and 4-2 are 108/108 identical: the moves are the bot tool's | the game unchanged |
| lock vs 0.10.15's own record (fdf87b203; 3264 builds, 16 layouts x both), --intended 4-8 (97a44a072) | "lock: 101/102 stages unchanged"; only 4-8 | EXIT 0 |
| registrycheck (97a44a072) | "registrycheck: PASS (18 stages ... 15 hand-made levels' sheets: 3-2 ... 4-6, 4-8; 18 lists checked in CI; 169 s)" | EXIT 0 |
| tsc; artcheck; knowncheck; generality; roadmapcheck; timecheck; coveragecheck | tsc 0; "PASS" each; generality 26 literals, 26 known; timecheck 50 commits, 126 stamps | EXIT 0 x7 |
| BASE_PATH build + chunkcheck; build:store | vite build EXIT 0, "chunkcheck: PASS"; "Store build check passed: dist has no tracking, ads, collector, service worker or outside addresses." | EXIT 0 x3 |
| clipcheck | "PASS (83 known) (596 s)" | EXIT 0 |
| 4-8 page plays, fresh saves, lessons ON, every card tapped after its read time, a still every 0.3 s (pagebot48r) | upright SHRINE 139.1 s, sideways SHRINE 139.3 s: 0 hits, 0 lives, 0 rescues, 0 page / 0 console errors each; ALL 491 stills looked at (12 sheets, stills/fz/) | SHRINE x2 |
| 4-8 queue-spy traces (ENG-DOTQ's pagebot-dotq + analyze.py), adult N upright, kid E sideways, fresh | both SHRINE (139.1 / 131.9 s), 0 rescues, 0 errors; LAID PASS both; FLICKER 0 both; rocks +198 / +179, collar +143 / +370 (read in full, the second lookout on screen), spire +85 at the end (the end card, as ruled); one general lesson each cut by the keeper's must before landing | LAID PASS x2 |
| test page build + smoke (from the LOCAL merge with main, tree = afe3ef320's) | "test link: 433 files (limit 480, 47 free; largest file 7.8 MB, limit 13)"; "smoke: OK" | EXIT 0 x2; NOT published |
| Play Store §6 scan 15964ab45..97a44a072 -- src (103 files) | 1 hit, in a test (w4Runtime.test restores its own storage); 0 in game code | 0 in game |
| seedlist 4-8 --check | a hand-made level: no listed seeds | CANNOT RUN, not a pass; the lock and registrycheck stand in |

### What the stills show (judged as Matt would on a phone)
- Upright: Pokey on screen in every still except while he waits inside a falling veil on floor V (the design: "Behind falling water,
  nobody can see you"); Dot's cards in the top band, never over him; "That collar. That's his." comes with the collared lookout on
  screen at the tree; the rest panel ("Five floors of his lookouts. And we're only on three." / "Then we're over halfway. I'm
  counting that as winning.") reads whole; at the door "Touch the door!" reads whole; the spire line comes up as the stage ends.
- Sideways: the same; the cards sit clear of him (upper band, or beside him on the long floor-II lane card); the horn lookout's
  edge glow shows on the right while it watches from off the screen; the eaglet chicks' nest by the door (the clue's picture).
- Nothing rough found on these two plays.

## Carried, by the lead's word (named, not fixed in this release)
- 8-2 kid Easy fails 7/12 on the base and the head (carried from 0.10.15; not this release's).
- 4-2's first updraft: hovering at its very top his head is in the HUD band (4-2's level height; carried from 0.10.15).
- The World 4 props sheet still holds the retired frames' pixels (nestEmpty, eagletFly, nestEaglet) until the art lane re-packs it.
- The climb-down lesson can come while he stands at the top of a vine he just came up (4-8 upright x 14741 on a floor-V play; 4-6's
  first wind in 0.10.15): the lessons.ts item for an engine lane.
- 4-8 upright x 17786: the off-screen door's "Touch the door!" is clamped top right under the menu leaf, legible, not covered (labelSafe).
- The spire line stays on the end card (its spot 85 px before the door; no place shows the spire in both shapes 2.5 s before the
  door clear of the flag lesson; the lead's 5:37 PM entry).
- 4-8's fern story card comes back +1,916 px (its find still ahead; the lead 7:13 PM).
- Not in CI, the same on the base: validate.test 39/4, world1.test 2/5 (ENG-BOTS1's 91 files).

## Owned slips (each told to the lead)
- Typed time stamps in messages, 4:27-5:36 PM (approximate) and "5:51 PM" at about 5:35, and the REPORT draft's first "5:19 PM":
  replaced by `date` stamps (35f20aa66); every stamp since is pasted from `date` run right before.
- Two log paths missing "scratchpad" (union phase, and the freeze's first deploy build at 8:32 PM): the build re-run at once, PASS.
- The first upright door play ran without taps (12 rescues at the lookouts' trees): set aside; pagebot48r with taps used since.
- B `ec9c0bfc7` also holds three of REL-48's own report files (clipcheck/paintcheck logs, a 116 KB still): I staged the whole
  reference/qa-reports folder instead of the lane's own. Reference only; pushed, not rewritten. Countermeasure: each squash stages
  `reference/qa-reports/<LANE>` only (done for C, D1).
- `python3 tools/testlink/build.py --help` built the test page into the ignored dist folder of the main checkout (build.py has no
  help and drops flags): no tracked file changed; the real build ran in its own worktree.
- My first freeze commit (never pushed) failed timecheck on ENG-CARDLIFE's budget end: found by running timecheck BEFORE the push,
  fixed by `26f20bee8`, then the freeze re-made.

## Lessons applied (reference/LESSONS.md)
- D30 (a time is pasted from `date` in the same step): every message and file stamp since 5:36 PM; timecheck run before every push.
- D23 (merge the latest release before judging; stamp the base on every sheet): every log names its head on its first line.
- The squash rule (no level-branch history, no report pictures on main): STILLS-OFF-MAIN.md in each squashed folder.
- REL-45's freeze-1 slip (a skip marker in the body): the freeze message grepped for "skip" (0), and the runs API checked in 1 min.

## Learned (for the next release lane)
- (12-20, OWNED) The lead's messages wait in this session's notification queue until the turn ends or the lane calls ReadNotifications.
  His 3:04 PM message (add a What's New line, then FREEZE 3) reached the queue about 3:03 PM, but I read it only at 3:56 PM, after the
  set had run on FREEZE 2; he had withdrawn it at 3:53 PM. Countermeasure: during a long run, call ReadNotifications at every poll, as well
  as reading STATUS.
- Stage only the lane's own folder in a squash (`git add -A reference/qa-reports/<LANE>`), never the whole qa-reports folder.
- Run timecheck on the freeze commit BEFORE pushing it: a lane's report can carry a plan time without a plan word.
- When a game check must count for the freeze, run it on the code head and prove the freeze's tree outside reference/ is the same
  (`git diff --quiet <code head> <freeze> -- . ':!reference'`): the single-threaded darkBots wait was used for castBots, live and the lock.
- Read the lead's rulings from STATUS on ccr-30301e37-pzupmq: send_message replies do not reach a lane mid-turn.

## Time
4:15 PM to 8:56 PM ET 12-19 (both from `date`), inside the hard stop (the brief: stop by 9:45 PM). Worktrees removed at the end; only programs I started were stopped.
