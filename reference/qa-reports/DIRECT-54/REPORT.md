# DIRECT-54: 5-4 "The Leaf Song"

**State:** the level is done at `94369c8b0066aafb80de24b7d14902e25151dcc7` (branch t-direct-54). Not merged with ENG-W5JOIN's J4: ENG-W5C joins it.
**Next step:** ENG-LAIRDRAW chases why the frame costs 1.3 times 4-3's (below). ENG-LIGHT's mist and ENG-W5E's bow then arrive as small merges.

## What it is
He learns a playground tune on leaves that open in order, then rings the Queen's own bell (three webs, one over the other, up and back and home).
The home note is on no leaf before the last web. Then a green vine off the last leaf, one more vine, a brave stair to a hidden bough, the last hop, the bow.

## What changed (mine)
- `src/game/direct/level54.ts` the level, both settings (Easy: a soft bed under each drop); `direct/registry.ts` its line
- `src/game/directLevel54.test.ts` 11 tests, each held by property. The old `w5Stage54.ts` and its test are deleted
- its rows: `dotLinesData.ts` (say.5-4.*), `stagePlan.ts`, `stageClue.ts`, `pokeyJournal.ts`, `wayside.ts`, `protoStage.ts`, `stageSheets.ts`, `gen2/worlds/w5.ts` (bouncy webs first met in 5-5)
- old tests that used the old 5-4, re-found by property: w5Order, w5Lips, w5QA5, w5QA6. None skipped or loosened to get green
- taken in: ENG-W5JOIN J3, ENG-W5T bf8401e24, ENG-W5E 873946f19, ENG-BOTS2's bough patch

## HARDER, before and after (ENG-WATCH3's levelcost, seeds 1-12, 108 plays; `logs/levelcost.txt`)
| Normal | before HARDER | now |
|---|---|---|
| straight runs | about 2,420, 2,430, 2,140, 1,580, 1,090 px | the two named rests, 1,012 px (5.5 s) and 989 px (4.2 s), and in 6 of 12 adult plays the moss road in the first third, 1,670 px (9 s) |
| a fall costs nothing at | every web but five, echo and bell | the first third only |
| hardest place | none to speak of | the last hop, 97% through, 2.6 s after a flag |

Tries lost, median: **Normal kid 2, adult 1**, child 4.5, middle 2.5, expert 2; 59 of 60 plays with no put-past (kid 3, at the swing onto a note). **Easy 0 for all**; 47 of 48 (child 4, in the bell's soft bed).
Where: the kid 31% at x 10,600-10,825 (the swing onto a note); the adult 33% at the last hop and 33% at x 9,946 (the wide hop).

**A second count disagrees** (REPORTED by ENG-WATCH3, 1:27 PM table, same level, phone touch, played without the leaf glide, because with it the bots sail over the web's leaves, a bot fault with ENG-BOTS2). Normal: kid 0 (0 to 5; put past in 2 of 12), adult 1, child 3.5, middle 1.5, expert 2; hardest place x 7,790, 41% through. Easy: kid 0, longest run 7.4 s. My counts above were made with the glide, so they may be off for the same reason. Not re-run by me.

**Short of the table:** the kid is 2, not 3 (the lead: it stays). The hardest place is the last hop after the web, not in it (the lead: fine). The child bot went from 2 to 4.5 with the third hop on the broken bark. Easy's first third still has a run of 7.5 s.

## The bar on 94369c8b0 (where it is another hash, it says so)
| check | result |
|---|---|
| the level's own test | 11 of 11; also 11 of 11 on ENG-W5C's join on J4 (230caa525), so the walk-under check passes |
| stageQuality, the 125 s test | green over all stages; 5-4 gives 125.3 s, 0.3 s over the line |
| comesAndGoes (test 4 made stricter, the lead's word) | 5 of 5; red with a planted fault |
| laid, petals (59) | clean on both settings; tsc, generalitycheck, registrycheck clean |
| seedlist --check | does not apply: a hand-made level has no list ("no listed stage") |
| lock | on 51cfbfd99: of 240 builds against J3 only 5-4's two moved. Not run again; since then only level54.ts and tests changed |
| built page, adult Normal, upright and sideways | door, 146.4 s, 1 heart lost, 0 lives, 0 drift |
| built page, kid Easy, upright | door, 175 s, 0 lost, 0 drift |
| lines, card by card | eight of the ten story lines, and "Watch first.": each once, whole, in order, both plays (`logs/cards-*.txt`). The other two are the bow's |
| drawcheck | passes both shapes: 6.24 and 6.49 screens a frame, limit 7.5 |
| **frame time beside 4-3, bar 1.2** | **MISSED: about 1.3.** Upright, on 25bbbe379, three runs each, render median: 27.3, 22.6, 25.1 ms against 19.2, 18.2, 19.8 |
| whole unit suite | NOT RUN TO THE END: stopped on the lead's word at 280 of 1,012 files on bbf35821e (it runs once on the join). Two reds: comesAndGoes (cured) and artUse (ENG-W5JOIN's, cured in J5) |

**The frame time:** the slowest spot is x 2,165 (36 to 49 ms), in the first third, with no web near. Leaving each call site out in turn put the backdrop (scenery.ts:2721) and the ground (protoArt.ts:2567) first, but the whole frame drifted 8 ms between readings, so that names no cause. 5-1 on the same head took 16.2 ms (one run), so it is not all of World 5. **Cause not found.**

Stills: `stills/final-*.jpg`, a frame every 3 s of the real plays, both ways, looked at. They are contact sheets at 1x, not 2x.

## Owed, and rough spots
- **The bow's two lines were never said** in any play: the bot presses jump 0.4 s into the look and the spider leaves (w5Pads.ts `looking`). With ENG-W5E.
- The green bank under the songs still reads as ground: ENG-LIGHT's mist.
- The pale slab (`drawWallArt`, protoArt.ts) shows in scraps at x 2,165 and by the broken bark, and more on Easy: with ENG-STEPFOOT.
- The bell's soft bed on Easy: the vine back is on the near side only.

## Found, not mine
- `way.5.hurt1` ("silk only sticks if you stay down") stands about 8 s after a fall; nothing is sticky here.
- Dot says "This way, Pokey!" while he crosses the tower the right way: `StruggleWatch.step` (dotGuideWatch.ts), not the lost watch. Progress there is only further right or higher than his best, and the tower turns back left. The watch fires there in 19 of 36 bot plays (kid Easy 7, adult Normal 5, kid Normal 7); seen on the page once. Counting a new flag as progress took it to 0 of 36 in a trial. With ENG-W5E.

## Learned
1. Look at the page after every cure. A 58 px deep bough passed every check and drew as a brown pillar through the best moment.
2. The painter hangs a bank only over a lower bank; over a pit it runs to the bottom of the screen. Over a pit, step up on boughs or a vine.
3. Leaves (96 px) need 104 px from middle to middle, or he walks in under the higher one.
4. A bough needs about 450 px past a vine: a flying swing sails over a shorter one into the drop he cannot see.
5. A hidden bough's end needs about 300 px of road before the next gap, or he lands at its lip blind.
6. Tips allows two cards in 30 s. A lesson that must be seen is laid in the data with `thing`, before the piece says it (520 px off). A laid line is dropped once he is 600 px past it, so lines in a talk stand where the last one ends.
7. Time a level against 4-3 when it is half built, not at the end: the draw check passed and the frame time still missed.
8. Read the time model early: `modelStage` answers in a second, the whole test takes minutes.
9. Play every bot on both settings after each change: kid and adult alone hid three broken spots.

**Hours:** GO 10:17 AM, final level 1:16 PM: about 3 h.
