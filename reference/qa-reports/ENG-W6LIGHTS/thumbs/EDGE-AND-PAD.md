# No thumb is dead: the gripping hand, the Pad, the spent thumb, the lost flick (ENG-W6LIGHTS, 12-24)

**The rules** (the lead, 12-24): a finger resting at the glass's edge (never further in than 32 px, down 0.4 s) counts as not there when another lands, until it pushes itself. Of two fingers on one half, the one that pushes beats the one that only rests. With nobody steering, any finger that has flicked or ducked and stays on the glass runs him once it has rested and pushes 30 px. Both control styles. Code: `touchGestures.ts` (takesOver, grips, wakes), `padControl.ts` (PadFingers).

**A correction.** The replays reported at 12:55 and 1:41 PM were made with jump help ON; the game has had it OFF since 10-31 (`jumpHelp.ts`). `tools/qa/touchReplay.ts` now follows the game's default (`HELP=on` for the old numbers). Made again with it off, both cures change the same: the noon one 1 gesture (78606, 78613), the gripping hand 131 touches.

**The lost flick** (ENG-W5JOIN's, seen under load; READ-1's "corner 1"): beside a thumb that runs him, a flick up slower than 0.6 px/ms that STAYED on the glass did nothing with jump help off. It jumps now as the steering thumb's does (26 px up at 0.35 px/ms). Under load 5 of 90 lost before, 0 of 160 since. In the recordings, clear flicks from the ground that did not jump: 16 of 8,365 before, 8 now.

**READ-1's random orders** (`two-thumbs.ts`, 40,000 games, seeds 7 and 99): left thumb dead 0 of 23,532, right thumb 0 of 8,086 (12 on 0.10.23), nothing left held. A flick that stays and does not jump: 1,255 of 11,681 (4,814 on 0.10.23); what is left is a thumb that jumped, stays high and flicks higher without coming down first: as before.

**A thumb held quite still while a level loads** never said its push again after the game cleared its inputs (READ-1's push at 1-10 that did nothing fits it: he had landed, pushed and held). It is said again at once now, the push sideways only.

**All 79403 recorded touches** (both control-test sheets, 10-23 to 12-11, 228 player sessions), as the players had it set, jump help off. Against d820fc7a4, 168 read differently; 78 of them did nothing at all before. Gripping fingers that ran him and no longer do: 32185, 45619, 45637, 75669. Nobody lost a punch. Two lost a jump, both Matt's, held upright, in the air, in one stretch of play while two fingers of his left hand lay at the edge: 15176 (79 px left and 37 up in 0.23 s) runs him left, 15191 (24 right and 27 up in 0.13 s) right, for the length of the touch, as a lone thumb's always did.

**The honest duck** (the lead, 3:33 PM). A duck held by the thumb of the other half ends with 60 px on purpose, not 30. On the engine, on 16 pieces of ground in 4-3 and 22 in 7-1 (not under the hazards themselves): drifts of 15 to 55 px in 0.3 to 4 s ended 0 of 38 ducks each; 70 and 120 px all 38. In the recordings: 66 ducks held half a second and more by that thumb, 6 end now, by 68 to 181 px of push; one that drifted 41 px in 6 s (16130) is held. The STEERING thumb that ducks stays ducked however far it pushes sideways, till it comes up: as it always was.

**May a new touch win over one that has not moved for 2 s?** No. A finger landed 164 times on a steering thumb that had lain still 2 s or longer, and all 164 of those thumbs moved again or lifted later: alive. Not built.

| touch | player | half | before | now |
|---|---|---|---|---|
| 915 | Matt | punching | punch | punch, jump |
| 7051 | Cheddarbob | punching | jump | jump, runs right, stops |
| 7172 | others | punching | duck | duck, runs right, stops |
| 7383 | Matt | punching | nothing | runs right, jump, stops |
| 7400 | Matt | punching | jump | (a jab taken back), jump |
| 7451 | Matt | punching | duck | duck, runs right, jump, stops |
| 7939 | Matt | punching | nothing | runs right, stops |
| 7945 | Matt | punching | nothing | runs right, stops |
| 8456 | Matt | punching | duck | duck, runs right, stops |
| 10474 | Matt | punching | jump | jump, climb:-1, runs right, stops |
| 10527 | Matt | punching | jump | jump, climb:-1, runs right, stops |
| 10607 | Matt | punching | jump | jump, runs right, stops |
| 15168 | Matt | punching | jump | (a jab taken back), runs right, jump, stops |
| 15170 | Matt | steering | nothing | punch |
| 15172 | Matt | punching | (a jab taken back) | runs right, stops |
| 15173 | Matt | punching | (a jab taken back), jump | runs right, jump, stops |
| 15174 | Matt | punching | (a jab taken back) | runs right, jump, stops |
| 15175 | Matt | punching | (a jab taken back) | runs right, stops, jump, runs left, stops |
| 15176 | Matt | punching | (a jab taken back), jump | runs left, stops |
| 15177 | Matt | punching | (a jab taken back), jump | jump |
| 15178 | Matt | punching | (a jab taken back), jump | runs right, jump, stops |
| 15179 | Matt | punching | (a jab taken back), jump | jump |
| 15180 | Matt | punching | (a jab taken back) | runs right, jump, stops |
| 15181 | Matt | punching | punch, jump | runs right, jump, stops |
| 15182 | Matt | punching | (a jab taken back), jump | jump |
| 15183 | Matt | punching | (a jab taken back), jump | runs left, jump, stops |
| 15184 | Matt | punching | (a jab taken back), jump | jump |
| 15185 | Matt | punching | (a jab taken back), jump | jump |
| 15186 | Matt | punching | (a jab taken back) | runs right, jump, stops |
| 15187 | Matt | punching | (a jab taken back), jump | jump |
| 15188 | Matt | punching | (a jab taken back), jump | jump |
| 15189 | Matt | punching | (a jab taken back), jump | jump |
| 15190 | Matt | punching | (a jab taken back), jump | runs left, jump, stops |
| 15191 | Matt | punching | (a jab taken back), jump | runs right, stops |
| 15192 | Matt | punching | (a jab taken back), jump | jump |
| 15193 | Matt | punching | (a jab taken back), jump | jump |
| 15195 | Matt | punching | (a jab taken back), jump | jump |
| 15196 | Matt | punching | (a jab taken back), jump | jump |
| 15197 | Matt | punching | (a jab taken back), jump | jump |
| 15198 | Matt | punching | (a jab taken back), jump | jump |
| 15199 | Matt | punching | (a jab taken back), runs right, jump, stops | runs right, jump, stops |
| 17314 | Matt | punching | nothing | (a jab taken back), runs right, stops, climb:-1 |
| 18913 | Matt | punching | jump | jump, runs left, stops, runs left, stops |
| 19836 | others | punching | punch, jump | punch, jump |
| 21111 | Matt | punching | jump | jump, runs left, stops |
| 24690 | Matt | punching | jump | jump, runs left, stops, runs right, stops |
| 25127 | Mike | punching | jump | jump, runs right, stops |
| 25133 | Mike | punching | jump | jump, runs right, stops |
| 26381 | Matt | punching | jump | jump, runs left, stops |
| 27737 | Matt | punching | jump | jump, runs left, stops, runs left, stops |
| 32169 | Sasa | steering | punch, mega | punch, mega, runs right, stops |
| 32170 | Sasa | steering | punch | runs right, stops |
| 32185 | Sasa | steering | punch, mega, runs left, stops | punch, mega |
| 32228 | Sasa | punching | nothing | runs right, stops |
| 32229 | Sasa | punching | nothing | runs right, stops |
| 32230 | Sasa | punching | nothing | punch |
| 32231 | Sasa | punching | nothing | punch |
| 32232 | Sasa | punching | nothing | runs right, stops |
| 32233 | Sasa | punching | nothing | punch |
| 32234 | Sasa | punching | nothing | punch |
| 32235 | Sasa | punching | nothing | punch |
| 32236 | Sasa | punching | nothing | punch |
| 32237 | Sasa | punching | nothing | punch |
| 32238 | Sasa | punching | nothing | punch |
| 32239 | Sasa | punching | nothing | punch |
| 32240 | Sasa | punching | nothing | punch |
| 32241 | Sasa | punching | nothing | runs right, stops |
| 32242 | Sasa | punching | nothing | runs right, stops, punch |
| 32243 | Sasa | punching | nothing | runs left, stops |
| 32244 | Sasa | punching | nothing | runs left, stops |
| 32245 | Sasa | punching | nothing | jump, runs left, stops |
| 32246 | Sasa | punching | nothing | runs left, stops |
| 32247 | Sasa | punching | nothing | runs left, stops |
| 32248 | Sasa | punching | nothing | punch |
| 32249 | Sasa | punching | nothing | punch |
| 32250 | Sasa | punching | nothing | punch |
| 32251 | Sasa | punching | nothing | punch |
| 32252 | Sasa | punching | nothing | punch |
| 32253 | Sasa | punching | nothing | punch |
| 32254 | Sasa | punching | nothing | punch |
| 32255 | Sasa | punching | nothing | punch |
| 32256 | Sasa | punching | nothing | punch |
| 32257 | Sasa | punching | nothing | punch |
| 32258 | Sasa | punching | nothing | jump |
| 45115 | Matt | punching | (a jab taken back), punch | (a jab taken back), jump |
| 45553 | Matt | punching | jump | runs right, jump, stops |
| 45585 | Matt | punching | (a jab taken back) | runs right, stops |
| 45586 | Matt | punching | (a jab taken back) | runs right, jump, stops |
| 45587 | Matt | punching | (a jab taken back) | runs right, jump, stops |
| 45588 | Matt | punching | (a jab taken back), jump | runs right, jump, stops |
| 45589 | Matt | punching | punch | runs left, jump, stops |
| 45590 | Matt | punching | (a jab taken back) | runs left, stops |
| 45591 | Matt | punching | (a jab taken back) | runs left, stops |
| 45592 | Matt | punching | (a jab taken back), runs left, stops | runs left, stops |
| 45619 | Matt | steering | (a jab taken back), runs right, stops | (a jab taken back) |
| 45620 | Matt | punching | jump, mega | (a jab taken back), jump, runs left, stops |
| 45621 | Matt | punching | nothing | runs right, jump, stops |
| 45622 | Matt | punching | jump | runs right, jump, stops, runs left, stops |
| 45623 | Matt | punching | nothing | runs left, stops, runs right, jump, stops |
| 45624 | Matt | punching | nothing | runs right, jump, stops |
| 45625 | Matt | punching | nothing | runs right, jump, stops, runs left, stops, runs right, stops |
| 45627 | Matt | punching | (a jab taken back), jump | jump |
| 45634 | Matt | steering | mega | nothing |
| 45635 | Matt | punching | jump | (a jab taken back), jump |
| 45636 | Matt | punching | nothing | (a jab taken back), runs left, jump, stops |
| 45637 | Matt | steering | runs right, stops, runs right, stops | stops |
| 45640 | Matt | punching | (a jab taken back), jump | runs right, jump |
| 45645 | Matt | punching | jump | (a jab taken back), jump |
| 45648 | Matt | punching | nothing | runs left, stops |
| 45650 | Matt | punching | nothing | runs left, jump, stops |
| 45651 | Matt | steering | nothing | punch |
| 45653 | Matt | punching | (a jab taken back) | runs right, jump, stops |
| 45654 | Matt | punching | (a jab taken back) | runs right, jump, stops |
| 45655 | Matt | punching | (a jab taken back), jump | jump |
| 45656 | Matt | punching | (a jab taken back), jump | runs right, jump, stops |
| 45658 | Matt | punching | (a jab taken back), jump | runs right, jump, stops |
| 45659 | Matt | punching | (a jab taken back) | runs right, jump, stops |
| 45660 | Matt | punching | (a jab taken back), jump | jump |
| 45661 | Matt | punching | (a jab taken back), jump | jump |
| 45662 | Matt | punching | (a jab taken back), jump | jump |
| 45663 | Matt | punching | (a jab taken back) | runs right, jump, stops |
| 45664 | Matt | punching | (a jab taken back), jump | jump |
| 45665 | Matt | punching | (a jab taken back) | runs left, jump, stops |
| 45666 | Matt | punching | (a jab taken back), jump | jump |
| 45667 | Matt | punching | (a jab taken back) | runs right, stops |
| 45668 | Matt | punching | (a jab taken back) | runs right, jump, stops |
| 45669 | Matt | punching | (a jab taken back), jump | runs right, jump, stops |
| 45670 | Matt | punching | (a jab taken back) | runs right, jump, stops |
| 45671 | Matt | punching | (a jab taken back) | runs right, jump, stops |
| 45672 | Matt | punching | (a jab taken back), jump | runs right, jump, stops |
| 45673 | Matt | punching | punch, mega, jump | runs right, jump, stops |
| 45694 | Matt | steering | (a jab taken back), jump | (a jab taken back), jump |
| 45747 | Matt | steering | (a jab taken back) | (a jab taken back), jump |
| 49214 | Steph | punching | jump | jump, climb:-1, runs left, stops |
| 49294 | Steph | punching | jump | jump, runs left, stops |
| 49309 | Steph | punching | jump | jump, runs right, stops |
| 50869 | Steph | punching | duck | duck, runs left, stops |
| 55299 | Matt | punching | jump | jump, runs left, stops |
| 63661 | Steph | punching | (a jab taken back) | (a jab taken back), jump |
| 67286 | Matt | punching | duck | duck, runs right, stops |
| 68706 | Steph | punching | jump | jump, runs right, stops |
| 69320 | Matt | punching | jump | jump, runs right, stops |
| 73110 | others | punching | punch | punch, jump |
| 74466 | Sally | punching | nothing | punch |
| 74470 | Sally | steering | punch | runs right, stops |
| 74471 | Sally | steering | punch | runs right, stops |
| 74472 | Sally | steering | punch | runs right, jump, stops |
| 74473 | Sally | steering | punch | runs right, stops |
| 74474 | Sally | steering | punch | runs right, stops |
| 74529 | Sally | steering | punch, mega | runs right, jump, stops |
| 74530 | Sally | steering | punch | runs right, jump, stops |
| 74532 | Sally | steering | (a jab taken back) | runs right, jump, stops |
| 74533 | Sally | steering | punch | runs right, jump, stops |
| 74536 | Sally | steering | punch | runs right, jump, stops |
| 74537 | Sally | steering | punch | runs right, stops |
| 74539 | Sally | steering | (a jab taken back) | runs right, jump, stops |
| 74540 | Sally | steering | punch | runs right, stops |
| 75669 | Sasa | steering | runs left, stops | nothing |
| 75671 | Sasa | punching | (a jab taken back) | runs right, stops |
| 75672 | Sasa | punching | punch | duck, runs right, stops |
| 76168 | Matt | punching | jump | jump, runs right, stops |
| 76352 | Matt | punching | duck | duck, runs right, jump, stops |
| 77011 | Matt | steering | jump, runs right, stops, runs left, stops, runs right, stops | jump, runs right, stops, runs left, stops, runs right, stops |
| 77015 | Matt | steering | (a jab taken back), climb:-1 | (a jab taken back), jump |
| 77020 | Matt | steering | (a jab taken back) | (a jab taken back), jump |
| 77115 | Matt | steering | (a jab taken back) | (a jab taken back), jump |
| 78668 | Matt | punching | jump | jump, runs left, stops |
| 78680 | Matt | steering | punch | punch, jump |
