# Every guardian is fought to his end when the pictures are asked (ENG-STEPFOOT, Thu 12-31; the lead's order of 12-30)

The order: let the walker play each guardian with the hand that wins, so that every round's pictures are on the lists, and let the world's test go red where a last round shows a picture on no list.

**Found:** nine of the eleven were already played by a hand (wayHands.ts finds them by their piece). 10-10 and S-1 were not: a minute of random thumbs was all they got. And for none of them did anything ask whether the hand had won.

**Now** (`tools/inspect/waitedFor.ts`, his hand): each is fought by his own hand or the guardians' shared one; S-1 by the shared one; 10-10 by the draw check's (bossHands.ts). The walk says whether he won and where he stood. The world's test is red where he did not, and where a guardian's level has no hand at all.

**Result: all eleven won, on Normal and on Easy, and no last round shows a picture that is not on its level's list.** The lists did not have to change. On 10-10 Easy the General never showed his spear throw in the second phase; his moves come out of one sheet, and it is on the list.

It can say no (new test): 9-10's cup, which only his end shows, taken off the list, is named. A fight that was not won is not taken as asked.

CHECKED: waitedFor.test.ts and the ten world files, 107 tests, none red (573 s, two at a time; 86 s more than without the two new fights, the fight in the new test and its counter-test); tsc; generality. Nothing the game ships has changed.
NOT SAID BY THIS: how the pictures of the later rounds come in on a poor line. They are on the list and are fetched after the first view; films were made of the openings only.
