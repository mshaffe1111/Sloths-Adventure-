# 4-1's painted pieces (round 1, the lead, 12-12; HF-SPEND.md "2026-12-12 (4-1's painted pieces")

Painted on Hugging Face (Qwen-Image + the style model 0.8) in ONE sandbox: spec-41a.json (11 takes: 4 gorge faces, 4 ledge lips,
3 mists) and spec-41b.json (7 re-takes: 4 faces, 3 mists). Take sheets: takes-x41f/l/m.jpg (round 1), takes-y41f/m.jpg (round 2).
For ENG-41A's art list (its plan, 12-12 3:19 PM). Pokey is about 89 world px tall. `cut/sizes.json` gives each file's px and the
WORLD size to draw it at (files are larger, for a 2x screen). `cut/check-sheet.jpg`: the pieces together at world scale, red boxes
are Pokey's height.

| piece | file | world size | what |
|---|---|---|---|
| the gorge face | gorge-face.webp (opaque) | 512x1024, tiles in x and y | the wall behind the pitches; a crack line about every 2 Pokeys |
| the gorge face, second | gorge-face-b.webp (opaque) | 512x1024, tiles in x and y | a second tile to break the repeat |
| the cut ledge's lip | ledge-lip.webp (keyed) | ~738x140 | the broken ledge seen from the side: its break at the RIGHT, its dark underside is the creep's ceiling; mirror it for a break to the left |
| the white mist | mist-band.webp (white, alpha from brightness) | ~1100x320, tiles in x | the bank under the opening hang; fill solid white below it |

NOT painted (the lead's ruling, reuse first): the four panel pictures (the story player's own plates and cast poses;
plates/gorge.webp already is panel 1) and Dot's grip (her atlas: perch, a code lean, dizzy).
Rejected: every round-1 face (a lone pillar with sky beside it, and painted moss shelves a child would try to stand on); face2-s53
(sky at the top); lip-s23 and s53 (kept s11; s37 has a heavier underside if s11 reads thin); every round-2 mist (they became
snow-capped stone walls); mist-s11 (a hard flat bottom), mist-s23 (a grass strip). The faces were graded in code toward
w4-mid.webp's rock (60% saturation, 72% brightness): the raw takes were a bright teal that would fight the play pieces. The lip was
keyed locally (the sandbox key left the grey under the ledge); clear pixels are black (WebP `exact`), so no light fringe. Every piece
is new: no other game's art.

Fix (the lead, 12-12 ~4:50 PM, found by ENG-41A in its stills): ledge-lip.webp carried a one-pixel white sticker rim along its top
edge (the first row near-white at alpha ~236). Re-cut: light neutral pixels touching the clear area are cleared (3-9's cut39.py rule),
1.3% of the opaque pixels; the top edge is now the dark outline. Same file, same size.

Kept (the lead, 5:07 PM ET, LOOKED at takes-41c.jpg and check-41c.jpg): **knot-s37** as `cut/lip-root.webp` (~194x190 in the world).
It sits on a bare lip root and hides the straight cut and its dark rectangle; its moss matches the lip's grass. Rejected: knot-s11, s23
and s53 (tall standing stones, they read as pillars, not a ledge's end); every slab (on a lone root it sticks out into open air like a
floating shelf). Drawing it is an ENGINE job (an asset, its catalog row, and the gorge piece drawing it where a lip root has no face).

Re-cut (the lead, 6:02 PM ET, LOOKED at ENG-CAM39's job 13 stills on a4255b204 and check-41c-v3.jpg): set into the lip at 153x150 world,
knot-s37's dark rubble mound and loose pebbles hung in the air under the shelf. Same file size and box (409x400, so no placement
change): the rubble below row 300 is cleared, rows 262-300 fade out (the rock's foot dissolves into the lip's dark underside), the left
pebble is cleared, and the rock (not the moss) is graded toward the lip's rock (saturation x0.67, brightness x0.875: mean HSV
0.408/0.182/0.447 against the lip's 0.416/0.181/0.445). A cut and a grade of the painted take, no new painting.

Re-cut (the lead, 12-19 2:05 PM ET; for 4-7's moss rock, ENG-47B's ROCK_TAKES): **gorge-face-b2.webp**, the parked second face take made to
meet the first at both edges. `cutb2.py` keeps the first tile's own left and right edges (it already wraps onto itself) and lays take
b-face2-s11 between two cheapest top-to-bottom cuts that run down the dark crack columns both paintings have; each cut ends on the
column it starts on, so the tile still wraps top to bottom; no fade. The second take's own faded strip (its first ~125 columns, ghost
moss) is never used; it is shifted 44 columns so its cracks meet the first's; it fills 72% of the tile. Same size as the first
(661x1321 file, 512x1024 world). LOOKED at the run first|second|first|second two tiles high: no straight seam, the 512 px repeat
broken. Known and kept: both takes' own top-bottom cross-fade band (the first's is in 4-1 today). $0, no HF job.

