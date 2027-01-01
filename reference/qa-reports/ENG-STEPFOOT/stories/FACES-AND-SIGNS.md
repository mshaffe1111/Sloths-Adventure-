# Two rules for every story picture (ENG-STEPFOOT, Fri 1-1; the lead's word on the sheet of the halfway scenes)

Code: `649982a8719ce59695f1bf5e880b2e631a2e2fc5`, two commits on ENG-W6BASKET's 51b652732675ef1d9243be4db959dddcbf0e997d. No scene's words were touched.

## 1. No small flyer over a face (src/game/storyFlyers.ts, called where every story picture is drawn)

Flicker's place was written as a share of the picture's width, 0.085 beside Pokey in most of his scenes. On a phone on its side that is next to the face; upright the picture is narrower and he lands on the nose. As written it was so in 179 upright pictures and 133 sideways; now in none.
Dot and Flicker step aside by the shortest way that is free, 81 units of 540 at the most. Dot may still sit on a head, as in the prologue, and be behind his ear at the gates; she only keeps off the eyes. LIVE since long before 0.10.34.
Test: every picture of every story on six screens, 4,752 looks; nobody loses his place in the picture for it. Sheet: no-flyer-over-a-face.jpg.

## 2. Nobody of the cast under SKIP or the scene's name (src/game/storyFaces.ts planPicture)

The Queen after 5-10, who started this, was under SKIP only on a screen of plain sharpness (ENG-W6LEAF measured it again: on a phone she hung clear all along), and ENG-W6BASKET's commits cured that; nothing was done for her here. The camera knew heads only, and so still missed: sideways on a phone the General's shadow in the prologue (one picture) and the broken wall he lies in (three pictures of the ending); on a screen of plain sharpness also his raised club (prologue, and before 10-10) and the Golem's dark head at the end of World 7's arrival. Upright there was nothing.
Now the picture moves for these too, and stands back a tenth at the most.
Test: every picture of every story on five screens at two sharpnesses; red for 40 pictures before. Sheet: nobody-under-skip.jpg (the orange fields are the two signs).

## Checked

tsc, build, quick gates; all story tests with the guardians' (159), components, lists (131): none red; the clip check PASS (30 known, none new). Before building rule 2 I measured to the pixel in the browser what of the figures lies under the signs, all pictures, both ways up; the pictures it found are the ones the rule names.
NOT RUN: the full list, drawcheck, a phone. The General's three paintings are measured by hand (GENERAL_UP): a new painting of him needs new numbers.
