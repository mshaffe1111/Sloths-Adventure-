# DIRECT-56 (a): 5-6 "No Tea, Thank You", the drawn row, the height line, the turn

A first draft is laid (src/game/direct/level56.ts, on ENG-W5G 28e1a4fef) so these numbers are measured, not guessed. The maker takes every piece
on both settings. Bots, seeds 1 to 4, both settings: 37 of 40 runs clean, 0 hits, 0 lives; the 3 misses are the kid on Easy, helped up at the last table
(x 23,571; not traced yet). No line is laid yet and no still is shot yet.

## My best idea for the turn (beat 7)
The cloth is his HIDING PLACE and the thirsty flower stands one step outside it (140 px). He peeks out to the flower, the butler tips, he ducks back
under, and the pour that chased him lands on the flower. Three peeks, three giggles. The second flower (beat 8) has NO cloth: the same trick in the open.

## Needs the lead
1. THE RIDE'S WAIT. A double jump with the leaf flies 543 px, so a ride that is the only way needs a 600 px gap. The trolley runs its round from the
   start of the level, so he can come just as it leaves: the adult bot spent 42 and 47 s at the first ride, 29 and 36 s at the second. A child will not stand that.
   ASK (ENG-W5G, a small rule on the RAIL only): it waits at the bank he comes from until he is near, then takes him. A polite trolley waits for its guest.
   MINE: the second ride's gap drops to about 340 px: the bold leap it with the leaf, the patient ride. Two roads, and the wait is his own choice.
   And a stand-to-find stump on the first bank, so waiting there finds something.
2. "Tea, sir?" is the BUTLER's line, but a level line may only be Dot's or Pokey's (lay.ts:279, protoStage.ts:128, dotGuide.ts:39). An engine line is needed.
3. "He waits on the bare table till it comes": a cloth may not lie within 130 px of a trolley's stretch, and the table is needed as the step up to the
   bank. So he waits on the bank, right past the table.
4. Lamps and a clock: no row lays them. I take them as the painted hall's.

## The height line (x: floor y; the lower road where there are two)
0: 905 520: 860 880: 950 1380: 1005 1800: 1055 2680: 1010 3440: 1105 3740: 1150 4750: 1105 5277: 888 5737: 845 6277: 800 7427: 935 7907: 990 8327: 1060 8667: 1150 9239: 933 10899: 990 11299: 1085 12179: 1115 12479: 1150 13410: 930 14030: 885 14530: 625 15090: 580 15790: 745 16130: 830 16690: 915 17110: 1000 17410: 1080 17790: 1150 18860: 1105 19387: 888 21167: 970 21527: 1060 21847: 1150 22558: 930 22978: 975 23590: 758 24150: 713 24790: 670 25170: 625 26030: 580
- Longest stretch on one height with one road: 860 px (home, past the shrine included). Bar 900.
- Most of the way on any ONE height with one road: 11.1% (5-1's own test's measure, bar 35%).
- Said plainly: 79% of the way has one road at a time, in short steps; 32% is in single-road flats longer than 500 px. If you mean one of those by "flat
  share", tell me which and I add roads.
- Two roads: the bough or the dip (2b), the bough or the hollow under the butler's feet (5), the bough or the road (6d), the gallery's gap (7c), then the
  second water (8b); and every cloth is over or under.

## The row (Normal; seconds are one adult bot's, seed 1)
| beat | x | y | what he does | flag | s |
|---|---|---|---|---|---|
| 1 the carving | 0-1800 | 905, 860, 950, 1005 | reads NO TEA. BE RUDE. M. from the step over it; "I am."; down into the hall | 1580 | 6 |
| 2 the first cloth | 1800-2680 | 1055 | creeps under, a bump with a tail, or hops its soft top. Nothing over it | | 4 |
| 2b two roads | 2680-3440 | 1010 over 1150 | the bough, or the dip with a cup to hop | | 3 |
| 3 the butler | 3440-4750 | 1105, 1150 | a 440 px cloth, the butler pours at the bump a beat late; Dot's pin at its far end | 3550 | 6 |
| 4 the first tug | 4750-6277 | 1105 to 888, 845 | stands still, Dot sighs and yanks; the drawer is the step up a ledge no jump reaches (217) | 5407 | 10 |
| 5 in the way | 6277-8667 | 800 over 960, 935, 990, 1060 | the cup held out on a bough: hop him, wait, or slip by under his feet | 7557 | 10 |
| 6 the cloth off | 8667-10899 | 1150 to 933 | Dot whips it; the bare table is the step; driven over 600 px of water (a miss: a splash, back on the bank) | 9369 | 52, to be about 22 |
| 6c-d two roads | 10899-12179 | 990, 1085 under 915 | a bough with a stand-to-find stump, or the road with a pot and a cup | 11019 | 7 |
| 7 TEA FOR THE FLOWER | 12179-14030 | 1115, 1150 to 930 | the turn (above); it tosses him up a 220 px ledge | 12309, 13580 | 20 |
| 7b-c the gallery | 14030-15790 | 885, 625, 580 over 730 | up the old tree, the hall from above, a gap with a bough over a bolster | 14680 | 8 |
| 7d the stairs | 15790-17790 | 745, 830, 915, 1000, 1080 | down again; a butler offers from the step UNDER him, so he hops over his head | 16810 | 10 |
| 8 the full ask | 17790-23590 | 1150 to 888, 970, 1060, 1150 to 930, 975 | a 500 px cloth and butler, the drawer, the trolley (a butler waits on the far bank, cup out), the open flower, the last table | 17880, 19507, 21277, 22728 | 75, to be about 50 |
| 9 his name | 23590-26410 | 758, 713, 670, 625, 580 | the pot tagged "Mr. Pokey"; the last butler; he says it himself; a real bow | 23740, 24930 | 14 |

Quick median now 222 to 227 s; with the ride's fix about 175 s (an estimate). Flags: 16, the widest apart 2,150 px. Petals: 144 now, to be cut to about 120.
Easy: shorter cloths under a butler, fewer props, a heart by every flag; the pieces' own Easy does the rest (one pour, slower pours, Dot goes by herself).
First laugh, inside 10 s: "Be rude. I'm not very good at that." / "I am."

## What the old 5-6 carried
- A generated relic hunt ("Where She Ran": 3 relics, 82 petals, snake, tayra, ocelot, boa, eagle, webs). No first lesson of World 5 is its own (gen2/worlds/w5.ts lessons).
- One find, w5_pocket: stays, under the second cloth, 40 px from its far end, with your new hint in the same commit. Its stage does not move.
- No medal or badge names 5-6. Journal, clue and stage line change to yours. `way.5-6` (her reply on a branch, "up to M.") is an old line and goes.
- Tests by id: bufferedJump (a web on 5-6: re-found on any stage with a web over a floor), reachMemo (a probe stage: any generated one), stageSheets (its webs:
  re-found by property), stageQuality's 0.10.7 fork list (needs its old row kept in ROWS_0107), meecaStage/meecaReal (comments only). Others show in the unit suite.
