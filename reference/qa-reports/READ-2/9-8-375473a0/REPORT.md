# 9-8 Pell's Thread (toy w98p) at 375473a036, READ-2

Mon 12/28, 3:57 PM ET. **Not cold**: I have read this level twice before.

**NOT YET on this hash, by one point: the 45 s wait in the third room.** ENG-W5D says it is cured in c4a799bfd4; I have not played that yet. The rest is small. It is still the cleverest level in World 9.

| run | how | result |
|---|---|---|
| 1 | upright, Normal, whole, by touch, sloppy strokes (thumb lands up to 45 px off across and 75 px up or down, strokes 34 to 84 px, leaning up to 26 degrees) | to the finished cloth in 497 s of game time, 25 catches, no heart lost. The clock stood while I thought |
| 2 | sideways, Normal, by touch: the first two rooms of the whole, then the shaft, the first half of the run and the last ring opened from the menu | shaft: two starts ended in catches, then one clean in 12 s; run half and last ring at the first go. **Not the whole level sideways** |
| 3 | the stroke table, both ways up on the vines, by a script | below |

Where my 25 catches fell: the high lantern 5, the stair of flowers 6, the shaft 3, the cords 3, the two seesaws 4, others 4. Nearly all were my own hand.

## Worst first
1. **The spark stays away for 45 s in "It hangs behind me"** (still 1). He goes to the lantern and waits: right, and nothing comes. At x 1286 nothing at 40 s, there at 51 s; the same back at the gate (nothing at 37 s, there at 52 s). Only the knot glows faintly. This can stop anybody. *Sent at once; cured, says ENG-W5D, in c4a799bfd4.*
2. **"It does what I did." stands only on the test page** (still 2). The sentence comes with the first spark and stays about 4 s. It is written in src/toy/BehindToyApp.tsx, and I find no such line for 9-8 in the game's own list (dotLinesData.ts has only "Hold on. Let it come."). So Matt reads a sentence the shipped level may not have. Wanted or not, it should be decided.
3. **A single hop under the high lantern looks right and does not count** (still 5). "A hop for nothing": his head is inside the lantern, the spark repeats the hop, the lantern stays dark, and nothing says "too low". By the numbers it misses by one or two pixels (his hop rises 95 to 97, it wants 98). I hopped singly three times before I tried two. *Wish:* let the single hop count, or hang it clearly higher. "Two, and a ring" and the last seesaw hang theirs at the same height (from the code; not tried with a single hop).
4. **The stair of flowers cost me 133 s of the 497.** Both slips drop him a storey or back to the floor:
   - the upper bud hangs over the hole with the vine: hop under it a little too far right and he falls through (twice);
   - from the upper flower he must go up first and lean left only then. Leaning at once, he hits the edge of the stone and drops (still 4; twice).
   *Wish:* the ledge above a little shorter, or the flower a little further right.
5. **The top of the shaft: he meets it head-on** (still 3). After the fifth lantern the way out is the middle vine, and the spark comes along that same line. Caught there in both my first tries, upright and sideways, with four lanterns lit, and all the way down. Who climbs on to the vine's end first and then crosses is safe. Fair, and the third catch keeps the lanterns lit, which helped me at once. I would leave it.

## Can a first player tell that the spark does what he did a breath ago?
**On the test page yes; without the sentence I think yes, but later.** I cannot be a first player here, so this is a judgment:
- For it: the thread is drawn along his exact way, hops too, and the spark runs on it. The first floor asks nothing else. The first lantern lights just as the spark passes it.
- Against it: until the first hop is repeated it could be any fuse that chases him. And point 1 said the opposite: "I did it, and it does nothing".

## The thumb: which stroke made in time is lost?
Time = from the thumb landing (or from the start of its pull) until he moves.

| stroke | on a floor: hop | on a vine: up | on a vine: down |
|---|---|---|---|
| tap 0.12 s | nothing (not a hop) | nothing | not tried |
| 24 px in 0.12 s, lifted | **lost** | 0.12-0.14 s | 0.14 s |
| 40 px in 0.12 s, lifted, either half | 0.17 s | 0.09-0.10 s | 0.10 s |
| slow, 60 px in 0.5 s | **lost** | 0.19 s | 0.19 s |
| 50 px, leaning 15 / 25 / 35 / 45 degrees | 0.14 / 0.27 / 0.22 / 0.27 s | 0.09-0.14 s | 0.09-0.14 s |
| a resting thumb pulls 40 / 60 px | 0.17 / 0.13 s | 0.10 / 0.06 s | 0.10 / 0.06 s |
| second thumb 40 px while the first steers | 0.18 s | 0.18 s | **lost: he only goes sideways** |
| the steering thumb itself, 40 px | 0.14 s | 0.09 s | 0.09 s |

- Lost: on a floor a very short flick and a slow push up. On a vine only one: pulling down with the second thumb while the first steers.
- A quick, lifted flick hops as high as a held one.
- **Hopping over the spark** (lean, then flick): safe when he flicks with it still 89 px away, caught at 62 px. That is about a third of a second. Fair.
- One stroke each, straight and even, Normal; the vine table is the same both ways up. Ducking is not needed in this level.

## Best moments
The spark running round the pan and lighting wick after wick while he is already on his next lap (best-...jpg); the run up the tower, lanterns catching fire behind him; the bird sewn a little further in each window; the last ring.

Not looked at: Easy, sound, smoothness, the album in the bush.
