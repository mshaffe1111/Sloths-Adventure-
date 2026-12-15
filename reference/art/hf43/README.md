# 4-3's painted pieces (the lead, 12-15; HF-SPEND.md "2026-12-15")

Painted on Hugging Face (Qwen-Image + the style model 0.8) from spec-43a.json (24 takes: the bud closed/open, its stalk, the great bud
closed/open, Meeca's leaf rolled/open, the knotted half ribbon; seeds 11/23/37). takes-43a.jpg: every take on dark and light ground.
`cut/sizes.json` gives each file's px and the WORLD size to draw it at (files are 2x, for a 2x phone screen). Pokey is 89 world px tall.
`cut/check-43a.jpg`: the pieces at world scale x2 on dark and light ground; the red box is Pokey's height.

KEPT (the lead LOOKED at takes-43a.jpg and check-43a.jpg): bud-closed s11, bud-stalk s23, great-closed s37, leaf-closed s11,
leaf-open s23, ribbon-knot s37 (its painted teal drop shadow removed, graded to the first ribbon's dusty rose; its card composed on
the items' parchment). Keyed off the cobalt ground (median edge colour, alpha ramp 22-70, blue spill pulled back at soft edges).

NOT KEPT, RE-TAKEN as image edits of the kept closed pieces (spec-43e.json, so open and closed match):
- every bud-open take: its broad centre is a shiny gold DISC that reads as a coin to a child; the edit asks for a soft pollen centre.
- every great-open take: painted as a badge (a dark circle or blob behind it); cutting the blob away left ring fragments (tried twice).
Until those land, ENG-43A wires the six kept pieces and leaves the open bud and the open great bud as NOT ready.

## The open buds (re-taken 12-15 as image edits, spec-43e; kept 1:58 PM)
- bud-open.webp = bud-open-s11: a pink bloom with a soft matte pollen centre on the SAME leaves as bud-closed (no coin).
- great-open.webp = great-open-s11: the great bud bloomed, a soft golden heart in its centre.
Both cut by cut43e.py at their closed cut's scale, so closed and open line up on the pad for a cross-fade. sizes.json has both.
All eight 4-3 pieces are now painted.


## The bud pad (painted 12-15 2:24 PM, spec-43p; kept by the lead)
ENG-43A-art wired all eight pieces but the pad he rides was still a code-drawn green ellipse; World 2's lily pads are not World 4's (slate
and mist, no river life), so 4-3 gets its own. spec-43p: 6 takes (a round leaf pad; a cushion of three leaves), 1536x384, style 0.8.
cut43p.py keys and sizes them (300 px wide = 150 world) and makes the sheet beside the kept stalk and closed bud with Pokey's box.
KEPT pad-s11 (the slimmest, closest to the 150 x 24-30 shape the engine draws). NOT KEPT: pad-s23 and pad-s37 (deep notched lily
pads, too tall); all three cushion takes (padb-*) painted an animal standing on the pad. final43p.py trims the painted stem stub so
the pad never pokes a stem into the floor when it rests low. pad.webp 300x65 = 150x32.5 world; check-43p.jpg.
