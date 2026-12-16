# ENG-CAM39 job 15: Dot's tip card never covers the story

Branch t-eng-cam41. Code head **9c482c0cc**, accept vs base **a5420cb6e** (= job 14b's 575099f29 merged --no-ff with t-eng-w4base
0597afad6; its diff vs 0597afad6 only this line's files; one conflict, the generated inventory w4.json, re-emitted from the merged catalog).
Brief reference/handoffs/briefs-1214/eng-cam41-j15.txt. Started 9:27 PM ET, report finished 10:09 PM ET (budget 40 min, hard stop 1 h = 10:27).

## The two cases and the fix
1. **The story panel** (4-84 sideways: "A f... drifted down out of the mist" under "Flick up, keep your thumb on the glass."): Dot's
   layer (.dg-root, z 34) is over the panel's (z 33), and nothing told her a panel was up. Now the engine sets **GuideView.storyPanel**
   while a panel holds play, and **DotGuide** makes her tips WAIT: no line starts (the hold the HUD goal card uses), and a card already up
   is hidden at once in the frame the panel comes (**dotGuide.css .dg-root[data-story]**: no 0.3 s fade over the words), its guide clock
   still, and shown again as it was when the panel closes: it is not dropped. The panel is also a never-cover keep-out
   (**StagePanel.tsx data-hud-keepout**, read by DotGuide's safe area as the HUD's pieces are, placeBubble's 1e7).
2. **The drifting feather** (4-84 upright: the card over the feather mid-drift): a generic hook, **StagePiece.guideWants**: a piece pushes
   the boxes of what the stage is about right now; **pieces/featherPiece.ts** pushes each drifting feather's box turned to its tilt with
   FEATHER_KEEP 8 world px of air (none before it lets go, none once it lies); the engine adds them to GuideView.wants, 12c's `must` set.
   Generic: no stage id.

Not kept: stepping the card aside with its fade (one sample over the panel, each shape); clearing and pushing it back (the queue counts
a card up its minimum time as heard: it never came back).

## Counts
| check | result |
|---|---|
| real page RED -> GREEN (measures.txt; 4-84, every 100 ms) | panel overlap upright / 844x390 / 780x360: 29619 / 10595 / 13851 px^2, her card up on every panel frame -> 0 / 0 / 0, no card frame. Feather overlap upright: 2263 (6 of 43 frames) -> 0; sideways 0 both |
| the tip waits, not dropped (m15back.mjs) | the same "Flick up, keep your thumb on the glass." card back 72 / 2 / 18 ms after the panel closes |
| dotStoryPanel.test.ts (real engine, both settings) RED on a5420cb6e | cannot load (no FEATHER_KEEP), EXIT 1 |
| plants: the feather's box off / storyPanel never set | 0/2 and 0/2, EXIT 1 (reverted) |
| GREEN: dotStoryPanel + featherRow + featherArt + stagePanel + shelterCamera | 26/26, EXIT 0 |
| tsc / generalitycheck | 0 / PASS |
| touched vs a5420cb6e, chunked (5 chunks, 68 files) | 516 tests, 515 pass, 0 fail, 1 todo, every chunk EXIT 0 (touched-9c482c0cc.txt) |
| lock vs the record on a5420cb6e | lock: 102/102 stages unchanged, EXIT 0 (lock-9c482c0cc.txt, lock-record-a5420cb6e.txt) |

## Stills (stills/): looked at
- The panel moment, all three shapes (before/after-panel-*.jpg; sheet-panel-*-before-left.jpg): before, her card lies over the panel's
  words; after, the line reads whole ("A feather drifted down out of the mist, as long as Pokey's whole arm."), nothing over it.
- The feather mid-drift, all three (before/after-feather-mid-drift-*.jpg; sheet-feather-upright-before-left.jpg): upright, before, her
  card sits where the feather drifts; after, her card is above it and the feather shows whole.

## Rough, plainly
- While a panel is up her tip is gone from the screen entirely, even where a corner of the screen is free. The brief's law reads "with no
  free spot the tip waits"; I made it wait whenever a panel is up (play is held; a tip there is noise), the stricter form. Say if a free
  spot should take it instead: the panel is already a never-cover keep-out, so that would be one condition.
- The tip comes back the instant the panel closes (2-72 ms): no breath between the story and her card.

## Lessons applied
Measured on the real page before and after, in every shape; tried the queue's own aside first and dropped it when the page showed the
tip lost; chunked accept runs from the start; df before the long runs; at most 2 scratch worktrees.
