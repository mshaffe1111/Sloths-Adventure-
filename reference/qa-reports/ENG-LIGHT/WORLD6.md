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

## Not seen
- The front in the real 6-4: only in a test page at its depth, in the mud toy (6-62) and in 6-1.
- The otter in his lamp's light, upright.
- 6-8's ending played through: he was put at the last branch and the water rose.
- The dim lights under the backdrop anywhere but 6-1.

## Not run
The lock, seeds, drawcheck, the full test list. The first three were refused in this session on 12-22; only Matt can allow them there.

## Learned
- A picture laid over another to give it shape gives it its colour too. Daylight's trees made the night's gray brown: lend light and shade only.
- A pale line round a figure on a dark sky is looked for in the sheet first. It was painted there, not drawn by the light.
- What stops at a moving edge must fade in behind it. The trees stopped at the gray's front in a straight line until they came in over 360 px.
- A blank under a high place reads as unfinished, even where a dark drop is meant.
