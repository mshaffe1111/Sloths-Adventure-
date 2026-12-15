# ENG-CAM39 job 16: the thing a want waits for is easy to find (3-9's pangolin pup)

Branch t-eng-pup (from e0b7ba89a). Code head **97199bd24**, accept `--kind engine --base e0b7ba89a`. Brief
reference/handoffs/briefs-1214/eng-cam39-j16.txt; Matt's screenshot reference/qa-reports/matt-3-9-mum-1001pm.png.
Started 10:18 PM ET, report finished 11:05 PM ET (budget 1 h, stop 1 h 30). The look was approved by the lead at 10:33 from the pictures.

## What it does (generic: every `gives` row, an item its room's KEPT trader wants; no stage id)
1. **The glow** (puzzlePlay.ts drawBack, `wantedThing`): while the thing lies, the pickups' own warm ring behind it (readable.ts
   drawAura 'take', ring 1.35x its half-size) and a gentle bob (2.5 world px, 0.6 Hz). Gone the moment he picks it up; never on a
   puzzle room's answers (Matt, 2026-10-29: "nothing marks the answer").
2. **The edge marker** (edgeMarker.ts thingMark / drawThingMark; engine.ts drawThingMarks): while the want waits, he is in its room
   (the row's x0..x1) and the thing is off his screen (its whole body) and not carried: the spooked little one's amber marker at the
   edge on its side, at its height, with the thing's own painting in the ring (KitPlay.drawThingIcon). Clear of the HUD's band and the
   pad's (edgeMarker's CLEAR_TOP / CLEAR_BOTTOM) and of Dot's card (dotCardHit.ts cardTrail: it steps up or down the edge, and shows
   none where no clear spot is). The kit lists the waiting things (KitPlay.wantThings); given, a thing is no longer listed.
3. **The pup's size**: drawn 26 x 14 world = **0.16 of Pokey's height** (89), about 12 css px tall on an upright phone. Now **52 x 28
   lying = 0.31 of him** (a baby beside the mum's 90 x 36), its file 105 x 57 so the bake stays sharp; **33 x 24 carried** (1.5x: at
   2x it covered his face, looked at and changed). w39Art.ts ART39; the pickup box does not change; the end parade's pup (friendsArt.ts,
   its own sizes) does not change.

## Counts
| check | result |
|---|---|
| real page RED (e0b7ba89a) -> GREEN, 3-9 layout 1, both shapes (measures.txt, measures-green-with-delivered.json) | by the mum: pup on screen no, marker no -> marker yes. On the bank: glow no -> yes, marker no (pup on screen). Carried: none, none. Delivered (the real pick up, then a tap at the trader): pup gone, no marker, no glow |
| wantThing.test.ts RED on e0b7ba89a | cannot load (no thingMark), EXIT 1 |
| plants: the marker never shown / the glow never drawn | 1/3 and 2/3, EXIT 1 each (reverted) |
| GREEN: wantThing + edgeMarker + pangolinLane | 12/12, EXIT 0 |
| tsc / generalitycheck | 0 / PASS |
| touched vs e0b7ba89a, chunked (4 chunks, 55 files) | 359 tests, 359 pass, 0 fail, every chunk EXIT 0 (touched-97199bd24.txt) |
| lock vs the record on e0b7ba89a | lock: 102/102 stages unchanged, EXIT 0 (lock-97199bd24.txt, lock-record-e0b7ba89a.txt): drawing only |
| drawcheck 3-9 both ways | PASS, EXIT 0: land 130 sites, port 137; one note, shrunkOver2_5x 5.38 at x 2925, reported, fails over 32 |

## Stills (stills/): looked at
- sheet-upright-before-top.jpg, sheet-sideways-before-top.jpg (columns: by the mum, on the bank, carried): before, by the mum nothing
  says where the pup is (Matt's screen); after, the amber marker at the right edge with the pup in its ring. On the bank, before, a
  small dark pup by his foot; after, twice the size in a warm ring. Carried: nothing extra; the curl in his arms, his face clear.
- sheet-delivered-after.jpg: after the give, no pup, marker or glow left. The mum is not in that frame (the trade happens at her
  trader's spot, x 4800, the lane's start).

## Rough, plainly
- The marker is drawn on the game canvas, under the HUD: it is not tappable (as the spooked marker).
- My first "delivered" try stood him at the mum's own x (5650); the trader is at 4800, so the tap set the pup down and it glowed again
  by her (correct for a dropped pup). Shot again at the trader: delivered.

## Lessons applied
Pictures first, approved before the gates; a rule kept to the want's own rows (Matt's "nothing marks the answer" for puzzle answers);
measured on the real page both shapes; chunked accept runs from the start; df before the long runs; at most 2 scratch worktrees.
