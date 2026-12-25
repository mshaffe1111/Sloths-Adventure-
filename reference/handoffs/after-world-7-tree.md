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
Waiting: ENG-W6MUD, 7-2 storey 10 (one stone, ~8:40 PM, ENG-BOTS2 judges), ENG-LIGHT's slide in 7-4 (cb1293589f5f4539fe6a283f7501eb20b821b7c5, second walk and build owed), ENG-STEPFOOT caf71f989fe42c07f9a70ed60ef5c6d58a77348a (READ-1 first) with DIRECT-59's held thumb on top, DIRECT-63, REL-52's two long test files cut and twelve parts.
