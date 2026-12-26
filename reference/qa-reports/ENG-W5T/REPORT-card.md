# ENG-W5T: Dot and her card are never over him (12-23)

**For the player:** Dot's card and Dot herself no longer lie on Pokey, on what can hurt him, or on the thing the card is about. At the door she is beside him.

## Why it happened, and the cure (all in the guide's drawing; no level touched)
| seen | why | cure |
|---|---|---|
| 5-7 upright f1736: the card across him on his vine | it was placed clear, but slid there in a straight line, over him | `dotRoomEase.ts` `hopPast`: a way that crosses him, what is live, what the line is about or his next foothold is not slid; the card fades in at its new place |
| 5-6: the card over the butler who pours | the same slide | the same |
| any level: he comes against a card that is up | it was moved at most twice a second | checked every frame. `nudgeClear`: it gives way a few px; if that is not enough it goes to the nearest clear place, behind him or on the earth too |
| 5-8 sideways: on the moonflower's head and the next lily | neither was known as a thing to keep off | `w5Moon.ts` `guideLive`: the head, open or shut, and every step near him, there or not |
| the door, and vines: Dot on his face | her place was a spot on the SCREEN, and he moved under it | `dotGuidePerch.ts` `besideSpot`, `easeAside`: she moves aside; `flyLift`: she flies over him. At the door: at his chest, on the side he came from |
| 3-3 sideways: a card on the door's green words | my own first cure did this | at the door those words are kept clear too (`cardKeeps`) |

## Counts: every frame of a whole play to the door, on the built page (kid, Normal, seed 3), upright and sideways
| stage | card on him | Dot on him | card on what is live | card on what it is about | card on his next foothold |
|---|---|---|---|---|---|
| 5-1 upright | 22 -> 0 | 200 -> 0 | 0 -> 0 | 0 -> 0 | 21 -> 0 |
| 5-1 sideways | 45 -> 0 | 0 -> 0 | 29 -> 0 | 0 -> 0 | 68 -> 19 |
| 5-2 upright | 26 -> 0 | 39 -> 0 | 17 -> 1 | 0 -> 0 | 48 -> 4 |
| 5-2 sideways | 35 -> 0 | 5 -> 0 | 29 -> 0 | 0 -> 0 | 55 -> 17 |
| 5-3 upright | 22 -> 0 | 64 -> 0 | 0 -> 0 | 34 -> 0 | 27 -> 1 |
| 5-3 sideways | 31 -> 0 | 0 -> 0 | 0 -> 0 | 48 -> 0 | 48 -> 21 |
| 5-4 upright | 12 -> 0 | 143 -> 0 | 0 -> 0 | 0 -> 0 | 19 -> 0 |
| 5-4 sideways | 19 -> 0 | 142 -> 0 | 0 -> 0 | 0 -> 0 | 39 -> 11 |
| 5-5 upright | 33 -> 0 | 130 -> 0 | 0 -> 0 | 42 -> 0 | 13 -> 2 |
| 5-5 sideways | 34 -> 0 | 71 -> 0 | 0 -> 0 | 25 -> 0 | 61 -> 0 |
| 5-6 upright | 3 -> 0 | 216 -> 0 | 0 -> 0 | 0 -> 0 | 9 -> 1 |
| 5-6 sideways | 51 -> 0 | 71 -> 0 | 57 -> 8 | 0 -> 0 | 129 -> 17 |
| 5-7 upright | 35 -> 0 | 328 -> 0 | 24 -> 0 | 25 -> 0 | 37 -> 2 |
| 5-7 sideways | 43 -> 0 | 112 -> 0 | 0 -> 0 | 11 -> 0 | 53 -> 0 |
| 5-8 upright | 17 -> 0 | 242 -> 0 | 56 -> 0 | 0 -> 0 | 27 -> 1 |
| 5-8 sideways | 54 -> 0 | 108 -> 0 | 531 -> 0 | 0 -> 0 | 61 -> 0 |
| 5-9 upright | 15 -> 0 | 232 -> 0 | 106 -> 1 | 7 -> 0 | 12 -> 0 |
| 5-9 sideways | 7 -> 0 | 0 -> 0 | 145 -> 0 | 0 -> 0 | 0 -> 12 |
| **all 18 plays** | **504 -> 0** | **2103 -> 0** | **994 -> 10** | **192 -> 0** | **727 -> 108** |

Frames looked at: 106420 before, 106418 after.

- How: `tools/testlink/cover.mjs` writes each frame down, `card-count.py` counts. "Live" has the moonflowers and lilies in it, on the old build too. Tables: `logs/card-counts.txt`.
- Next foothold = the very spot he lands on within the next 1.5 s.
- What is left: 5-6 sideways, x 13,857 to 13,921, 8 frames as its card ends (the lead: leave them); 1 frame each in 5-2 and 5-9 upright. The next foothold: 108 frames, nearly all sideways, where the screen is low; 5-9 sideways went from 0 to 12.
- Reading: a line stands still in one place 3.6 s on average, 3.5 before. Lines never still long enough to read (0.6 s and 0.25 s a word): 48 of 236, 66 of 232 before.

## Checks
Source `512f90e90df3f92f87d011aca5853f437d2d6409`, on the join `07239fcd281a67324950efb41f89444f150121a7`.
- `dotAside.test.ts`: 13 of 13. The slide, the crossing flight, Dot's old place and the two old card places are each shown to fail inside it. Tests that touch the guide and all World 5 levels: 725 of 725.
- tsc clean; generality PASS; drawcheck PASS on 5-8 and 5-6, both shapes, run alone (`logs/drawcheck-card.txt`).
- Lock: 102/102 stages unchanged, 3264 builds, on my first commit (5b0aa066b); 5-7, 5-8 and 5-9 again on d1ba9d933, 3/3, 24 builds. Not run again after the join and the door's words: those touch no stage of mine.
- The plays: 3-3 and 5-7 on this source; the other "after" plays on d1ba9d933, before the join and before the door's words were kept clear.

## Stills, before left, after right
`pics-card/`: 5-7, 5-6, 5-8. `pics-door/`: 1-1, 3-3, 4-9, 5-7, both shapes.
- In 3-3 and 4-9 Dot is not out at the door in these plays, so those two show only that nothing there got worse. She is out in 1-1 and 5-7.
- 1-1 is set down 900 px before its door with the goal met (its recorded play did not fit the page's layout).

## Not done, and slips
- The lead's upright still of 5-6 (x 6,180) did not come up in a child's play, seed 1, on this base: the card stood clear before too. The proof is the same line sideways.
- Not played: Easy, other seeds, worlds other than 5 (but for the doors). Where nothing on the screen is clear the card may still cover the way ahead.
- I called w5MoonStamp's red "a busy machine" after re-running another file. It was red on the base every time, alone: four pools, a test that said three. The join has its cure.

## 5-9 sideways again, on the J9 set (12-23, 1:04 PM ET)

Built page of `42ee15427db402668c6e48de9d65765cf2d5ad6e` (ENG-W5JOIN's 700680beb and one test), Normal, seed 1, sideways, door reached by both, drift 0 px.

| play | frames | card up | on him | on something live | on its subject | on his next landing | card jumps |
|---|---|---|---|---|---|---|---|
| kid | 6,435 | 1,554 | 0 | 0 | 0 | **0** | 13 |
| adult | 4,548 | 1,365 | 0 | 0 | 0 | **0** | 7 |

My earlier count on the old 5-9 had 12 frames on his next landing. The level has moved since, so this says today's 5-9 is clean on these two plays; it does
not say the old place was cured in the engine.
