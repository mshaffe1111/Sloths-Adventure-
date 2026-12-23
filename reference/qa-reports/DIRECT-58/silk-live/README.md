# Live levels' silk, old rule against new (DIRECT-58, 12-23)

Asked by the lead: every hung piece in 5-1 to 5-4 and 4-9, both shapes, live main `ba83039a1` beside the join `848a662a7`.

**Answer: the silk is the same to the pixel. No pair to send.**

- How: on the join's page (dev build), beside each hung piece, the frame is held still and drawn by the join's rule, by the join's rule again, by live main's own `hungSilk.ts`,
  and with that silk switched off. Every dot of the game's canvas is counted. Two plays photographed side by side cannot answer it: motes, Dot and cards never fall
  the same twice, so even one build differs from itself.
- `results.txt`: each stage, shape and setting. Same rule twice: 0 differ. Join's rule against live's: 0 differ, but for one stop on 5-2 Easy (x 19,220, both shapes; 2,377 and 2,128
  dots). That frame flickers by itself: read again sideways with the two rules by turns, it changed as often with the same rule (9 of 12) as with the other (9 of 11), and frames of the two rules
  match exactly.
- Every hung piece was drawn in at least one still on each setting: 5-2 3 cushions (the fourth, x 5,915, stands on the ground), 5-3 17 cookies, 5-4 16 boughs and 43 leaves.
  5-1 and 4-9 draw no silk at all: looked at beside every flag, Normal.
- Why: only a stage with rooms sets a ceiling for the threads (`w5Play.ts` setSilkCeiling), and of the levels laid today only 5-9 has rooms.

`silkab.mjs` is the tool; it needs a scratch copy of the build with a switch in `hungSilk.ts` (`__mode`), never committed.

## Not silk, but different from live (seen in the same stills; live left, join right)

1. 5-3, x 26,153, sideways (`1-...`): the mist in the drop under the cookies lies lower than live's, and falls away to the right: leaves and a mossy root show over the drop where live hid them.
2. 5-3, x 20,686, sideways (`2-...`): the same: live's mist fills the drop from the cake's lip; the join's begins about a cake lower.
   Both are `w5GapMist.ts` (36a81ecbe, made for 5-9 and 5-5), which 5-3 also uses.
3. 5-4, x 12,454, sideways (`3-...`): another painted tree in the backdrop at the same place. Nothing wrong seen with it.
