# 4-5's net set (the lead, 12-15)

The climbable rope net and its torn, slit and tied-up states, for ENG-45A's pieces (PLAN.md art list items 1-4 on t-eng-45a).
COMPOSED from World 4's own painted rope (hf44 `rope-taut` and its lashing; `rope-frayed`'s brush for every broken end), so the
net and the soldiers' lines of 4-4 are one rope. No new painting was needed for the mesh: `net45.py` builds every piece at 4x and
downscales (files are 2x world, Pokey is 89 world). Run: `python3 reference/art/hf45/net45.py reference/art/hf45/cut`.

`cut/sizes.json` gives each file's px, world size and how the engine draws it. `cut/check45.jpg`: every piece on dark and over a
World 4 cascade beside Pokey's height (the red box). The lead LOOKED at the tile tiled 2 x 2 (no seam) and laid over ENG-45A's 4-50
still at world scale (a cell ~32 world: Pokey is ~2.8 cells tall).

Drawing contract (for the engine):
- `net-taut` tiles both ways from the net's top-left; its cords at half cells (16 + 32k world).
- holes and the slit are PATCHES: the mesh is not drawn inside their box and the patch is drawn there; a patch box's left/top sit on
  the net's cell lines (x0 + 32k, top + 32k) so its cords line up with the mesh around it.
- the slit's two frames share one box; cross-fade closed -> held as he holds it open.
- the edge rope is hf44 `rope-taut` (16 world thick, tiles); the anchor is hf44 `peg`.

Still to paint (HF, character frames): Dot tangled (3 frames at her knot size) and, if wanted, a perched Dot for scouting.
