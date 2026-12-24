# 8-6 "Glide by Moonlight", the whole toy (ENG-SWIM, 12-24, 5:36 PM ET)

Code: `806967b1e39d604260f32ab4b95bdd12cfe6ea8e` on t-eng-swim. Page: `python3 tools/testlink/build.py --toy w86` (its switch: the whole flight, six empty waves, landing alone, on and on).
Pictures: `whole-upright.webp`, `whole-sideways.webp`, `parachute.jpg`. Numbers: `hands.txt`.

## Not fun yet
1. **No real thumb has flown the whole of it.** W8-PITCH-2 played the first look (six waves). Everything after that is my hands made of numbers, by real touches.
2. **The last fall is still the one place that can bore:** who misses it leaps, sails about 3 s and only then may try again. A slow hand alone loses 1.5 tries there; in the last run on the page two in a row.
3. **From wave 9 on the big shadow does the thinking.** Who follows it misses nothing, as the pitch asks. Whether that is a wonder or a relief only a person can say.
4. **The slide is slow.** Too early costs no try now, but he creeps up the hill for a second or two and starts again from a stand.
5. No sound of its own: the snap, the leaves and the thump are borrowed.

## The flight, 13 waves, about a minute
Taught by doing: hold, and he sails into the first hill; let go, and he dives. Two empty waves. A family asleep to come down beside (a thump, their eyes open, they shove him off). A bough that throws him to the high crowns, sleepers at the bottom of two dips. By the highest crown the lit window, seen from the wave before, and only from high up. A bed between two families. Then the second shadow, half a second ahead of his place, four waves; the last fall, nine asleep, room for one; it hangs itself up beside his, and is gone.

## Tries lost (40 flights a hand)
| | there | in the middle | 9 in 10 at most | time |
|---|---|---|---|---|
| 0.3 s, alone | 40 of 40 | 1 | 5 | 56 s |
| 0.3 s, follows the shadow | 40 of 40 | 0 | 4 | 54 s |
| 0.5 s, alone | 40 of 40 | 3 | 5 | 71 s |
| 0.5 s, follows the shadow | 40 of 40 | 1 | 4 | 58 s |

That is a little easier than the target (2 and 5). Holding on, never holding, 48 steady beats, 40 at random: none gets over in a minute. Given four minutes 14 of 81 beats do, most with many tries lost, because the leaf is kinder after misses.
On the built page in real time, by touch: 0.3 s alone, sideways 55.3 s, 1 lost; 0.5 s alone, upright 90.8 s, 6 lost.

## Changed in the idea, and why
- **The leaf is a parachute** (Matt). Upright he hangs under it; furled it is in his hands. Sideways the picture is 15 % wider, or the leaf went out of the top.
- **Opened early he slides up over the hill** (the lead). But a fold under about a third of a second is no dive and still throws him back: with it let through, taps of 0.2 s got a held thumb over the whole level without a try lost.
- **A crown's edge counts** (the lead): gently down within 130 px of it he rolls on.
- **The six waves were searched for, not drawn:** with the slide 24 % of steady beats got over them; now 15 % (44 of 289; the lead's limit is 20 %).
- **Being set down he is as good as landed.** Lifting the thumb in the last moment used to drop him.
- **Over the last bed the leaf always sets him down,** from any height. Before, who followed the shadow perfectly swooped past the bed about once a flight.
- **Missed the same crown twice, the leaf is kinder:** the window is wider and he falls slower there.
- **The second shadow keeps its wings.** I had said it should have a leaf like his; the picks say it is the Monarch, only a shadow until 8-10.

## Checked
tsc clean. swoop, openWater, w6Swim tests: 44 pass, 0 fail (swoop.test 13). generalitycheck PASS. Lock, Worlds 1 to 7: 72 stages, two layouts, both settings, against 944b38d48: 72 unchanged.
**Not run:** drawcheck, frame time on a phone, paintcheck, clipcheck. The planner takes 0.3 to 1 s here for the shadow's way at the start of the level; the baked treetops take memory. Easy plays like Normal.
**Tests changed:** the beat test now flies all 289 beats, not 81 (stricter); chance is measured on 200 runs, not 40, at the same limit of 1 in 20.
**Stand-ins:** leaf, treetops, sleepers, window, trunk, both shadows, his poses (rope sheet, 6-7's swim).
