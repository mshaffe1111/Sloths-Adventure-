# What a level holds in memory (ENG-W6LEAF, 12-30)

**The find:** after a story, the next level's start drew every sheet of that story's cast once "to warm it" (`stageReady.ts` warms all that `atlasLoader.ts` has on its list, and a closed story's sheets stayed on it). About 230 MB lay unpacked through the whole level. The live 0.10.31 does it too.
**The cure:** cd66466a1dce35f0e7c6b743fe144d2ccacda588, on ENG-W6MUD's 8ea1227d21. `stopLoad`: a closed story's sheets keep their files, and no level warms them. NOT in 0.10.32 yet: the lead, 12-30, "Tomorrow with my three conditions, on the joined tree."

## The table: most MB held while he plays (1 MB = 1,000,000 bytes; width x height x 4 of every open bitmap and every picture drawn at least once, plus all canvases)
| Level | Upright before | with the cure | Sideways before | with the cure | Played how |
|---|---|---|---|---|---|
| **9-9** (the measure) | 417 | same* | 391 | same* | stood in 63 places |
| S-1 | 745 | **506** | 706 | **466** | all rounds, by the hand that knows him |
| 1-10 new | 705 | **477** | 677 | **449** | all rounds |
| 2-10 new | 702 | **474** | 680 | **452** | all rounds |
| 3-10 new | 679 | **451** | 653 | **426** | all rounds |
| 4-10 new | 622 | **394** | 616 | **388** | all rounds |
| 9-10 new (the Drake) | 381 | 381 | 358 | 358 | all rounds; no story before him |
| 8-10 | 806 | **578** | 792 | **564** | stood in, not played |
| 10-10 | 640 | **418** | 670 | **442** | stood in |
| 7-10 | 463 | 463 | 433 | 433 | stood in; no story before him |
| 5-10 old fight | 680 | not measured | 671 | not measured | stood in; the new one was not in these trees |
| 6-10 | 621 | not measured | 618 | not measured | stood in |
| 2-1 after World 2's opening story | 731 | **490** | not measured | | stood in up to 90 places |
| 5-1 after World 5's opening story | 851 | **611** | not measured | | stood in up to 90 places |
| 9-1 after World 9's opening story | 781 | **567** | not measured | | stood in up to 90 places |

*9-9 has no story before it; with the first cure 417 and 391 as before. The scene after the fight holds up to 73 MB more than the fight (9-10: 454).

**Trees:** 1-10, 2-10, 3-10, 4-10 and 9-10 from the rehearsal 607ec4b352 (it still has World 1's sheet in every level, 14.6 MB that the joined tree no longer has); all others 542e154f11. The final guardians on 8ea1227d21 were NOT measured.
**What the number is not:** what a real phone keeps. The page holds and draws all this; Chrome may throw plain pictures away under pressure and unpack them again when they are drawn. Not tried on a real phone.
**Against our rule** (about 300 MB of pictures a level): with the cure S-1 has 357, 1-10 326, 2-10 349, 3-10 351, 8-10 397, 5-1 375, 9-1 422. Better, still over.

## The lead's three conditions, on 542e154f11
1. **The scene after the fight opens no slower.** From its opening till the last of Pokey and Dot is drawn, processor slowed 4 times, both versions side by side:
   | | before | with the cure |
   |---|---|---|
   | 8-10, good line, 5 runs | 2.0 to 3.3 s, mean 2.8 | 1.9 to 2.6 s, mean 2.4 |
   | 8-10, poor line (1.6 Mbit, 150 ms), 3 runs | 2.9, 2.9, 2.9 s | 2.3, 3.1, 3.3 s, mean 2.9 |
   | 10-10, poor line, 2 runs (only Pokey) | 2.4 s, and one run in which nothing was seen in 6 s | 2.1, 2.4 s |

   S-1 was run too and proves nothing: his scene draws none of the sheets the clock listens for.
   **A first cure failed here** and was thrown away: it let the files go as well, and on the poor line Pokey was missing for more than 6 s.
2. **The same story twice, and again after a lost life:** 8-10's scene three times in a row from the satchel, then the fight lost and "Try again", then the last scene: the same figures drawn in every step of 0.1 s, before and after, none drops out (`twice.jpg`: above before, below with the cure).
3. **The table:** above.

## Tools (they write to /tmp/mem-out, make it and its folder `look` first)
`mem.mjs <built game> <levels> [port|land]` (STORY=1: with the world's opening story) · `scene.mjs <built game> <level> <runs>` (LINE=poor WATCH=45) · `twice.mjs <built game>`
