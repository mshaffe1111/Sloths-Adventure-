# ENG-CAM39 job 22: the carried screen faults at the shrine on shipped stages

Branch t-eng-cam42up. Code head **a5db1a0e1**, vs base **1c59a01d3** (job 21, accepted). Brief: the lead's job 22 message. Checkpoint
sent before the RED run (12:50 PM ET by this machine's clock); the lead ruled (a) and (c) yes, (b) dropped, the 3-8 dark shrine carried by the lead.

Each fault was confirmed on the real page first (m22.mjs: the exit unlocked, Pokey 160 px before it, 150 frames stepped, then held still;
LIVE=1 lets the game run so Dot can speak; SCORE=1 has him pick up a real petal so the score badge shows).

## (a) 3-8: the shrine off the screen at the open exit: REAL, fixed
- **Cause:** 3-8 is laid as one puzzle room over the whole stage (kit room box x 300..17140). At the exit the room's camera rules:
  engine.ts `kit.camFocus` and roomAim lean toward the part of the puzzle that matters now and keep only HIM in (keepHeroX), never the open
  exit. It was not the level clamp (camera x 16130 against its cap 16520). Upright and sideways the shrine was WHOLLY off the right edge
  (its middle at css 439 of 390 / 893 of 844), with Pokey pressed to the right side.
- **Fix (generic):** cameraFollow.ts EXIT_VIEW / exitViewX. Once the exit is open and not yet touched, and he is within 0.6-0.9 view
  widths of it (blended, never a jump), the aim keeps its gate (±110 px of its middle + 20 px air) in view with him. If both cannot fit, the
  aim stays his. A shut gate changes nothing; not in an arena. **A piece's own frame or focus wins** (camFrame / camFocus).
- After: the gate's right edge ~10 css px inside the screen, both ways (its middle css 320 of 390 / 774 of 844).

## (c) The score badge over "Touch the door!": REAL, fixed
- **Sideways** (3-7 after a pickup): the door's words came up into the HUD band and the "★ 100" badge covered their top half.
- **3-8 upright**: with its door off the screen, labelSafe.ts safeLabelX slid the words in from the edge; they floated, pointing at
  nothing, under the score badge.
- **Fix (generic):** labelSafe.ts **safeLabelY** (in-world words keep 6 css px under the HUD band, 112 sideways / 140 upright, read from
  the transform they are drawn under, as safeLabelX does the sides; never moves them up) and **anchorOnScreen** (words whose thing is off
  the screen are not drawn). Used by the plain shrine (sanctuaryDoor.ts) and World 5's door (w5Look.ts).

## (b) 3-7 upright: Dot's card over the shrine's words: NOT REAL on today's build, dropped
Live, Dot's line at the open door ("Do you hear humming? …") comes with Pokey 160 and 60 px from it: her card ends at css y 241 and the
words sit at ~323, clear under it; the card covers only the gate's lintel (stills/before-3-7-shrine-upright-live3000.jpg,
before-3-7-live60-upright-3000.jpg; m22-37live*.json).

## Counts
| check | result |
|---|---|
| RED on 1c59a01d3: doorLabel.test.ts + exitView.test.ts | 3/3 red: words' top at css 87 inside the band (112); an off-screen door still says it; "3-8 390x844: the shrine at x 16850..17030, the view 16130..16850" (red-1c59a01d3.txt) |
| plant: the exit keep off | exitView red (plant-exit-keep-off.txt) |
| plant: safeLabelY off | the band test red (plant-band-off.txt) |
| plant: anchorOnScreen off | the off-screen test red (plant-offscreen-off.txt) |
| exitView.test.ts | finds its stage by what it lays (the first whose puzzle room covers its exit: 3-8 today); 390x844, 412x915, 844x390 |
| camera + label tests whole, first run | 255/256: wantCamera job 7b (3-81 sideways: the calmed bat's frame pushed 7 px out by the exit keep); base passes it (camera-tests-first-run-1-fail.txt). Fixed: a piece's frame or focus wins |
| camera + label tests whole, on a5db1a0e1 | 256/256, EXIT 0 (camera-tests.txt) |
| tsc | 0 |
| touched vs 1c59a01d3 (4 chunks, 55 files) | 306 pass, 0 fail, every chunk EXIT 0 (touched-a5db1a0e1.txt) |
| lock vs the record on 1c59a01d3 | lock: 102/102 stages unchanged, EXIT 0 (lock-a5db1a0e1.txt, lock-record-1c59a01d3.txt) |
| drawcheck 3-7, 3-8, 1-1, both ways | PASS, EXIT 0 (drawcheck.txt) |

## Pictures (stills/): looked at
Sheets `m22-sheet-3-8-{upright,sideways}.jpg`, `m22-sheet-3-7-{upright,sideways}.jpg` (BEFORE left, AFTER right); every single still
as before-*/after-*.
- 3-8: before, the shrine off the right edge and its words floating under the score badge (upright); after, the gate in the view with him.
- 3-7 sideways: before, the badge over the top of the words; after, the words clear under it.

## Rough, plainly
- 3-8 is a dark stage lit only round Pokey: the shrine is now in the view but stands in the dark, its words dim under the dark veil, both
  ways. Upright, 3-8's room zoom also shows a big dark lower half. Carried by the lead (3-8's lighting), not this job.

## Lessons applied
Each fault confirmed on the real page before any fix (one was not real and is dropped with its stills); the causes read in the code, not
guessed; the room-over-exit stage found by what it lays; RED, a plant per fix; the camera tests whole caught my own regression (a piece's
frame), fixed at its root and every gate re-run on the new head.
