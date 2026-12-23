# ENG-W6STROKE: his climb paints the picture (World 6, piece 15; toy 6-83)

STATE: built, accepted by the lead (10:52 AM), proven but for the last tests. NEXT STEP: read the counts of the tests that import a file I touched; tell ENG-W6A the hash.

## What it is
The level starts as ink on bare paper. Paper lies over the forest, and his line takes it away: the forest shows in soft holes round the way he took, in the
hour he has climbed to (violet at the foot, gold at the door). Behind him runs one brushstroke, wide by how he moves. A fall leaves a blot. At the door the
whole climb is on one screen, his line paints itself again and he runs up it; a tap ends it. The row and its limits: `LEVEL-BUILDER.md`.

## What changed
| File | What |
|---|---|
| `src/game/stroke.ts` (new) | the row, what is refused, the numbers, his line, where the paper is solid |
| `src/game/strokeArt.ts` (new) | the paper sheet, the ink made from the paint, the brush, the blots, the look back's picture |
| `src/game/pieces/strokePiece.ts` (new) | runs it |
| `src/game/direct/strokeHarness.ts`, `tools/inspect/strokeBots.ts` (new) | toy 6-83, its bots |
| `src/game/engine.ts` | the forest under solid paper is not drawn (`behindTrunk`); no overlay over paper; `colourAt` for other pieces |
| `src/game/direct/lay.ts`, `stageGenerator.ts`, `pieces/index.ts`, `stagePiece.types.ts`, `threadFixtureStage.ts` | the hook lines, marked ENG-W6STROKE |
| `src/game/stageBackdrops.ts`, `src/assets/backdrops/w6gold-*` | the toy's sky: ART-W6's four strips, byte for byte (0.8 MB) |

## The cost
Every frame walked in turns with the same climb without paper (pairwalk d2e19ce6; in my copy the page is also told which way to open). A software renderer:
read one against another, never the ms alone. Three ways were measured; the lead chose B at 10:53 AM and A and C are out of the code (they stand at e50aad3f).
| Middle / p95, ms | Upright | Sideways | Screens drawn, worst (limit 7.5) |
|---|---|---|---|
| no paper | 19.9 / 35.5 | 19.5 / 35.5 | 4.65 |
| B soft holes, first look | 18.7 / 33.9 | 17.7 / 31.8 | 4.57 |
| A by storeys | 15.8 / 29.2 | 15.8 / 30.9 | 3.85 |
| C a band of wash, no forest (first run, its own no paper 21.3 and 21.2) | 15.7 / 27.8 | 13.6 / 25.9 | 2.52 |
| **B, the finished look** (its own no paper 18.8 / 30.4 and 18.8 / 31.4) | **18.0 / 29.8, 0.96x** | **17.4 / 29.1, 0.93x** | 4.46 |

The look back (each frame timed alone): middle 17 ms upright, 15 sideways; its first 20 frames, fading in over the climb, 31 and 26, the worst single one 53 and 67
(the frame that makes the picture, once, with other work on the machine).
Why it is no dearer: over paper the screen's own leaves, fireflies and dark edge are left out. Without those the climb with no paper is 12.9 and 12.6.
MEMORY: paper 1.2 MB, ink and paint of the roots 8.5, his line 21 KB (an hour of climbing cannot make it bigger), the look back's picture 4.1, made at the door.

## Proof (code c31655fd1b681a0b07799c7677772f99184e7e9e; logs in `logs/`)
| What | Counts |
|---|---|
| Bots, touch, seeds 1 to 12, both settings | 108 of 108 at the door (`bots-c31655fd1.txt`) |
| A skill turned off | none exists: the piece asks nothing of him, and makes no new move for the shared hand |
| Planted faults | 21 of 21 turn a test red (`planted.txt`; one was missed at first and its test made stricter) |
| Lock against 9f774e55a, 16 layouts, both settings | 102 of 102 stages unchanged (`lock.txt`, on add45427f; after it only the drawing and a test changed) |
| Own tests | 12 of 12 |
| tsc, generality, artcheck | clean, 24 literals of 24 known, PASS |
| drawcheck 6-83, both shapes, bare and coloured | PASS, PASS (4.46 screens at the worst, limit 7.5) |
| Tests that import a file I touched | 261 files, running; the counts go here |

## Stand-ins for ART-W6 (one lookup: `strokeArt.ts` INK_FRAMES; painted in colour only, the ink is made from the paint at load)
shelf 280 to 370 wide; arch the same, about 220 tall; plank the same, about 110 tall; climb 44 wide, an 85 px length that repeats. Paper and blots stay in code.

## Rough, or not done
- The stand-in roots are cut straight across at the foot. On bare paper it shows.
- Close up, a small notch where the parted bristles meet a landing.
- Held sideways, the whole picture at the end is a narrow scroll with Pokey about 45 px tall on it, bigger than he would be.
- A level opened again at a flag starts his line there: what lies under it is ink, in the look back too. His line is kept for one play only, as asked.
- Other pieces in 6-8 (liana, round root, branch, water) show in colour on the paper until each asks `colourAt` and draws its ink.
- Measured on no phone.

## Learned
A small sheet of paper laid over a big painting is cheaper than two paintings, and it can carry the hour's colour for nothing.
