# The deformed close-ups of Pokey and Meeca: where, how long, how big (1-1, for the lead and ART-W6)
Measured on tree B, 7cd17cae3d8024d696c7bad5fb748be1275e3d59, read only. The faults: reference/art/story-paws/11-closeups-other-faults.jpg on t-art-w6.
How: show.ts asks the game's own code (showActor, moodAt) 60 times a second what Pokey and Meeca show on all 815 story pages of 58 scenes, and on the story panels inside levels. A page is counted as long as it takes to type its words, and 1.2 s to read each box: a quick reader, once through. Who stays longer sees the moods go round again. Checked in the built game at five pages: the paintings came at the moments the count says.
Size: the height of the drawn figure on the phone, css px, 390x844 upright / 844x390 sideways.

| painting | fault (ART-W6's list) | where it is shown | pages | seconds | px |
|---|---|---|---|---|---|
| Meeca scared | pink shorts; AND SHE SMILES (not on the list) | the prologue only, from the storm to "One.": pages 25-28, 30, 34-39, 41 | 12 | 17.4 | 155 / 196 |
| Meeca sad | pink shorts | prologue 23, 24; The Sealed Note 8; the ending 132 | 4 | 12.7 | 155 / 196 (ending 132 / 176) |
| Pokey think | one eye smeared, a small tongue | halfway in World 1 (page 4, 2.9 s), World 2 (5), World 4 (3); The Waiting 7 | 4 | 8.0 | 152 / 193 (The Waiting 119 / 151) |
| Meeca shiver | pink shorts | the same 12 pages as scared | 12 | 6.9 | 148 / 187 |
| Meeca jump_up | cut at the edge (a hand, a shoe) | prologue 8; The Waiting 9 (her cheer) | 2 | 1.2, never more than 0.2 at a time | 158 / 200; 123 / 156 |
| Meeca leap | cut at the edge (a hand) | the same two | 2 | 0.7, 0.2 at a time | 155 / 196; 121 / 153 |
| Pokey face_shout, face_sleep, face_stars | | NEVER SHOWN | 0 | 0 | |
| Pokey slump | no face | NEVER SHOWN: only the moods exhausted and weep use it, and no page has them | 0 | 0 | |
| Meeca hurt_a | a bar for an eye | NEVER SHOWN: only the mood hurt uses it, and no page has it | 0 | 0 | |
| Meeca knock_b, lie, prone_a | cut at the edge | NEVER SHOWN: only the mood ko | 0 | 0 | |
| Meeca dwalk_a, dwalk_b | pink shorts | NEVER SHOWN: only the walk sadwalk | 0 | 0 | |

Pages count from 0. "Never" holds also for a reader who stays 30 s on every box, for the finale with no finds or any one find, and for the shorter talks a guardian has the second time. Guardians' talks, the story panels inside levels, the cards, the journal and Our Story show none of the sixteen from these sheets: nothing but the story drawing uses them (one exception, a painting not asked about: Pokey's `sleep`, 8-8's last picture).

## Found on the way, not on the list
1. Meeca's `scared` SMILES, a broad open smile, while the soldiers and the General come. `lament`, in the same mood, smiles behind her paws, and `slump` smiles at the end of her sad page. On her LEVEL sheet (meeca-standard.webp) the same poses are frightened, with tears: the repaint for the story lost it. The player sees this in the first minutes of the game.
2. `look_l` has pink shorts too, in the same mood: 11 pages, 8.2 s. So on each of the long pages the shorts are pink for 3.15 s, then green.
3. In `lament` and `slump`, when she faces left, what shows of her number is mirrored ("70").
4. Her level sheet has pink shorts in scared, shiver, look_l, sad and dwalk_a as well. There scared, shiver and look_l are shown where she waits at the end of 10-10 (the only level that stands her there), and jump_up at each jump and leap at each cake throw in 5-M; on that sheet those two are not cut.

## What I would mend first
Meeca scared (face and shorts), then shiver, look_l, lament, sad; then Pokey think. jump_up and leap pass in a fifth of a second. The ten never shown cost a player nothing.

## Not checked
A real phone. 10-10 and 5-M were read in the code, not played. The live game itself was not opened (the story sheets, src/assets/story/hd, are the same files on main 85371ac5ba and on tree B).
Pictures, all from the built game at 390x844, sharpness 2: worst-1-meeca-scared.webp, worst-2-pokey-think.webp, others.webp.
