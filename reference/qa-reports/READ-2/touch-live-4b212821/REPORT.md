# The whole-game touch, BEFORE half: NOT FINISHED

READ-2, Mon 12/28, 8:14 PM ET. Live game, main 4b212821e6 (0.10.29), Normal, upright. Stopped on the lead's word at 8:13 PM. Raw rows and the script only: no conclusions yet, and nothing of the AFTER half.

## Done and left
Each place has 34 strokes, three tries each. They run in the same order everywhere: press, tap, flicks up, slanted short strokes, sloppy landings, resting thumb, second thumb, pulls down.

| Place | Level | Rows done | Left |
|---|---|---|---|
| On the ground | 1-4 | **34 of 34** | nothing |
| Before the cloth | 5-6 | 14 | sloppy landing, resting, second thumb, all pulls down |
| Riding the head | 7-4 | 13 | the same, one slanted flick, and the club itself (which press in time is still a hit) |
| In the fight | 4-10 | 12 | the same, two slanted flicks |
| Hanging in a gap | 8-7 | 10 | the same, all four short and slanted flicks |
| Swimming | 6-1 | 10 | the same as 8-7 |
| On a vine | 1-4 | 9 | the same, and the slow flick up |
| On a rope | 3-5 | 6 | the same, and every flick up but the clean one |
| Hanging from a root | 6-1 | 0 | all; the place is found and he hangs there |

**So the pulls down, the resting and the second thumb are measured on the ground only.** For pulls down on the rope, the vine, the gap, the cloth and the club the older table still stands (down-live-4b212821), taken with other strokes.

## How to go on
1. A checkout of the hash, its node_modules, and `npx vite --port 5390 --host 127.0.0.1` in it.
2. For each level: `PW=<checkout>/package.json node script/page.mjs <port> u <level> 5390`, and wait for "ready".
3. `python3 script/run.py <port> <place> <out.json>`, places by name in script/rows.py (`head` runs the club too). About 70 s for a place run alone.

The strokes, seeds and steps are fixed in the script, so the AFTER half is the same three steps on the other hash. **Not written yet:** the one command that does all of it, and the one that puts before and after side by side. That a second run gives the same rows is not checked. `run.py` starts a place from its first row, so an unfinished place is run whole again.

## Reading a row
`hop 153 u97 d0 x0`: he hops 153 ms after the thumb lands (for a resting or second thumb: after its stroke begins); 97 px up, 0 down, 0 sideways. `-`: he does nothing. One try of 9 on the rope's taps says NOT THERE: he was not on the rope yet, do not count it. The .txt and .json of a place may differ by a row, cut off as I stopped them.
