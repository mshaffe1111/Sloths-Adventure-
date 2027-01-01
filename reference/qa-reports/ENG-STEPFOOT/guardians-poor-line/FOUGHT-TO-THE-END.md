# Every guardian is fought to his end when the pictures are asked (ENG-STEPFOOT, Thu 12-31; the lead's order of 12-30)

The order: let the walker play each guardian with the hand that wins, so that every round's pictures are on the lists, and let the world's test go red where a last round shows a picture on no list.

**Found:** nine of the eleven were already played by a hand (wayHands.ts finds them by their piece). 10-10 and S-1 were not: a minute of random thumbs was all they got. And for none of them did anything ask whether the hand had won.

**Now** (`tools/inspect/waitedFor.ts`, his hand): each is fought by his own hand or the guardians' shared one; S-1 by the shared one; 10-10 by the draw check's (bossHands.ts). The walk says whether he won and where he stood. The world's test is red where he did not, and where a guardian's level has no hand at all.

**Result: all eleven won, on Normal and on Easy, and no last round shows a picture that is not on its level's list.** The lists did not have to change. On 10-10 Easy the General never showed his spear throw in the second phase; his moves come out of one sheet, and it is on the list.

It can say no (new test): 9-10's cup, which only his end shows, taken off the list, is named. A fight that was not won is not taken as asked.

CHECKED: waitedFor.test.ts and the ten world files, 107 tests, none red (573 s, two at a time; 86 s more than without the two new fights, the fight in the new test and its counter-test); tsc; generality. Nothing the game ships has changed.
NOT SAID BY THIS: how the pictures of the later rounds come in on a poor line. They are on the list and are fetched after the first view; films were made of the openings only.

## Two last rounds filmed on the poor line (the lead, 12-31, 8:18 PM)

First visit, 1.6 Mbit/s, 300 ms, processor four times slower; the game of 0.10.34 (45b8da6b8c); played through from the title card by the hand that knows the fight, so nobody gets to the last round much sooner.

- **6-10, sideways:** the third course began 35 s after the card went and was over at 85 s. Nothing came late: not in the round, not in the end, not in the talk after it.
- **9-10, upright:** the third round began at 64 s, the end with pot and cup ran till 121 s. Nothing came late: the cup had been in since second 21.
- **LATE: the talk after 9-10's end.** It opens at 125 s. The Drake sits there alone with his cup; POKEY COMES IN 12 TO 13 S LATER (137 to 138 s), Dot about 27 s later (151 s). "Will you come back?" is said to nobody. Picture: 9-10-after-the-end.jpg.
  Why: the talk's figures (story/hd, pokey to dot, and story/drake/drake-sit) are not on 9-10's list, so they are asked for only as it opens; the line had stood idle since second 85. 6-10's list has them, for its talk before the fight shows the same figures and the recorder sees that one. The recorder does not play a fight, so it never sees a talk that comes only after one.
- 7-10's list holds no story figure either. NOT filmed, so not known to be late. The nine other guardians' lists have them.

Not mended: it is not in the order, and 0.10.34 is frozen. The cure would be the recorder's: the talk after a fight belongs to what a guardian's level shows later.
