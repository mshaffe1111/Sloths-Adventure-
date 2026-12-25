# 8-1, second look (DIRECT-58, Fri 12/25)

`ea5961a67c03f6cfef86d40d5a5a3d3616b9c847`, the built page `--toy w81p`, upright, Normal, my own touches, start to door (294 s, about 12 falls and 2 on purpose). Sideways: ENG-W5T's own program in the game, I looked at its pictures. Game changed: nothing.

Cured: night too soon (same run, fall and return: still sunset); the last light (a beam); the throw (the leaf holds 0.8 s and more on Normal, the line comes at the third miss); the star; the board sideways.

New or left:
1. **The last light can be missed altogether** (picture 1). The last road counts as reached only at x 12667 to 12857 (`sunPiece.ts`, `trees.forEach` with `t.w ?? 150`), the light lies at 13112. I landed beyond the stretch: no light, no bird, all leaves shut, and the fall put me back at the second moss.
2. Sky shows through two smooth bites between crown and trunk of the hollow tree (picture 2).
3. On the page the vines are bare ropes; in the game they have leaves (picture 3, left).
4. Upright at night a dark band with a straight, blurred lower edge lies across the top (picture 3, right).

Limits: the game's clock stood still while I looked; no sound; a browser, not a phone; Easy not played.

# Third look, the end of the road (Fri 12/25)

`4f18e0de01c5031ac10d04085fd8fa64632ff4c6`, `--toy w81p`, Normal, once upright and once sideways, both to the door. ENG-W5T's program climbed to the last leaf; from there on my own touches. For that I built the page once more with the engine reachable from outside (one line, not kept, not pushed).

Cured: he lands at x 12883 (past the old limit 12857) and the light and the bird are there; run past, fall, and he is back on the same road at sunset; night, star, bird, fireflies and door all follow (pictures 6, 7). No sky under the crown, leaves on the vine (picture 5), no dark band.

Not tried by me: Easy; the long bough where the shadow wakes; landings other than 12883; sound; a phone.

# Easy, whole, sideways, and the long bough (Fri 12/25)

Same hash `4f18e0de01c5031ac10d04085fd8fa64632ff4c6`, `--toy w81p`, all by my own touches (the page built with the engine readable from outside, to read positions and falls; not kept, not pushed).

- **Easy, sideways, start to door: about 3:10, 2 falls.** One at the lip before the long road (x 7310: I waited too long on the leaf), one off the last road (I jumped before the bird had opened the leaf). None on the tall stalk (4 there on Easy at `300f2d6ab3`).
- One throw jumped a blink too early (the tall tree with the tied leaf, x about 6600): it cost nothing, he landed on the next tree. That find I have still not reached.
- **The long bough, Normal, sideways:** first touch at about x 3107, past the old limit 3045. The shadow wakes, he looks back, the leaves fold; run off its left end, he is put back on it (x 2950). Picture 8.
- **To look at:** at x 13046, at the edge of the last light and already lit by it, he stood 5 s and nothing happened (picture 9). It counts only within 60 px of x 13112 (`sunPiece.ts:101`, `SUN.end.half` + 14); he stood 66 away. At 13061 and 13072 it worked. The same happened in my first play at `300f2d6ab3`.

Not tried: sound, a phone, the long bough on Easy.
