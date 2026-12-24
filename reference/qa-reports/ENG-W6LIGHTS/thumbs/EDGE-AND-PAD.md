# The hand that holds the phone, and the Pad style (ENG-W6LIGHTS, 12-24)

**The rule** (the lead, 12-24, 1:13 PM): a finger resting at the glass's edge (never further in than 32 px, down 0.4 s) counts as not there when another lands, until it pushes itself; and of two fingers on one half, the one that pushes beats the one that only rests. Both control styles. Code: `touchGestures.ts` (takesOver, grips, wakes), `padControl.ts` (PadFingers).

**All 79403 recorded touches** (both control-test sheets, 10-23 to 12-11, 228 player sessions), as the players had it set. Against d820fc7a4, 131 read differently; 58 of them did nothing at all before and run, jump or punch now. Sideways pushes of 60 px and more that did nothing, off the vines: 51 before, 17 now (quick flicks under a quarter second, and pushes on the punching half beside a thumb that steers). Read as left-handed: 86 differ.

**May a new touch win over one that has not moved for 2 s?** No. A finger landed 164 times on a steering thumb that had lain still 2 s or longer, and all 164 of those thumbs moved again or lifted later: alive. It would take the steering away in plain two-thumb play. Narrower (only a clear push, only on the same half) it changes not one touch. Not built. A finger the phone has stopped reporting is let go when the next one lands: the Screen style had that, the Pad has it now.

**Looked at one by one, what is not simply a dead touch come alive:** 32185, 45619, 45637, 75669 are gripping fingers that ran him and no longer do. 15175 and 15191 (short flicks 45 degrees over) run him now, as they do for a lone thumb; the first still jumps. 45620, a slow slide well over (0.6 s), runs him right and does not jump. 15170 and 45651, second fingers of a gripping hand, punch once as they land. A jab taken back at once is never seen.

| touch | player | half | before | now |
|---|---|---|---|---|
| 7383 | Matt | punching | nothing | runs right, jump, stops |
| 7400 | Matt | punching | jump | (a jab taken back), jump |
| 7939 | Matt | punching | nothing | runs right, stops |
| 7945 | Matt | punching | nothing | runs right, stops |
| 15168 | Matt | punching | jump | (a jab taken back), runs right, jump, stops |
| 15170 | Matt | steering | nothing | punch |
| 15172 | Matt | punching | (a jab taken back) | runs right, stops |
| 15173 | Matt | punching | (a jab taken back), jump | runs right, jump, stops |
| 15174 | Matt | punching | (a jab taken back) | runs right, jump, stops |
| 15175 | Matt | punching | (a jab taken back), jump, jump | runs right, stops, jump, runs left, stops |
| 15176 | Matt | punching | (a jab taken back), jump | runs left, jump, stops |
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
| 17314 | Matt | punching | nothing | climb:-1 |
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
| 45553 | Matt | punching | jump | runs right, jump, stops |
| 45585 | Matt | punching | (a jab taken back) | runs right, stops |
| 45586 | Matt | punching | (a jab taken back) | runs right, jump, stops |
| 45587 | Matt | punching | (a jab taken back) | runs right, jump, stops |
| 45588 | Matt | punching | (a jab taken back), jump | runs right, jump, stops |
| 45589 | Matt | punching | punch, jump | runs left, jump, stops |
| 45590 | Matt | punching | (a jab taken back) | runs left, stops |
| 45591 | Matt | punching | (a jab taken back) | runs left, stops |
| 45592 | Matt | punching | (a jab taken back), runs left, stops | runs left, stops |
| 45619 | Matt | steering | (a jab taken back), runs right, stops | (a jab taken back) |
| 45620 | Matt | punching | jump, mega | (a jab taken back), runs right, stops |
| 45621 | Matt | punching | nothing | runs right, jump, stops |
| 45623 | Matt | punching | nothing | runs left, stops, runs right, jump, stops |
| 45624 | Matt | punching | nothing | runs right, jump, stops |
| 45625 | Matt | punching | nothing | runs right, jump, stops, runs left, stops, runs right, stops |
| 45627 | Matt | punching | (a jab taken back), jump | jump |
| 45634 | Matt | steering | mega | nothing |
| 45635 | Matt | punching | jump | (a jab taken back), jump |
| 45636 | Matt | punching | nothing | (a jab taken back), runs left, jump, stops |
| 45637 | Matt | steering | runs right, stops, runs right, stops | stops |
| 45640 | Matt | punching | (a jab taken back), jump | runs right, jump |
| 45642 | Matt | punching | punch, runs left, jump, stops, runs right, stops | punch, runs left, jump, stops, runs right, stops |
| 45645 | Matt | punching | jump | (a jab taken back), jump |
| 45648 | Matt | punching | nothing | runs left, stops |
| 45650 | Matt | punching | nothing | runs left, jump, stops |
| 45651 | Matt | steering | nothing | punch |
| 45653 | Matt | punching | (a jab taken back) | runs right, jump, stops |
| 45654 | Matt | punching | (a jab taken back) | runs right, jump, stops |
| 45655 | Matt | punching | (a jab taken back), jump | jump |
| 45656 | Matt | punching | (a jab taken back), jump | runs right, jump, stops |
| 45658 | Matt | punching | (a jab taken back), jump | runs right, jump, stops |
| 45659 | Matt | punching | (a jab taken back), jump | runs right, jump, stops |
| 45660 | Matt | punching | (a jab taken back), jump | jump |
| 45661 | Matt | punching | (a jab taken back), jump | jump |
| 45662 | Matt | punching | (a jab taken back), jump | jump |
| 45663 | Matt | punching | (a jab taken back), jump | runs right, jump, stops |
| 45664 | Matt | punching | (a jab taken back), jump | jump |
| 45665 | Matt | punching | (a jab taken back), jump | runs left, jump, stops |
| 45666 | Matt | punching | (a jab taken back), jump | jump |
| 45667 | Matt | punching | (a jab taken back) | runs right, stops |
| 45668 | Matt | punching | (a jab taken back) | runs right, jump, stops |
| 45669 | Matt | punching | (a jab taken back), jump | runs right, jump, stops |
| 45670 | Matt | punching | (a jab taken back), jump | runs right, jump, stops |
| 45671 | Matt | punching | (a jab taken back), jump | runs right, jump, stops |
| 45672 | Matt | punching | (a jab taken back), jump | runs right, jump, stops |
| 45673 | Matt | punching | punch, mega, jump | runs right, jump, stops |
| 74466 | Sally | punching | nothing | punch |
| 74470 | Sally | steering | punch | runs right, stops |
| 74471 | Sally | steering | punch | runs right, stops |
| 74472 | Sally | steering | punch | runs right, jump, stops |
| 74473 | Sally | steering | punch | runs right, stops |
| 74474 | Sally | steering | punch | runs right, stops |
| 74529 | Sally | steering | punch, mega, jump | runs right, jump, stops |
| 74530 | Sally | steering | punch | runs right, jump, stops |
| 74532 | Sally | steering | (a jab taken back), jump | runs right, jump, stops |
| 74533 | Sally | steering | punch | runs right, jump, stops |
| 74536 | Sally | steering | punch | runs right, jump, stops |
| 74537 | Sally | steering | punch | runs right, stops |
| 74539 | Sally | steering | (a jab taken back), jump | runs right, jump, stops |
| 74540 | Sally | steering | punch | runs right, stops |
| 75669 | Sasa | steering | runs left, stops | nothing |
| 75671 | Sasa | punching | (a jab taken back) | runs right, stops |
| 75672 | Sasa | punching | punch | duck, runs right, stops |
