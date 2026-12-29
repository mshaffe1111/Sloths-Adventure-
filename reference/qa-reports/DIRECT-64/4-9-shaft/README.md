# 4-9, live on Easy: a shaft with no way out beside four doors (DIRECT-64, 12-24)

**What.** Each door's two walls stand 143 px apart; between them is a shaft down to the ring below, 530 deep. Their tops were 10 px UNDER the next ring's floor. On Easy he turned back on the next ring,
ran left off its end, jumped, jumped again and held (his leaf): 680 px, down on the wall, one step more and in. x 13,064 to 13,207; 19,096 to 19,239; 25,127 to 25,270; 31,159 to 31,302.
Seen on the page (`page49.mjs`, `in-the-shaft-page.png`): 24 double jumps and 20 s later still there. On the engine ten minutes of any thumb, five times, both settings: never over y 1,942, the top is 1,600.
**Cure.** The walls stand 330 over their ring, not 260 (`MOVES.buttress.over`, all five doors): 60 over the next ring's floor. A lid was built and thrown out: the camera took it for the next floor to climb to and
looked up at it (215 px sideways, 56 upright) from in front of the door. With the taller walls the camera stands where it stood at all seven places read, both ways up.
**Proof** (`reach49.ts`): 144 leaps at each door, Easy: before 58 on the wall, now 0, the nearest 80 px under the top; Normal 0. directLevel49.test.ts asks 48 of them each time; red with 260.
`up.jpg`, `side.jpg`: before and after, two doors.

**Checks**, on t-eng-w6a 0a94b7c9f94698893c5e0fca9a8a7897c120e3a0 with these two files (`logs/`, the end of each): tsc; levels.test.ts whole 16 of 16; 4-9's own, the spire's, the ring catch and Easy's 130 of 130;
stageQuality 27 of 27; slotcheck 3,264 builds, 0 slots; the lock 101 of 102 levels unchanged, 4-9 changed in its platforms only; draw check 4-9 PASS, the same counts as before the change; paintcheck 4-9 PASS;
the trap finder on 4-9, both settings, every place tried: nothing he does not get out of. NOT RUN: the whole suite, clipcheck (no words or buttons changed). The way in was seen by the page's keys, not by a finger.
No other live level uses the door line (the lock says so too); the door's gray toy (spireDoorHarness.ts) keeps its own 260.
