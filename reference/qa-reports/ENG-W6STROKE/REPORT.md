# ENG-W6STROKE: his climb paints the picture (World 6, piece 15; toy 6-83)

STATE: finished. Code 9291ce52d9ecd639247f741d4b74eaaa27c0021c; the commit with this line adds only a test (the look back can always be left). Everything accepted by the lead. NEXT STEP: none of mine; DIRECT-68 runs its own four birds, and the look on a phone is Matt's.

## What it is
The level starts as ink on bare paper. Paper lies over the forest, and his line takes it away: the forest shows in soft holes round the way he took, in the
hour he has climbed to (violet at the foot, gold at the door). Behind him runs one brushstroke, wide by how he moves. A fall leaves a blot. At the door the
whole climb is on one screen, his line paints itself again and he runs up it, a low sun behind; a tap ends it. Lianas, claw roots and their stilts, the
creaking branch and the water are ink too until his colour reaches them. The row and its limits: `LEVEL-BUILDER.md`.

## What changed
| File | What |
|---|---|
| `src/game/stroke.ts` (new) | the row, what is refused, the numbers, his line, where the paper is solid |
| `src/game/strokeArt.ts` (new) | the paper sheet, the ink made from the paint, the brush, the blots, the look back's picture |
| `src/game/pieces/strokePiece.ts` (new) | runs it |
| `src/game/direct/strokeHarness.ts`, `tools/inspect/strokeBots.ts` (new) | toy 6-83, its bots |
| `src/game/engine.ts` | the forest under solid paper is not drawn (`behindTrunk`); no overlay over paper; `colourAt` for other pieces |
| `src/game/direct/lay.ts`, `stageGenerator.ts`, `pieces/index.ts`, `stagePiece.types.ts`, `threadFixtureStage.ts` | the hook lines, marked ENG-W6STROKE |
| `src/game/protoArt.ts`, `stageReady.ts` | World 6's own liana ends in a point and takes the stage's hour (live 6-1, 6-3, 6-7); made before play |
| `src/game/pieces/clawRootPiece.ts` | the claw root and its stilts ask for their ink |
| `src/game/stageBackdrops.ts` | the toy's sky, w6gold (ART-W6's strips) |

## The cost
**Against 4-3, the lead's bar of 1.2x** (code cdd5d911b; pairwalk, 2,940 frames a side; `logs/pairwalk-5-*.txt`):
| Middle / p95, ms | Upright | Sideways |
|---|---|---|
| 4-3 | 20.5 / 32.2 | 24.7 / 45.4 |
| toy 6-83 | 19.4 / 28.0, 0.95x | 19.4 / 30.1, 0.79x |
| 6-8 (DIRECT-68's level file at 12:18 PM on this code) | 17.2 / 28.6, 0.84x | 23.1 / 37.5, 0.94x |

Two things that table hid. On 6-8 sideways three single frames took 93 to 102 ms, where 4-3 has none over 85. CURED in ff3fd9511: the claw roots' pictures are made under the title card (43 MB on 6-8,
held from the start; before, the same amount built up as he climbed). Measured again with all of 6-8's beats: worst 63.8 ms, none over 85, 25.9 / 39.1 against 4-3's 24.8 / 39.8, 1.04x (`logs/pairwalk-6-sideways.txt`). And the stretch among the big trees (beats 6 to 9) is dearer than the whole: about 30 ms in the middle, walked by another tool with two pages open, so not to be set beside the table.
MEMORY added for the soft trees: 5 to 14 MB of half inked pictures while he runs among them, half of it let go when he stands.

The first measurements, before the finished look:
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

## Proof of the first whole hash (code c31655fd1b681a0b07799c7677772f99184e7e9e; logs in `logs/`)
| What | Counts |
|---|---|
| Bots, touch, seeds 1 to 12, both settings | 108 of 108 at the door (`bots-c31655fd1.txt`) |
| A skill turned off | none exists: the piece asks nothing of him, and makes no new move for the shared hand |
| Planted faults | 21 of 21 turn a test red (`planted.txt`; one was missed at first and its test made stricter) |
| Lock against 9f774e55a, 16 layouts, both settings | 102 of 102 stages unchanged (`lock.txt`, on add45427f; after it only the drawing and a test changed) |
| Own tests | 12 of 12 |
| tsc, generality, artcheck | clean, 24 literals of 24 known, PASS |
| drawcheck 6-83, both shapes, bare and coloured | PASS, PASS (4.46 screens at the worst, limit 7.5) |
| Tests that import a file I touched | 261 files: 260 green, 1 red (stageBackdrops, mine: the toy's sky in the levels' list; cured) |

## Proof since
| What | Code | Counts |
|---|---|---|
| Bots, touch, seeds 1 to 12, both settings | fe8f0cc0c | 108 of 108, no rescue |
| Bots, kid and adult, 6 seeds each | cdd5d911b | 24 of 24 |
| Draw check 6-83, bare and coloured | fe8f0cc0c, 174a5d623 | PASS, PASS |
| Lock against 5a02e1901, 16 layouts, both settings | 321923158 | 102 of 102 stages unchanged; after it only drawing changed |
| Stroke and claw root tests | cdd5d911b | 43 of 43 |
| **Bots, all five, touch, seeds 1 to 12, both settings (the expert plays Normal alone)** | ff3fd9511 | 108 of 108, no rescue, three paper birds over a floor with no way up among it |
| **Planted faults** | ff3fd9511, d5d6d643d | 45 of 45 red (two were missed at first, their tests made stricter) |
| **Lock against 769a23259, 16 layouts, both settings** | d5d6d643d | 102 of 102 stages unchanged; after it only the bird's drawing and a line's name changed |
| **Draw check, both shapes** | b96b5dcd3 | 6-83 bare PASS, 6-83 coloured PASS, 6-3 PASS |
| **Tests that import a file I touched** | d5d6d643d | 65 files, 65 green |
| Own tests, tsc, generality | 8816cd6b7 | 19 of 19, clean, PASS |
| Own tests, and the look back paused, gone on from, ended by a tap (`strokeBack.test.ts`, the real engine) | the commit of this line | 19 of 19, 2 of 2 |
| Bots, kid, grown-up and child, seeds 1 to 12, both settings, after the birds' rule was widened | 3af81b0fd | 72 of 72 |
| Lock against 769a23259 | 9291ce52d | 102 of 102 stages unchanged (`logs/lock-9291ce52d.txt`) |
| Draw check 6-83, both shapes, bare and coloured | 9291ce52d | PASS, PASS |
| The wider test list | 8816cd6b7 (209), 9291ce52d (51) | 260 files, 260 green |
| World 5's share: 5-8, seeds 1 to 12, both settings, for ENG-W5JOIN | 852382d71 | 108 of 108 |

## Faults found today, and what now stops them
| Fault | Root cause | What stops it |
|---|---|---|
| On a fresh page no root was ever drawn (DIRECT-68) | the check that makes late pictures read a function where it meant its flag, so it never ran | a test loads the sheets late; the fault planted turns it red |
| The forest floor showed through the water at the foot (DIRECT-68, the lead) | the bed is a floor, and floors were drawn on a paper stage | `direct/lay.ts` leaves a floor under the picture undrawn; a test; planted, red |
| The child needed help on the toy | lianas hung in gaps too narrow to swing over, a miss cost a storey, a creaking branch 1,000 px long | ledge under each, branch 260 px; in LEVEL-BUILDER.md |
| Steps where one length of a climbing root met the next | the same picture laid again, its two ends unlike | every second length is turned over, so each end meets itself |

| Hard squares where ink turned to paint on a big tree | each 40 px square was one flat mix | the paper itself is the mask; pictures that meet are made from one look at it and shown together; tests, planted |
| Clear water read as gray | the ink lay over every water | none on clear; a test; planted |
| My own rule put him back under the lianas for a fall from birds 800 px higher | it asked only whether a bird was above him | the birds must be the ones he left firm ground for; a test; planted |

## The look back, as the lead wanted it (12-23, 1:23 to 1:41 PM)
Nothing lies over it: no line, no hearts, no bar, no leaf (hud.css, while it runs). Brushed sides. Held sideways it goes up along the line with him, three quarters of the screen wide, and
is whole only at the last. He signs it. It can always be left: the app put away, the browser's back and Android's back button pause it where it is (all three end in App.tsx `pauseGame`,
because the screen is still 'playing'; the first two tried on the real page, Android's read in the code and tested there, not pressed on a phone); a tap ends it.
Pictures: `lookback-clean.webp`, `lookback-signed.webp`.

## The paper birds (DIRECT-68's wish, the lead's yes)
A step of folded paper that holds one breath, gets up and flies. Matt's rule on crumbled steps (2026-10-28) stands: it does not come back in view. The lead's ruling A: a fall from
them is a put-back, and all are whole again. Pictures: `paper-birds.webp`, `paper-birds-line.webp`. How to lay them: `LEVEL-BUILDER.md`.
NOT PROVEN here: DIRECT-68's own three birds on 6-8 with the child, the grown-up and Easy's child. They run it.

## Hanging pictures that end in a loop, world by world (the lead's question; only World 6's is changed)
| World | Its hanging picture | Shown |
|---|---|---|
| 1 | liana, a small loop with leaves at its end | live; Worlds 2 and 9 borrow it |
| 2 | its own rope, a noose | no, it borrows World 1's |
| 3 | tapers | live |
| 4 | a big coil | live |
| 5 | none of its own | |
| 6 | was a knotted loop; now runs out in a point | live |
| 7 | a hook, until its temple set is in (no loop there) | for a moment |
| 8 | a small loop | live |
| 9 | a swing seat | no, it borrows World 1's |
| 10 | a chain with a hook; its prop `w10-chain-17` ends in a ring | live |

## Stand-ins for ART-W6 (one lookup: `strokeArt.ts` INK_FRAMES; painted in colour only, the ink is made from the paint at load)
shelf 280 to 370 wide; arch the same, about 220 tall; plank the same, about 110 tall; climb 44 wide, an 85 px length that repeats. Paper and blots stay in code.

## Rough, or not done
- Close up, a small notch where the parted bristles meet a landing.
- Held sideways, the whole picture at the end is a narrow scroll with Pokey about 45 px tall on it, bigger than he would be.
- A level opened again at a flag starts his line there: what lies under it is ink, in the look back too. His line is kept for one play only, as asked.
- The leaves a liana hangs from stay green in every hour; only its strand takes the hour.
- In the toy the two narrow banks at the world's sides are the forest's own earth on the paper. 6-8 has none.
- A tree cut off at a storey is still clipped each frame on an ink stage (ENG-STEPFOOT's `stamp`); not seen in the draw check.
- The wood takes its colour up to a third of a second after the paper beside it opens.
- Measured on no phone.

## Learned
A small sheet of paper laid over a big painting is cheaper than two paintings, and it can carry the hour's colour for nothing.
Look a rule up before saying yes to a wish: I had promised a bird that comes back in 3 seconds, against Matt's own rule.
Look at a stage on its first load too: every still I took was of a page already warm, and the fault only lived on a cold one.
