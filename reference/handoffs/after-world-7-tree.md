# The tree after World 7: how to rebuild it (ENG-W6A, joined locally; written down by the lead 12-24, 6:50 PM ET)
Base 281897eadd37841d6e4bc2090a07f501532a9712 (t-eng-w6a). `git merge --no-ff <hash>` in this order, these hashes, never a branch's tip:
1. 161ad0132d8ddaa15488d2b73e4370bd24b4663c DIRECT-64, no clash
2. b5ef3dadf531e67ea0125da66d8e1e9ca2e3848c ENG-W6MUD, no clash
3. db16c8ec134b545b153768c7d2f1fd47734dc407 DIRECT-62, no clash
4. f4a626025f7161254afeaaf2d3888c577c4417e5 ENG-W7DIG, no clash
5. 928271245231092384a7325150b5f6b111c5dc09 DIRECT-62, two files clash:
   - src/game/stagePlan.ts rows 7-4, 7-5, 7-6: of each pair the row that has an `end` (the lane's for 7-4 and 7-5, ours for 7-6)
   - src/game/helpVoice.test.ts: all the lane's lines (cards 7-1, 7-3, 7-4, 7-5, 7-7) and ours for 7-6 between 7-5 and 7-7; the last line's list: ['6-7', '7-1', '7-3', '7-4', '7-5', '7-6', '7-7', '7-9']
6. 7db0a5196c9b01698224403ea6ede07ad4bcff03 DIRECT-62, no clash
Proof after 5: tree f878b9ab5b7d142b5282d30aeeef5f856748acba. Proof after 6: `git rev-parse HEAD^{tree}` = 7ba40433357c9a6733d31ee14eb38e67571264ac.
7. 1c085116b805922e5bd9a9c73382799fb922184c ENG-LIGHT (7-9's stones), taken as a change, not merged (its branch brings gigabytes): `gh api repos/mshaffe1111/Sloths-Adventure-/compare/281897eadd37841d6e4bc2090a07f501532a9712...1c085116b805922e5bd9a9c73382799fb922184c`, only browArt.ts, hallArt.ts, heldPicture.ts in src/game; `git apply --index`, commit.
Proof after 7: tree 0de7ddcb04556daebc835c093b2e430274f5abd1.
8. ee7e65be8e57059a301d36b39e11c095dbb63407 ENG-W6MUD (plant 24 for plant 20), merge, no clash. Proof: tree 4fe98fab67e8e6807e56670f07b72fb8cbb3b3fe.
9. 19813de0929c629b02060aaa0bab8318c0a59f10 DIRECT-62 (story pictures 5, 6, 10), merge, no clash. Proof: tree a1b14de506dda21326b9e56c20f380ace25983c2.
10. 44d498fec7d42e382fcb734359bdaa7c93b8cd04 ENG-W7DIG (door signs), merge, no clash. Proof: tree 9ed53ba22d419f3d92bbeb9a25f3f698e0d1e194.
11. ac69ce4c638895a7b58581787afdb5bcfcd5b31c DIRECT-62 (tea, scarf, carving, raised story pictures), merge, no clash. Proof: tree 30e8981bf07525f4f12fb7875bf38a7295ad148d.
12. fbc58b110fbf3f0b2a4fa309d33991ade3c9c734 ENG-W6MUD (7-2, one stone at storey 10), merge, no clash. Proof: tree a66a1656604a06672118fc46c557ec592010aac0.
13. cdd481f21a15b43b2a1544f4d3a15e873adf98d1 ART-W6 ALONE (World 8's middle strip, stray row 319 out), cherry-pick onto join 12. One clash, src/game/stripInkData.ts, the "w8-mid" line: keep OUR line, set w8-mid to 97a04c5b71 (w8-sky stays f0b46c8aa8), or run `node tools/perf/stripink.mjs`; first list "w8-mid":326. Proof: tree fe34363b938a613c41c1a8201c3b6259eeb3d181. No level of Worlds 1 to 7 uses the strip (all 72 asked by code).
14. cb1293589f5f4539fe6a283f7501eb20b821b7c5 ENG-LIGHT (7-4's slide without long frames), taken as a change: the four files outside reference/ of compare 1c085116b805922e5bd9a9c73382799fb922184c...cb1293589, git apply --index, no clash. Proof: tree 9a49262f97ef4b716bdd91d6698581e85241e66a (tsc, generality green; the touched tests were still running 9:07 PM).
(dead, replaced by join 16: ENG-BOTS2 05c9dd194, patch 1)
   JOIN 15 (9:30 PM 12-24), THE CONTROLS: ENG-STEPFOOT ba7b38f7f52df578a533ee403cdec70e392f3f44, range 281897ead..ba7b38f7f, "git merge --squash", one plain commit that "git revert" takes out alone (DIRECT-59's thumb, once on top, comes out first). PROOF: tree a41c691be98f7ed1fcbb3e6e55250d4c4fac2dca. Reported: 62 thumb and control test files green, lock 2,912 of 2,944 the same (only 4-9's platforms, join 1, meant), World 7's 320 unmoved, tsc, generality.
   JOIN 16, 7-2's scripted child: ENG-BOTS2 e188cacd16ced2541186ebc3cbc3f0bdc66e405f, 2-the-child-begins-again-any-lay.patch (patch 1 of 05c9dd194 is dead), no game code. PROOF: tree 5b1c8e6f4b281047c07680e77210bdfc9e3c9115. Reported: new hand 2 of 2 green, old hand red on both. Join 14: its 91 touched files all green.
   WAITING: on the controls DIRECT-59's held thumb with Dot and her words, no drawn sign, about 1:00 AM (riverRide.test.ts plants 7, 16, 22 to be explained first); DIRECT-63's loading; ENG-LIGHT's 7-6 36b04bc1a and 7-2 9eb0caf9a once walked whole.
Waiting: ENG-LIGHT's slide in 7-4 (cb1293589f5f4539fe6a283f7501eb20b821b7c5, second walk and build owed), ENG-STEPFOOT's 7bf2338bd238578e2c4cf9473730f9a23e3c2530 (DEAD, replaced by ba7b38f7f; it was not joined: of the turns a player meant, no more may be lost than live; count and READ-1's final word 9:00 or 9:45 PM 12-24; caf71f989 is DEAD, never join it: it turns a running jump round and clashes with 7-6's dug wall) with DIRECT-59's held thumb on top (their verdict: put-backs on 160 layouts, bound 0.50; "two of three hardest places" on layouts 1 to 40; expert's hand unchanged), DIRECT-63's loading, REL-52's two long test files cut and twelve parts.
Not for this release: ART-W6's other World 8 sky a93116ff2a (comes with World 8).
Not in this release: ENG-BOTS2's expert ("twice missed, something else the third time" plus the first miss), one patch, after DIRECT-59's verdict.
17. From join 16 (ENG-W6A's ddb6e3eae716c3b279b03a01ff20b67639ae2c86, local): `git merge --squash f5088d192b340e8511ed4660c6fa3999173332ae` DIRECT-63 (the next level's pictures), one commit, no clash, can be taken out by reverting it. Proof: tree fed344eaf12db8a7e5108fa222a7b001a4b9522f. HELD FROM RELEASE until DIRECT-63's suite and draw gate are through and the lists are recorded after the last join. 30866f892 is DEAD (a shortcut; two tests red).
NEXT, both the lead's yes: ENG-LIGHT 9eb0caf9a6f6b7eed5b2fc68a6f7ebe3a1f37d30, then 8ca3416c56a3b77cbcc165b2e5e9388612363eea, when their darkBots is green.
THEN (lead's yes 10:51 PM 12-24): DIRECT-52 421b4a5b5698c81cd40ee7cffc4fc8cb1e36333c, World 7's short slabs (base 9eb0caf9a; one line of w5Looks.test.ts changes with the job; new w7/short-slab.webp 113 KB); a small one for long ledges may follow. Then DIRECT-63's floor-first commit, ENG-W6MUD's monkey bellies if true, DIRECT-59's held thumb LAST.
ENG-LIGHT's second walk (10:48 PM): 7-6 and 7-2 hold; the 95 ms frame of 7-2 was the machine; upright the count over 50 ms is NOT shown better.

## CHECKED WHOLE 12-24, 10:58 PM (ENG-W6A, reported): rebuilt from 281897ead with this page alone, every proof the same, end tree fed344eaf12db8a7e5108fa222a7b001a4b9522f. 0.10.24 is merged (main 3de665660, tree eb109050d = 281897ead's), so 281897ead is still the right start.
How the steps are done: 7 and 14: `gh api -H "Accept: application/vnd.github.diff" .../compare/A...B`, then `git apply --index`. 13: by hand only "w8-mid" in STRIP_SHA; the 326 comes in by itself. 16: the patch lies in e188cacd1 at reference/qa-reports/ENG-BOTS2/world-7/begin-again-7-2/2-the-child-begins-again-any-lay.patch, `git apply --index`, commit. The branches of all 17 commits stay until the tree is released.

## NEXT, rehearsed on join 17 (18 and 19 wait for ENG-LIGHT's darkBots)
18. compare cb1293589f5f4539fe6a283f7501eb20b821b7c5...9eb0caf9a6f6b7eed5b2fc68a6f7ebe3a1f37d30 as a diff, 4 files, no clash.
19. compare 9eb0caf9a6f6b7eed5b2fc68a6f7ebe3a1f37d30...8ca3416c56a3b77cbcc165b2e5e9388612363eea as a diff, 3 files, no clash.
20. DIRECT-52 421b4a5b5698c81cd40ee7cffc4fc8cb1e36333c: compare 9eb0caf9a...421b4a5b5 with "Accept: application/vnd.github.patch" (it holds pictures), `git apply --index --exclude=src/game/art/inventory/cast.json`, `python3 tools/art/catalog_master.py --emit`, add all, commit. Tree after 20: 7427693864fa0a2f069bf8a8af08ee61a1a4c42f.
21. DIRECT-52 4ace299bd09ab58b4980bcce30dd39397e5a36a6 (long ledges laid of whole slabs, on 421b4a5b5; lead's yes 11:09 PM; four draw checks pass).
Then ENG-LIGHT 116d7660e8a775981c7a3993c4cccac9423b76e7 (7-4 stutters 1.3 s at its start in 0.10.24; cured; on 8ca3416c5; build and touched tests owed).
Then ENG-W6MUD 4fc192c2151d6095f1383ec6663442b837a1d53f (4-8's five monkeys: the see-through belly filled; on 281897ead; lead's yes 11:07 PM; hands and feet follow; full list, build, lock not run).

## AFTER THE RELEASE: World 7's old generator out, about 2,650 lines (ENG-W6A's recipe, tried on an older base only)
- delete src/game/gen2/worlds/w7.ts, w7.test.ts, w7Game.ts, w7Ground.ts, w7Rooms.ts, w7Swing.ts and src/game/gen2/w7Game.test.ts, w7Harness.ts, w7Rooms.test.ts, w7Swing.test.ts, w7SwingRoute.test.ts
- gen2/seeds.ts: every "7-x" block; gen2/game.ts: the two w7 imports, w7Entry and its line in GEN2_STAGES
- protoStage.ts: buildSlideStage's import and call, '7-4' in StagePlan, HAND_STAGES and STAGE_SECONDS; stageSheets.ts: SLIDE_STAGE_ID's and the W7_ROOM_STAGES / W7_SENTRY_STAGE imports and their four uses
- w7Slide.ts STAYS (7-4's slide runs on it): only SLIDE_STAGE_ID and buildSlideStage go; look at slideHarness.ts and w7SlideRow.test.ts then
- gen2/game.test.ts: '7-x' out of EVER, all ten of World 7 in the "not gen2" list; w7Slide.test.ts: the test "7-4 side-on" goes with what it tests

## Night of 12-24, 11:27 PM ET: the last words
- ENG-LIGHT: darkBots GREEN on 9eb0caf9a (42 of 42): joins 18 (9eb0caf9a) and 19 (8ca3416c5) are free. 116d7660e: build, chunk check, touched tests first.
- DIRECT-59, held thumb: NOTHING of it may be joined yet. t-direct-59 c226b6fcc4166f34360a2d80a1be8c3afa5c806b, newest hash 5006833d8c9b3fa4d22b0a571a2d2141f4c765bf (tests only since 3fd334926). 716 files: 676 green, 3 red (each green alone on the newest), 37 not run. The table of four skills is half done (13 of 40 seeds, two of four). Draw check, 200 and 160 not done. Order in its README.
- World 8: every toy branch merges main 3de665660 first, else build.py refuses it.
- DIRECT-63: f5088d192 (join 17): suite 3,243 passed, 0 failed, NOT finished; draw gate not run: held. b680349c5a3a8e80e13b20c27e85fb3c7ef84585 = floor first + the three clips late, a WORK COMMIT, not to join yet; lead's yes to both pictures (11:28 PM), mega blow's clip first. Owed: whole suite, draw gate, screen gate, frames, ten levels in a row, six store cases.
- ENG-W6A, 11:41 PM: after-w7 e10c779b2 (17 joins), clean. Suite: 212 files settled at step 16, 101 asked again and green, 1,006 of 1,319 open (mostly short; guess one to two hours with the gates). FIRST TOMORROW, lead's yes given: joins 18 (9eb0caf9a), 19 (8ca3416c5), 20 (421b4a5b5), then 21 (4ace299bd).
- ENG-STEPFOOT: ba7b38f7f: 1,002 of 1,289 files through, no red that stands; the other 287 (settingDials to zones, and w3Tower) run on the joined tree only.

## 12-25
- The tree is on GitHub now: t-eng-w6a, pushed after every join. 18 to 24 in by 11:52 AM (22 REL-52 129a294ed, 23 ENG-W6MUD 4fc192c21, 24 ENG-LIGHT 116d7660e): bd442617dff6888cce262f82df34d6c4c59f5a05, tree bf5a2bda69a0cca484a4417206409d803bdd16b2. 25 = ENG-W6MUD e20f025b0 (hands and feet), yes.
- LAST JOIN 5 PM ET, pull request about 8 PM. Suite in two halves: ENG-W6A and REL-52.
