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
Next: 7. 1c085116b805922e5bd9a9c73382799fb922184c ENG-LIGHT (7-9's stones). Waiting: ENG-W7DIG's door signs, ENG-W6MUD's plant 20, DIRECT-62's 5 to 10, DIRECT-59, ENG-STEPFOOT.
