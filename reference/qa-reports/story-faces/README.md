# Does the face fit the line? And the mirrored number (1-1, for the lead and ART-W6)
Tree B 7cd17cae3d8024d696c7bad5fb748be1275e3d59, read only. 234 stills: every painting of every mood the 815 story pages show, cropped to the face, from the game's own drawing (all-*.webp). The 663 pages with a mood other than idle or talk were read, mood beside line (moods-and-lines.txt). One reader's eye; another may judge a face otherwise. Seconds: a quick reader, once through. Pages count from 0.

## The cause: the big repaint turned frowns into smiles (`old-and-now.webp`)
The small sheets from before it (src/assets/hero/hero-story.webp, src/assets/characters/meeca-standard.webp) have the right face for Pokey worried, scared, think and for Meeca scared, lament, slump, alarm, panic_up. So ART-W6 has a model for each.

## A. The painting says something else than its mood (`faces-against-lines.webp`)
| | who, painting | what the face says | where | pages, seconds |
|---|---|---|---|---|
| 1 | Meeca alarm, panic_up (mood scaredwave) | glad, arms up | prologue 43, "Pokey, help me!", as she is carried off | 1, 3.6 s |
| 2 | Meeca alarm, idle_b (mood surprised) | a wide smile; a calm smile | prologue 19-22 (the birds go quiet, thunder), 32, 33 ("Come, little bloom") | 6, 20 s |
| 3 | Pokey scared (in the mood worried) | a happy gasp | e.g. prologue 27, "Is she okay?" (World 1 arrival 16), The Horn 10, The Open Gates 27, World 10 arrival 16 | 73, 68 s |
| 4 | Pokey worried (same mood) | one eye narrowed, a crooked mouth: fed up, a smirk | the same and more, e.g. The Lieutenant 4, World 8 arrival 35, the gate 1 | 84, 232 s |
| 5 | Pokey look_down (same mood) | a small smile | | 31, 22 s |
| 6 | Pokey duck | eyes shut, a contented smile; he is holding on for fear of thunder | The Singing Storm 0-3, 6, 7; World 10 arrival 8-10, 12-14; the ending 0; World 3 halfway 8 (fits there) | 14, 55 s |
| 7 | Pell hopeful | a scowl | The Lieutenant 10, 12 ("Thanks, Lieutenant"); World 9 halfway 3, 4 (the scarf) | 4, 14 s |
| 8 | Pell sew_table | angry | The Lieutenant 9; the ending 73-76, his own tailor's shop, a happy picture | 5, 20 s |
| 9 | Pokey hurt_a, hurt_b | no eyes to see; a calm smile | prologue 49, he trips | 1, 2.7 s |
| 10 | Meeca fume | lines across the nose, a smile | the ending 26 | 1, 4 s |
Old already, not from the repaint: 6, 9. Numbers 7, 8 and 10 come from other sheets.
Being painted already (the lead, 1-1): Meeca scared, lament, slump, shiver, look_l, sad; Pokey think.

## B. The painting is right, the mood does not fit the line
- Pokey `tired` weeps, with tears. 36 pages, 157 s. It fits The Sealed Note. Plainly wrong on 16 pages, 58 s: World 2 halfway 1, 2 (he watches the raft); The Horn 0, 1 ("We did it"); World 5 arrival 0, 11 (sleepy, looks at the chairs); World 5 halfway 0; World 8 arrival 13-20 (Dot and Flicker quarrel, a joke); The Lieutenant 0. A tired face without tears would cure all of them.
- Meeca `stand_wait` smiles gently in the ending 19-21 and 29-32 ("Hello, Grandpa.", "Meeca didn't say it was all right"). 7 pages, 18 s.
- The ending 98, 100, 101, 103: Meeca laughs and Pokey beams while the Grandfather tells of the knot he could not undo. 28 s.
- Shadow Prowler, angry: a sly half smile at "Forgive me, little one" (The Horn 14). "His eyes went flat" is in the text, so a question of taste.
Everybody else fits: Dot, Grandma, the Grandfather, the General, the guardians, the crier, the mailman, the squirrels, the pairs.

## C. The mirrored number (`number-mirrored.webp`)
There is a way already: drawMeecaFrame and drawMeecaStoryFrame (jennifurSprite.ts) turn the number back when she faces left, for every painting that has a `bib` box in meecaStandardData.ts. 35 of 59 have one. She faces left on 99 pages, 383 s, and reads 07 on nearly all.
It is mirrored where the painting has no box, and on every painting of the other sheets (drawCel, storyCels.ts, knows no box):
| painting | where | pages, seconds |
|---|---|---|
| desk_write_a, _b (her vest, and the sheet of paper) | World 1 halfway 2; The Tally 0-4 | 6, 28 s |
| cheer_fist, plain to read | the ending 36-39 | 4, 7 s |
| scarf_go, plain to read | After the End 13 | 1, 2.6 s |
| lament | prologue 25-27, 35 | 4, 2.1 s |
| slump | The Sealed Note 8 | 1, 0.9 s |
So 16 pages, about 41 s. shiver (12 pages, 7 s) and land_b (2, 0.9 s) have no box either, but almost nothing of the number shows.
For the next release: a box for lament and slump (data only), and the same few lines in drawCel with a box for the four desk, fist and scarf paintings. An arm over the number has to stay out of the box, or a piece of the arm turns too.

## Not checked
The 270 or so pages where Pokey only stands idle or talks (his calm small smile on a grave line is not judged). Paintings in the plates. The levels. A real phone. These stills are from a dev page, not from the built game.
