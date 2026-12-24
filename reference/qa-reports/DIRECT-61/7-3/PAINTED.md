# 7-3 with the gray switched off: what reads wrongly (DIRECT-61, its builder, Thu 12-24, 12:33 PM)

**What this is:** e04287c22 in the real app, `gray: true` taken out in a throwaway copy, 390 x 844 and 844 x 390, Normal. So: World 7's own ground, `w7dawn` behind, ART-W6's stone, and the water and carvings as they were BEFORE ENG-W6MUD's paint. He was set down at each place, not played there.
Most of it is right at once: chairs, friends, gate, shaft, last room and snail stand out, and one sees where to go.

| | What a child would misread | Picture | Whose |
|---|---|---|---|
| **1** | **THE CHANNEL LOOKS LIKE A FLOOR.** Behind the lone chairs the near picture shows wide, flat paving stones, right where he would land. From the flag no water is in view: sideways none at all, upright a strip of about 20 px at the bottom. He sees ground, lets himself down, and loses a heart | 1-channel-* | the painters: over the channel (x 2,160 to 3,112) no paving in the near picture; depth, mist, the shine of water. The water itself can't come higher: his lowest chairs would stand under it |
| **2** | **The water shows World 6:** a pale mirror with mangrove trees in it. No temple, nothing that says keep out | 2-water-sideways | ENG-W6MUD, already at it |
| **3** | **The flag in the arch is lost.** The painted cloth is wider than the gray one: it goes behind the pier, and a yellow glow is left in the gateway | 3-flag-in-the-arch | mine: the flag must stand elsewhere, or be drawn in front of the arch |
| **4** | **"Touch the door!" goes behind the STEP. sign,** sideways: "n the door!" is what is left | 4-door-line-behind-step | mine: STEP. further left |
| **5** | **Six petals under the ten glow into one yellow bar** over the foot of the wall, the brightest thing there. His first chair should be | 5-petals-under-the-ten | mine: fewer, or further apart |
| 6 | Small: upright, over the dip, the far picture ends in a smudged edge in the open sky, with a dark dash in it | 6-edge-in-the-far-picture | the backdrop's |
| 7 | Small: sideways the green frog sits right before the big fallen face, green too. He reads, but less than the others | 1-channel-sideways | nobody yet; a paler haze behind the channel (see 1) would cure both |

## After ENG-W6MUD's channel (3ebfa8349) and my three cures (12-24, afternoon)
Looked at the same way, both ways up, with the gray off.
- **1 and 2: CURED, and beautifully.** The channel is a deep drop into falling green water, sideways too (after-channel-*). Nobody would step down on it. The look down to the water that ENG-W6MUD offers for sideways: not needed; he has already seen the water's surface from the foot of his stair.
- **3: CURED,** the flag stands free between the gate and the second carving. For that the bank is 70 px longer, and all that follows moved with it as one block: no hop is different. **4: CURED** (STEP. 56 px further left and 40 lower: only to the left it went under the progress bar). **5: CURED:** three petals, evenly apart (a new word in the wall's row, `shakes: 3`).
- **8, NEW, the painter's:** the bank lies in a bluish pit's shade, and the lit flag is dull in it. protoArt.ts pitsOf takes the gate, which hangs in the air, for a pit's left side. World 5 and World 6 have the cure already; World 7 is not in its list: `kitWorld === 5 || kitWorld === 7 || skyHour()`. Tried in a copy: the shade goes, the flag shines (8-*). NOT put in here: it touches every level of World 7.
- **9, FOUND AND CURED HERE:** with its carved stone the terrace's end was no ground any more to be set back on. Whoever missed in the channel came back at x 1,435, before the dip. The clumsiest bot was lifted on in 2 of 14 runs, the child paid 1.2 hearts for 0.7. One word in lay.ts (`ground: true`), and a test that comes the way he comes. After it: 14 of 14, 0.7.

**The carvings** are still flat gray and white and shine out of the dark court. That is ENG-W6MUD's next; what each thing must say: PAINT.md, a to i.

NOT CHECKED: Easy with the gray off, frame time, any of it in motion.
