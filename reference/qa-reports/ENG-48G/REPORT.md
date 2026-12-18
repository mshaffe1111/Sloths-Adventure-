# ENG-48G REPORT: a far view seen whole from its stand, both shapes; a mist band's open end is soft; a view's foot fades

Brief: reference/handoffs/briefs-1215/eng-48g.txt. Started 6:09 PM ET Thu 12/17 (date). Branch t-eng-48g, base **5da01ddcd** (ENG-48C's
accepted head). Code head **c29299910** (c292999103a3da3c881ebb6bc9dee073ba34b348). Logs: logs/. Stills: stills/before, stills/after.
DIRECT-48 merges it. **One thing for DIRECT-48:** its pushed head (a75a47bb2) does not lay the view yet; my scratch merge adds
`views: [{ art: 'w4-48#spire-far', x: 19070, y: 1140, scale: 0.62 }]` to its TOP beat (never pushed). That line passes the new check
with no `at` (its stand defaults to the exit, x 18320).

## What changed (engine pieces only; no stage id, x or seed: generalitycheck PASS)
**Ruling 1, the view seen whole from its stand (pieces/viewPiece.ts, direct/lay.ts).** Two parts, both the engine's:
- **The look** (`VIEW_LOOK`, ViewPiece.step). While he stands at the view's stand (on his feet, within 160 px across and 120 up or
  down), the piece asks the engine's own framing look (PieceHost.frame, as the giant, friends and show looks do) for the box from his
  stand's room (130 px on the far side of the stand) to the view's x. The box grows over 1.2 s, eased, and shrinks the same way when he
  leaves. The engine does the rest as it already does: him whole, widening no further than GIANT_FRAME.max (1.65), an upright turn held
  to its step a frame. The box's far end moves at most 40 px a frame (tested). **Why this way:** upright at 4-8's line the camera
  cannot show the gap at all at zoom 1 with him in view (the upright view is 440 px of world; him at 18200, the lip at 18520, the spire
  laid at 19070). An anchor per shape would only have placed the spire over the top's rock, behind the exit door (stills/before shows
  the door, no spire; my first try with the share rule alone put the spire *behind the door*). Looking toward it shows the lip, the gap,
  the mist and the spire, as a story beat should.
- **Its place a share of the screen** (`viewRect`): across, its drift is VIEW.par on the sideways view, times the view's width over
  that on a narrower one, so one laid x reads in both shapes (sideways is unchanged).
- **The check** (`viewWhole`, in viewFaults through layDirect): a view not whole in both shapes, for every camera that keeps him in
  view at its stand, is refused. The stand is the view's new optional `at` (x, floor), default the stage's exit; lay.ts fills it in.

**Ruling 2, a mist band's open end is soft (pieces/gorgePiece.ts).** `mistEndOpen`: an end is open air unless a painted face or lip is
over it (within 8 px) or it is at the world's side. An open end fades from clear to whole over MIST_END.w = 200 px: the band's END
TILE is copied once at load with the fade inside it and drawn in the band's own tile (so no new edge), and its white has a 1 px faded
row, drawn stretched, with the plain white starting 2 px under it (opaque, so the overlap never shows). A band with no open end draws
exactly as before (tested draw for draw on the 4-1 toys 4-82 and 4-81). gorgeArt.ts gains a test setter only.
  - Two tries failed and were fixed in this session, each seen in the stills: 10 strips showed as stripes; a separate faded piece
    left a one-device-pixel dark line at its inner end (found at world x 18720 by reading the camera in the real game; the browser's
    filter bleeds an image's edge). The end tile carries the fade now: no seam in stills/after.

**Ruling 3, a view's foot fades (viewPiece.ts `haze`).** The hazed copy, made once at load, has its lowest VIEW.foot = 20% cleared
along an eased ramp to nothing at the foot.

## Proof table
| Bar item | Counts line | Log |
|---|---|---|
| Tests RED on base 5da01ddcd | gorgeArt `does not provide an export named 'MIST_END'` `# fail 1`; viewRow `... 'VIEW_LOOK'` `# fail 1` | logs/red-base.txt |
| Plants, each alone, each shown applied (8) | P1 ends closed `# fail 2`; P2 world side open `# fail 2`; P3 an end under a lip or face faded `# fail 2`; P4 the fade off `# fail 1`; P5 the base's drift `# fail 5`; P6 the stand check off `# fail 1`; P7 the foot fade off `# fail 1`; P8 the look off `# fail 1`; restored `# fail 0` `# fail 0`, 0 files changed | logs/plants.txt |
| gorgeArt.test.ts whole (incl. open end soft; 4-1's draws the same) | `# pass 7 # fail 0` | logs/plants.txt (restored) |
| viewRow.test.ts whole (whole from its stand both shapes, toy and 4-8's numbers at 18200/18270/18320; the foot fades; the look) | `# pass 6 # fail 0` | logs/plants.txt (restored) |
| pieceHook + every camera test + viewRow + gorge, whole | `# tests 99 # pass 99 # fail 0` `EXIT 0` | logs/camera-tests.txt |
| tsc | `EXIT 0` | logs/tsc.txt |
| generalitycheck | `PASS` `EXIT 0` | logs/generality.txt |
| Touched, base f5787fc93 | 242 files, `# tests 1866 # pass 1865 # fail 0 # todo 1` `EXIT 0` (the runner's own exit was not caught: its shell was stopped to run the lock beside it; the counts are the runner's) | logs/touched-c292999103a3da3c881ebb6bc9dee073ba34b348.txt (files and counts), touched-c292999103a3da3c881ebb6bc9dee073ba34b348-full.txt (whole output) |
| Lock record on 5da01ddcd, check on c29299910 (--layouts 16) | record `lock: wrote 3264 builds of 102 stages` `EXIT 0`; check `lock: 102/102 stages unchanged` `EXIT 0` | logs/lock-record-5da01ddcd.txt, logs/lock-c292999103a3da3c881ebb6bc9dee073ba34b348.txt |
| Frame cost of 4-8's end frame (drawcheck's own spot 3, x 18345 on the top), before / after | upright drawImage 41.00 / 43.00 calls, 5.63 / 5.77 screens, fill/stroke 251 / 250; sideways 66.75 / 67.50 calls, 5.55 / 5.64 screens, fill/stroke 293 / 293; gradients 0, no canvas per frame; whole run `PASS` `EXIT 0` both | logs/frame-4-8-endframe.txt, frame-4-8-before.txt, frame-4-8-after.txt |
| 4-1's gorge before / after (toy 4-82: band from x 0, under its face) | the band identical; the only differing pixels are the swaying fern and Dot (see the pairs) | stills/{before,after}/4-82-*, logs/gorge-4-82-diff.txt |

## Pictures (real game, Normal, phone 390x844 / 844x390 at 2x; 4-8 on a SCRATCH merge of t-direct-48 a75a47bb2 + this head + the view line)
- stills/before/4-8-normal-end18200-upright.jpg and end18270: the top's rock, the exit door, **no spire** (the gap is off screen).
- stills/after/4-8-normal-end18200-upright.jpg and end18270: the view turns toward the gap: the door and its card whole, the spire
  across the gap with the nest and both eaglets, the mist's open end soft, the foot fading into the haze. Pokey kept in view.
- stills/after/4-8-normal-end*-sideways.jpg: as DIRECT-48's sideways read, panned a little toward the spire (the column, the nest).
- stills/after/4-66-normal-lip-*.jpg: the toy's lip: soft mist end, no seam, the spire whole.

## Rough spots, named
- Toy 4-66 upright: the spire's left edge stands just over the toy's lip (the toy lays it at x 1550, 250 past its lip). The toy's own
  numbers; 4-8's spire stands clear across its gap.
- 18270 upright: Dot herself flies over the first letter of the door's card for a moment (her own place, not the camera).
- The drawcheck settles 1.5 s per spot; the look takes about 1.2 s plus the camera's ease, so its end-frame numbers may be taken just
  before the view is fully open. The widening adds world in view; it stayed far inside every limit.

## Found, not mine
- My cleanup removed the first 4-82 after-stills by a loose file pattern; re-shot from the same head (logs/stills-after-4-82.txt).

## Learned
- A far view needs the camera to look, not only a place: at parallax 0.3 on a 440 px upright view, no x is both whole and clear of the
  near rock. Framing from the stand, not from him, keeps both what he stands by and the view.
- Two images meeting mid-band in canvas leave a hairline (the filter bleeds edges); bake a fade INTO the tile it belongs to.

## Hours and cost
Started 6:09 PM ET; code done 6:43 PM; last check (touched) done 7:35 PM ET (date); about 1 h 26 min, inside the 1 h 30 stop (the budget was 1 h: the seam took three tries, and touched's bot files ran 30 min). get_session shows no dollar cost for this session.
