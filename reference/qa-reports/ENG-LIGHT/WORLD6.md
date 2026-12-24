# ENG-LIGHT in World 6: looks, 12-23

Built on ENG-W6A's base, one commit a look. Stills: `pics-w6/`. World 5's part is in `REPORT.md`.

| look | what it was | what it is | code | commit | lead |
|---|---|---|---|---|---|
| flags | hollow rings of light | a soft light behind the flag, by the hour | `readable.ts` drawFlagAura, `skyHours.ts` flag | e3d07540a | accepted |
| gray in nine hours | brown in the honey hour | gray in every hour, tested | `skyHours.ts` gray | 2dfe9d8f3 | accepted |
| upright shade | upright 6-3 duller than sideways | the shade lies on the edges, in World 6 only | `scenery.ts` vigRings | c560a389f | accepted |
| doors | hollow ring | soft light | `readable.ts` drawGateAura | b838958dc | accepted |
| the gray's front | an upright olive wall | a rolling cloud with fingers along the sand | `openWaterArt.ts` drawMud, mudEdge | a05c60a5a | accepted |
| otters | a pale sticker line, painted on the sheet | peeled off both sheets | `tools/art/w6/unhalo.py` | 6bb22c64f | accepted |
| gray at night | as dark as the earth beside it, and brown | a step lighter, its drowned trees back without their brown; copper, plum and roof too | `skyHours.ts`, `openWaterArt.ts` drownTrees | cb5cab482 | accepted |
| the otter under his lamp | nearly black on plum | warm on the lamp's side and his face, baked once | `basketArt.ts` lightOtter | 86809f9cc | accepted |
| behind the front | the sand and shells showed | hidden as in gray water, the trees coming in behind | `openWaterArt.ts` mudTrees, mudShut | d8bbb9c25 | accepted |
| under 6-1's first bridge | a dark blank | dim far water with a few long lights | `farWater.ts` | c50a8a5a0 | accepted |
| 6-8's water | turquoise in an ink and gold picture | gold and rose, violet, dark blue; paper at the edge of his colour | `skyHours.ts` w6gold; ENG-W6STROKE's `strokeArt.ts` thinWater | b6448f3ab, 93195c34a | accepted |
| moss that glows | in the dark nobody saw where he can stand | a thin line of light with moss on every solid top, over the dark; in 6-6 a breath, on the banks alone | `darkTops.ts` | fb656851f, 28394692a | accepted |
| 6-4's hanging moss | hung on at the picture's top under the sea | drawn up out of the picture over deep open water | `openWaterPiece.ts` hangLift, `life.ts` | b9ad71fb1 | joined |
| 6-2 gets late | one cream picture for 105 s | from beat 8 the day turns to honey as he goes: the same trees, honey's sky, each trunk and bank in the light of its own place | `hourRow.ts`, `hours` in lay.ts | 47f5f5fdc | accepted |
| the light's haze in 6-9 | ended in a ruled line across the bank | melts away at its foot | `waterLightArt.ts` footAt | 47f5f5fdc | accepted |
| water at the rock | its white top stopped in the air, a dark box over the sand | both go on to the rock as far as the light | `openWaterArt.ts` drawPatchEnds, drawBedEnds | 248cc6bbf | sent 7:37 PM |
| 6-9's forest at noon, upright | with the roof lifted the far trunks met themselves in a diamond: the sky was the painting turned over | the forest closes in crowns over the trunks, cut from 6-9's and 6-2's own paintings; the bright opening kept. Only this picture has the fold: the other ten World 6 skies were looked at | `w6roof-far.webp`, `w6roof-sky.webp`; `tools/art/w6/rooftop.py` | 7deeef66f | accepted |

## Speed (upright pays most; each cut shows the same picture, or a step of one here and there)
| cut | how | code | commit |
|---|---|---|---|
| no backdrop under solid water | soil and water together hide the view's foot | `protoArt.ts` coverLow | 0d3529fd8 |
| one full-screen shade, not two | the dark carries the edge shade upright too | `scenery.ts` edgeVignette | a77129ba0 |
| plain smoothing at drawn size | pictures drawn near their own size need no costly smoothing | `plainDraw.ts` | a77129ba0 |
| no edge shade in its clear middle, no backdrop behind a shut roof | only what shows is stamped | `scenery.ts` vignetteClear, `roofLeafPiece.ts` coversTo | 830aa6a63 |
| the even dark laid plain | between the lights it is one colour: rectangles, not a stretch | `veilEven.ts` | d66a50349 |
| no slit at a water's end | 4 to 12 open px kept the whole backdrop drawn at 5 of 24 places | `openWaterArt.ts` underBank | d66a50349 |
| the ground painted once for a view that stands off | every square on the screen was painted anew each time the view held, 6-9 at every leaf; and all of them at the end of the opening dolly, frames of 60 to 118 ms, now 17 | `restView.ts`, `protoArt.ts` | 6fe3b32d1, a3383d02a |
| the veil's canvas keeps one size | it was made anew, and bigger, at each step of a zoom; and it left a bright line 3 px wide down the right side | `zoneArt.ts` | 6fe3b32d1 |
| soft light through the plain filter | the shaft, noon's earth and deep water, Flicker's halo; the water of a view that stands off | `waterLightArt.ts`, `roofLeafArt.ts`, `firefliesArt.ts`, `plainDraw.ts` WATER_PLAIN | 6fe3b32d1 |
| noon's beams only where they are | a third of each picture is empty: three slices | `roofLeafArt.ts` drawNoon | 6fe3b32d1 |
| the veil's dark laid at its strength at once | one full pass less | `zoneArt.ts` once | a3383d02a |

6-9 AS IT IS PLAYED, beside 4-3 on the same machine, 12-23 (roadwalk.mjs, 5,724 frames a side, no picture jump in 6-9, no heart lost, 18 of 18 set off). 4-3 is walked along the floor, not played.
| | before (ENG-W6MUD) | now | middle, 6-9 and 4-3 | frames over 50 ms | on |
|---|---|---|---|---|---|
| upright | 1.30 | 1.150 | 20.7 and 18.0 ms | 10, none over 85 | a3383d02a, `69-walk-upright.txt` |
| sideways | 1.16 | 0.981 | 25.7 and 26.2 ms | 57, none over 85 (4-3: 63, worst 93) | 977312cb0, with SCOUT-W6's half-size dark, `69-walk-sideways.txt`; 1.047 on 6fe3b32d1 without it |

The picture: old beside new at 11 steps upright and 6 sideways, `pics-w6/69-speed-old-new-*.jpg`. More than 8 of 255 apart: at most 0.32% of the px upright, over half of those the bright line that is gone; 0.02% sideways. Live levels at 4 places each (1-1, 2-6, 3-3, 4-3, 5-2, 8-1; upright only): 2-6, 3-3, 4-3 and 5-2 the same to the px. 1-1 and 8-1 differ in some runs, and by the same px when old is set beside old.

THE EARLY WALKS OF 6-9 DO NOT COUNT (1.35, 1.28, 1.11 upright; 1.20 sideways): along the floor he fell into the gray, and the picture jumped to a flag 132 times. 6-1's 0.98 and 1.01 were walked the same way and are not checked. With roadwalk.mjs, no hearts lost, but nothing pressed, so the roof shut: 6-9 upright 1.17, sideways 1.13 of 4-3. The pressed walk is ENG-W6MUD's.
6-2's passage (DIRECT-62, beside 4-3): 0.73 upright, 1.01 sideways.

## Not seen
- The front in the real 6-4: only in a test page at its depth, in the mud toy (6-62) and in 6-1.
- The otter in his lamp's light, upright.
- 6-8's ending played through: he was put at the last branch and the water rose.
- The dim lights under the backdrop anywhere but 6-1.

## Not run
The lock, seeds and drawcheck: refused in this session on 12-22; only Matt can allow them there.

## Learned
- A picture laid over another to give it shape gives it its colour too. Daylight's trees made the night's gray brown: lend light and shade only.
- A pale line round a figure on a dark sky is looked for in the sheet first. It was painted there, not drawn by the light.
- What stops at a moving edge must fade in behind it. The trees stopped at the gray's front in a straight line until they came in over 360 px.
- A blank under a high place reads as unfinished, even where a dark drop is meant.
- One full-screen picture costs more than a hundred small ones. Count those first, and ask of each where it is one plain colour or clear.
- A saving that asks "is ALL of the width covered?" is lost to one open column. Ask it column by column and look at what the narrow ones are.
- A speed walk must show the level. Count how often its picture jumps, and look at stills of it, before its number is told.
- A cure is looked at in the state that showed the fault. My first cure for the haze passed its tests and drew worse corners than the line.
- What is painted ahead for a scale must ask whether the scale is only passing. And a scale is never compared with `===`: the page reads it back in single precision, a ten-millionth off.
- Code is not touched while a walk runs on it: the page reloads. The walk gets a copy of its own.
