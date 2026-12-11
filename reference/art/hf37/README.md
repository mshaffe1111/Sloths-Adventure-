# 3-7's and 3-8's painted pieces (round 1, the lead, 12-11; HF-SPEND.md "2026-12-11 (3-7's painted pieces")

Painted on Hugging Face (Qwen-Image + the style model) in ONE sandbox: specs spec-37a.json (3-7, 18 takes), spec-38a.json (3-8, 16 takes),
spec-37c.json (the tunnel wall re-take, 3) and spec-38d.json (the shaft re-take, 3). Picks: picks.json. Cut by tools/art/hf36/cut36.py in
the sandbox; then, locally, the background shut inside the root knot's loops and under the ledge's threads cleared (pale, nearly grey
patches of 6 px or more), and the pale "sticker" outline cleared by tools/art/hf36/derim36.py on every keyed piece. Keyed pieces are
lossless WebP; the three backdrops are opaque, lossy. All in `cut/` (sizes in `cut/sizes.json`; `cut/cut-sheet.jpg` is every keyed piece
on a dark cave colour after the clean, `cut-sheet-before-clean.jpg` the sandbox's sheet before it).

Pokey is about 89 world px tall. Sizes below are WORLD px to aim for (from ENG-37A's and ENG-38A's plans); the files are shipped larger
for a 2x screen: draw them scaled, bake each state ONCE.

| piece | file (px) | world size to aim for | for |
|---|---|---|---|
| the hub's root knot | root-knot.webp (705x640) | ~700x600 at the hub (the landmark seen from below AND from the roof) | 3-7 |
| the glowing river | glow-river.webp (1344x768, backdrop) | ~1600x700, the last room behind the hidden door | 3-7 |
| the river's mouth | river-mouth.webp (537x440) | ~260x220, the hidden door's arch | 3-7 |
| the tunnel wall | tunnel-wall.webp (723x600, backdrop, tiles left to right) | a band ~512x300, the tunnel down to the river; its glowing specks are where the waking glowworm line runs | 3-7 |
| the rolled root | root-roll.webp (146x120) | ~70x50, rolled up before it is let down | 3-7 |
| the let-down root | root-strand.webp (130x672) | ~28 wide, the tied knot at the top; drawn stretched or tiled down its length | 3-7 |
| the glow-bead | glow-bead.webp (128x96) | ~0.3 Pokey (~26): a loose knot of glowworm thread (the design's own words); dim carried, lit set down: the light is the engine's, not the picture's | 3-8 |
| the cradle, dead | cradle-dead.webp (327x192) | ~0.9 Pokey wide (~80x48) | 3-8 |
| the cradle, lit | cradle-lit.webp (325x192) | the same size and place as dead: the same pot, its bands glowing | 3-8 |
| the light-only ledge | light-ledge.webp (602x120) | ~0.25 Pokey thick (~22) at ~110-200 long; shows only in the bead's light | 3-8 |
| the shaft | shaft.webp (522x1344, backdrop) | fills the shaft's back wall, drawn stretched or tiled upward | 3-8 |

Rejected: every first tunnel take (a black tunnel opening in each: a wall that tiles must have none); the re-take's three still had a
small hole, so wall-s23 is cropped to its right 80% (the hole was in the left 20%). Every first shaft take had a SLOTH painted climbing
in it; the re-take's three had a ladder (a child would try to climb a painted ladder), so shaft2-s37 is cropped to its left 68%. Ledges
s23 and s37 (steps in them), rootstrand s11/s23 (bent), the bead's halo takes (s23, s37, s53: a baked glow would show while carried).
The eye pairs keep their code-drawn lids (the lead's decision). Every piece is new: no other game's art.
