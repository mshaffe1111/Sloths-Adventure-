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
Proof after 6: `git rev-parse HEAD^{tree}` = 7ba40433357c9a6733d31ee14eb38e67571264ac.
7. 1c085116b805922e5bd9a9c73382799fb922184c ENG-LIGHT (7-9's stones), taken as a change, not merged (its branch brings gigabytes): `gh api repos/mshaffe1111/Sloths-Adventure-/compare/281897eadd37841d6e4bc2090a07f501532a9712...1c085116b805922e5bd9a9c73382799fb922184c`, only browArt.ts, hallArt.ts, heldPicture.ts in src/game; `git apply --index`, commit.
Proof after 7: tree 0de7ddcb04556daebc835c093b2e430274f5abd1.
8. ee7e65be8e57059a301d36b39e11c095dbb63407 ENG-W6MUD (plant 24 for plant 20), merge, no clash. Proof: tree 4fe98fab67e8e6807e56670f07b72fb8cbb3b3fe.
9. 19813de0929c629b02060aaa0bab8318c0a59f10 DIRECT-62 (story pictures 5, 6, 10), merge, no clash. Proof: tree a1b14de506dda21326b9e56c20f380ace25983c2.
10. 44d498fec7d42e382fcb734359bdaa7c93b8cd04 ENG-W7DIG (door signs), merge, no clash. Proof: tree 9ed53ba22d419f3d92bbeb9a25f3f698e0d1e194.
11. ac69ce4c638895a7b58581787afdb5bcfcd5b31c DIRECT-62 (tea, scarf, carving, raised story pictures), merge, no clash. Proof: tree 30e8981bf07525f4f12fb7875bf38a7295ad148d.
12. fbc58b110fbf3f0b2a4fa309d33991ade3c9c734 ENG-W6MUD (7-2, one stone at storey 10), merge, no clash. Proof: tree a66a1656604a06672118fc46c557ec592010aac0.
13. cdd481f21a15b43b2a1544f4d3a15e873adf98d1 ART-W6 ALONE (World 8's middle strip, stray row 319 out), cherry-pick onto join 12. One clash, src/game/stripInkData.ts, the "w8-mid" line: keep OUR line, set w8-mid to 97a04c5b71 (w8-sky stays f0b46c8aa8), or run `node tools/perf/stripink.mjs`; first list "w8-mid":326. Proof: tree fe34363b938a613c41c1a8201c3b6259eeb3d181. No level of Worlds 1 to 7 uses the strip (all 72 asked by code).
14. cb1293589f5f4539fe6a283f7501eb20b821b7c5 ENG-LIGHT (7-4's slide without long frames), taken as a change: the four files outside reference/ of compare 1c085116b805922e5bd9a9c73382799fb922184c...cb1293589, git apply --index, no clash. Proof: tree 9a49262f97ef4b716bdd91d6698581e85241e66a (tsc, generality green; the touched tests were still running 9:07 PM).
15. ORDERED 9:15 PM: ENG-BOTS2's 1-the-child-begins-again.patch (t-eng-bots2 05c9dd1944a2b78f2b074a317d53ece057202600, reference/qa-reports/ENG-BOTS2/world-7/begin-again-7-2/): climb72.ts and its test only, no game code.
   JOIN 15 (9:30 PM 12-24), THE CONTROLS: ENG-STEPFOOT ba7b38f7f52df578a533ee403cdec70e392f3f44, range 281897ead..ba7b38f7f, "git merge --squash", one plain commit that "git revert" takes out alone (DIRECT-59's thumb, once on top, comes out first). PROOF: tree a41c691be98f7ed1fcbb3e6e55250d4c4fac2dca. Reported: 62 thumb and control test files green, lock 2,912 of 2,944 the same (only 4-9's platforms, join 1, meant), World 7's 320 unmoved, tsc, generality.
   JOIN 16, 7-2's scripted child: ENG-BOTS2 e188cacd16ced2541186ebc3cbc3f0bdc66e405f, 2-the-child-begins-again-any-lay.patch (patch 1 of 05c9dd194 is dead), no game code. PROOF: tree 5b1c8e6f4b281047c07680e77210bdfc9e3c9115. Reported: new hand 2 of 2 green, old hand red on both. Join 14: its 91 touched files all green.
   WAITING: on the controls DIRECT-59's held thumb with Dot and her words, no drawn sign, about 1:00 AM (riverRide.test.ts plants 7, 16, 22 to be explained first); DIRECT-63's loading; ENG-LIGHT's 7-6 36b04bc1a and 7-2 9eb0caf9a once walked whole.
Waiting: ENG-LIGHT's slide in 7-4 (cb1293589f5f4539fe6a283f7501eb20b821b7c5, second walk and build owed), ENG-STEPFOOT's 7bf2338bd238578e2c4cf9473730f9a23e3c2530 (DEAD, replaced by ba7b38f7f; it was not joined: of the turns a player meant, no more may be lost than live; count and READ-1's final word 9:00 or 9:45 PM 12-24; caf71f989 is DEAD, never join it: it turns a running jump round and clashes with 7-6's dug wall) with DIRECT-59's held thumb on top (their verdict: put-backs on 160 layouts, bound 0.50; "two of three hardest places" on layouts 1 to 40; expert's hand unchanged), DIRECT-63's loading, REL-52's two long test files cut and twelve parts.
Not for this release: ART-W6's other World 8 sky a93116ff2a (comes with World 8).
Not in this release: ENG-BOTS2's expert ("twice missed, something else the third time" plus the first miss), one patch, after DIRECT-59's verdict.
17. From join 16 (ENG-W6A's ddb6e3eae716c3b279b03a01ff20b67639ae2c86, local): `git merge --squash f5088d192b340e8511ed4660c6fa3999173332ae` DIRECT-63 (the next level's pictures), one commit, no clash, can be taken out by reverting it. Proof: tree fed344eaf12db8a7e5108fa222a7b001a4b9522f. HELD FROM RELEASE until DIRECT-63's suite and draw gate are through and the lists are recorded after the last join. 30866f892 is DEAD (a shortcut; two tests red).
NEXT, both the lead's yes: ENG-LIGHT 9eb0caf9a6f6b7eed5b2fc68a6f7ebe3a1f37d30, then 8ca3416c56a3b77cbcc165b2e5e9388612363eea, when their darkBots is green.
