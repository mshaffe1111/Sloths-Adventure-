# World 7 with the gray off: what it asks of the canvas (ENG-W6BASKET, Thu 12-24, 12:39 PM ET)

On REL-52's 2e6e220a3; 7-5 on my f8b65dbbe (it is not in that base yet). Gray off as ART-W6 did it, and an hour of its own for 7-4 (court) and 7-6, 7-8 (dusk); 7-10 has none yet. **Bar:** 400 pictures and 7.5 screens of picture a frame, 2 gradients.

**Standing** is the draw check, ten spots a level, 7-3's and 7-6's carvings open. **Played** is new: a sure bot's whole road pressed again on the page, every third frame counted, judged by the worst second (`playcount.mjs.txt`). The draw check sets him on platforms only, so it never sees a slide, a hall turning or both heads rolling.

| pictures / screens | upright, standing | upright, played | over the bar | sideways, standing | sideways, played | over the bar |
|---|---|---|---|---|---|---|
| 7-1 | 90 / 4.6 | 132 / 5.1 | | 149 / 5.2 | 211 / **20.4** | 1 s of 139 |
| 7-2 | 204 / 5.6 | 215 / 6.1 | | 189 / 5.9 | 249 / 5.4 | |
| 7-3 | 101 / 5.0 | 209 / 5.5 | | 128 / 5.5 | 250 / 5.8 | |
| **7-4** | 263 / 5.5 | **971 / 16.2** | **68 s of 197** | 221 / 5.6 | **854 / 24.3** | **66 s of 197** |
| 7-5 | 88 / 4.1 | 97 / 4.3 | | 119 / 4.7 | 135 / 4.7 | |
| 7-6 | 86 / 4.4 | 123 / 5.0 | | 116 / 5.1 | 176 / 5.3 | |
| 7-7 | 80 / 4.4 | 134 / 4.1 | | 162 / 5.0 | 179 / 4.8 | |
| 7-8 | 337 / 2.7 | 302 / 2.8 | | 157 / 2.7 | 209 / 2.7 | |
| **7-9** | 44 / 4.2 | 99 / **30.4** | **8 s of 92** | 55 / 4.7 | 102 / **34.3** | **12 s of 92** |
| 7-10 | 205 / 4.2 | 209 / 4.2 | | 218 / 5.6 | 223 / 5.6 | |

**What costs most in the levels over the bar**
- **7-4: the slide.** `drawSlide` lays 600 to 970 pictures a frame for a minute, and its crumbling edge 15 gradients. ENG-LIGHT has it open.
- **7-4 (3 s), 7-9 (8 to 12 s), 7-1 (1 s): the painted ground.** `protoArt.ts drawGroundChunks` keeps the ground in squares painted once. As soon as ONE floor of the level changes (a hall turns, a door goes, the slide opens) it throws every square away and paints the whole ground live on the screen, 12 to 37 screens a frame. Engine work; every world has the fault.
- In every level the backdrop is the most of it, 1.5 to 2.6 screens, and the shade at the picture's edge exactly 1. That is as in every other world.

**Not in the table:** the first second of a level (its squares are being painted, under the title card). 7-9's road is one bot run of its test; 7-10's rounds 2 and 3 are started by the test's hand, and the bot left the road there on a third of the frames. Easy, a phone, and time: ENG-LIGHT walks speed.

## The cure of World 7's ground (Thu 12-24, afternoon)

One bundle: `w7ground-join.bundle`, e26b3a56ed37ae4af390d87bbaa7d387a105439a (3f3d5733e joined with ENG-W6A's 22391befc).

1. **Nothing of the ground is drawn live beside its painted squares.** After a jump of the view, what is seen is painted at once; what is under the black (the closed iris, a hall's dark door) five squares a frame. 7-9: 34 screens of picture a frame, now 5; 7-1: 20, now 5. Worst frame at a jump on this machine 50 ms all at once, 39 ms behind the black.
2. **A floor that changes repaints only what is near it.** The pixel test (`pixeltest.mjs.txt`: floors taken away, moved, added by chance; each square against a fresh one) found one miss, 1-6: a floor's grass runs on under a row of raised steps, and a step far along the row ends it. Cured; 15,035 squares in ten levels, and 10,039 in eight on the join, without a difference. That test is worth keeping: no other one saw it.
3. **No pit's shade for a wall that hangs in the air** (DIRECT-61's find in 7-3; in 7-4 it veiled seven places): `shade-before-after.webp`.
4. **The torn edge goes on down** where a wall meets a higher bank (7-1, 7-2 twice, 7-3 twice): `seam-before-after.webp`.

Lock: only 7-4 differs (ENG-LIGHT's `lean`). Draw check on db47da092: 58 of 58, PASS. Nine planted faults: nine red (one was green at first: the test's iris was too small, and was made wide). Three live levels in play, before and after: 1-4, 4-8, 2-9 (`threelevels.mjs.txt`).

7-5's shut door for a child who hops, wanders or falls: db9b82209, `../ENG-W78/w75hop.bundle`; 154 plays, the longest 12.8 s.

**Learned:** compare what is kept with what would be painted fresh, by chance and in many levels; a list of "who is near" is a guess until then. And a view's jump is not a changed floor: log the reason before curing it.

Proposal, for the release after: count along a bot's road, not only at still spots (`playcount.mjs.txt`, `road.mts.txt`). The still spots passed all ten levels while 7-9 drew 34 screens a frame at every door.
