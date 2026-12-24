# 8-6 "Glide by Moonlight", the whole toy (ENG-SWIM, 12-24, 5:36 PM ET)

Second hash, 6:00 PM: code `2d2951b83e4a6a3245a3d70cd5c3cb436fece07c` on t-eng-swim. Page: `python3 tools/testlink/build.py --toy w86` (its switch: the whole flight, six empty waves, landing alone, on and on).
Pictures: `shadow-upright.webp`, `shadow-sideways.webp` (the big shadow, eight stills), `whole-upright.webp`, `parachute.jpg`. Numbers: `hands.txt`.

## New since 874195194 (the lead's list and W8-PITCH-2's)
- **The big shadow is one whole winged shape,** lying on the slope and tilted with it, its edge moonlit, a slow beat every 2.4 s. When he should let go it folds to a slim dart, head down the slope. Where the leaves lie under the picture it lies on the mist: never out of sight.
- **The last bed missed: up again in 2.8 to 3.1 s from leap to leap** (it was about 9). The bed lies close under the last crest now; past the gap a gust has him back at once. From the leap to letting go: 1.3 s in the middle.
- **The slide** takes 0.2 s in the middle, 0.6 s at most; a thumb lifted and set down on the way is a hop.
- **No glowing strands** in this level (engine.ts, one line, only where a level has a flight). The live World 8 levels still have them.
- **The night sky runs on.** The picture over the strip was another painting, its clouds cut off level, with a second moon in it. `tools/art/w8/skyon.py` grows it out of the strip. IT IS A SHARED PICTURE: World 8's levels without a sky of their own (8-4, 8-6, 8-10) change with it, upright only.
- **The ending:** hardly there, only its edge catches the moon, once, then gone.
- **DIRECT-59's freshThumb.ts is not in it:** this flight owns his thumbs, and thrown back with the thumb down he already stands till it lifts. Now a test says so.

## Not fun yet
1. **No real thumb has flown the whole of it.** W8-PITCH-2 played the first look (six waves). Everything after that is my hands made of numbers, by real touches.
2. **The last fall undoes what 12 waves teach** (W8-PITCH-2): "fold just past the crest" is wrong there, he must wait till the gap is under him. A child finds it in two or three tries.
3. **From wave 9 on the big shadow does the thinking.** Who follows it misses nothing, as the pitch asks. Whether that is a wonder or a relief only a person can say.
4. No sound of its own: the snap, the leaves and the thump are borrowed.

## The flight, 13 waves, about a minute
Taught by doing: hold, and he sails into the first hill; let go, and he dives. Two empty waves. A family asleep to come down beside (a thump, their eyes open, they shove him off). A bough that throws him to the high crowns, sleepers at the bottom of two dips. By the highest crown the lit window, seen from the wave before, and only from high up. A bed between two families. Then the second shadow, half a second ahead of his place, four waves; the last fall, nine asleep, room for one; it hangs itself up beside his, and is gone.

## Tries lost (40 flights a hand)
| | there | in the middle | 9 in 10 at most | time |
|---|---|---|---|---|
| 0.3 s, alone | 40 of 40 | 2 | 5 | 54 s |
| 0.3 s, follows the shadow | 40 of 40 | 0 | 4 | 50 s |
| 0.5 s, alone | 40 of 40 | 3 | 5 | 61 s |
| 0.5 s, follows the shadow | 40 of 40 | 1 | 4 | 56 s |

That is a little easier than the target (2 and 5). Holding on, never holding, 289 steady beats, 200 at random: none gets over in a minute. Given longer some beats do, because the leaf is kinder after misses.
On the built page in real time, by touch: 0.3 s following, sideways 48.3 s, none lost; 0.5 s alone, upright 76.6 s, 6 lost.

## Changed in the idea, and why
- **The leaf is a parachute** (Matt). Upright he hangs under it; furled it is in his hands. Sideways the picture is 15 % wider, or the leaf went out of the top.
- **Opened early he slides up over the hill** (the lead). But a fold under about a third of a second is no dive and still throws him back: with it let through, taps of 0.2 s got a held thumb over the whole level without a try lost.
- **A crown's edge counts** (the lead): gently down within 130 px of it he rolls on.
- **The six waves were searched for, not drawn:** with the slide 24 % of steady beats got over them; now 16 % (47 of 289; the lead's limit is 20 %).
- **Being set down he is as good as landed.** Lifting the thumb in the last moment used to drop him.
- **Over the last bed the leaf always sets him down,** from any height. Before, who followed the shadow perfectly swooped past the bed about once a flight.
- **Missed the same crown twice, the leaf is kinder:** the window is wider and he falls slower there.
- **The second shadow keeps its wings.** I had said it should have a leaf like his; the picks say it is the Monarch, only a shadow until 8-10.

## Checked
tsc clean. Nine test files (swoop, openWater, w6Swim, and the backdrop and picture ones, for the new sky): 79 pass, 0 fail (swoop.test 15). generalitycheck and artcheck PASS. Lock, Worlds 1 to 7, run on 874195194's code, before this hash: 72 stages, two layouts, both settings, against 944b38d48: 72 unchanged; since then no layout code was touched. The 453 test files that touch the shared code are running on 874195194: 128 done, 0 red.
**Not run:** drawcheck, frame time on a phone, paintcheck, clipcheck. The planner takes 0.3 to 1 s here for the shadow's way at the start of the level; the baked treetops take memory. Easy plays like Normal.
**Tests changed:** the beat test now flies all 289 beats, not 81 (stricter); chance is measured on 200 runs, not 40, at the same limit of 1 in 20.
**Stand-ins:** leaf, treetops, sleepers, window, trunk, both shadows, his poses (rope sheet, 6-7's swim).
