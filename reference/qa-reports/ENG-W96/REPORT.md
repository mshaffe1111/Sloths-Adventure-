# 9-6 in gray: "They don't want me. They want my mud!" (ENG-W9HEAT), Fri 12-25, third round. Work in progress: Matt's day ended here

`python3 tools/testlink/build.py --toy w96`, or `?fixture=w96` (stage 9-96). Rule: src/game/mudCoat.ts. Level: src/game/direct/coatHarness.ts. In no world's list.

**The idea in one line: little ones grab, big ones ask. Standing still beside somebody with the coat IS giving.**

## What I do not trust, worst first
1. **Does a child find out that standing still gives?** Nothing says so. Who runs past stands at the wall beside the big one, and gives as soon as he lets go. So it may still "happen to him" the first time. A push at the wall does not give, only a thumb that has let go.
2. **The choice in place 3 is clear, not hard.** The shelf way has petals, less way and no greedy one. The low way has only the other big one who wants a coat too. Kindness is its whole pull.
3. **Who has understood is through in about 40 s,** a child in 45 to 60 s, not over 60.
4. **Hearts:** a bare bump by a little one is the only thing that costs one, and it happened once in fourteen plays. The level may be too kind now.
5. The camera on the hand-over holds all three within an upright picture (440 px) while Pokey is there; who runs straight off for mud leaves it before the end.
6. The shorts and the coat in his paw are drawn over a painted pose, stand-ins. No real phone, nobody has heard it.

## SCOUT-W7's cold read and the lead's rulings (4:12 PM), one by one
1. **He can give.** Beside anybody hot without a coat, big, little or tired, he stands still 0.8 s; from 0.2 s on he holds it out, a little coat with ears; they take it. He moves: it is his again.
2. **The shy look comes first.** Every big one sits there without a coat, scratches an ear, looks sideways at him. None of them pops out, takes or hurts any more.
3. **Easy:** a greedy one who gets nothing stays up, paws out, till Pokey is 230 px away. Tested with a thumb that only holds right.
4. **The hop over the little one's grab** is asked for from place 2 on, on the way to a big one who needs the coat. (The plank over him, from my second round, is out again: it took the hop away.)
5. **Without mud** the big one sees two empty paws, his ears hang. No blow.
6. **Place 3 is a choice:** two big ones. The first is under the shelf: high and short, with petals. The other is under the ledge: low and long, more mud, hot ground, a greedy one. Whoever gets none looks after him.
7. **Upright the hand-over is inside the picture** (tested: 440 px at most). The ledge forgives: 218 high, not 252, and the second hop may come 0.1 to 0.6 s after the first (tested on all four, both settings); still out of reach without him. Mud is one hot stretch away everywhere.

From the list before that: drying is out; he steps aside, looks at his shorts, then at us; shade is dark, in the shape of who makes it; Easy costs no heart.

## Found by the page and not by the tests
Three page plays failed sideways, 230 s in the same place, while every test was green: with a running double jump the finger flew over the sleeper, to and fro. The hand was clumsy, but the level had asked for it: his back was 106 high, and one hop does not quite reach that. Now it is 98, one hop gets on to him (tested), and the ledges came down with it.

## Measured
The built page, a finger on the glass, each upright and sideways, all to the door:

| thumb | Normal | hearts | Easy | hearts |
|---|---|---|---|---|
| has understood | 40 to 48 s | 0 | not on the page | |
| child | 62 to 63 s | 0 | 56 to 64 s | 0 |
| late | 54 to 58 s | 0 and 1 | not on the page | |
| holds right, lets go only at a wall that has stopped him | 62 to 66 s | 0 | 67 to 69 s | 0 |

- On this code: 9-6's own tests, the four thumbs without a page, the heat, the piece hook and piece sounds, the CI list, Easy's hearts: 74 of 74; tsc; the generality check.
- levels.test.ts, every direct level, sound, hero: 747 of 747, before the last change of heights and of my test hand (only 9-6's own files changed since).
- Not run: the full list, the draw check, the lock.
- Planted faults that turn a test red: giving without standing still; Easy's greedy one not waiting; the tired one not taking; the greedy one noticing him too late.

## Turnover (for whoever goes on tomorrow)
- **All eight rulings of 4:12 PM are in** (seven above; the eighth was the time). Nothing half done lies about.
- Next: SCOUT-W7 reads it cold once more, and then Matt's page. Ask them: did you give the first coat on purpose? Did you see that the one you passed by looks after you?
- The join: ART-W6 has painted hot ground on 9-1's branch (807863ca7). One clash in heatArt.ts, drawPatch: keep their `if (inW9('ground')) { drawShadeW9(...); return; }` first, then my `heart()`.
- To be painted when the gray is done: ears in the ash, the grabber, a big one sitting, sad, putting it on, asleep, walking with it, the tired one, the coat in his paw, the mud, the paw, the shorts.
- To play it by program: `node tools/testlink/coatplay.mjs <folder> [easy] [--who knows|child|late|never] [--upright | --sideways]`.
