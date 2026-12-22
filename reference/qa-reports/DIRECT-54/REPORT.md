# DIRECT-54: 5-4 "The Leaf Song"

**State:** the level is done at `bbf35821e3e40e80448c9072a5c93ac5d4667f6a` (branch t-direct-54). Not merged with ENG-W5JOIN's J4: ENG-W5C joins it.
**Next step:** SUITE_LINE Then ENG-LIGHT's mist arrives as a small merge.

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
| straight runs | about 2,420, 2,430, 2,140, 1,580, 1,090 px | 1,028 px (5.2 s) and 985 px (4.4 s): the two named rests |
| a fall costs nothing at | every web but five, echo and bell | the first third only |
| hardest place | none to speak of | 97% through, 2.6 s after a flag |

Tries lost, median: **Normal kid 2, adult 1**, child 2, middle 2, expert 2; 60 of 60 plays with no put-past. **Easy 0 for all**; 46 of 48 with no put-past (kid 11 at x 12,799, child 6 at x 6,984).
Where the kid loses them: x 10,580-10,628 (the swing onto a note) 33%, x 7,600 (two green ones) 29%, x 14,911 (the last hop) 14%. The adult: 67% at the last hop.

**Short of the table:** the kid is 2, not 3; each way I tried to add one took the adult to 3 or got bots put past. The adult loses over half his tries at one spot, the last hop. That hop, not the tower, is what the count calls hardest. Easy still has runs of 8.2 s (first third) and 7.2 s (x 5,414 to 6,472) as he goes to the five notes.

## The bar on bbf35821e
| check | result |
|---|---|
| the level's own test | 11 of 11; also 11 of 11 on ENG-W5C's join on J4 (230caa525), so the walk-under check passes |
| laid, petals (59) | clean on both settings; tsc, generalitycheck, registrycheck clean |
| seedlist --check | does not apply: a hand-made level has no list ("no listed stage") |
| lock | run on 51cfbfd99: of 240 builds against J3 only 5-4's two moved |
| built page, adult Normal, upright and sideways | door, 149.2 s, 2 hearts lost, 0 lives, 0 drift |
| built page, kid Easy, sideways | door, 169.2 s, 0 lost, 0 drift |
| lines, card by card | ten laid lines but the bow's two: each once, whole, in order, both plays (`logs/cards-*.txt`) |
| drawcheck | DRAW_LINE |
| whole unit suite | SUITE_ROW |

Stills: `stills/final-*.jpg`, a frame every 3 s of the real plays, both ways, looked at. They are contact sheets at 1x, not 2x.

## Owed, and rough spots
- **The bow's two lines were never said** in any play: the bot presses jump 0.4 s into the look and the spider leaves (w5Pads.ts `looking`). With ENG-W5E.
- The green bank under the songs still reads as ground: ENG-LIGHT's mist.
- The pale slab (`drawWallArt`, protoArt.ts) shows in scraps at x 2,165 and 4,133, and more on Easy: with ENG-STEPFOOT.
- The bell's soft bed on Easy: the vine back is on the near side only.

## Found, not mine
- `way.5.hurt1` ("silk only sticks if you stay down") stands about 8 s after a fall; nothing is sticky here.
- Easy: Dot said "This way, Pokey!" while he was crossing the tower the right way (it turns back left). I think it is the lost watch; not traced.

## Learned
1. Look at the page after every cure. A 58 px deep bough passed every check and drew as a brown pillar through the best moment.
2. The painter hangs a bank only over a lower bank; over a pit it runs to the bottom of the screen. Over a pit, step up on boughs or a vine.
3. Leaves (96 px) need 104 px from middle to middle, or he walks in under the higher one.
4. A bough needs about 450 px past a vine: a flying swing sails over a shorter one into the drop he cannot see.
5. A hidden bough's end needs about 300 px of road before the next gap, or he lands at its lip blind.
6. Tips allows two cards in 30 s. A lesson that must be seen is laid in the data with `thing`, before the piece says it (520 px off). A laid line is dropped once he is 600 px past it, so lines in a talk stand where the last one ends.
7. Play every bot on both settings after each change: kid and adult alone hid three broken spots.

**Hours:** GO 10:17 AM, final level 12:41 PM: about 2 h 25 min.
