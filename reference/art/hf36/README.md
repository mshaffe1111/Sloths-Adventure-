# 3-6's painted pieces (round 1, the lead, 12-10 10:09-10:33 AM ET; HF-SPEND.md "2026-12-10 (3-6's painted pieces")

Painted on Hugging Face (Qwen-Image + the style model; specs spec-36a/b/c.json here; picks picks.json; cut by tools/art/hf36/cut36.py
in the sandbox; the pale "sticker" outline cleared locally by tools/art/hf36/derim36.py, the thimble and button tin with --outer 2; the white shut inside the fern, the crumbling shelf and the hollow mouth with --pockets). Keyed RGBA,
lossless WebP; the two backdrops opaque, lossy. All in `cut/` (sizes in `cut/sizes.json`). Pokey is about 89 world px tall. Sizes
below are WORLD px to aim for; the files are shipped larger (about 2.5x) for a 2x screen: draw them scaled, bake each state ONCE.

| piece | file (px) | world size to aim for | how it is drawn |
|---|---|---|---|
| the fern | fern.webp | ~0.9 Pokey tall (~80) | ONE picture for right, wrong and rude ferns (the story: all ferns look alike). The glint, the dew flash and the parting (two halves swung apart from the middle) are code touches on it |
| the hollow's mouth | hollow-mouth.webp | ~1.3 Pokey tall (~115) | a mossy rock with a low black hole: the passage he crawls into; stands at the hollow's door (or behind a parted fern) |
| a leaf puff | leaf-puff.webp | ~0.7 Pokey (~60) | a wrong fern's puff (and, tinted warmer, a rude fern's sneeze): ~0.6 s, scale up and fade |
| the glowworm | glowworm.webp | ~18 world px long on Dot's back | rides on Dot (her sprite, DotGuide); its tail light is where the lamp's warm glow centres |
| the small hollow | hollow-small.webp (backdrop) | fills a pocket room's back wall | behind the hollow's cover; warm fireflies and mushrooms, never fully dark |
| the glowworm grotto | grotto.webp (backdrop) | fills the last, biggest hollow | a closed cave, its roof full of glowworm lights over a dark pool |
| glowing rim moss | rim-moss.webp | ~0.35 Pokey tall (~30), tiles left to right | a pit's lip: its glowing top edge is how a pit shows ahead in the dark (no blind jump) |
| a crumbling shelf | crumble-shelf.webp | ~0.55 Pokey thick (~50) at ~290 long | the crumbling climb's shelves; the glowing cracks are painted in (so they show in the dark on their own) |
| glowing mushrooms | glow-mushrooms.webp | ~0.4 Pokey (~36) | the trail that leads off the path to a secret |
| Grandma's things | thing-spectacles, -thimble, -buttontin, -brooch, -locket, -yarn, -hairpin .webp (128 tall) | ~0.35 Pokey (~30) at a find; the count chip and end card | the names are the lead's pick, going to Matt with 3-6's words: a name he changes is one icon repainted |

Rejected: the grotto's round 1 (a night sky through the roof), the crumble shelf's round 1 (seen from above), the spectacles, hairpin
and locket of round 1 (the style model painted a grandma's face into each), the thimble seed 23 (an old man). Every piece is new: no
other game's art. Sheet: 36-art-round1-raw.jpg (before the rim clean).

Round 2 (10:58 AM, spec-36d.json, 4 takes): **rock-face.webp** (512x395, opaque, lossy q86): a flat-on wall of the hollow mouth's blue cave
rock, the top 790 px of take s37 (its floor strip cut off). For 36F's fern-door cover and the rock over a door: drawn stretched or tiled,
with a feathered edge, under the veil. Rejected: s53 (a sky behind the rocks), s11 and s23 (a floor ledge and a bright boulder).
